import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightLong } from '@fortawesome/free-solid-svg-icons';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useEffect, useRef, useState, type JSX } from 'react';

import { EASE_ENTER, HERO } from '@/src/shared/helpers/motion-variants';
import { useLoaderStore } from '@/src/shared/stores/loader.store';
import { CustomLink } from '@/src/shared/components/custom-link/CustomLink';

import { RollText } from './RollText';
import styles from './roll-card.module.css';
import { useScrollRipple } from './useScrollRipple';

/** Column inside the row: the card arrives from the centre of the row. */
type Side = -1 | 0 | 1;

type RollCardProps = {
  href: string;
  image: string;
  imageAlt: string;
  /** Small line over the title. */
  meta: string;
  title: string;
  titleTag?: 'h2' | 'h3';
  side?: Side;
  /** `next/image` sizes. */
  sizes?: string;
  /** Wide card above the fold that fills its section. */
  isFeatured?: boolean;
};

const RESET = { duration: 0 };
/** The first card waits for the page curtain to open. */
const CURTAIN_MS = HERO.delay * 1000;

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

const imageVariants: Variants = {
  hidden: { scale: 1.33, transition: RESET },
  visible: { scale: 1, transition: { duration: 1.5, ease: EASE_ENTER } },
};

/**
 * Card modelled on lusion.co's project list (same recipe as 150%'s service
 * hub), used by the blog and the product catalog: the cover opens from a mask, bends with the scroll speed, and
 * the title rolls letter by letter on entrance and hover.
 */
const RollCard = ({
  href,
  image,
  imageAlt,
  meta,
  title,
  titleTag: Title = 'h2',
  side = 0,
  sizes = '(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 26rem',
  isFeatured = false,
}: RollCardProps): JSX.Element => {
  const cardRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const isReady = useLoaderStore((state) => state.isReady);
  const [isShown, setIsShown] = useState(true);

  useScrollRipple(cardRef, mediaRef);

  // Replays every time the card comes back on screen. It is visible in the
  // server HTML and only hidden once the browser knows it is off screen.
  useEffect(() => {
    const card = cardRef.current;
    if (!card || reduce || !isReady) return;
    let timer = 0;
    let isFirst = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry.isIntersecting) setIsShown(false);
        else if (isFirst) {
          setIsShown(false);
          timer = window.setTimeout(() => setIsShown(true), CURTAIN_MS);
        } else setIsShown(true);
        isFirst = false;
      },
      // Low: in a carousel the next card only peeks out.
      { threshold: 0.02 },
    );
    observer.observe(card);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [isReady, reduce]);

  return (
    <article ref={cardRef} className={styles.card} data-roll data-featured={isFeatured}>
      <CustomLink to={href} className={styles.link}>
        <div ref={mediaRef} className={styles.media}>
          <motion.div
            className={styles.plane}
            custom={side}
            variants={planeVariants}
            initial={false}
            animate={isShown ? 'visible' : 'hidden'}
          >
            <motion.div className={styles.zoom} variants={imageVariants}>
              <Image
                src={image}
                alt={imageAlt}
                fill
                priority={isFeatured}
                sizes={sizes}
                className={styles.image}
              />
            </motion.div>
          </motion.div>
        </div>
        <div className={styles.body}>
          <p className={styles.meta}>{meta}</p>
          <Title className={styles.title}>
            <FontAwesomeIcon icon={faArrowRightLong} className={styles.arrow} aria-hidden="true" />
            <RollText text={title} isShown={isShown} />
          </Title>
        </div>
      </CustomLink>
    </article>
  );
};

export { RollCard };
export type { Side };
