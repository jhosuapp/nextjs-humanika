import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef, type JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { IsoTile } from '@/src/shared/components/stage/IsoTile';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';

import styles from './platform-capabilities.module.css';

type CardCopy = { title: string; text: string };

type CardProps = {
  copy: CardCopy;
  icon: IconDefinition;
  index: number;
  total: number;
  progress: MotionValue<number>;
};

const Card = ({ copy, icon, index, total, progress }: CardProps): JSX.Element => {
  const reduce = useReducedMotion();
  const enter = Math.max(0, (index - 1) / total);
  const settle = index / total;
  // Lifts its plates while arriving, then leans back as the next card covers it.
  const lift = useTransform(progress, [enter, settle + 0.06], [0, 1]);
  const scale = useTransform(progress, [settle, 1], reduce ? [1, 1] : [1, 1 - (total - 1 - index) * 0.035]);
  const rotateX = useTransform(
    progress,
    [settle, Math.min(1, settle + 1 / total)],
    reduce || index === total - 1 ? [0, 0] : [0, -7],
  );

  return (
    <li className={styles.slot}>
      <motion.article
        className={styles.card}
        data-tone={index % 3}
        style={{ scale, rotateX, transformPerspective: 1400, transformOrigin: '50% 0%' }}
      >
        <div className={styles.copy}>
          <h3 className={styles.title}>{copy.title}</h3>
          <p className={styles.text}>{copy.text}</p>
        </div>
        <div className={styles.visual}>
          <IsoTile icon={icon} progress={lift} />
        </div>
      </motion.article>
    </li>
  );
};

type PlatformCapabilitiesProps = { t: ITranslations; icons: IconDefinition[] };

/** Capabilities as a deck of large cards that pile up in 3D while scrolling. */
const PlatformCapabilities = ({ t, icons }: PlatformCapabilitiesProps): JSX.Element => {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const items = t('sections.capabilities.items', { returnObjects: true }) as CardCopy[];

  return (
    <section id="capabilities" className={styles.section}>
      <StageHeader
        className={styles.header}
        eyebrow={t('sections.capabilities.eyebrow') as string}
        title={t('sections.capabilities.title') as string}
        description={t('sections.capabilities.description') as string}
      />
      <ul ref={ref} className={styles.deck}>
        {items.map((copy, index) => (
          <Card
            key={copy.title}
            copy={copy}
            icon={icons[index]}
            index={index}
            total={items.length}
            progress={scrollYProgress}
          />
        ))}
      </ul>
    </section>
  );
};

export { PlatformCapabilities };
