import { motion } from 'framer-motion';
import type { ElementType, JSX, ReactNode } from 'react';

import { useHeroMotion } from '@/src/shared/hooks/useHeroMotion';

type HeroItemProps = {
  children: ReactNode;
  /** Place in the cascade: 0 enters first. */
  order: number;
  as?: ElementType;
  className?: string;
  'aria-hidden'?: 'true';
};

/** One block of a page hero (text, buttons, media). Titles use <RiseTitle>. */
const HeroItem = ({ children, order, as = 'div', ...props }: HeroItemProps): JSX.Element => {
  const hero = useHeroMotion();
  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div;
  return (
    <MotionTag {...props} {...hero(order)}>
      {children}
    </MotionTag>
  );
};

export { HeroItem };
