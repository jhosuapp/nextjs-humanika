import type { JSX } from 'react';

import { RiseTitle } from '@/src/shared/components/motion/RiseTitle';

import styles from './split-title.module.css';

type SplitTitleProps = {
  text: string;
  /** Words (from the end) painted with the brand gradient. */
  accentWords?: number;
  /** Or an exact phrase of `text` to paint, anywhere in the title. */
  accent?: string;
  className?: string;
};

/** H1 of the redesigned pages: compact, with a phrase in the brand gradient. */
const SplitTitle = ({ text, accentWords = 0, accent, className = '' }: SplitTitleProps): JSX.Element => {
  const phrase = accent ?? (accentWords ? text.split(' ').slice(-accentWords).join(' ') : '');
  const at = phrase ? text.lastIndexOf(phrase) : -1;

  return (
    <RiseTitle as="h1" heroOrder={0} className={`${styles.title} ${className}`}>
      {at < 0 ? text : text.slice(0, at)}
      {at < 0 ? null : <span className="gl-degradete-text">{phrase}</span>}
      {at < 0 ? null : text.slice(at + phrase.length)}
    </RiseTitle>
  );
};

export { SplitTitle };
