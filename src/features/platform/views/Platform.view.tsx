import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import type { LandingCardsSection } from '@/src/features/landing/types/landing.types';
import type { LandingViewProps } from '@/src/features/landing/views/Landing.view';
import { buildDemoWhatsappUrl } from '@/src/features/products/helpers/build-demo-whatsapp-url';
import { MainContent } from '@/src/shared/components/main-content/MainContent';
import { BigGroups, type Group } from '@/src/shared/components/stage/BigGroups';
import { StageCta } from '@/src/shared/components/stage/StageCta';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';

import { PlatformCapabilities } from '../components/platform-capabilities/PlatformCapabilities';
import { PlatformGovernance } from '../components/platform-governance/PlatformGovernance';
import { PlatformHero } from '../components/platform-hero/PlatformHero';
import styles from './platform.module.css';

const groupsOf = (t: ITranslations, id: string) =>
  t(`sections.${id}.groups`, { returnObjects: true }) as Group[];

/** /plataforma: 3D hero → stacked capabilities → connections → governance →
 *  languages → CTA. Copy and icons come from the landing data, as before. */
const PlatformView = ({ t, data }: LandingViewProps): JSX.Element => {
  const demoUrl = buildDemoWhatsappUrl(t('cta.whatsappMessage') as string);
  const iconsOf = (id: string) =>
    (data.sections.find((section) => section.id === id) as LandingCardsSection).icons;

  const renderGroups = (id: string) => (
    <section id={id} className={styles.section}>
      <StageHeader
        className={styles.header}
        eyebrow={t(`sections.${id}.eyebrow`) as string}
        title={t(`sections.${id}.title`) as string}
        description={t(`sections.${id}.description`) as string}
      />
      <BigGroups groups={groupsOf(t, id)} />
    </section>
  );

  return (
    <MainContent className={styles.page}>
      <PlatformHero
        t={t}
        demoUrl={demoUrl}
        secondaryHref={data.secondaryHref}
        channels={groupsOf(t, 'connections')[0].items}
      />
      <PlatformCapabilities t={t} icons={iconsOf('capabilities')} />
      {renderGroups('connections')}
      <PlatformGovernance t={t} icons={iconsOf('governance')} />
      {renderGroups('languages')}
      <StageCta t={t} namespace={data.namespace} demoUrl={demoUrl} />
    </MainContent>
  );
};

export { PlatformView };
