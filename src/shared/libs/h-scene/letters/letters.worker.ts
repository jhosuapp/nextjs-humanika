import { buildLetter } from './build-letter';
import type { Detail, LetterName } from './letterforms';
import { packMesh } from './mesh';

/** Models the letters away from the page, which stays free meanwhile. */
self.onmessage = ({ data }: MessageEvent<{ letter: LetterName; detail: Detail }>) => {
  const mesh = packMesh(buildLetter(data.letter, data.detail));
  self.postMessage({ ...data, mesh }, { transfer: [mesh.vertices.buffer, mesh.indices.buffer] });
};
