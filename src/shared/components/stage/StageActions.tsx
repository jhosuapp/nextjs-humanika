import type { JSX } from 'react';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faArrowRightLong } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { Button } from '@/src/shared/components/button/Button';
import { CustomLink } from '@/src/shared/components/custom-link/CustomLink';
import { pushDataLayer } from '@/src/shared/helpers/data-layer';

import styles from './stage-actions.module.css';

type StageActionsProps = {
  t: ITranslations;
  namespace: string;
  demoUrl: string;
  secondaryHref: string;
};

/** Demo button + secondary link used by the redesigned page heroes. */
const StageActions = ({ t, namespace, demoUrl, secondaryHref }: StageActionsProps): JSX.Element => (
  <div className={styles.actions}>
    <Button
      text={t('hero.primaryCta') as string}
      style="primary"
      type="button"
      iconRight={faWhatsapp}
      redirectTo={demoUrl}
      onClick={() => pushDataLayer({ event: 'demo_request_click', page: namespace })}
    />
    <CustomLink to={secondaryHref} className={styles.link}>
      {t('hero.secondaryCta') as string}
      <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
    </CustomLink>
  </div>
);

export { StageActions };
