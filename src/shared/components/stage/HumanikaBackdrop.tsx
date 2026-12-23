import { useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, type JSX } from 'react';

import styles from './humanika-backdrop.module.css';
import { HumanikaScene } from './HumanikaScene';

type HumanikaBackdropProps = { className?: string };

/** Loose 3D "H" pieces floating behind a hero, like the ones of /nosotros. They
 *  start to gather while the hero scrolls away. The parent must be positioned. */
const HumanikaBackdrop = ({ className = '' }: HumanikaBackdropProps): JSX.Element => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const gather = useTransform(scrollYProgress, [0, 1], reduce ? [0.12, 0.12] : [0.12, 0.4]);

  return (
    <div ref={ref} className={`${styles.backdrop} ${className}`} aria-hidden="true">
      <HumanikaScene formation="assemble" progress={gather} />
    </div>
  );
};

export { HumanikaBackdrop };
