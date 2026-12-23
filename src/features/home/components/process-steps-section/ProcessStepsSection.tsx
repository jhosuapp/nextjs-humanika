import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import Image from 'next/image';
import { useRef, useState, type JSX } from 'react';

import { homeStaticData } from '@/src/features/home/data/home-content';
import { RiseTitle } from '@/src/shared/components/motion/RiseTitle';
import { Text } from '@/src/shared/components/text/Text';
import { accentText } from '@/src/shared/helpers/accent-text';
import { revealDelay } from '@/src/shared/helpers/motion-variants';
import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';

import { ProcessStep } from './ProcessStep';
import styles from './process-steps-section.module.css';

type Props = { t: ITranslations };

const STEPS = homeStaticData.process.steps;
const LAST = STEPS.length - 1;

/** Four steps on a timeline that the scroll walks, forwards and backwards. */
const ProcessStepsSection = ({ t }: Props): JSX.Element => {
  const reduce = useReducedMotion();
  const wrapperRef = useRef<HTMLElement>(null);
  const [reached, setReached] = useState(-1);
  const visibleStep = reduce ? LAST : reached;

  const { scrollYProgress: entrance } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'start 0.1'],
  });
  const { scrollYProgress: passage } = useScroll({
    target: wrapperRef,
    offset: ['start 0.3', 'end 0.95'],
  });

  // The line rests a little at both ends, so the first and last step are read.
  const walk = useTransform(passage, [0.12, 0.85], [0, 1]);
  const line = useSpring(walk, { stiffness: 120, damping: 26 });
  const cometLeft = useTransform(line, [0, 1], ['12.5%', '87.5%']);
  const cometOpacity = useTransform(line, [0, 0.04, 0.94, 1], [0, 1, 1, 0]);
  const photoScale = useTransform(passage, [0, 1], [1.18, 1]);
  const rotateX = useTransform(entrance, [0, 1], [22, 0]);

  const update = () => {
    const isIn = passage.get() > 0.02;
    setReached(isIn ? Math.floor(line.get() * LAST + 0.06) : -1);
  };
  useMotionValueEvent(line, 'change', update);
  useMotionValueEvent(passage, 'change', update);

  return (
    <section
      id="process"
      ref={wrapperRef}
      className={styles.wrapper}
      aria-label={`${t('process.titleLead')}${t('process.titleAccent')}`}
    >
      <div className={styles.sticky}>
        <motion.div className={styles.photo} style={reduce ? undefined : { scale: photoScale }}>
          <Image
            className={styles.image}
            src="/images/bg-update.jpg"
            alt=""
            aria-hidden="true"
            width={1920}
            height={1220}
          />
        </motion.div>
        <motion.div
          className={`${styles.card} gl-gradient-box`}
          style={reduce ? undefined : { rotateX, transformPerspective: 1400, transformOrigin: '50% 100%' }}
        >
          <RiseTitle className={styles.title}>
            {accentText(`${t('process.titleLead')}*${t('process.titleAccent')}*`)}
          </RiseTitle>
          <div className={styles.track}>
            <div className={styles.lineRail} aria-hidden="true" />
            <motion.div
              className={styles.lineFill}
              aria-hidden="true"
              style={{ '--p': reduce ? 1 : line } as MotionStyle}
            />
            <motion.span
              className={styles.comet}
              aria-hidden="true"
              style={{ left: cometLeft, opacity: reduce ? 0 : cometOpacity }}
            />
            {STEPS.map((step, index) => (
              <ProcessStep
                key={step.id}
                index={index}
                active={index <= visibleStep}
                isCurrent={!reduce && index === visibleStep}
                icon={step.icon}
                label={t(`process.steps.${step.id}.label`) as string}
              />
            ))}
          </div>
        </motion.div>
        <div className={`${styles.card} ${styles.cardSecondary} gl-gradient-box`}>
          <Text
            tag="p"
            variant="description_small"
            color="muted"
            weight="semibold"
            delay={revealDelay(0)}
            className="text-center"
          >
            {t('process.description')}
          </Text>
        </div>
      </div>
    </section>
  );
};

export { ProcessStepsSection };
