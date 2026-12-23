import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useRef, useState, type JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { DURATION, EASE } from '@/src/shared/helpers/motion-variants';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';

import styles from './about-method.module.css';

type StepCopy = { title: string; text: string };

type AboutMethodProps = { t: ITranslations; icons: IconDefinition[] };

/** Four stages next to a pinned prism that turns one face per stage. */
const AboutMethod = ({ t, icons }: AboutMethodProps): JSX.Element => {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const rotateY = useSpring(0, { stiffness: 60, damping: 16 });
  const steps = t('sections.method.items', { returnObjects: true }) as StepCopy[];

  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start center', 'end center'] });
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const next = Math.max(0, Math.min(steps.length - 1, Math.floor(value * steps.length)));
    setActive(next);
    if (reduce) rotateY.jump(next * -90);
    else rotateY.set(next * -90);
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-16, 10]);

  return (
    <section id="method" className={styles.section}>
      <div className={styles.inner}>
        <StageHeader
          eyebrow={t('sections.method.eyebrow') as string}
          title={t('sections.method.title') as string}
          description={t('sections.method.description') as string}
        />
        <div className={styles.columns}>
          <div className={styles.pin} aria-hidden="true">
            <motion.div className={styles.prism} style={{ rotateX, rotateY }}>
              {steps.map((step, index) => (
                <span key={step.title} className={styles.face} data-face={index}>
                  <FontAwesomeIcon icon={icons[index]} />
                  <b>{index + 1}</b>
                </span>
              ))}
            </motion.div>
          </div>
          <ol ref={listRef} className={styles.steps}>
            {steps.map((step, index) => (
              <motion.li
                key={step.title}
                className={styles.step}
                initial={false}
                animate={{ opacity: reduce || index === active ? 1 : 0.42 }}
                transition={{ duration: DURATION.fast, ease: EASE }}
              >
                <span className={styles.number} aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className={styles.title}>{step.title}</h3>
                <p className={styles.text}>{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export { AboutMethod };
