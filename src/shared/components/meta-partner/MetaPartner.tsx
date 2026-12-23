import { useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import { useRef, type JSX } from 'react';

import { Container } from '@/src/features/home/components/container/Container';
import { HumanikaScene } from '@/src/shared/components/stage/HumanikaScene';

import { Text } from '../text/Text';
import { WrapperMotion } from '../wrapper-motion/WrapperMotion';
import styles from './meta-partner.module.css';

/** Meta partnership on a translucent card: the floating "H" fill the section
 *  behind it and show through while they drift. */
const MetaPartner = (): JSX.Element => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const gather = useTransform(scrollYProgress, [0, 1], [0.02, 0.34]);

  return (
    <section ref={ref} className={styles.section}>
      <div className={styles.stage} aria-hidden="true">
        <HumanikaScene formation="assemble" progress={gather} />
      </div>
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
