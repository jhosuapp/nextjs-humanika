import { clamp, type Vec2 } from '../math';

/**
 * Turns the anchors of a glyph into a dense loop of points with exact outward
 * normals, rounding every sharp corner on the way. Material is always on the
 * left of the direction of travel: outer contours run counter-clockwise and
 * counters (holes) clockwise.
 */
type Anchor = {
  at: Vec2;
  /** Curve handles (absolute); without them the segment is straight. */
  in?: Vec2;
  out?: Vec2;
};

type OutlinePoint = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  /** Radius of the convex curve at this point (Infinity elsewhere). */
  radius: number;
};

type OutlineOptions = {
  /** Rounding of the corners that stick out and of the ones that fold in. */
  convex: number;
  concave: number;
  /** Widest turn, in radians, between two neighbouring points. */
  turn: number;
  /** Longest gap between two neighbouring points. */
  gap: number;
};

type Cubic = [Vec2, Vec2, Vec2, Vec2];

const LOOKUP = 24;
const MIN_TURN = 0.16;
const SMALL_CURVE = 0.1;

const pointAt = ([a, b, c, d]: Cubic, t: number): Vec2 => {
  const s = 1 - t;
  const w0 = s * s * s;
  const w1 = 3 * s * s * t;
  const w2 = 3 * s * t * t;
  const w3 = t * t * t;
  return [
    a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3,
    a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3,
  ];
};

const tangentAt = (curve: Cubic, t: number): Vec2 => {
  // Handles may sit on their anchor, so look slightly to both sides.
  const a = pointAt(curve, Math.max(0, t - 2e-3));
  const b = pointAt(curve, Math.min(1, t + 2e-3));
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
};

const turnBetween = (a: Vec2, b: Vec2) =>
  Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);

/** Travelled length at each step of the curve. */
const measure = (curve: Cubic) => {
  const table = [0];
  let previous = curve[0];
  for (let i = 1; i <= LOOKUP; i++) {
    const point = pointAt(curve, i / LOOKUP);
    table.push(table[i - 1] + Math.hypot(point[0] - previous[0], point[1] - previous[1]));
    previous = point;
  }
  return table;
};

/** Curve parameter after travelling `distance`. */
const parameterAt = (table: number[], distance: number) => {
  const found = table.findIndex((length) => length >= distance);
  const i = found < 0 ? LOOKUP : Math.max(1, found);
  const step = table[i] - table[i - 1] || 1;
  return clamp((i - 1 + (distance - table[i - 1]) / step) / LOOKUP, 0, 1);
};

/** Arc-like curve that leaves `a` and lands on `b` following both tangents. */
const cornerCurve = (a: Vec2, ta: Vec2, b: Vec2, tb: Vec2): Cubic => {
  const turn = Math.abs(turnBetween(ta, tb));
  const radius = Math.hypot(b[0] - a[0], b[1] - a[1]) / (2 * Math.sin(turn / 2) || 1);
  const handle = (4 / 3) * Math.tan(turn / 4) * radius;
  return [
    a,
    [a[0] + ta[0] * handle, a[1] + ta[1] * handle],
    [b[0] - tb[0] * handle, b[1] - tb[1] * handle],
    b,
  ];
};

const buildOutline = (anchors: Anchor[], options: OutlineOptions): OutlinePoint[] => {
  const count = anchors.length;
  const before = (i: number) => (i + count - 1) % count;
  const curves = anchors.map((anchor, i): Cubic => {
    const next = anchors[(i + 1) % count];
    return [anchor.at, anchor.out ?? anchor.at, next.in ?? next.at, next.at];
  });
  const isStraight = anchors.map((anchor, i) => !anchor.out && !anchors[(i + 1) % count].in);
  const tables = curves.map(measure);
  const lengths = tables.map((table) => table[LOOKUP]);

  // How much each corner eats from the two segments that meet there.
  const corners = curves.map((curve, i) => {
    const turn = turnBetween(tangentAt(curves[before(i)], 1), tangentAt(curve, 0));
    if (Math.abs(turn) < MIN_TURN) return 0;
    const wanted = (turn > 0 ? options.convex : options.concave) * Math.tan(Math.min(Math.abs(turn), 2.6) / 2);
    return Math.min(wanted, lengths[i] * 0.49, lengths[before(i)] * 0.49);
  });

  const points: OutlinePoint[] = [];
  const add = (curve: Cubic, from: number, to: number, straight: boolean) => {
    const a = pointAt(curve, from);
    const b = pointAt(curve, to);
    const chord = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (chord < 1e-4) return;
    let turn = 0;
    let previous = tangentAt(curve, from);
    for (let i = 1; !straight && i <= 12; i++) {
      const tangent = tangentAt(curve, from + ((to - from) * i) / 12);
      turn += Math.abs(turnBetween(previous, tangent));
      previous = tangent;
    }
    // Tiny curves need fewer points to look round.
    const widest = options.turn * clamp(SMALL_CURVE / chord, 1, 3);
    const segments = Math.max(1, Math.ceil(chord / options.gap), Math.ceil(turn / widest));
    for (let i = 0; i <= segments; i++) {
      const t = from + ((to - from) * i) / segments;
      const [x, y] = pointAt(curve, t);
      const last = points[points.length - 1];
      if (last && Math.hypot(last.x - x, last.y - y) < 1e-3) continue;
      const [tx, ty] = straight ? [(b[0] - a[0]) / chord, (b[1] - a[1]) / chord] : tangentAt(curve, t);
      points.push({ x, y, nx: ty, ny: -tx, radius: Infinity });
    }
  };

  for (let i = 0; i < count; i++) {
    const p = before(i);
    const start = corners[i] ? parameterAt(tables[i], corners[i]) : 0;
    const nextCorner = corners[(i + 1) % count];
    const end = nextCorner ? parameterAt(tables[i], lengths[i] - nextCorner) : 1;
    if (corners[i]) {
      const leave = parameterAt(tables[p], lengths[p] - corners[i]);
      const corner = cornerCurve(
        pointAt(curves[p], leave), tangentAt(curves[p], leave),
        pointAt(curves[i], start), tangentAt(curves[i], start),
      );
      add(corner, 0, 1, false);
    }
    add(curves[i], start, end, isStraight[i]);
  }

  const [first] = points;
  const last = points[points.length - 1];
  if (Math.hypot(first.x - last.x, first.y - last.y) < 1e-3) points.pop();

  return points.map((point, i) => {
    const a = points[(i + points.length - 1) % points.length];
    const b = points[(i + 1) % points.length];
    const turn = turnBetween([-a.ny, a.nx], [-b.ny, b.nx]);
    const travel = Math.hypot(point.x - a.x, point.y - a.y) + Math.hypot(b.x - point.x, b.y - point.y);
    return { ...point, radius: turn > 1e-3 ? travel / turn : Infinity };
  });
};

export { buildOutline };
export type { Anchor, OutlineOptions, OutlinePoint };
