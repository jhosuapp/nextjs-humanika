import { createDepthView, type DepthView } from './depth-view';

/**
 * Browsers keep about 16 WebGL contexts and drop the oldest one, which would
 * take the 3D scenes of the page with it. So every photo shares these few
 * views: the one that has been idle the longest moves to the hovered photo.
 */
const MAX_VIEWS = 3;
let views: DepthView[] = [];

type DepthPhoto = {
  move: (x: number, y: number) => void;
  leave: () => void;
  close: () => void;
  /** True once its view has moved to another photo. */
  isStale: () => boolean;
};

const takeView = (): DepthView | null => {
  views = views.filter((view) => !view.isLost);
  const free = views.find((view) => !view.layer);
  if (free) return free;
  if (views.length < MAX_VIEWS) {
    const view = createDepthView();
    if (view) views.push(view);
    return view;
  }
  return views.reduce((oldest, view) => (view.usedAt < oldest.usedAt ? view : oldest));
};

const loadImage = async (src: string): Promise<HTMLImageElement> => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

/** Loads the depth map and puts a view in `layer`. Resolves to `null` if the
 *  pointer already left (`isWanted`) or there is no WebGL2. */
const openDepthPhoto = async (
  layer: HTMLElement,
  photo: HTMLImageElement,
  depthSrc: string,
  isWanted: () => boolean,
): Promise<DepthPhoto | null> => {
  const [depth] = await Promise.all([loadImage(depthSrc), photo.decode()]);
  if (!isWanted()) return null;
  const view = takeView();
  if (!view) return null;
  view.load(layer, photo, depth);
  const isStale = () => view.layer !== layer;
  return {
    move: (x, y) => {
      if (!isStale()) view.move(x, y);
    },
    leave: () => {
      if (!isStale()) view.leave();
    },
    close: () => {
      if (!isStale()) view.release();
    },
    isStale,
  };
};

export { openDepthPhoto };
export type { DepthPhoto };
