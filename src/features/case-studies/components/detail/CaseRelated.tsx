import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import type { RelatedToCase } from '@/src/features/related/types/related.types';
import { RelatedLinks } from '@/src/features/related/components/related-links/RelatedLinks';
import { Container } from '@/src/features/home/components/container/Container';
import { Text } from '@/src/shared/components/text/Text';
import { CaseStudyCard } from '@/src/features/case-studies/components/case-study-card/CaseStudyCard';

import styles from './case-related.module.css';
import { Reveal } from '@/src/shared/components/motion/Reveal';

type Props = { t: ITranslations; related: RelatedToCase };

const CaseRelated = ({ t, related }: Props): JSX.Element => {
  const readMore = t('common:caseStudy.readMore') as string;

  return (
    <section className={styles.section}>
      <Container padding="xl">
        <header className={styles.head}>
          <Reveal>
            <Text
              tag="p"
              variant="description_xs"
              color="primary"
              weight="semibold"
              noMotion
            >
              {t('common:caseStudy.relatedEyebrow') as string}
            </Text>
          </Reveal>
          <Reveal>
            <Text
              tag="h2"
              variant="title_small"
              color="secondary"
              weight="bold"
              noMotion
            >
              {t('common:caseStudy.relatedTitle') as string}
            </Text>
          </Reveal>
        </header>

        <div className={styles.grid}>
          {related.cases.map((item) => (
            <Reveal key={item.href} className={styles.cell}>
              <CaseStudyCard {...item} readMore={readMore} />
            </Reveal>
          ))}
        </div>
        <RelatedLinks items={related.links} />
      </Container>
    </section>
  );
};

export { CaseRelated };
