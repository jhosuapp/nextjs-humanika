import Image from 'next/image';
import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { homeStaticData } from '@/src/features/home/data/home-content';
import { LockItem } from '@/src/shared/components/stage/LockItem';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';
import { StageSection } from '@/src/shared/components/stage/StageSection';

import styles from './integrations-grid.module.css';

/** Tools it connects to: small tiles that fly in and lock into two rows. */
const IntegrationsGrid = ({ t }: { t: ITranslations }): JSX.Element => (
  <StageSection id="integrations" tone="soft">
    <StageHeader
      layout="split"
      title={t('integrations.title') as string}
      description={t('integrations.description') as string}
    />
    <ul className={styles.grid}>
      {homeStaticData.integrations.logos.map((logo, index) => (
        <LockItem key={logo.name} index={index} reach={0.6}>
          <div className={styles.tile}>
            <Image src={logo.src} alt="" width={48} height={48} unoptimized className={styles.logo} />
            <p className={styles.name}>{logo.name}</p>
          </div>
        </LockItem>
      ))}
    </ul>
  </StageSection>
);

export { IntegrationsGrid };
