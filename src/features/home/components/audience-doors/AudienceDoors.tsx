import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { RollCard } from '@/src/shared/components/stage/RollCard';
import { StageHeader } from '@/src/shared/components/stage/StageHeader';
import { StageSection } from '@/src/shared/components/stage/StageSection';

import styles from './audience-doors.module.css';

type AudienceDoorsProps = { t: ITranslations };

/** Who Humanika works for. The first two have their own page; the others lead
 *  to the work that proves them. `photo` names the picture and its depth map. */
const DOORS = [
  { key: 'business', href: '/empresas', photo: 'simulacion-y-evaluacion' },
  { key: 'public', href: '/entidades-publicas', photo: 'totems-con-avatar' },
  { key: 'education', href: '/casos-de-exito/cundinamarca', photo: 'formacion-institucional' },
  { key: 'brands', href: '/casos-de-exito', photo: 'atencion-ciudadana-digital' },
] as const;

const AudienceDoors = ({ t }: AudienceDoorsProps): JSX.Element => (
  <StageSection>
    <StageHeader
      layout="split"
      title={t('doors.title') as string}
      description={t('doors.description') as string}
    />
    <ul className={styles.grid}>
      {DOORS.map((door, index) => (
        <li key={door.key}>
          <RollCard
            href={door.href}
            image={`/images/products/${door.photo}.webp`}
            imageAlt={t(`doors.items.${door.key}.alt`) as string}
            meta={t(`doors.items.${door.key}.meta`) as string}
            title={t(`doors.items.${door.key}.title`) as string}
            titleTag="h3"
            side={index % 2 ? 1 : -1}
            sizes="(max-width: 767px) 90vw, 40rem"
            showcase={{
              depth: `/images/depth/${door.photo}.webp`,
              description: t(`doors.items.${door.key}.text`) as string,
            }}
          />
        </li>
      ))}
    </ul>
  </StageSection>
);

export { AudienceDoors };
