import { motion, useTransform } from 'framer-motion';
import type { JSX } from 'react';

import { clamp01, fillPath, foldPath, letterPath } from './h-window';
import type { CurtainValues } from './usePageCurtain';

type EchoProps = Pick<CurtainValues, 'echo'> & { delay: number };

/** Outline of the letter that grows and fades when the "H" locks. */
const Echo = ({ echo, delay }: EchoProps): JSX.Element => {
  const progress = useTransform(echo, (value) => clamp01((value - delay) / (1 - delay)));
  const d = useTransform(progress, (value) => letterPath(value * 0.42, { turn: 0 }));
  const strokeOpacity = useTransform(progress, (value) => (value > 0 ? 0.7 * (1 - value) ** 2 : 0));
  return <motion.path d={d} fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity={strokeOpacity} />;
};

/** First load: the bar fills up, folds into the "H" and sends out two echoes.
 *  From there on the letter belongs to <CurtainWindow>. */
const IntroMark = ({ fill, fold, open, echo }: CurtainValues): JSX.Element => {
  const filled = useTransform(fill, fillPath);
  const folded = useTransform(fold, foldPath);
  const trackOpacity = useTransform(fold, (value) => (value > 0 ? 0 : 0.28));
  const fillOpacity = useTransform(fold, (value) => (value > 0 ? 0 : 1));
  const foldOpacity = useTransform([fold, open], ([value, opened]: number[]) =>
    value > 0 && opened < 0 ? 1 : 0,
  );

  return (
    <g fill="#ffffff">
      <motion.path d={fillPath(1)} fillOpacity={trackOpacity} />
      <motion.path d={filled} fillOpacity={fillOpacity} />
      <motion.path d={folded} fillOpacity={foldOpacity} />
      <Echo echo={echo} delay={0} />
      <Echo echo={echo} delay={0.16} />
    </g>
  );
};

export { IntroMark };
