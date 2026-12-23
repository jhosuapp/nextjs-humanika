import type { Vec3 } from '../math';

/** Growing triangle mesh. Per vertex: position, normal, how open it is to the
 *  light around (ao) and the direction it is most open to (bent normal). */
type Mesh = { vertices: number[]; indices: number[] };

/** The same mesh, ready to travel between threads and to the graphics card. */
type PackedMesh = { vertices: Float32Array<ArrayBuffer>; indices: Uint16Array<ArrayBuffer> };

const VERTEX_SIZE = 10;

const createMesh = (): Mesh => ({ vertices: [], indices: [] });

const addVertex = (mesh: Mesh, p: Vec3, n: Vec3, ao = 1, bent: Vec3 = n) => {
  mesh.vertices.push(...p, ...n, ao, ...bent);
  return mesh.vertices.length / VERTEX_SIZE - 1;
};

/** Adds a triangle facing the side its vertex normals point to. */
const addTriangle = (mesh: Mesh, a: number, b: number, c: number) => {
  const v = mesh.vertices;
  const [i, j, k] = [a * VERTEX_SIZE, b * VERTEX_SIZE, c * VERTEX_SIZE];
  const ux = v[j] - v[i];
  const uy = v[j + 1] - v[i + 1];
  const uz = v[j + 2] - v[i + 2];
  const wx = v[k] - v[i];
  const wy = v[k + 1] - v[i + 1];
  const wz = v[k + 2] - v[i + 2];
  const nx = uy * wz - uz * wy;
  const ny = uz * wx - ux * wz;
  const nz = ux * wy - uy * wx;
  const size = Math.hypot(nx, ny, nz);
  const isPoint = (x: number, y: number, z: number) => Math.hypot(x, y, z) < 1e-7;
  if (isPoint(ux, uy, uz) || isPoint(wx, wy, wz) || isPoint(ux - wx, uy - wy, uz - wz)) return;
  const facing =
    nx * (v[i + 3] + v[j + 3] + v[k + 3]) +
    ny * (v[i + 4] + v[j + 4] + v[k + 4]) +
    nz * (v[i + 5] + v[j + 5] + v[k + 5]);
  // Slivers, even with three points in a row, seal hairline gaps: both ways.
  const isSliver = size < 1e-8 || Math.abs(facing) < size * 0.3;
  if (facing >= 0 || isSliver) mesh.indices.push(a, b, c);
  if (facing < 0 || isSliver) mesh.indices.push(a, c, b);
};

/** Joins two rows of vertices; `closed` also links the last to the first. */
const addStrip = (mesh: Mesh, rowA: number[], rowB: number[], closed: boolean) => {
  const last = closed ? rowA.length : rowA.length - 1;
  for (let i = 0; i < last; i++) {
    const next = (i + 1) % rowA.length;
    addTriangle(mesh, rowA[i], rowA[next], rowB[next]);
    addTriangle(mesh, rowA[i], rowB[next], rowB[i]);
  }
};

const packMesh = ({ vertices, indices }: Mesh): PackedMesh => ({
  vertices: new Float32Array(vertices),
  indices: new Uint16Array(indices),
});

export { addStrip, addTriangle, addVertex, createMesh, packMesh, VERTEX_SIZE };
export type { Mesh, PackedMesh };
