import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightLong } from '@fortawesome/free-solid-svg-icons';
import type { JSX } from 'react';

import type { RelatedLink } from '@/src/features/related/types/related.types';
import { CustomLink } from '@/src/shared/components/custom-link/CustomLink';
import { StaggerGroup, StaggerItem } from '@/src/shared/components/motion/StaggerGroup';

import styles from './related-links.module.css';

type RelatedLinksProps = { items: RelatedLink[] };

/** Slim cards to the pages of the other kinds (product, case or article). */
const RelatedLinks = ({ items }: RelatedLinksProps): JSX.Element => (
  <StaggerGroup as="ul" className={styles.list}>
    {items.map(({ href, image, imageAlt, meta, title }) => (
      <StaggerItem as="li" key={href} className={styles.item}>
        <CustomLink to={href} className={`${styles.link} gl-gradient-box gl-card`}>
          <span className={styles.photo}>
            <Image src={image} alt={imageAlt} fill sizes="9rem" className={styles.image} />
          </span>
          <span className={styles.copy}>
            <span className={styles.meta}>{meta}</span>
            <span className={styles.title}>{title}</span>
          </span>
          <FontAwesomeIcon icon={faArrowRightLong} className={styles.arrow} aria-hidden="true" />
        </CustomLink>
      </StaggerItem>
    ))}
  </StaggerGroup>
);

export { RelatedLinks };
