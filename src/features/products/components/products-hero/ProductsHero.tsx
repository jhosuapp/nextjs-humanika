import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import type { ProductCategoryId } from '@/src/features/products/types/product.types';
import { productsStaticData } from '@/src/features/products/data/products.registry';
import { CustomLink } from '@/src/shared/components/custom-link/CustomLink';
import { HeroItem } from '@/src/shared/components/motion/HeroItem';
import { HumanikaBackdrop } from '@/src/shared/components/stage/HumanikaBackdrop';
import { SplitTitle } from '@/src/shared/components/stage/SplitTitle';

import { ProductRing } from './ProductRing';
import styles from './products-hero.module.css';

type ProductsHeroProps = { t: ITranslations; categories: ProductCategoryId[] };

/** One screen: compact title, the curved wall of products over loose "H"
 *  pieces, and jump links. */
const ProductsHero = ({ t, categories }: ProductsHeroProps): JSX.Element => {
  const items = productsStaticData.map(({ slug, image }) => ({
    href: `/productos/${slug}`,
    image,
    title: t(`items.${slug}.shortTitle`) as string,
  }));

  return (
    <section className={styles.hero}>
      <HumanikaBackdrop className={styles.backdrop} />
      <header className={styles.head}>
        <SplitTitle
          text={t('catalog.hero.title') as string}
          accent={t('catalog.hero.accent') as string}
        />
        <HeroItem as="p" order={1} className={styles.description}>
          {t('catalog.hero.description') as string}
        </HeroItem>
      </header>
      <HeroItem order={2} className={styles.wall}>
        <ProductRing items={items} />
      </HeroItem>
      {/* Crawlable jump links to every family. */}
      <HeroItem order={3}>
        <nav className={styles.jump} aria-label={t('catalog.hero.eyebrow') as string}>
          {categories.map((category) => (
            <CustomLink key={category} to={`/productos#${category}`} className={styles.jumpLink}>
              {t(`categories.${category}`) as string}
            </CustomLink>
          ))}
        </nav>
      </HeroItem>
    </section>
  );
};

export { ProductsHero };
