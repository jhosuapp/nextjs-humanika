import { productsStaticData } from '@/src/features/products/data/products.registry';
import type { ProductCategoryId, ProductEntry } from '@/src/features/products/types/product.types';

type CatalogFamily = { categories: ProductCategoryId[]; entries: ProductEntry[] };

/** Rows of the catalog. A row needs three cards at least, so the two smallest
 *  categories share one; everywhere else they are still separate. */
const ROWS: ProductCategoryId[][] = [
  ['atencion-ciudadana'],
  ['documentos-tramites'],
  ['contratacion-inversion'],
  ['investigacion-participacion', 'vision-computacional'],
  ['educacion'],
];

const catalogFamilies: CatalogFamily[] = ROWS.map((categories) => ({
  categories,
  entries: categories.flatMap((id) => productsStaticData.filter((entry) => entry.category === id)),
}));

export { catalogFamilies };
export type { CatalogFamily };
