import earcut from 'earcut';

import type { Vec2 } from '../math';

/** Closes with a fan each hole left in the triangles. They appear at tips so
 *  thin that the outline, once shrunk, crosses itself. */
const sealTips = (triangles: number[], sizes: number[]) => {
  const open = new Map<string, [number, number]>();
  // An edge that shows up twice has something on both sides.
  const visit = (a: number, b: number) => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    if (!open.delete(key)) open.set(key, [a, b]);
  };
  let first = 0;
  sizes.forEach((size) => {
    for (let i = 0; i < size; i++) visit(first + i, first + ((i + 1) % size));
    first += size;
  });
  for (let i = 0; i < triangles.length; i += 3) {
    visit(triangles[i], triangles[i + 1]);
    visit(triangles[i + 1], triangles[i + 2]);
    visit(triangles[i + 2], triangles[i]);
  }

  while (open.size) {
    const [start] = open.values().next().value!;
    const loop = [start];
    for (let current = start; ; ) {
      const edge = [...open].find(([, ends]) => ends.includes(current));
      if (!edge) break;
      open.delete(edge[0]);
      current = edge[1][0] === current ? edge[1][1] : edge[1][0];
      if (current === start) break;
      loop.push(current);
    }
    for (let i = 1; i < loop.length - 1; i++) triangles.push(loop[0], loop[i], loop[i + 1]);
  }
  return triangles;
};

/** Triangles lower than this, in letter halves, are splinters. */
const THIN = 2e-3;

/**
 * Swaps the side two triangles share for the other diagonal while that opens
 * their sharpest corners (Delaunay). Splinters, and triangles with their three
 * corners in a row, have no area to shade and would sparkle.
 */
const evenOut = (points: Vec2[], triangles: number[]) => {
  const total = points.length;
  const keyOf = (a: number, b: number) => Math.min(a, b) * total + Math.max(a, b);
  const owners = new Map<number, number[]>();
  const sidesOf = (at: number) =>
    [0, 1, 2].map((i) => keyOf(triangles[at + i], triangles[at + ((i + 1) % 3)]));
  const angle = (at: number, a: number, b: number) => {
    const [ax, ay] = [points[a][0] - points[at][0], points[a][1] - points[at][1]];
    const [bx, by] = [points[b][0] - points[at][0], points[b][1] - points[at][1]];
    return Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
  };

  /** Height of a triangle over its longest side. */
  const isSplinter = (at: number) => {
    const [a, b, c] = [points[triangles[at]], points[triangles[at + 1]], points[triangles[at + 2]]];
    const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    return area < THIN * Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1]));
  };
  const own = (side: number, at: number) => {
    const known = owners.get(side);
    if (known) known.push(at);
    else owners.set(side, [at]);
  };

  const queue: number[] = [];
  for (let at = 0; at < triangles.length; at += 3) {
    const sides = sidesOf(at);
    sides.forEach((side) => own(side, at));
    if (isSplinter(at)) queue.push(...sides);
  }
  for (let left = triangles.length * 4; queue.length && left; left--) {
    const side = queue.pop()!;
    const pair = owners.get(side);
    if (pair?.length !== 2) continue;
    const a = Math.floor(side / total);
    const b = side % total;
    const [c, d] = pair.map((at) => triangles.slice(at, at + 3).find((i) => i !== a && i !== b)!);
    if (owners.get(keyOf(c, d))?.length || angle(c, a, b) + angle(d, a, b) < Math.PI + 1e-6) continue;

    const swap = [
      [c, d, a],
      [d, c, b],
    ];
    pair.forEach((at) => sidesOf(at).forEach((i) => owners.set(i, owners.get(i)!.filter((owner) => owner !== at))));
    pair.forEach((at, i) => {
      triangles.splice(at, 3, ...swap[i]);
      sidesOf(at).forEach((next) => {
        own(next, at);
        queue.push(next);
      });
    });
  }
  return triangles;
};

/** Fills the area between loops: the first one is the outside, the rest are
 *  holes. Indices follow the points in the order they come. */
const triangulate = (loops: Vec2[][]): number[] => {
  const holes: number[] = [];
  let first = 0;
  loops.forEach((loop, i) => {
    if (i) holes.push(first);
    first += loop.length;
  });
  // Earcut drops the points in the middle of a straight run, and what is on the
  // other side of them would show a hairline crack. A tiny wobble keeps them.
  const flat = loops.flat(2).map((value, i) => value + Math.sin(i * 12.9898) * 2e-4);
  return evenOut(loops.flat(), sealTips(earcut(flat, holes), loops.map(({ length }) => length)));
};

export { triangulate };
