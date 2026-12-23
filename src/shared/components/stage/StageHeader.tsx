import type { JSX } from 'react';

import { Reveal } from '@/src/shared/components/motion/Reveal';
import { RiseTitle } from '@/src/shared/components/motion/RiseTitle';

import styles from './stage-header.module.css';

type StageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  className?: string;
};

/** Large left-aligned section head of the redesigned pages. */
const StageHeader = ({ eyebrow, title, description, className = '' }: StageHeaderProps): JSX.Element => (
  <header className={`${styles.header} ${className}`}>
    <Reveal>
      <p className={styles.eyebrow}>{eyebrow}</p>
    </Reveal>
    <RiseTitle className={styles.title}>{title}</RiseTitle>
    <Reveal>
      <p className={styles.description}>{description}</p>
    </Reveal>
  </header>
);

export { StageHeader };
