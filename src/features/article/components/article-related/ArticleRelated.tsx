import type { JSX } from 'react';

import type { RelatedToArticle } from '@/src/features/related/types/related.types';
import { RelatedLinks } from '@/src/features/related/components/related-links/RelatedLinks';
import { Container } from '@/src/features/home/components/container/Container';
import { RollCard, type Side } from '@/src/shared/components/stage/RollCard';
import { Text } from '@/src/shared/components/text/Text';
import { depthMapOf } from '@/src/shared/helpers/depth-map';

import styles from './article-related.module.css';

type ArticleRelatedProps = { title: string; related: RelatedToArticle };

const SIDES: Side[] = [-1, 0, 1];

/** End of an article: the other articles, and a product and a case about it. */
const ArticleRelated = ({ title, related }: ArticleRelatedProps): JSX.Element => (
  <section className={styles.section}>
    <Container padding="xl">
      <Text className={styles.title} tag="h2" variant="title_small" color="secondary" weight="bold">
        {title}
      </Text>
      <div className={styles.grid}>
        {related.articles.map((article, index) => (
          <RollCard
            key={article.href}
            {...article}
            titleTag="h3"
            side={SIDES[index]}
            depth={depthMapOf(article.image)}
          />
        ))}
      </div>
      <RelatedLinks items={related.links} />
    </Container>
  </section>
);

export { ArticleRelated };
