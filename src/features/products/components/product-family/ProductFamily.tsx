import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import type { CatalogFamily } from '@/src/features/products/data/catalog-families';
import { familyIcons } from '@/src/features/products/data/family-icons';
import type { ProductCategoryId } from '@/src/features/products/types/product.types';
import { DragCarousel } from '@/src/shared/components/drag-carousel/DragCarousel';
import { Marquee } from '@/src/shared/components/motion/Marquee';
import { Reveal } from '@/src/shared/components/motion/Reveal';
import { depthMapOf } from '@/src/shared/helpers/depth-map';
import { RollCard, type Side } from '@/src/shared/components/stage/RollCard';

import styles from './product-family.module.css';

type ProductFamilyProps = {
  t: ITranslations;
  family: CatalogFamily;
  /** Position of the family in the catalog, from 0. */
  order: number;
};

/** Names in the loop, enough to fill the widest screens. */
const LOOP_LENGTH = 4;

/** Family of products like 150%'s service hub: its name in a loop between two
 *  lines, a short text and the numbered cards, three per view. */
const ProductFamily = ({ t, family, order }: ProductFamilyProps): JSX.Element => {
  const { categories, entries } = family;
  const nameOf = (id: ProductCategoryId) => t(`categories.${id}`) as string;
  const loop = Array.from({ length: LOOP_LENGTH }, (_, i) => categories[i % categories.length]);
  const titleId = `familia-${order + 1}`;

  return (
    <section className={styles.family} aria-labelledby={titleId}>
      {/* One anchor per category: other pages link to each of them. */}
      {categories.map((id) => (
        <span key={id} id={id} className={styles.anchor} />
      ))}
      {/* The title is read once; the loop is only its drawing. */}
      <h2 id={titleId} className="sr-only">
        {categories.map(nameOf).join(' · ')}
      </h2>
      <div className={styles.band} aria-hidden="true">
        <Marquee
          speed={45}
          direction={order % 2 ? 'right' : 'left'}
          pauseOnHover={false}
          scrollBoost
          className={styles.loop}
        >
          {loop.map((id, index) => (
            <span key={index} className={styles.unit}>
              {nameOf(id)}
              <span className={styles.icon}>
                <FontAwesomeIcon icon={familyIcons[id]} />
              </span>
            </span>
          ))}
        </Marquee>
      </div>
      <div className={styles.inner}>
        <Reveal>
          <div className={styles.bar}>
            <p className={styles.description}>
              {categories.map((id) => t(`catalog.families.${id}`) as string).join(' ')}
            </p>
            <p className={styles.count}>
              {t('catalog.familyCount', { count: entries.length }) as string}
            </p>
          </div>
        </Reveal>
        <DragCarousel dragText={t('catalog.drag') as string}>
          {entries.map((entry, index) => (
            <li key={entry.slug}>
              <RollCard
                href={`/productos/${entry.slug}`}
                image={entry.image}
                imageAlt={t(`items.${entry.slug}.imageAlt`) as string}
                meta={`${order + 1}.${index + 1} • ${nameOf(entry.category)}`}
                title={t(`items.${entry.slug}.shortTitle`) as string}
                titleTag="h3"
                side={((index % 3) - 1) as Side}
                depth={depthMapOf(entry.image)}
              />
            </li>
          ))}
        </DragCarousel>
      </div>
    </section>
  );
};

export { ProductFamily };
