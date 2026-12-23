import Image from 'next/image';
import type { JSX } from 'react';

import { Container } from '@/src/features/home/components/container/Container';

import { Text } from '../text/Text';
import { WrapperMotion } from '../wrapper-motion/WrapperMotion';
import styles from './meta-partner.module.css';

/** Meta partnership on the brand blue card. */
const MetaPartner = (): JSX.Element => {
  return (
    <section className={styles.section}>
      <WrapperMotion>
        <Container padding="xl">
          <article className={styles.metaPartner}>
            <Image
              className={styles.metaPartner__image}
              src="/svg/logo-150.svg"
              width={160}
              height={58}
              alt="150 Por Ciento"
            />
            <Text
              tag="p"
              variant="subtitle_small"
              color="secondary"
              weight="bold"
              noMotion
              className={styles.metaPartner__text}
            >
              Official Meta Tech Partner
            </Text>
            <Image
              className={styles.metaPartner__image}
              src="/svg/logo-meta.svg"
              width={160}
              height={32}
              alt="Meta"
            />
            <Image
              className={styles.metaPartner__pill}
              src="/svg/pill-meta-1.svg"
              width={700}
              height={200}
              alt=""
            />
            <Image
              className={styles.metaPartner__pill__secondary}
              src="/svg/pill-meta-2.svg"
              width={700}
              height={200}
              alt=""
            />
          </article>
        </Container>
      </WrapperMotion>
    </section>
  );
};

export { MetaPartner };
