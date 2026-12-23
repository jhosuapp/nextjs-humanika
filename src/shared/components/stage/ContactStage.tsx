import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { buildDemoWhatsappUrl } from '@/src/features/products/helpers/build-demo-whatsapp-url';

import { StageCta } from './StageCta';

type ContactStageProps = {
  t: ITranslations;
  /** Page name sent with the click event. */
  page: string;
};

/** Closing "H" stage with the contact copy shared by the whole site. */
const ContactStage = ({ t, page }: ContactStageProps): JSX.Element => (
  <StageCta
    t={t}
    namespace={page}
    copy="common:cta"
    demoUrl={buildDemoWhatsappUrl(t('common:cta.whatsappMessage') as string)}
  />
);

export { ContactStage };
