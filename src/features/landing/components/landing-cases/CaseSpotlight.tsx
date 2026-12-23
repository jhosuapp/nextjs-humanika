import { faArrowRightLong, faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Image from 'next/image';
import type { JSX } from 'react';

import { CustomLink } from '@/src/shared/components/custom-link/CustomLink';
import { Reveal } from '@/src/shared/components/motion/Reveal';
import { DepthLayer } from '@/src/shared/components/stage/DepthLayer';
import { accentText } from '@/src/shared/helpers/accent-text';

import styles from './landing-cases.module.css';

type CaseCopy = {
  meta: string;
  title: string;
  text: string;
  alt: string;
  /** Only read when the case is shown alone. */
  points?: string[];
  cta?: string;
};

type CaseSpotlightProps = { slug: string; photo: string; copy: CaseCopy };

/** One case on its own: photo on one side, what was done on the other. */
const CaseSpotlight = ({ slug, photo, copy }: CaseSpotlightProps): JSX.Element => (
  <Reveal>
    <CustomLink to={`/casos-de-exito/${slug}`} className={styles.spotlight}>
      <span className={styles.media}>
        <Image
          src={`/images/products/${photo}.webp`}
          alt={copy.alt}
          fill
          sizes="(max-width: 1023px) 90vw, 40rem"
          className={styles.photo}
        />
        <DepthLayer src={`/images/depth/${photo}.webp`} />
      </span>
      <div className={styles.copy}>
        <p className={styles.meta}>{copy.meta}</p>
        <h3 className={styles.title}>{accentText(copy.title)}</h3>
        <p className={styles.text}>{copy.text}</p>
        <ul className={styles.points}>
          {copy.points?.map((point) => (
            <li key={point}>
              <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
        <span className={styles.more}>
          {copy.cta}
          <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
        </span>
      </div>
    </CustomLink>
  </Reveal>
);

export { CaseSpotlight };
export type { CaseCopy };
