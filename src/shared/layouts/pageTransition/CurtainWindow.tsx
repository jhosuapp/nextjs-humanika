import { motion, useTransform } from 'framer-motion';
import type { JSX } from 'react';

import { windowPath } from './h-window';
import type { CurtainValues } from './usePageCurtain';

/** Bottom → top. The top one opens first and the white one follows it, so the
 *  page shows up from inside the strokes of a white letter. */
const LAYERS = [
  { fill: '#ffffff', lag: 0.12 },
  { fill: 'url(#curtain)', lag: 0 },
] as const;

type LayerProps = (typeof LAYERS)[number] & Pick<CurtainValues, 'open'>;

const Layer = ({ fill, lag, open }: LayerProps): JSX.Element => {
  const d = useTransform(open, (value) => windowPath(value, lag));
  return <motion.path d={d} fill={fill} fillRule="evenodd" />;
};

/** The curtain itself, with the "H" cut out as a window to the page. */
const CurtainWindow = ({ fill, fold, open }: CurtainValues): JSX.Element => {
  // The light travels across the gradient while the page loads and opens.
  const gradientTransform = useTransform(
    [fill, fold, open],
    ([loaded, folded, opened]: number[]) =>
      `rotate(${loaded * 70 + folded * 50 + Math.max(0, opened) * 60})`,
  );

  return (
    <>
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
      {LAYERS.map((layer) => (
        <Layer key={layer.fill} {...layer} open={open} />
      ))}
    </>
  );
};

export { CurtainWindow };
