import { motion, type MotionValue } from 'framer-motion';
import type { JSX } from 'react';

import styles from './drag-cursor.module.css';

type DragCursorProps = {
  /** Position on the screen, in pixels. */
  x: MotionValue<number>;
  y: MotionValue<number>;
  text: string;
  isActive: boolean;
  isPressed: boolean;
};

/** Round "Drag" sign that follows the mouse (same as 150%'s carousels). */
const DragCursor = ({ x, y, text, isActive, isPressed }: DragCursorProps): JSX.Element => (
  <motion.div className={styles.follower} style={{ x, y }} aria-hidden="true">
    <motion.span
      className={styles.sign}
      initial={false}
      animate={{ scale: isActive ? (isPressed ? 0.82 : 1) : 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
    >
      {text}
    </motion.span>
  </motion.div>
);

export { DragCursor };
