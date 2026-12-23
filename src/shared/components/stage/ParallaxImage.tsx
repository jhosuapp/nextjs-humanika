import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import { useRef, type JSX } from 'react';

import styles from './parallax-image.module.css';

type ParallaxImageProps = {
  src: string;
  alt: string;
  sizes: string;
  /** Owns the size and the corners of the frame. */
  className?: string;
};

/** Photo that drifts inside its frame, slower than the page. */
const ParallaxImage = ({ src, alt, sizes, className = '' }: ParallaxImageProps): JSX.Element => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-8%', '8%']);

  return (
    <div ref={ref} className={`${styles.frame} ${className}`}>
      <motion.div className={styles.drift} style={{ y }}>
        <Image src={src} alt={alt} fill sizes={sizes} className={styles.photo} />
      </motion.div>
    </div>
  );
};

export { ParallaxImage };
