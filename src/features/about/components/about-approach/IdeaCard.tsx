import { motion, useInView, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { useRef, type JSX } from 'react';

import { Reveal } from '@/src/shared/components/motion/Reveal';
import { DepthLayer } from '@/src/shared/components/stage/DepthLayer';
import { useScrollRipple } from '@/src/shared/components/stage/useScrollRipple';
import { accentText } from '@/src/shared/helpers/accent-text';
import { REVEAL } from '@/src/shared/helpers/motion-variants';
import { imageVariants, planeVariants, type Side } from '@/src/shared/motion/photo-open.motion';

import styles from './about-approach.module.css';

type Idea = { title: string; text: string; alt: string };

type IdeaCardProps = {
  idea: Idea;
  /** Name of the photo and of its depth map. */
  photo: string;
  side: Side;
};

/** One idea: a photo that opens from its centre and gains depth under the
 *  pointer, with the text always in view. */
const IdeaCard = ({ idea, photo, side }: IdeaCardProps): JSX.Element => {
  const cardRef = useRef<HTMLLIElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(cardRef, { once: REVEAL.once, amount: 0.25 });
  const pose = inView || reduce ? 'visible' : 'hidden';

  useScrollRipple(cardRef, mediaRef);

  return (
    <li ref={cardRef} className={styles.card}>
      <div ref={mediaRef} className={styles.media}>
        <motion.div
          className={styles.plane}
          custom={side}
          variants={planeVariants}
          initial="hidden"
          animate={pose}
        >
          <motion.div className={styles.zoom} variants={imageVariants}>
            <Image
              src={`/images/products/${photo}.webp`}
              alt={idea.alt}
              fill
              sizes="(max-width: 767px) 90vw, 27rem"
              className={styles.photo}
            />
            <DepthLayer src={`/images/depth/${photo}.webp`} card={cardRef} />
          </motion.div>
        </motion.div>
      </div>
      <Reveal className={styles.copy}>
        <h3 className={styles.title}>{accentText(idea.title)}</h3>
        <p className={styles.text}>{idea.text}</p>
      </Reveal>
    </li>
  );
};

export { IdeaCard };
export type { Idea };
