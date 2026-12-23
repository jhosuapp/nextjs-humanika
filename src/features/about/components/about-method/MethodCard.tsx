import Image from 'next/image';
import { useRef, type JSX } from 'react';

import { DepthLayer } from '@/src/shared/components/stage/DepthLayer';
import { LockItem } from '@/src/shared/components/stage/LockItem';

import styles from './about-method.module.css';

type MethodStep = { title: string; text: string; alt: string };

type MethodCardProps = {
  step: MethodStep;
  /** Name of the photo and of its depth map. */
  photo: string;
  index: number;
};

const MethodCard = ({ step, photo, index }: MethodCardProps): JSX.Element => {
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    <LockItem index={index} className={styles.item} reach={0.7}>
      <div ref={cardRef} className={styles.card}>
        <div className={styles.media}>
          <Image
            src={`/images/products/${photo}.webp`}
            alt={step.alt}
            fill
            sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 20rem"
            className={styles.photo}
          />
          <DepthLayer src={`/images/depth/${photo}.webp`} card={cardRef} />
        </div>
        <div className={styles.copy}>
          <span className={`${styles.number} gl-degradete-text`} aria-hidden="true">
            {index + 1}
          </span>
          <h3 className={styles.title}>{step.title}</h3>
          <p className={styles.text}>{step.text}</p>
        </div>
      </div>
    </LockItem>
  );
};

export { MethodCard };
export type { MethodStep };
