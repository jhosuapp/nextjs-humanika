import type { JSX, ReactNode } from 'react';

import styles from './stage-section.module.css';

type StageSectionProps = {
  children: ReactNode;
  id?: string;
  /** Pages alternate `plain` and `soft`, so consecutive sections read apart. */
  tone?: 'plain' | 'soft';
  className?: string;
};

/** Frame of every section: same width, same air, one of two backgrounds. */
const StageSection = ({ children, id, tone = 'plain', className = '' }: StageSectionProps): JSX.Element => (
  <section id={id} className={`${styles.section} ${className}`} data-tone={tone}>
    <div className={styles.inner}>{children}</div>
  </section>
);

export { StageSection };
