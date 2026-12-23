import type { Vec2 } from '../math';
import type { OutlinePoint } from './outline';

/**
 * Net of squares for the middle of a soft face. Joining the edge rings straight
 * across a wide stroke leaves long splinters that catch the light; with a net in
 * between, every triangle stays small.
 */
type Core = {
  points: Vec2[];
  /** Two triangles per square. */
  triangles: number[];
  /** Border of the net, ready to be used as holes of the band around it. */
  loops: number[][];
};

const distanceTo = (contours: OutlinePoint[][], x: number, y: number) => {
  let nearest = Infinity;
  for (const points of contours) {
    let a = points[points.length - 1];
    for (const b of points) {
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1)));
      const dx = a.x + ex * t - x;
      const dy = a.y + ey * t - y;
      nearest = Math.min(nearest, dx * dx + dy * dy);
      a = b;
    }
  }
  return Math.sqrt(nearest);
};

const isInside = (contours: OutlinePoint[][], x: number, y: number) => {
  let crossings = 0;
  for (const points of contours) {
    let a = points[points.length - 1];
    for (const b of points) {
      if (a.y > y !== b.y > y && x < a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y)) crossings++;
      a = b;
    }
  }
  return crossings % 2 === 1;
};

const buildCore = (contours: OutlinePoint[][], size: number, margin: number): Core => {
  const [outer] = contours;
  const left = Math.min(...outer.map(({ x }) => x));
  const right = Math.max(...outer.map(({ x }) => x));
  // Centred, so symmetric letters get a symmetric net.
  const columns = Math.ceil((right - left) / size / 2) * 2;
  const rows = Math.ceil(2 / size / 2) * 2;
  const stride = columns + 1;
  const at = (i: number): Vec2 => [
    (left + right) / 2 + ((i % stride) - columns / 2) * size,
    (Math.floor(i / stride) - rows / 2) * size,
  ];

  const isDeep = Array.from({ length: stride * (rows + 1) }, (_, i) => {
    const [x, y] = at(i);
    return isInside(contours, x, y) && distanceTo(contours, x, y) > margin;
  });
  const isFull = (column: number, row: number) => {
    if (column < 0 || row < 0 || column >= columns || row >= rows) return false;
    const i = row * stride + column;
    return isDeep[i] && isDeep[i + 1] && isDeep[i + stride] && isDeep[i + stride + 1];
  };

  const core: Core = { points: [], triangles: [], loops: [] };
  const ids = new Map<number, number>();
  const idOf = (i: number) => {
    if (!ids.has(i)) {
      ids.set(i, core.points.length);
      core.points.push(at(i));
    }
    return ids.get(i)!;
  };

  // Every side with nothing beyond it belongs to the border.
  const next = new Map<number, number[]>();
  const link = (from: number, to: number) => next.set(from, [...(next.get(from) ?? []), to]);
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      if (!isFull(column, row)) continue;
      const i = row * stride + column;
      const [a, b, c, d] = [i, i + 1, i + stride + 1, i + stride].map(idOf);
      core.triangles.push(a, b, c, a, c, d);
      if (!isFull(column, row - 1)) link(a, b);
      if (!isFull(column + 1, row)) link(b, c);
      if (!isFull(column, row + 1)) link(c, d);
      if (!isFull(column - 1, row)) link(d, a);
    }
  }
  while (next.size) {
    const loop: number[] = [];
    let current = next.keys().next().value!;
    while (next.has(current)) {
      loop.push(current);
      const exits = next.get(current)!;
      const exit = exits.pop()!;
      if (!exits.length) next.delete(current);
      current = exit;
    }
    core.loops.push(loop);
  }
  return core;
};

export { buildCore };
export type { Core };
