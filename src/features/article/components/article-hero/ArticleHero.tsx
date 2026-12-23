import type { JSX } from 'react';
import Image from 'next/image';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { Text } from '@/src/shared/components/text/Text';
import { Container } from '@/src/features/home/components/container/Container';
import { WrapperMotion } from '@/src/shared/components/wrapper-motion/WrapperMotion';
import { ArticleMeta } from '@/src/features/article/components/article-meta/ArticleMeta';

import styles from './article-hero.module.css';

type ArticleHeroProps = {
  t: ITranslations;
  tKey?: string;
  image?: string;
};

const ArticleHero = ({ t, tKey = 'hero', image }: ArticleHeroProps): JSX.Element => {
  const lead = t(`${tKey}.lead`, { returnObjects: true }) as string[];

  return (
    <header className={styles.hero}>
      <Container padding="xl">
        <div className={styles.heroInner}>
          <Text
            tag="p"
            variant="description_xs"
            color="primary"
            weight="semibold"
            heroOrder={0}
          >
            {t(`${tKey}.eyebrow`) as string}
          </Text>

          <Text
            tag="h1"
            variant="title"
            color="secondary"
            weight="bold"
            heroOrder={1}
          >
            {t(`${tKey}.titleLead`) as string}
            <strong className="gl-degradete-text font-bold">
              {t(`${tKey}.titleAccent`) as string}
            </strong>
            {t(`${tKey}.titleTrail`) as string}
          </Text>

          <WrapperMotion
            className={styles.dividerWrap}
            heroOrder={2}
          >
            <span className={styles.divider} aria-hidden="true" />
          </WrapperMotion>

          <WrapperMotion heroOrder={3}>
            <ArticleMeta t={t} tKey={tKey} />
          </WrapperMotion>

          <div className={styles.lead}>
            {lead.map((paragraph, index) => {

              if(index > 1){
                return (
                  <></>
                )
              }

              return (
                <Text
                  key={index}
                  tag="p"
                  variant={'description'}
                  color="muted"
                  weight={index === 0 ? 'semibold' : 'normal'}
                  heroOrder={4}
                >
                  {paragraph}
                </Text>
              )
            })}
          </div>
        </div>

        {image ? (
          <WrapperMotion
            className={styles.heroMediaWrap}
            heroOrder={5}
          >
            <figure className={styles.heroMedia}>
              <Image
                src={image}
                alt={t(`${tKey}.imageAlt`) as string}
                fill
                sizes="(max-width: 900px) 100vw, 56rem"
                className={styles.heroImage}
                priority
              />
              <span className={styles.heroOverlay} aria-hidden="true" />
            </figure>
          </WrapperMotion>
        ) : null}
      </Container>
    </header>
  );
};

export { ArticleHero };
