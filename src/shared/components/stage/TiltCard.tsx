import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import type { JSX, PointerEvent, ReactNode } from 'react';

type TiltCardProps = {
  children: ReactNode;
  className?: string;
  /** Max tilt in degrees. */
  max?: number;
};

const SPRING = { stiffness: 140, damping: 18, mass: 0.6 };

/** Tilts in 3D towards the pointer (mouse only) and settles back on leave. */
const TiltCard = ({ children, className, max = 9 }: TiltCardProps): JSX.Element => {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-max, max]), SPRING);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [max, -max]), SPRING);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </motion.div>
  );
};

export { TiltCard };
