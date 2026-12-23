import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { Reveal } from '@/src/shared/components/motion/Reveal';
import { ScrollText } from '@/src/shared/components/stage/ScrollText';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';

import styles from './about-approach.module.css';

type ItemCopy = { title: string; text: string };

/** Three ideas as large statements that light up while reading. */
const AboutApproach = ({ t }: { t: ITranslations }): JSX.Element => {
  const items = t('sections.approach.items', { returnObjects: true }) as ItemCopy[];

  return (
    <section id="approach" className={styles.section}>
      <StageHeader
        eyebrow={t('sections.approach.eyebrow') as string}
        title={t('sections.approach.title') as string}
        description={t('sections.approach.description') as string}
      />
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.title} className={styles.item}>
            <Reveal>
              <h3 className={styles.title}>{item.title}</h3>
            </Reveal>
            <ScrollText className={styles.text} text={item.text} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export { AboutApproach };
