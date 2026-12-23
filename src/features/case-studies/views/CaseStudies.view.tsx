import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { getSortedCaseStudies } from '@/src/features/case-studies/data/case-studies.registry';
import { MainContent } from '@/src/shared/components/main-content/MainContent';
import { ContactStage } from '@/src/shared/components/stage/ContactStage';

import { CasesGallery } from '../components/cases-gallery/CasesGallery';

type CaseStudiesViewProps = { t: ITranslations };

// Cards are built from the registry; every visible string is resolved from the
// matching case namespace (loaded by pages/casos-de-exito/index.tsx), so the
// listing stays in sync with each case's own copy automatically.
const CaseStudiesView = ({ t }: CaseStudiesViewProps): JSX.Element => {
  const cases = getSortedCaseStudies();

  return (
    <MainContent>
      <CasesGallery t={t} cases={cases} />
      <ContactStage t={t} page="casos" />
    </MainContent>
  );
};

export { CaseStudiesView };
