import type { JSX } from 'react';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { Button } from '@/src/shared/components/button/Button';
import { Reveal } from '@/src/shared/components/motion/Reveal';
import { RiseTitle } from '@/src/shared/components/motion/RiseTitle';
import { pushDataLayer } from '@/src/shared/helpers/data-layer';

import { HumanikaScene } from './HumanikaScene';
import styles from './stage-cta.module.css';

type StageCtaProps = {
  t: ITranslations;
  namespace: string;
  demoUrl: string;
  /** Where the copy lives; by default, the `cta` of the page's own namespace. */
  copy?: string;
};

/** Closing call to action: full-width 3D stage that sits on the footer. */
const StageCta = ({ t, namespace, demoUrl, copy = 'cta' }: StageCtaProps): JSX.Element => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  /* Optional: some pages leave it out of their texts. */
  const eyebrow = t(`${copy}.eyebrow`, { defaultValue: '' }) as string;
  const spread = useTransform(scrollYProgress, [0, 1], [0, 0.25]);

  return (
    <section ref={ref} className={styles.section}>
      <HumanikaScene formation="cluster" progress={spread} offsetX={0.5} />
      <div className={styles.inner}>
        <div className={styles.copy}>
          {eyebrow ? (
            <Reveal>
              <p className={styles.eyebrow}>{eyebrow}</p>
            </Reveal>
          ) : null}
          <RiseTitle className={styles.title}>{t(`${copy}.title`) as string}</RiseTitle>
          <Reveal>
            <p className={styles.description}>{t(`${copy}.description`) as string}</p>
          </Reveal>
          <Reveal>
            <Button
              text={t(`${copy}.button`) as string}
              style="primary"
              type="button"
              iconRight={faWhatsapp}
              redirectTo={demoUrl}
              onClick={() => pushDataLayer({ event: 'demo_request_click', page: namespace })}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export { StageCta };
