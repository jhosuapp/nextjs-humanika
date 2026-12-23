import { LETTERS, type LetterName } from '../letters/letterforms';
import { rotate, type Quat, type Vec3 } from '../math';
import type { Finish } from './finishes';

/** Everything the renderer needs to know about one letter. */
type PieceLook = {
  letter: LetterName;
  finish: Finish;
  p: Vec3;
  q: Quat;
  scale: number;
  color: Vec3;
  /** Colour the paint turns into, for the finishes that shift. */
  second: Vec3;
  /** Extra light, for the wave that follows a click. */
  glow: number;
  seed: number;
};

/** Texels per letter: 0 place · 1 turn · 2 colour · 3 finish · 4-9 bones ·
 *  10-11 neighbours · 12 reach, glow and seed · 13 second colour. */
const SLOTS = 14;
const MAX_NEIGHBOURS = 8;
const ROW = SLOTS * 4;

/**
 * Data texture shared by the vertex and fragment shaders. Each letter also
 * carries the list of its closest neighbours, far to near, and the distance at
 * which their influence has to be gone: that way letters can swap places in the
 * list without anything popping.
 */
const createPieceBuffer = (gl: WebGL2RenderingContext, capacity: number) => {
  const data = new Float32Array(capacity * ROW);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, SLOTS, capacity);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  const ranked: { row: number; gap: number }[] = [];

  const writeNeighbours = (pieces: PieceLook[], row: number, count: number) => {
    const { p, scale } = pieces[row];
    ranked.length = 0;
    pieces.forEach((other, i) => {
      if (i === row) return;
      const gap = Math.hypot(other.p[0] - p[0], other.p[1] - p[1], other.p[2] - p[2]);
      ranked.push({ row: i, gap });
    });
    ranked.sort((a, b) => a.gap - b.gap);
    const reach = Math.min(scale * 4.4, ranked[count]?.gap ?? Infinity);
    const near = ranked.slice(0, count).filter(({ gap }) => gap < reach);
    const at = row * ROW + 40;
    for (let i = 0; i < MAX_NEIGHBOURS; i++) data[at + i] = near[near.length - 1 - i]?.row ?? -1;
    data[row * ROW + 48] = reach;
  };

  const write = (pieces: PieceLook[], neighbours: number) => {
    pieces.forEach((piece, row) => {
      const { p, q, scale, color, second, finish } = piece;
      const at = row * ROW;
      data.set([p[0], p[1], p[2], scale, ...q, ...color, finish.rough], at);
      data.set([finish.coat, finish.metal, finish.glass, finish.grain], at + 12);
      LETTERS[piece.letter].bones.forEach(([ax, ay, bx, by, radius], i) => {
        const a = rotate([ax * scale, ay * scale, 0], q);
        const b = rotate([bx * scale, by * scale, 0], q);
        const bone = at + 16 + i * 8;
        data.set([a[0] + p[0], a[1] + p[1], a[2] + p[2], radius * scale], bone);
        data.set([b[0] + p[0], b[1] + p[1], b[2] + p[2], 0], bone + 4);
      });
      writeNeighbours(pieces, row, neighbours);
      data[at + 49] = piece.glow;
      data[at + 51] = piece.seed;
      data.set([...second, finish.shift], at + 52);
    });
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SLOTS, pieces.length, gl.RGBA, gl.FLOAT, data, 0);
  };

  return { texture, write, destroy: () => gl.deleteTexture(texture) };
};

export { createPieceBuffer, MAX_NEIGHBOURS };
export type { PieceLook };
