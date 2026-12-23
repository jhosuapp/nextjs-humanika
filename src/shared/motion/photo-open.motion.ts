import type { Variants } from 'framer-motion';

import { EASE_ENTER } from '@/src/shared/helpers/motion-variants';

/** Column inside the row: the photo arrives from the centre of the row. */
type Side = -1 | 0 | 1;

const RESET = { duration: 0 };

/** Mask of a photo that opens from its centre, a little tilted. */
const planeVariants: Variants = {
  hidden: (side: Side) => ({
    clipPath: 'inset(15% 15% 15% 15% round 20px)',
    x: `${side * -16}%`,
    rotate: side * 2.9,
    transition: RESET,
  }),
  visible: {
    clipPath: 'inset(0% 0% 0% 0% round 20px)',
    x: '0%',
    rotate: 0,
    transition: { duration: 1.5, ease: EASE_ENTER },
  },
};

/** The picture inside the mask settles from a closer view. */
const imageVariants: Variants = {
  hidden: { scale: 1.33, transition: RESET },
  visible: { scale: 1, transition: { duration: 1.5, ease: EASE_ENTER } },
};

export { imageVariants, planeVariants };
export type { Side };
