import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef, type JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';

import styles from './platform-governance.module.css';

type CardCopy = { title: string; text: string };

/** Where each card flies in from: rotateX, rotateY, x, y, z. */
const ORIGINS = [
  [38, 32, -180, 120, -420],
  [30, -34, 180, 180, -520],
  [-28, 30, -140, 220, -600],
  [-34, -30, 160, 260, -460],
] as const;

type CardProps = {
  copy: CardCopy;
  icon: IconDefinition;
  index: number;
  progress: MotionValue<number>;
};

const Card = ({ copy, icon, index, progress }: CardProps): JSX.Element => {
  const reduce = useReducedMotion();
  const from = reduce ? [0, 0, 0, 0, 0] : ORIGINS[index % ORIGINS.length];
  const range = [index * 0.06, 0.8 + index * 0.05];
  const rotateX = useTransform(progress, range, [from[0], 0]);
  const rotateY = useTransform(progress, range, [from[1], 0]);
  const x = useTransform(progress, range, [from[2], 0]);
  const y = useTransform(progress, range, [from[3], 0]);
  const z = useTransform(progress, range, [from[4], 0]);

  return (
    <motion.li className={styles.card} style={{ rotateX, rotateY, x, y, z }}>
      <span className={styles.icon} aria-hidden="true">
        <FontAwesomeIcon icon={icon} />
      </span>
      <h3 className={styles.title}>{copy.title}</h3>
      <p className={styles.text}>{copy.text}</p>
    </motion.li>
  );
};

type PlatformGovernanceProps = { t: ITranslations; icons: IconDefinition[] };

/** Governance rules: loose pieces in 3D that lock into an ordered grid. */
const PlatformGovernance = ({ t, icons }: PlatformGovernanceProps): JSX.Element => {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center 0.55'] });
  const items = t('sections.governance.items', { returnObjects: true }) as CardCopy[];

  return (
    <section id="governance" className={styles.section}>
      <div className={styles.inner}>
        <StageHeader
          eyebrow={t('sections.governance.eyebrow') as string}
          title={t('sections.governance.title') as string}
          description={t('sections.governance.description') as string}
        />
        <ul ref={ref} className={styles.grid}>
          {items.map((copy, index) => (
            <Card
              key={copy.title}
              copy={copy}
              icon={icons[index]}
              index={index}
              progress={scrollYProgress}
            />
          ))}
        </ul>
      </div>
    </section>
  );
};

export { PlatformGovernance };
