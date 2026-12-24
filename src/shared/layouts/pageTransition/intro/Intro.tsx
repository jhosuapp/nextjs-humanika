import type { CSSProperties, JSX, RefObject } from 'react';

import { UNITS } from './intro-timeline';
import { PIECES, centerAt, composeWaitStyles, em, type Piece } from './intro-tracks';
import { LIGHT_PICTURE } from './light-picture';
import styles from './intro.module.css';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

/** A piece in the middle of the screen, until its track moves it. */
const box = (piece: Piece): CSSProperties => ({
  width: em(piece.width),
  height: em(piece.height),
  transform: centerAt(0, 0, piece),
});

const EMPTY: CSSProperties = { ...box(PIECES.flat), transform: 'scaleX(0)' };

/** Only the server needs it: the browser keeps the one that came in the HTML. */
const waitStyles = typeof window === 'undefined' ? composeWaitStyles() : '';

type IntroProps = { ref: RefObject<HTMLDivElement | null> };

/**
 * First load: a bar fills up while a counter runs 000 → 100 (reference: the
 * preloader of lusion.co), and folds into the "H". From there on the letter
 * belongs to <CurtainWindow>. Every `data-part` moves by itself from the first
 * paint; `playIntro` tells them when the page has loaded.
 */
const Intro = ({ ref }: IntroProps): JSX.Element => (
  <div ref={ref} className={styles.intro}>
    <style suppressHydrationWarning dangerouslySetInnerHTML={{ __html: waitStyles }} />
    {/* eslint-disable-next-line @next/next/no-img-element -- a few inline bytes, nothing to optimize */}
    <img src={LIGHT_PICTURE} alt="" className={styles.light} data-part="light" />

    <div className={styles.mark}>
      <div className={styles.flat} data-part="flat">
        <span className={styles.track} style={box(PIECES.flat)} />
        <span className={styles.fill} style={EMPTY} data-part="fill" />
      </div>
      <div className={styles.letter} data-part="letter">
        <span style={box(PIECES.stem)} data-part="stem" />
        <span style={box(PIECES.bar)} data-part="bar" />
        <span style={box(PIECES.stem)} data-part="opposite" />
      </div>
    </div>

    <div className={styles.counter}>
      {UNITS.map((unit) => (
        <span key={unit} className={styles.wheel}>
          <span className={styles.leave} data-part={`leave-${unit}`}>
            <span className={styles.strip} data-part={`figure-${unit}`}>
              {DIGITS.map((digit, index) => (
                <span key={index} data-digit={digit} />
              ))}
            </span>
          </span>
        </span>
      ))}
    </div>
  </div>
);

export { Intro };
