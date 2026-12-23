import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface LoaderState {
  /** False only while the first-load intro covers the page. */
  isReady: boolean;
  setReady: () => void;
}

/**
 * Set once per visit by <PageTransition>, right before the "H" window
 * opens. Page heroes wait for it, so their entrance is not wasted behind the
 * intro. On later navigations it is already true.
 */
export const useLoaderStore = create<LoaderState>()(
  devtools(
    (set) => ({
      isReady: false,
      setReady: () => set({ isReady: true }, false, "setReady"),
    }),
    { name: "loader-store" },
  ),
);
