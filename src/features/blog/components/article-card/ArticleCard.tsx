import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import type { ArticleEntry } from '@/src/features/article/data/articles.registry';
import { depthMapOf } from '@/src/shared/helpers/depth-map';
import { RollCard, type Side } from '@/src/shared/components/stage/RollCard';

type ArticleCardProps = {
  t: ITranslations;
  article: ArticleEntry;
  side?: Side;
  /** Newest article: wide, above the fold. */
  isFeatured?: boolean;
};

/** Blog card; its copy lives in the namespace of the article. */
const ArticleCard = ({ t, article, side, isFeatured }: ArticleCardProps): JSX.Element => {
  const read = (key: string) => t(`${article.slug}:hero.${key}`) as string;

  return (
    <RollCard
      href={`/blog/${article.slug}`}
      image={article.cover}
      imageAlt={read('imageAlt')}
      depth={depthMapOf(article.cover)}
      meta={['eyebrow', 'meta.date', 'meta.readingTime'].map(read).join(' • ')}
      title={['titleLead', 'titleAccent', 'titleTrail'].map(read).join('')}
      side={side}
      isFeatured={isFeatured}
      sizes={isFeatured ? '(max-width: 1023px) 90vw, 80rem' : undefined}
    />
  );
};

export { ArticleCard };
