import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef, type JSX } from 'react';

import styles from './big-groups.module.css';

type Group = { title: string; items: string[] };

type ItemProps = { label: string; index: number; total: number; progress: MotionValue<number> };

const Item = ({ label, index, total, progress }: ItemProps): JSX.Element => {
  const reduce = useReducedMotion();
  const start = (index / total) * 0.7;
  const range = [start, start + 0.3];
  const rotateX = useTransform(progress, range, reduce ? [0, 0] : [-82, 0]);
  const opacity = useTransform(progress, range, reduce ? [1, 1] : [0.12, 1]);
  return (
    <motion.li
      className={styles.item}
      style={{ rotateX, opacity, transformPerspective: 700, transformOrigin: '50% 0%' }}
    >
      {label}
    </motion.li>
  );
};

const Row = ({ group }: { group: Group }): JSX.Element => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'end 0.62'] });
  return (
    <div ref={ref} className={styles.row}>
      <h3 className={styles.title}>{group.title}</h3>
      <ul className={styles.items}>
        {group.items.map((item, index) => (
          <Item
            key={item}
            label={item}
            index={index}
            total={group.items.length}
            progress={scrollYProgress}
          />
        ))}
      </ul>
    </div>
  );
};

/** Named groups as big type; each name folds down into place on scroll. */
const BigGroups = ({ groups }: { groups: Group[] }): JSX.Element => (
  <div className={styles.groups}>
    {groups.map((group) => (
      <Row key={group.title} group={group} />
    ))}
  </div>
);

export { BigGroups };
export type { Group };
