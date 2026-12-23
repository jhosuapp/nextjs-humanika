import {
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import type { ElementType, ReactNode, Ref } from 'react';
import { useRef } from 'react';

import { REVEAL } from '@/src/shared/helpers/motion-variants';
import { revealVariants } from '@/src/shared/motion/reveal.motion';

type FadeInProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  delay?: number;
  y?: number;
  once?: boolean;
  amount?: number;
};

const FadeIn = ({
  children,
  className,
  as = 'div',
  delay = 0,
  y = REVEAL.y,
  once = REVEAL.once,
  amount = REVEAL.amount,
}: FadeInProps) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once, amount });
  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div;

  return (
    <MotionTag
      ref={ref as Ref<HTMLDivElement>}
      className={className}
      variants={revealVariants({ reduce: !!reduce, delay, y })}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
    >
      {children}
    </MotionTag>
  );
};

export { FadeIn };
