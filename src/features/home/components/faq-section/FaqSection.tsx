import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import type { JSX } from 'react';

import { WHATSAPP_URL } from '@/src/config/site';
import { homeStaticData } from '@/src/features/home/data/home-content';
import { Button } from '@/src/shared/components/button/Button';
import { FaqColumns } from '@/src/shared/components/faq/FaqColumns';
import { Reveal } from '@/src/shared/components/motion/Reveal';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';
import { StageSection } from '@/src/shared/components/stage/StageSection';
import { pushDataLayer } from '@/src/shared/helpers/data-layer';
import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';

import styles from './faq-section.module.css';

type Props = { t: ITranslations };

const FaqSection = ({ t }: Props): JSX.Element => {
  const items = homeStaticData.faq.items.map(({ id }) => ({
    id,
    question: t(`faq.items.${id}.question`) as string,
    answer: t(`faq.items.${id}.answer`) as string,
  }));

  return (
    <StageSection id="faqs">
      <StageHeader
        layout="split"
        title={t('faq.title') as string}
        description={t('faq.description') as string}
      />
      <FaqColumns items={items} />
      <Reveal className={styles.footer}>
        <p className={styles.footerText}>{t('faq.stillHaveQuestion') as string}</p>
        <Button
          text={t('faq.contactCta') as string}
          style="whatsapp"
          type="button"
          iconRight={faWhatsapp}
          redirectTo={WHATSAPP_URL}
          onClick={() => pushDataLayer({ event: 'whatsapp_click' })}
        />
      </Reveal>
    </StageSection>
  );
};

export { FaqSection };
