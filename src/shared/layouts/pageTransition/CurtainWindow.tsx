import { motion, useTransform, type MotionValue } from 'framer-motion';
import type { JSX } from 'react';

import { borderPath, clamp01, letterPath, windowPath } from './h-window';
import { LIGHT_AT_REST } from './intro/intro-tracks';
import styles from './page-transition.module.css';
import type { CurtainValues } from './usePageCurtain';

/** Degrees the light turns while the window opens. */
const LIGHT_OPENING = 60;

type EchoProps = { echo: MotionValue<number>; delay: number };

/** Outline of the letter that grows and fades when the "H" locks. */
const Echo = ({ echo, delay }: EchoProps): JSX.Element => {
  const progress = useTransform(echo, (value) => clamp01((value - delay) / (1 - delay)));
  const d = useTransform(progress, (value) => letterPath(value * 0.42, { turn: 0 }));
  const strokeOpacity = useTransform(progress, (value) => (value > 0 ? 0.7 * (1 - value) ** 2 : 0));
  return <motion.path d={d} fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity={strokeOpacity} />;
};

type CurtainWindowProps = Pick<CurtainValues, 'open' | 'echo'> & {
  /** The first load: the letter sends out two echoes when it locks. */
  hasEcho: boolean;
};

/** The curtain with the "H" cut out as a window to the page. It opens inside a
 *  white letter, so the page shows up from inside its strokes. */
const CurtainWindow = ({ open, echo, hasEcho }: CurtainWindowProps): JSX.Element => {
  // Closed for good while <Intro> plays: nothing to draw yet.
  const visibility = useTransform(open, (value) => (value < 0 ? 'hidden' : 'inherit'));
  const curtain = useTransform(open, (value) => windowPath(Math.max(0, value)));
  const border = useTransform(open, (value) => borderPath(Math.max(0, value)));
  const gradientTransform = useTransform(
    open,
    (value) => `rotate(${LIGHT_AT_REST + Math.max(0, value) * LIGHT_OPENING})`,
  );

  return (
    <motion.svg
      className={styles.svg}
      style={{ visibility }}
      viewBox="-500 -500 1000 1000"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <motion.linearGradient
          id="curtain"
          gradientUnits="userSpaceOnUse"
          x1="-460"
          y1="-300"
          x2="460"
          y2="300"
          gradientTransform={gradientTransform}
        >
          <stop offset="0" stopColor="var(--tertiary)" />
          <stop offset="0.38" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--fifth)" />
        </motion.linearGradient>
      </defs>
      <motion.path d={border} fill="#ffffff" fillRule="evenodd" />
      <motion.path d={curtain} fill="url(#curtain)" fillRule="evenodd" />
      {hasEcho ? (
        <>
          <Echo echo={echo} delay={0} />
          <Echo echo={echo} delay={0.16} />
        </>
      ) : null}
    </motion.svg>
  );
};

export { CurtainWindow };
