import type { Detail, LetterName } from './letterforms';
import { packMesh, type PackedMesh } from './mesh';

type Order = { letter: LetterName; detail: Detail };

const keyOf = ({ letter, detail }: Order) => `${letter}-${detail}`;

/** Models built during this visit: the next scene finds them ready. */
const models = new Map<string, Promise<PackedMesh>>();
const waiting = new Map<string, { order: Order; deliver: (mesh: PackedMesh) => void }>();
let worker: Worker | null = null;

const deliver = (order: Order, mesh: PackedMesh) => {
  waiting.get(keyOf(order))?.deliver(mesh);
  waiting.delete(keyOf(order));
};

const stopWorker = () => {
  worker?.terminate();
  worker = null;
};

/** Where workers are not allowed: here, one letter at a time. */
const buildHere = async () => {
  stopWorker();
  const { buildLetter } = await import('./build-letter');
  for (const { order } of waiting.values()) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (waiting.has(keyOf(order))) deliver(order, packMesh(buildLetter(order.letter, order.detail)));
  }
};

const startWorker = () => {
  const started = new Worker(new URL('./letters.worker.ts', import.meta.url));
  started.onmessage = ({ data }: MessageEvent<Order & { mesh: PackedMesh }>) => {
    deliver(data, data.mesh);
    if (!waiting.size) stopWorker();
  };
  started.onerror = buildHere;
  return started;
};

const order = (request: Order) =>
  new Promise<PackedMesh>((resolve) => {
    waiting.set(keyOf(request), { order: request, deliver: resolve });
    try {
      worker ??= startWorker();
      worker.postMessage(request);
    } catch {
      buildHere();
    }
  });

/** 3D models of the letters, built once per visit in a worker. */
const loadLetters = async (letters: LetterName[], detail: Detail) => {
  const loading = letters.map(async (letter) => {
    const request = { letter, detail };
    const key = keyOf(request);
    if (!models.has(key)) models.set(key, order(request));
    return [letter, await models.get(key)!] as const;
  });
  return new Map(await Promise.all(loading));
};

export { loadLetters };
