type Detail = 'fine' | 'light';

/** Capsule: x and y of both ends, and radius. */
type Bone = [ax: number, ay: number, bx: number, by: number, radius: number];

type LetterForm = {
  /** Rough volume of the letter: what physics, shadows and reflections use. */
  bones: [Bone, Bone, Bone];
  /** Reads the same when turned half way around any axis. */
  isSymmetric: boolean;
};

/** Every "H" on stage. Their 3D models are in `build-letter.ts`. */
const LETTERS = {
  logo: {
    bones: [[-0.746, -0.72, -0.746, 0.72, 0.28], [0.746, -0.72, 0.746, 0.72, 0.28], [-0.5, 0, 0.5, 0, 0.24]],
    isSymmetric: true,
  },
  pin: {
    bones: [[-0.7, -0.7, -0.7, 0.7, 0.3], [0.7, -0.7, 0.7, 0.7, 0.3], [-0.5, 0, 0.5, 0, 0.26]],
    isSymmetric: true,
  },
  caprasimo: {
    bones: [[-0.6, -0.72, -0.6, 0.72, 0.32], [0.6, -0.72, 0.6, 0.72, 0.32], [-0.4, 0, 0.4, 0, 0.24]],
    isSymmetric: true,
  },
  pacifico: {
    bones: [[-0.55, -0.82, -0.4, 0.62, 0.17], [0.36, -0.6, 0.62, 0.74, 0.2], [-0.76, -0.14, 0.2, 0, 0.14]],
    isSymmetric: false,
  },
  playfair: {
    bones: [[-0.62, -0.78, -0.62, 0.78, 0.24], [0.62, -0.78, 0.62, 0.78, 0.24], [-0.4, 0, 0.4, 0, 0.14]],
    isSymmetric: true,
  },
  bagel: {
    bones: [[-0.5, -0.66, -0.5, 0.66, 0.34], [0.5, -0.66, 0.5, 0.66, 0.34], [-0.3, 0, 0.3, 0, 0.28]],
    isSymmetric: true,
  },
  cinzel: {
    bones: [[-0.45, -0.72, -0.42, 0.5, 0.19], [0.45, -0.42, 0.5, 0.76, 0.19], [-0.3, 0.05, 0.3, 0.05, 0.1]],
    isSymmetric: false,
  },
  shrikhand: {
    bones: [[-0.8, -0.72, -0.4, 0.72, 0.32], [0.45, -0.72, 0.85, 0.72, 0.32], [-0.4, 0, 0.5, 0, 0.26]],
    isSymmetric: false,
  },
  berkshire: {
    bones: [[-0.27, -0.66, -0.27, 0.5, 0.17], [0.36, -0.58, 0.36, 0.72, 0.17], [-0.58, 0.04, 0.62, -0.03, 0.08]],
    isSymmetric: false,
  },
  lobster: {
    bones: [[-0.46, -0.8, -0.1, 0.78, 0.18], [0.34, -0.8, 0.69, 0.8, 0.18], [-0.2, 0.1, 0.45, 0.1, 0.1]],
    isSymmetric: false,
  },
  rye: {
    bones: [[-0.53, -0.76, -0.53, 0.76, 0.24], [0.53, -0.76, 0.53, 0.76, 0.24], [-0.3, 0, 0.3, 0, 0.1]],
    isSymmetric: true,
  },
} satisfies Record<string, LetterForm>;

type LetterName = keyof typeof LETTERS;

export { LETTERS };
export type { Bone, Detail, LetterForm, LetterName };
