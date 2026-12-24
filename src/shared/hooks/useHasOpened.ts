import { useState } from 'react';

import { useLoaderStore } from '@/src/shared/stores/loader.store';

/**
 * True from the first moment the page is open, with the curtain out of the way.
 * For what can wait and costs something (video, endless animations): phones need
 * every frame while the curtain moves.
 */
const useHasOpened = (): boolean => {
  const isOpen = useLoaderStore((state) => state.isOpen);
  const [hasOpened, setHasOpened] = useState(false);
  // It stays true when the page leaves: nothing stops halfway.
  if (isOpen && !hasOpened) setHasOpened(true);
  return hasOpened || isOpen;
};

export { useHasOpened };
