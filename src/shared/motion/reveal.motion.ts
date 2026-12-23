import type { Variants } from "framer-motion";

import { REVEAL } from "@/src/shared/helpers/motion-variants";

import { PartialMotionVariants } from "../interfaces/motion.interface";

type RevealOptions = {
  reduce?: boolean;
  delay?: number;
  y?: number;
  duration?: number;
  /** Member of a collection: it also unfolds in 3D. */
  isCard?: boolean;
};

const PERSPECTIVE = 1200;

/** Scroll reveal as `hidden` / `visible` variants, from the `REVEAL` tokens. */
export const revealVariants = ({
  reduce = false,
  delay = 0,
  y = REVEAL.y,
  duration = REVEAL.duration,
  isCard = false,
}: RevealOptions = {}): Variants => {
  const transition = { duration, ease: REVEAL.ease, delay };
  if (reduce) {
    // Explicit rest: the HTML was served moved and tilted, and only values that
    // are named here get written over it.
    const still = { y: 0, rotateX: 0 };
    return { hidden: { opacity: 0, ...still }, visible: { opacity: 1, ...still, transition } };
  }
  if (!isCard) {
    return { hidden: { opacity: 0, y }, visible: { opacity: 1, y: 0, transition } };
  }
  return {
    hidden: { opacity: 0, y: y * 1.5, rotateX: REVEAL.tilt, transformPerspective: PERSPECTIVE },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition,
      // Drops the leftover perspective(), so no stacking context stays behind.
      transitionEnd: { transformPerspective: 0 },
    },
  };
};

/** The same reveal as motion props (initial / animate), for single elements. */
export const revealMotion = (delay = 0): PartialMotionVariants => {
  const { hidden, visible } = revealVariants({ delay });
  return { initial: hidden, animate: visible } as PartialMotionVariants;
};
