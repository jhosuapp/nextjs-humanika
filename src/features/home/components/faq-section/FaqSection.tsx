import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { useState, type JSX } from 'react';

import { WHATSAPP_URL } from '@/src/config/site';
import { homeStaticData } from '@/src/features/home/data/home-content';
import { Button } from '@/src/shared/components/button/Button';
import { Deck, DeckItem } from '@/src/shared/components/motion/Deck';
import { Reveal } from '@/src/shared/components/motion/Reveal';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';
import { StageSection } from '@/src/shared/components/stage/StageSection';
import { pushDataLayer } from '@/src/shared/helpers/data-layer';
import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';

import { FaqItem } from './FaqItem';
import styles from './faq-section.module.css';

type Props = { t: ITranslations };

const { items } = homeStaticData.faq;
const HALF = Math.ceil(items.length / 2);

const COLUMNS = [items.slice(0, HALF), items.slice(HALF)];

const FaqSection = ({ t }: Props): JSX.Element => {
  // One open answer per column, so both columns keep the same height.
  const [openIds, setOpenIds] = useState<ReadonlyArray<string | null>>(
    COLUMNS.map((column) => column[0]?.id ?? null),
  );

  const toggle = (columnIndex: number, id: string) =>
    setOpenIds((prev) =>
      prev.map((openId, index) => {
        if (index !== columnIndex) return openId;
        return openId === id ? null : id;
      }),
    );

  return (
    <StageSection id="faqs">
      <StageHeader
        layout="split"
        title={t('faq.title') as string}
        description={t('faq.description') as string}
      />
      <div className={styles.columns}>
        {COLUMNS.map((column, columnIndex) => (
          <Deck key={column[0]?.id} className={styles.column}>
            {column.map((item, row) => {
              const isOpen = openIds[columnIndex] === item.id;
              return (
                <DeckItem key={item.id} order={row} className={styles.cell}>
                  <FaqItem
                    id={item.id}
                    question={t(`faq.items.${item.id}.question`) as string}
                    answer={t(`faq.items.${item.id}.answer`) as string}
                    isOpen={isOpen}
                    onToggle={() => toggle(columnIndex, item.id)}
                  />
                </DeckItem>
              );
            })}
          </Deck>
        ))}
      </div>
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
