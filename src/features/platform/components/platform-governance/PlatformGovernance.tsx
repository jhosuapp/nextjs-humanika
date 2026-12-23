import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { PieceCards, type PieceCard } from '@/src/shared/components/stage/PieceCards';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';

import styles from './platform-governance.module.css';

type PlatformGovernanceProps = { t: ITranslations; icons: IconDefinition[] };

/** Governance rules: loose pieces in 3D that lock into an ordered grid. */
const PlatformGovernance = ({ t, icons }: PlatformGovernanceProps): JSX.Element => {
  const items = t('sections.governance.items', { returnObjects: true }) as Omit<PieceCard, 'icon'>[];

  return (
    <section id="governance" className={styles.section}>
      <div className={styles.inner}>
        <StageHeader
          className={styles.header}
          eyebrow={t('sections.governance.eyebrow') as string}
          title={t('sections.governance.title') as string}
          description={t('sections.governance.description') as string}
        />
        <PieceCards items={items.map((item, index) => ({ ...item, icon: icons[index] }))} />
      </div>
    </section>
  );
};

export { PlatformGovernance };
