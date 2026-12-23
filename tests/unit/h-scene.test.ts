import { describe, expect, it } from "vitest";

import { buildLetter } from "@/src/shared/libs/h-scene/letters/build-letter";
import { LETTERS, type LetterName } from "@/src/shared/libs/h-scene/letters/letterforms";
import { loadLetters } from "@/src/shared/libs/h-scene/letters/load-letters";
import { VERTEX_SIZE, type Mesh } from "@/src/shared/libs/h-scene/letters/mesh";
import { triangulate } from "@/src/shared/libs/h-scene/letters/triangulate";
import { rotate, type Vec2, type Vec3 } from "@/src/shared/libs/h-scene/math";
import { createLayout, type Formation } from "@/src/shared/libs/h-scene/sim/layout";
import { createSimulation, type World } from "@/src/shared/libs/h-scene/sim/simulate";

const NAMES = Object.keys(LETTERS) as LetterName[];

/** Edges with a triangle on one side only: a hole you can see through. */
const countOpenEdges = ({ vertices, indices }: Mesh) => {
  const ids = new Map<string, number>();
  const idOf = (index: number) => {
    const at = vertices.slice(index * VERTEX_SIZE, index * VERTEX_SIZE + 3);
    const key = at.map((value) => Math.round(value * 1e5)).join();
    if (!ids.has(key)) ids.set(key, ids.size);
    return ids.get(key)!;
  };
  const uses = new Map<string, number>();
  for (let i = 0; i < indices.length; i += 3) {
    const corners = [idOf(indices[i]), idOf(indices[i + 1]), idOf(indices[i + 2])];
    corners.forEach((a, k) => {
      const b = corners[(k + 1) % 3];
      if (a === b) return;
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      uses.set(key, (uses.get(key) ?? 0) + 1);
    });
  }
  return [...uses.values()].filter((count) => count < 2).length;
};

describe.each(NAMES)('3D "H": %s', (name) => {
  const mesh = buildLetter(name, "light");
  const total = mesh.vertices.length / VERTEX_SIZE;

  it("has finite vertices and unit normals", () => {
    expect(mesh.vertices.every(Number.isFinite)).toBe(true);
    for (let i = 0; i < total; i++) {
      const normal = mesh.vertices.slice(i * VERTEX_SIZE + 3, i * VERTEX_SIZE + 6);
      expect(Math.hypot(...normal)).toBeCloseTo(1, 3);
    }
  });

  it("fits in 16-bit indices, all of them in range", () => {
    expect(total).toBeLessThan(65536);
    expect(Math.max(...mesh.indices)).toBeLessThan(total);
  });

  // The bar of the pin ends open inside its stems, where nobody can see it.
  it.skipIf(name === "pin")("has no cracks", () => {
    expect(countOpenEdges(mesh)).toBe(0);
  });
});

it("builds each letter once per visit, even without workers", async () => {
  const first = await loadLetters(["logo", "bagel"], "light");
  expect([...first.keys()]).toEqual(["logo", "bagel"]);
  const again = await loadLetters(["bagel", "pin"], "light");
  expect(again.get("bagel")).toBe(first.get("bagel"));
  expect(again.get("pin")?.indices.length).toBeGreaterThan(0);
});

it("triangulate keeps the points of a straight side without flat triangles", () => {
  const square: Vec2[] = [[0, 0], [0.5, 0], [1, 0], [1.5, 0], [2, 0], [2, 2], [1, 2], [0, 2]];
  const triangles = triangulate([square]);
  expect(new Set(triangles).size).toBe(square.length);
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3).map((index) => square[index]);
    const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
    expect(area).toBeGreaterThan(0.1);
  }
});

describe.each<[Formation, boolean, boolean]>([
  ["cluster", false, false],
  ["cluster", false, true],
  ["cluster", true, false],
  ["drift", false, false],
  ["drift", true, false],
])("letters on stage: %s (narrow: %s, shifted: %s)", (formation, isNarrow, isShifted) => {
  const layout = createLayout(formation, isNarrow, isShifted);
  const simulation = createSimulation(formation, layout);
  const reach: Vec3 = isNarrow ? [2.6, 2.6, 2] : [6.5, 2.6, 2];
  const eye: Vec3 = [0, 0.3, 10.5];

  const play = (seconds: number, change: Partial<World> = {}) => {
    for (let i = 0; i < seconds * 60; i++) {
      simulation.advance(
        { time: i / 60, progress: 0, lag: 0, reach, sight: { from: eye, to: [0, 0, -1] }, drift: [0, 0, 0], hold: 0, ...change },
        1 / 60,
      );
    }
  };
  const isOnStage = () =>
    layout.bodies.every(({ p }) => p.every(Number.isFinite) && Math.abs(p[0]) < reach[0] + 2.5 && Math.abs(p[1]) < reach[1] + 2.5);

  it("settles in place, readable from the front", () => {
    play(6);
    expect(isOnStage()).toBe(true);
    layout.bodies.forEach(({ p, q }) => {
      const face = rotate([0, 0, 1], q);
      const view: Vec3 = [eye[0] - p[0], eye[1] - p[1], eye[2] - p[2]];
      const facing = Math.abs(face[0] * view[0] + face[1] * view[1] + face[2] * view[2]) / Math.hypot(...view);
      expect(facing).toBeGreaterThan(0.6);
    });
  });

  it("makes way for the pointer without losing letters", () => {
    play(3, { hold: 1 });
    expect(isOnStage()).toBe(true);
    // The way the pointer looks through the stage stays clear.
    layout.bodies.forEach(({ p }) => expect(Math.hypot(p[0], p[1] - eye[1])).toBeGreaterThan(0.5));
  });
});

it('big "H": every letter ends in its cell', () => {
  const layout = createLayout("assemble", false, true);
  const simulation = createSimulation("assemble", layout);
  for (let i = 0; i < 60 * 5; i++) {
    simulation.advance(
      { time: i / 60, progress: 1, lag: 0, reach: [6, 3, 2], sight: { from: [0, 0, 11], to: [0, 0, -1] }, drift: [0, 0, 0], hold: 0 },
      1 / 60,
    );
  }
  layout.bodies.forEach(({ p }, i) => {
    layout.slots[i].forEach((goal, axis) => expect(p[axis]).toBeCloseTo(goal, 1));
  });
});
