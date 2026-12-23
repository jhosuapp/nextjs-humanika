import Image from 'next/image';

import {
  MotionTabs,
  type Tab,
} from '@/src/shared/components/motion/MotionTabs';
import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { homeStaticData } from '@/src/features/home/data/home-content';
import type { AudienceTabStatic } from '@/src/features/home/data/home-content';

import styles from './audience-tabs-section.module.css';
import { Container } from '../container/Container';
import { Text } from '@/src/shared/components/text/Text';
import { WrapperMotion } from '@/src/shared/components/wrapper-motion/WrapperMotion';
import { revealDelay } from '@/src/shared/helpers/motion-variants';

type Props = { t: ITranslations };
type TabKey = AudienceTabStatic['key'];

const AudienceTabsSection = ({ t }: Props) => {
  const { audience } = homeStaticData;

  const tabs: ReadonlyArray<Tab<TabKey>> = audience.tabs.map((tabItem) => {
    const bullets = t(`audience.${tabItem.key}.bullets`, { returnObjects: true }) as string[];

    return {
      key: tabItem.key,
      label: t(`audience.${tabItem.key}.label`) as string,
      content: (
        <article className={`${styles.panel} gl-gradient-box`}>
          <div className={styles.panelText}>
            <Text 
              tag="p" 
              variant="description_xs" 
              color="secondary"
              delay={0.1}
            >
              <strong className='gl-degradete-text font-semibold'>{t(`audience.${tabItem.key}.label`)}</strong>
            </Text>
            <Text 
              tag="h3" 
              variant="subtitle_small" 
              color="secondary"
              delay={0.2}
            >
              {t(`audience.${tabItem.key}.title`)}
            </Text>
            <Text 
              tag="p" 
              variant="description" 
              color="muted"
              delay={0.3}
            >
              {t(`audience.${tabItem.key}.description`)}
            </Text>
            <ul className={styles.bullets}>
              {bullets.map((bullet, index) => (
                <li key={bullet}>
                  <WrapperMotion
                    delay={0.4 + index * 0.1}
                    classNameSecondary={styles.bullet}
                  >
                    {bullet}
                  </WrapperMotion>
                </li>
              ))}
            </ul>
            <WrapperMotion delay={0.5}>
              <p className={styles.availability}>
                <span className={styles.availabilityLabel}>
                  {t('audience.availableOn')}
                </span>{' '}
                {t(`audience.${tabItem.key}.channels`)}
              </p>
            </WrapperMotion>
          </div>
          <div className={styles.panelMedia}>
            <Image
              src={tabItem.image}
              alt={t(`audience.${tabItem.key}.label`) as string}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={styles.panelMediaImage}
            />
            <span className={styles.panelMediaOverlay} aria-hidden="true" />
          </div>
        </article>
      ),
    };
  });

  return (
    <section className={ styles.bg }>
      <Container id="solutions" className={styles.section} aria-labelledby="audience-title" padding='xl'>
        <div className={styles.header}>
          <Text
            tag="p"
            variant="description_xs"
            color="primary"
            weight="semibold"
            delay={revealDelay(0)}
          >
            {t('audience.eyebrow')}
          </Text>
          <Text
            tag="h2"
            variant="title_small"
            color="secondary"
            weight="bold"
            delay={revealDelay(1)}
          >
            <strong className='gl-degradete-text font-bold'>{t('audience.title_strong')}</strong> {t('audience.title')}
          </Text>
          <Text
            tag="p"
            variant="description"
            color="muted"
            delay={revealDelay(2)}
          >
            {t('audience.description')}
          </Text>
        </div>

        <MotionTabs<TabKey>
          tabs={tabs}
          layoutId="audience-tab-indicator"
          className={styles.tabsHost}
        />
      </Container>
    </section>
  );
};

export { AudienceTabsSection };
