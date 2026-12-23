import type { JSX } from 'react';

import { StageHeader } from '@/src/shared/components/stage/StageHeader';
import { StageSection } from '@/src/shared/components/stage/StageSection';
import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';

import { MethodCard, type MethodStep } from './MethodCard';
import styles from './about-method.module.css';

/** One photo per stage, in the order of `sections.method.items`. */
const PHOTOS = [
  'gestion-pqrsd',
  'inteligencia-documental',
  'simulacion-y-evaluacion',
  'auditoria-de-atencion',
];

/** Four stages: white cards that fly in and lock into two rows, like the
 *  integrations of the home. */
const AboutMethod = ({ t }: { t: ITranslations }): JSX.Element => {
  const steps = t('sections.method.items', { returnObjects: true }) as MethodStep[];

  return (
    <StageSection id="method" tone="soft">
      <StageHeader
        layout="split"
        title={t('sections.method.title') as string}
        description={t('sections.method.description') as string}
      />
      <ol className={styles.grid}>
        {steps.map((step, index) => (
          <MethodCard key={step.title} step={step} photo={PHOTOS[index]} index={index} />
        ))}
      </ol>
    </StageSection>
  );
};

export { AboutMethod };
