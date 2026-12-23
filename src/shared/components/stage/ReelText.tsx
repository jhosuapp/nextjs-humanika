import { useSyncExternalStore, type CSSProperties, type JSX } from 'react';

import styles from './reel-text.module.css';

type ReelTextProps = {
  text: string;
  /** Reels are settled (true) or wound up over their mask (false). */
  isShown: boolean;
};

const noopSubscribe = () => () => {};
/** Copies of each letter that go by before it settles. */
const COPIES = [0, 1, 2, 3];
/** Uneven start, so the reels do not stop in line. */
const jitter = (index: number) => (index * 37) % 5;

/**
 * Title of lusion.co's project list: every letter is a reel that spins down
 * and stops, and on hover of the closest `[data-roll]` the letters move aside,
 * last one first, to let the arrow in. The server HTML keeps the plain text.
 */
const ReelText = ({ text, isShown }: ReelTextProps): JSX.Element => {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!isClient) return <span className={styles.name}>{text}</span>;

  return (
    <span
      className={styles.name}
      data-shown={isShown}
      style={{ '--count': text.length } as CSSProperties}
    >
      <span className="sr-only">{text}</span>
      {[...text].map((letter, i) =>
        letter === ' ' ? (
          <span key={i} className={styles.space} aria-hidden="true" />
        ) : (
          <span
            key={i}
            className={styles.letter}
            aria-hidden="true"
            style={{ '--i': i, '--jitter': jitter(i) } as CSSProperties}
          >
            <span className={styles.reel}>
              {COPIES.map((copy) => (
                <span key={copy}>{letter}</span>
              ))}
            </span>
          </span>
        ),
      )}
    </span>
  );
};

export { ReelText };
