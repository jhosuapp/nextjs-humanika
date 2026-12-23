import type { JSX } from 'react';

import { Reveal } from '@/src/shared/components/motion/Reveal';
import { RiseTitle } from '@/src/shared/components/motion/RiseTitle';
import { accentText } from '@/src/shared/helpers/accent-text';

import styles from './stage-header.module.css';

type StageHeaderProps = {
  eyebrow?: string;
  /** Key words between asterisks get the brand gradient. */
  title: string;
  description: string;
  /** `split`: title on the left and description on the right, like the heroes. */
  layout?: 'stack' | 'split';
  className?: string;
};

/** Large left-aligned section head of the redesigned pages. */
const StageHeader = ({
  eyebrow,
  title,
  description,
  layout = 'stack',
  className = '',
}: StageHeaderProps): JSX.Element => (
  <header className={`${styles.header} ${className}`} data-layout={layout}>
    {eyebrow ? (
      <Reveal className={styles.top}>
        <p className={styles.eyebrow}>{eyebrow}</p>
      </Reveal>
    ) : null}
    <RiseTitle className={styles.title}>{accentText(title)}</RiseTitle>
    <Reveal className={styles.side}>
      <p className={styles.description}>{description}</p>
    </Reveal>
  </header>
);

export { StageHeader };
