import type { JSX } from 'react';

import type { LandingCasesSection } from '@/src/features/landing/types/landing.types';
import { RollCard, type Side } from '@/src/shared/components/stage/RollCard';

import { CaseSpotlight, type CaseCopy } from './CaseSpotlight';
import styles from './landing-cases.module.css';

type LandingCasesProps = {
  cases: LandingCasesSection['cases'];
  copy: CaseCopy[];
};

const LandingCases = ({ cases, copy }: LandingCasesProps): JSX.Element => {
  if (cases.length === 1) return <CaseSpotlight {...cases[0]} copy={copy[0]} />;

  return (
    <ul className={styles.grid}>
      {cases.map(({ slug, photo }, index) => (
        <li key={slug}>
          <RollCard
            href={`/casos-de-exito/${slug}`}
            image={`/images/products/${photo}.webp`}
            imageAlt={copy[index].alt}
            depth={`/images/depth/${photo}.webp`}
            meta={copy[index].meta}
            title={copy[index].title}
            titleTag="h3"
            side={((index % 3) - 1) as Side}
            showcase={{ description: copy[index].text }}
          />
        </li>
      ))}
    </ul>
  );
};

export { LandingCases };
