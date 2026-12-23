import type { Vec2 } from '../math';
import type { Anchor } from './outline';

/** Font files often repeat a point at a corner; as one, it can be rounded. */
const joinTwins = (anchors: Anchor[]): Anchor[] =>
  anchors.reduce<Anchor[]>((kept, anchor) => {
    const last = kept[kept.length - 1];
    if (last && last.at[0] === anchor.at[0] && last.at[1] === anchor.at[1]) last.out = anchor.out;
    else kept.push({ ...anchor });
    return kept;
  }, []);

/** Reads the M/L/Q/C/Z path of a glyph (y down, any size) into one list of
 *  anchors per contour, scaled so the letter is 2 units tall and centred. */
const parseGlyph = (path: string): Anchor[][] => {
  const contours: Anchor[][] = [];
  let current: Anchor[] = [];
  const close = () => {
    if (!current.length) return;
    const [first] = current;
    const last = current[current.length - 1];
    // Fonts often repeat the first point to close the loop.
    if (current.length > 1 && Math.hypot(first.at[0] - last.at[0], first.at[1] - last.at[1]) < 0.5) {
      first.in = last.in ?? first.in;
      current.pop();
    }
    if (current.length > 2) contours.push(current);
    current = [];
  };

  for (const [, command, body] of path.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    if (command === 'Z') {
      close();
      continue;
    }
    const n = (body.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const at: Vec2 = [n[n.length - 2], n[n.length - 1]];
    const previous = current[current.length - 1];
    if (command === 'C') {
      previous.out = [n[0], n[1]];
      current.push({ at, in: [n[2], n[3]] });
    } else if (command === 'Q') {
      // A quadratic curve is the cubic with its handles two thirds of the way.
      previous.out = [
        previous.at[0] + ((n[0] - previous.at[0]) * 2) / 3,
        previous.at[1] + ((n[1] - previous.at[1]) * 2) / 3,
      ];
      current.push({ at, in: [at[0] + ((n[0] - at[0]) * 2) / 3, at[1] + ((n[1] - at[1]) * 2) / 3] });
    } else {
      if (command === 'M') close();
      current.push({ at });
    }
  }
  close();

  const tidy = contours.map(joinTwins);
  const xs = tidy.flat().map(({ at }) => at[0]);
  const ys = tidy.flat().map(({ at }) => at[1]);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = 2 / (bottom - top);
  const place = (p: Vec2): Vec2 => [(p[0] - (left + right) / 2) * scale, ((top + bottom) / 2 - p[1]) * scale];
  return tidy.map((anchors) =>
    anchors.map((anchor) => ({
      at: place(anchor.at),
      in: anchor.in && place(anchor.in),
      out: anchor.out && place(anchor.out),
    })),
  );
};

/** Signed area: positive when the contour runs counter-clockwise. */
const areaOf = (anchors: Anchor[]) =>
  anchors.reduce((sum, { at }, i) => {
    const next = anchors[(i + 1) % anchors.length].at;
    return sum + (at[0] * next[1] - next[0] * at[1]) / 2;
  }, 0);

export { areaOf, parseGlyph };
