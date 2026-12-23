import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightLong } from '@fortawesome/free-solid-svg-icons';
import type { JSX } from 'react';

import { CustomLink } from '@/src/shared/components/custom-link/CustomLink';

import { LockItem } from './LockItem';
import styles from './piece-cards.module.css';

type PieceCard = { title: string; text: string; icon: IconDefinition; href?: string | null };

type PieceCardsProps = {
  items: PieceCard[];
  /** Label of the cards that link somewhere. */
  moreLabel?: string;
};

/** Cards as loose 3D pieces that lock into an ordered grid (rows of 2 or 3). */
const PieceCards = ({ items, moreLabel }: PieceCardsProps): JSX.Element => (
  <ul className={styles.grid} data-columns={items.length % 3 ? 2 : 3}>
    {items.map(({ title, text, icon, href }, index) => {
      const body = (
        <>
          <span className={styles.icon} aria-hidden="true">
            <FontAwesomeIcon icon={icon} />
          </span>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.text}>{text}</p>
          {href ? (
            <span className={styles.more}>
              {moreLabel}
              <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
            </span>
          ) : null}
        </>
      );
      return (
        <LockItem key={title} index={index} className={styles.item}>
          {href ? (
            <CustomLink to={href} className={styles.card}>
              {body}
            </CustomLink>
          ) : (
            <div className={styles.card}>{body}</div>
          )}
        </LockItem>
      );
    })}
  </ul>
);

export { PieceCards };
export type { PieceCard };
