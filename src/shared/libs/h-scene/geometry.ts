type Vec3 = [number, number, number];

/** Rounded box as flat position+normal triples (6 floats per vertex). */
const pushRoundedBox = (out: number[], half: Vec3, center: Vec3, r: number, seg: number) => {
  const axis = (h: number) => {
    const list: number[] = [];
    for (let i = 0; i <= seg; i++) list.push(-(h - r) - (r * (seg - i)) / seg);
    for (let i = 0; i <= seg; i++) list.push(h - r + (r * i) / seg);
    return list;
  };

  const vertex = (p: Vec3) => {
    const inner = p.map((v, i) => Math.max(-(half[i] - r), Math.min(half[i] - r, v)));
    const d = p.map((v, i) => v - inner[i]);
    const len = Math.hypot(d[0], d[1], d[2]) || 1;
    const n = d.map((v) => v / len);
    out.push(
      inner[0] + n[0] * r + center[0],
      inner[1] + n[1] * r + center[1],
      inner[2] + n[2] * r + center[2],
      n[0], n[1], n[2],
    );
  };

  for (let a = 0; a < 3; a++) {
    const u = (a + 1) % 3;
    const v = (a + 2) % 3;
    const us = axis(half[u]);
    const vs = axis(half[v]);
    for (const side of [-1, 1]) {
      const at = (i: number, j: number): Vec3 => {
        const p: Vec3 = [0, 0, 0];
        p[a] = side * half[a];
        p[u] = us[i];
        p[v] = vs[j];
        return p;
      };
      for (let i = 0; i < us.length - 1; i++) {
        for (let j = 0; j < vs.length - 1; j++) {
          const quad = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
          const order = side > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
          order.forEach((k) => vertex(quad[k]));
        }
      }
    }
  }
};

/** The Humanika isotype "H" as a solid, about 2 units tall. */
const buildH = (): Float32Array => {
  const out: number[] = [];
  pushRoundedBox(out, [0.3, 1, 0.32], [-0.68, 0, 0], 0.1, 3);
  pushRoundedBox(out, [0.3, 1, 0.32], [0.68, 0, 0], 0.1, 3);
  pushRoundedBox(out, [0.5, 0.25, 0.29], [0, 0, 0], 0.07, 2);
  return new Float32Array(out);
};

export { buildH };
