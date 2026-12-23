import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { motion, useReducedMotion, useTransform, type MotionValue } from 'framer-motion';
import type { JSX } from 'react';

import styles from './iso-tile.module.css';

type IsoTileProps = {
  icon: IconDefinition;
  /** 0→1: the plates start pressed together and lift apart. */
  progress: MotionValue<number>;
};

const LAYERS = [0, 1, 2, 3];

type PlateProps = { layer: number; progress: MotionValue<number>; icon?: IconDefinition };

const Plate = ({ layer, progress, icon }: PlateProps): JSX.Element => {
  const reduce = useReducedMotion();
  const z = useTransform(progress, [0, 1], reduce ? [layer * 46, layer * 46] : [layer * 6, layer * 58]);
  return (
    <motion.span className={styles.plate} data-layer={layer} style={{ z }}>
      {icon ? <FontAwesomeIcon icon={icon} /> : null}
    </motion.span>
  );
};

/** Isometric stack of plates with an icon on top. Decorative. */
const IsoTile = ({ icon, progress }: IsoTileProps): JSX.Element => {
  const reduce = useReducedMotion();
  const rotateZ = useTransform(progress, [0, 1], reduce ? [45, 45] : [20, 45]);

  return (
    <span className={styles.scene} aria-hidden="true">
      <motion.span className={styles.stack} style={{ rotateX: 56, rotateZ }}>
        {LAYERS.map((layer) => (
          <Plate
            key={layer}
            layer={layer}
            progress={progress}
            icon={layer === LAYERS.length - 1 ? icon : undefined}
          />
        ))}
      </motion.span>
    </span>
  );
};

export { IsoTile };
