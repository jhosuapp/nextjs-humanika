import type { JSX } from 'react';

import { StageHeader } from '@/src/shared/components/stage/StageHeader';
import { StageSection } from '@/src/shared/components/stage/StageSection';
import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import type { Side } from '@/src/shared/motion/photo-open.motion';

import { IdeaCard, type Idea } from './IdeaCard';
import styles from './about-approach.module.css';

/** One photo per idea, in the order of `sections.approach.items`. */
const PHOTOS = ['automatizacion-institucional', 'supervision-contractual', 'analitica-de-espacios'];

/** Three ideas in one row, each one with its photo. */
const AboutApproach = ({ t }: { t: ITranslations }): JSX.Element => {
  const ideas = t('sections.approach.items', { returnObjects: true }) as Idea[];

  return (
    <StageSection id="approach">
      <StageHeader
        layout="split"
        title={t('sections.approach.title') as string}
        description={t('sections.approach.description') as string}
      />
      <ul className={styles.grid}>
        {ideas.map((idea, index) => (
          <IdeaCard key={idea.title} idea={idea} photo={PHOTOS[index]} side={(index - 1) as Side} />
        ))}
      </ul>
    </StageSection>
  );
};

export { AboutApproach };
