import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, type JSX, type ReactNode } from 'react';

/** Where each piece flies in from: rotateX, rotateY, x, y, z. */
const ORIGINS = [
  [38, 32, -180, 120, -420],
  [30, -34, 180, 180, -520],
  [-28, 30, -140, 220, -600],
  [-34, -30, 160, 260, -460],
] as const;

type LockItemProps = {
  index: number;
  children: ReactNode;
  className?: string;
  /** How far the piece travels: 1 for large cards, less for small tiles. */
  reach?: number;
};

/** List item that flies in as a loose 3D piece and locks into its place in the
 *  grid while scrolling. The parent list sets the `perspective`. */
const LockItem = ({ index, children, className, reach = 1 }: LockItemProps): JSX.Element => {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.55'] });
  const column = index % ORIGINS.length;
  const from = ORIGINS[column].map((value) => (reduce ? 0 : value * reach));
  const range = [column * 0.05, 0.85 + column * 0.05];
  const rotateX = useTransform(scrollYProgress, range, [from[0], 0]);
  const rotateY = useTransform(scrollYProgress, range, [from[1], 0]);
  const x = useTransform(scrollYProgress, range, [from[2], 0]);
  const y = useTransform(scrollYProgress, range, [from[3], 0]);
  const z = useTransform(scrollYProgress, range, [from[4], 0]);

  return (
    <motion.li ref={ref} className={className} style={{ rotateX, rotateY, x, y, z }}>
      {children}
    </motion.li>
  );
};

export { LockItem };
