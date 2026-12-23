import { useSyncExternalStore, type CSSProperties, type JSX } from 'react';

import styles from './roll-text.module.css';

type RollTextProps = {
  text: string;
  /** Letters are up (true) or waiting below their mask (false). */
  isShown: boolean;
};

const noopSubscribe = () => () => {};

/**
 * Letters that roll up one after another, and roll again when the closest
 * `[data-roll]` ancestor is hovered. The server HTML keeps the plain text; it
 * is split into letters in the browser only.
 */
const RollText = ({ text, isShown }: RollTextProps): JSX.Element => {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!isClient) return <span className={styles.name}>{text}</span>;

  const words = text.split(' ');
  const starts = words.map((_, i) => words.slice(0, i).join(' ').length + (i ? 1 : 0));

  return (
    <span className={styles.name} data-shown={isShown}>
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <span key={`${word}-${w}`} aria-hidden="true">
          <span className={styles.word}>
            {[...word].map((letter, i) => (
              <span
                key={i}
                className={styles.letter}
                style={{ '--i': starts[w] + i } as CSSProperties}
              >
                <span data-letter={letter}>{letter}</span>
              </span>
            ))}
          </span>
          {w < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
};

export { RollText };
