import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import type { LandingSection, LandingStaticData } from '@/src/features/landing/types/landing.types';
import { buildDemoWhatsappUrl } from '@/src/features/products/helpers/build-demo-whatsapp-url';
import { FaqColumns, type Faq } from '@/src/shared/components/faq/FaqColumns';
import { MainContent } from '@/src/shared/components/main-content/MainContent';
import { BigGroups, type Group } from '@/src/shared/components/stage/BigGroups';
import { PieceCards, type PieceCard } from '@/src/shared/components/stage/PieceCards';
import { StageCta } from '@/src/shared/components/stage/StageCta';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';
import { StageSection } from '@/src/shared/components/stage/StageSection';

import type { CaseCopy } from '../components/landing-cases/CaseSpotlight';
import { LandingCases } from '../components/landing-cases/LandingCases';
import { LandingHero } from '../components/landing-hero/LandingHero';

type LandingViewProps = {
  t: ITranslations;
  data: LandingStaticData;
};

type SectionBodyProps = { t: ITranslations; section: LandingSection };

const SectionBody = ({ t, section }: SectionBodyProps): JSX.Element => {
  const read = (key: string) => t(`sections.${section.id}.${key}`, { returnObjects: true });

  if (section.kind === 'groups') return <BigGroups groups={read('groups') as Group[]} />;

  if (section.kind === 'cases') {
    return <LandingCases cases={section.cases} copy={read('items') as CaseCopy[]} />;
  }
  if (section.kind === 'faq') return <FaqColumns items={read('items') as Faq[]} />;

  const items = read('items') as Omit<PieceCard, 'icon'>[];
  return (
    <PieceCards
      moreLabel={t('moreLabel') as string}
      items={items.map((item, index) => ({
        ...item,
        icon: section.icons[index],
        href: section.links?.[index],
      }))}
    />
  );
};

/** Audience page (/empresas, /entidades-publicas): hero → sections → contact,
 *  with the same frame and pieces as the home. */
const LandingView = ({ t, data }: LandingViewProps): JSX.Element => {
  const demoUrl = buildDemoWhatsappUrl(t('cta.whatsappMessage') as string);

  return (
    <MainContent>
      {data.icon ? (
        <LandingHero
          t={t}
          namespace={data.namespace}
          demoUrl={demoUrl}
          secondaryHref={data.secondaryHref}
          icon={data.icon}
        />
      ) : null}
      {data.sections.map((section, index) => (
        <StageSection key={section.id} id={section.id} tone={index % 2 ? 'soft' : 'plain'}>
          <StageHeader
            layout="split"
            title={t(`sections.${section.id}.title`) as string}
            description={t(`sections.${section.id}.description`) as string}
          />
          <SectionBody t={t} section={section} />
        </StageSection>
      ))}
      <StageCta t={t} namespace={data.namespace} demoUrl={demoUrl} />
    </MainContent>
  );
};

export { LandingView };
export type { LandingViewProps };
