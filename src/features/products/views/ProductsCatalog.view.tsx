import type { JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { catalogFamilies } from '@/src/features/products/data/catalog-families';
import { MainContent } from '@/src/shared/components/main-content/MainContent';

import { ProductFamily } from '../components/product-family/ProductFamily';
import { ProductsHero } from '../components/products-hero/ProductsHero';

type ProductsCatalogViewProps = { t: ITranslations };

/** /productos: curved wall of products → one numbered carousel per family. */
const ProductsCatalogView = ({ t }: ProductsCatalogViewProps): JSX.Element => (
  <MainContent>
    <ProductsHero t={t} categories={catalogFamilies.flatMap(({ categories }) => categories)} />
    {catalogFamilies.map((family, order) => (
      <ProductFamily key={family.categories[0]} t={t} family={family} order={order} />
    ))}
  </MainContent>
);

export { ProductsCatalogView };
