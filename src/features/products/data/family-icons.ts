import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faCamera,
  faFileLines,
  faFileSignature,
  faGraduationCap,
  faHeadset,
  faPeopleGroup,
} from '@fortawesome/free-solid-svg-icons';

import type { ProductCategoryId } from '@/src/features/products/types/product.types';

const familyIcons: Record<ProductCategoryId, IconDefinition> = {
  'atencion-ciudadana': faHeadset,
  'documentos-tramites': faFileLines,
  'contratacion-inversion': faFileSignature,
  'investigacion-participacion': faPeopleGroup,
  educacion: faGraduationCap,
  'vision-computacional': faCamera,
};

export { familyIcons };
