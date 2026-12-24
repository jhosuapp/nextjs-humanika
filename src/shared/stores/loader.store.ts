import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface LoaderState {
  /** False only while the first-load intro covers the page. */
  isReady: boolean;
  /** The page is still and in full view: no intro and no change of page. */
  isOpen: boolean;
  setReady: () => void;
  setOpen: (isOpen: boolean) => void;
}

/**
 * Where the "H" curtain of <PageTransition> is.
 *  - `isReady` is set once per visit, right before the window opens. Page heroes
 *    wait for it, so their entrance is not wasted behind the intro.
 *  - `isOpen` changes with every page. What can wait and costs something (video,
 *    endless animations) starts then: phones need every frame for the curtain.
 */
export const useLoaderStore = create<LoaderState>()(
  devtools(
    (set) => ({
      isReady: false,
      isOpen: false,
      setReady: () => set({ isReady: true }, false, "setReady"),
      setOpen: (isOpen) => set({ isOpen }, false, "setOpen"),
    }),
    { name: "loader-store" },
  ),
);
