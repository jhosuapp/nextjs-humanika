import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, type JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { homeStaticData, type AudienceTabStatic } from '@/src/features/home/data/home-content';
import { MotionTabs, type Tab } from '@/src/shared/components/motion/MotionTabs';
import { SwapBlock, SwapMedia, SwapTitle } from '@/src/shared/components/motion/Swap';
import { ParallaxImage } from '@/src/shared/components/stage/ParallaxImage';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';
import { StageSection } from '@/src/shared/components/stage/StageSection';

import styles from './audience-tabs-section.module.css';

type TabKey = AudienceTabStatic['key'];
type PanelProps = { t: ITranslations; tab: AudienceTabStatic };

const Panel = ({ t, tab }: PanelProps): JSX.Element => {
  const copy = `audience.${tab.key}`;
  const bullets = t(`${copy}.bullets`, { returnObjects: true }) as string[];

  return (
    <article className={styles.panel}>
      <div className={styles.copy}>
        <SwapTitle className={styles.title}>{t(`${copy}.title`) as string}</SwapTitle>
        <SwapBlock as="p" order={2} className={styles.text}>
          {t(`${copy}.description`) as string}
        </SwapBlock>
        <ul className={styles.bullets}>
          {bullets.map((bullet, index) => (
            <SwapBlock as="li" key={bullet} order={3 + index} className={styles.bullet}>
              {bullet}
            </SwapBlock>
          ))}
        </ul>
        <SwapBlock as="p" order={3 + bullets.length} className={styles.channels}>
          <b>{t('audience.availableOn') as string}</b> {t(`${copy}.channels`) as string}
        </SwapBlock>
      </div>
      <SwapMedia className={styles.media}>
        <ParallaxImage
          src={tab.image}
          alt={t(`${copy}.label`) as string}
          sizes="(max-width: 1023px) 85vw, 38rem"
          className={styles.photo}
        />
      </SwapMedia>
    </article>
  );
};

/** Five areas in tabs. The panel lies back and stands up while it scrolls in. */
const AudienceTabsSection = ({ t }: { t: ITranslations }): JSX.Element => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.9, 1]);

  const tabs: ReadonlyArray<Tab<TabKey>> = homeStaticData.audience.tabs.map((tab) => ({
    key: tab.key,
    label: t(`audience.${tab.key}.label`) as string,
    content: <Panel t={t} tab={tab} />,
  }));

  return (
    <StageSection id="solutions" tone="soft">
      <StageHeader
        layout="split"
        title={`*${t('audience.title_strong')}* ${t('audience.title')}`}
        description={t('audience.description') as string}
      />
      <div ref={ref}>
        <motion.div style={{ rotateX, scale, transformPerspective: 1400, transformOrigin: '50% 0%' }}>
          <MotionTabs<TabKey>
            tabs={tabs}
            layoutId="audience-tab-indicator"
            className={styles.tabs}
            panelClassName={styles.frame}
          />
        </motion.div>
      </div>
    </StageSection>
  );
};

export { AudienceTabsSection };
