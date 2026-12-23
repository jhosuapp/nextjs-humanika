import type { JSX } from 'react';

import type { LandingCardsSection } from '@/src/features/landing/types/landing.types';
import type { LandingViewProps } from '@/src/features/landing/views/Landing.view';
import { buildDemoWhatsappUrl } from '@/src/features/products/helpers/build-demo-whatsapp-url';
import { MainContent } from '@/src/shared/components/main-content/MainContent';
import { StageCta } from '@/src/shared/components/stage/StageCta';

import { AboutApproach } from '../components/about-approach/AboutApproach';
import { AboutHero } from '../components/about-hero/AboutHero';
import { AboutMethod } from '../components/about-method/AboutMethod';
import styles from './about.module.css';

/** /nosotros: loose pieces that build the "H" → ideas → method → CTA. */
const AboutView = ({ t, data }: LandingViewProps): JSX.Element => {
  const demoUrl = buildDemoWhatsappUrl(t('cta.whatsappMessage') as string);
  const method = data.sections.find((section) => section.id === 'method') as LandingCardsSection;

  return (
    <MainContent className={styles.page}>
      <AboutHero t={t} demoUrl={demoUrl} secondaryHref={data.secondaryHref} />
      <AboutApproach t={t} />
      <AboutMethod t={t} icons={method.icons} />
      <StageCta t={t} namespace={data.namespace} demoUrl={demoUrl} />
    </MainContent>
  );
};

export { AboutView };
