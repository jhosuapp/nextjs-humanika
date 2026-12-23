import type { JSX } from 'react';

import { FACES } from './letter-faces';
import type { Tear } from './tear-letter';
import { useGlitchLoop } from './useGlitchLoop';

import styles from './glitch-letter.module.css';

/** Strips are windows this wide; on the right they end where the "u" begins. */
const WINDOW = { left: -24, right: 42 } as const;
const WIDTH = WINDOW.right - WINDOW.left;

type ShapeProps = { face: number; className: string; shift?: number };

const Shape = ({ face, className, shift = 0 }: ShapeProps): JSX.Element => {
  const { path, seat } = FACES[face];
  return <path className={className} d={path} transform={shift ? `translate(${shift} 0) ${seat}` : seat} />;
};

const TornLetter = ({ strips, sparks }: Tear): JSX.Element => (
  <>
    {strips.map(({ top, height, face, shift, echo }, index) => (
      <svg
        key={index}
        x={WINDOW.left}
        y={top}
        width={WIDTH}
        height={height}
        viewBox={`${WINDOW.left} ${top} ${WIDTH} ${height}`}
      >
        <Shape face={face} shift={shift - echo} className={styles.light} />
        <Shape face={face} shift={shift + echo} className={styles.deep} />
        <Shape face={face} shift={shift} className={styles.ink} />
      </svg>
    ))}
    {sparks.map(({ isDeep, ...box }, index) => (
      <rect key={index} className={isDeep ? styles.deep : styles.light} {...box} />
    ))}
  </>
);

/** "H" that never stays in the same typeface. Drawn over the "H" of the logo. */
const GlitchLetter = (): JSX.Element => {
  const { face, tear } = useGlitchLoop();
  return (
    <svg className={styles.letter} viewBox="0 0 40 42" aria-hidden="true" focusable="false">
      {tear ? <TornLetter {...tear} /> : <Shape face={face} className={styles.ink} />}
    </svg>
  );
};

export { GlitchLetter };
