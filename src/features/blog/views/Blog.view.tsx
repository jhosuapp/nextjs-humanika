import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { getSortedArticles } from '@/src/features/article/data/articles.registry';
import { HeroItem } from '@/src/shared/components/motion/HeroItem';
import { SplitTitle } from '@/src/shared/components/stage/SplitTitle';
import { MainContent } from '@/src/shared/components/main-content/MainContent';
import { ContactStage } from '@/src/shared/components/stage/ContactStage';
import type { Side } from '@/src/shared/components/stage/RollCard';

import { ArticleCard } from '../components/article-card/ArticleCard';
import styles from './blog.module.css';

type BlogViewProps = { t: ITranslations };

// Built from the registry; every visible string is resolved from the matching
// article namespace (loaded by pages/blog/index.tsx), so the listing stays in
// sync with each article's own copy. The newest article opens the page.
const BlogView = ({ t }: BlogViewProps): JSX.Element => {
  const [featured, ...rest] = getSortedArticles();

  return (
    <MainContent>
      <div className={styles.container}>
        <section className={styles.hero}>
          <header className={styles.head}>
            <SplitTitle text={t('hero.title') as string} accentWords={1} />
            <HeroItem as="p" order={2} className={styles.description}>
              {t('hero.description') as string}
            </HeroItem>
          </header>
          <ArticleCard t={t} article={featured} isFeatured />
        </section>
        <div className={styles.grid}>
          {rest.map((article, index) => (
            <ArticleCard key={article.slug} t={t} article={article} side={((index % 3) - 1) as Side} />
          ))}
        </div>
      </div>
      <ContactStage t={t} page="blog" />
    </MainContent>
  );
};

export { BlogView };
