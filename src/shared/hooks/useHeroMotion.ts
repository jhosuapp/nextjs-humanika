import { heroMotion } from '@/src/shared/motion/hero.motion';
import { useLoaderStore } from '@/src/shared/stores/loader.store';

/**
 * Motion props for the blocks of a page hero: `{...hero(0)}`, `{...hero(1)}`…
 * On the first load they wait for the "H" intro; on page changes they start
 * right away.
 */
const useHeroMotion = () => {
  const isReady = useLoaderStore((state) => state.isReady);
  return (order: number) => heroMotion(order, isReady);
};

export { useHeroMotion };
