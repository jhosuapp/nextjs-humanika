import { EASE_ENTER, HERO } from "@/src/shared/helpers/motion-variants";

import { PartialMotionVariants } from "../interfaces/motion.interface";

/**
 * Hero blocks are painted in place in the server HTML (good LCP, readable
 * without JS). The entrance is a keyframe replay that starts behind the page
 * curtain, so nobody sees the jump.
 */
export const HERO_REST = { opacity: 1, y: 0 };

/** Entrance (top → bottom) of the Nth block of a hero, 0-based. */
export const heroMotion = (order: number, isReady: boolean): PartialMotionVariants => ({
  initial: HERO_REST,
  animate: isReady
    ? {
        opacity: [0, 1],
        y: [HERO.y, 0],
        transition: {
          duration: HERO.duration,
          ease: EASE_ENTER,
          delay: HERO.delay + order * HERO.step,
        },
      }
    : HERO_REST,
});
