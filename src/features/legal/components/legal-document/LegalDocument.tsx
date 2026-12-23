import type { JSX } from 'react';

import { Container } from '@/src/features/home/components/container/Container';
import { HeroItem } from '@/src/shared/components/motion/HeroItem';
import { RiseTitle } from '@/src/shared/components/motion/RiseTitle';
import { RichText } from '@/src/shared/components/rich-text/RichText';
import type { RichTextBlock } from '@/src/shared/components/rich-text/RichText';

import styles from './legal-document.module.css';

type LegalDocumentProps = {
  title: string;
  lastUpdated: string;
  blocks: RichTextBlock[];
};

const LegalDocument = ({ title, lastUpdated, blocks }: LegalDocumentProps): JSX.Element => {
  return (
    <main id="main-content" className={styles.root}>
      <div className={styles.hero}>
        <Container>
          <div className={styles.heroInner}>
            <RiseTitle as="h1" heroOrder={0} className={styles.heroTitle}>
              {title}
            </RiseTitle>
            <HeroItem as="p" order={2} className={styles.heroMeta}>
              {lastUpdated}
            </HeroItem>
          </div>
        </Container>
      </div>

      <div className={styles.content}>
        <Container>
          <div className={styles.contentInner}>
            <RichText blocks={blocks} />
          </div>
        </Container>
      </div>
    </main>
  );
};

export { LegalDocument };
