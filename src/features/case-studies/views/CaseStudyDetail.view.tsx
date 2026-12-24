import type { JSX } from 'react';
import Image from 'next/image';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import type { CaseStudyEntry } from '@/src/features/case-studies/types/case-study.types';
import type { RelatedToCase } from '@/src/features/related/types/related.types';
import { Container } from '@/src/features/home/components/container/Container';
import { Text } from '@/src/shared/components/text/Text';
import { WrapperMotion } from '@/src/shared/components/wrapper-motion/WrapperMotion';
import { ArticleCta } from '@/src/features/article/components/article-cta/ArticleCta';
import { ArticleRenderer } from '@/src/features/article/renderer/ArticleRenderer';

import styles from './case-study-detail.module.css';
import { Reveal } from '@/src/shared/components/motion/Reveal';
import { CaseRelated } from '../components/detail/CaseRelated';

type CaseStudyDetailViewProps = {
  t: ITranslations;
  entry: CaseStudyEntry;
  related: RelatedToCase;
};

const HIGHLIGHT_KEYS = ['challenge', 'solution', 'result'] as const;

const CaseStudyDetailView = ({
  t,
  entry,
  related,
}: CaseStudyDetailViewProps): JSX.Element => {
  // Rich cases carry a block schema and render with the article renderer
  // (blog-style layout); the related-cases section is appended below it.
  if (entry.content) {
    return (
      <main id="main-content">
        <ArticleRenderer t={t} content={entry.content} />
        <CaseRelated t={t} related={related} />
      </main>
    );
  }

  const categories = t('categories', { returnObjects: true }) as string[];
  const paragraphs = t('overview.paragraphs', {
    returnObjects: true,
  }) as string[];

  return (
    <main id="main-content" className={styles.page}>
      <Container padding="xl">
        <header className={styles.hero}>
          <Text
            className={styles.eyebrow}
            tag="p"
            variant="description_xs"
            color="primary"
            weight="semibold"
            heroOrder={0}
          >
            {t('hero.eyebrow') as string}
          </Text>

          <Text
            className={styles.title}
            tag="h1"
            variant="title"
            color="secondary"
            weight="bold"
            heroOrder={1}
          >
            {t('hero.title') as string}
          </Text>

          <Text
            className={styles.description}
            tag="p"
            variant="subtitle_small"
            color="muted"
            weight="normal"
            heroOrder={2}
          >
            {t('hero.description') as string}
          </Text>

          <WrapperMotion heroOrder={3}>
            <ul className={styles.tags}>
              {categories.map((category) => (
                <li key={category} className={styles.tag}>
                  {category}
                </li>
              ))}
            </ul>
          </WrapperMotion>
        </header>

        <WrapperMotion
          className={styles.mediaWrap}
          heroOrder={4}
        >
          <figure className={styles.media}>
            <Image
              src={entry.cover}
              alt={t('hero.imageAlt') as string}
              fill
              sizes="(max-width: 900px) 100vw, 56rem"
              className={styles.image}
              priority
            />
            <span className={styles.mediaOverlay} aria-hidden="true" />
          </figure>
        </WrapperMotion>

        <div className={styles.body}>
          <div className={styles.overview}>
            {paragraphs.map((paragraph, index) => (
              <Reveal key={index}>
                <Text
                  tag="p"
                  variant="description"
                  color="muted"
                  weight="normal"
                  noMotion
                >
                  {paragraph}
                </Text>
              </Reveal>
            ))}
          </div>

          <div className={styles.highlights}>
            {HIGHLIGHT_KEYS.map((key) => (
              <Reveal
                key={key}
                className="h-full"
              >
                <div className={`${styles.highlight} gl-gradient-box`}>
                  <span className="gl-eyebrow-accent">
                    {t(`highlights.${key}.label`) as string}
                  </span>
                  <p className={styles.highlightText}>
                    {t(`highlights.${key}.text`) as string}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <ArticleCta t={t} tKey="cta" />
        </div>
      </Container>

      <CaseRelated t={t} related={related} />
    </main>
  );
};

export { CaseStudyDetailView };
