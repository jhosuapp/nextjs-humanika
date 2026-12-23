import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { motion, useReducedMotion } from 'framer-motion';
import type { JSX } from 'react';

import { DURATION, EASE, EASE_ENTER } from '@/src/shared/helpers/motion-variants';

import styles from './faq-section.module.css';

type FaqItemProps = {
  id: string;
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
};

const FaqItem = ({ id, question, answer, isOpen, onToggle }: FaqItemProps): JSX.Element => {
  const reduce = useReducedMotion();
  const panelId = `faq-panel-${id}`;
  const buttonId = `faq-trigger-${id}`;

  return (
    <div className={`${styles.item} gl-gradient-box`} data-open={isOpen}>
      <h3 className={styles.itemHeading}>
        <button
          id={buttonId}
          type="button"
          className={styles.trigger}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className={styles.question}>{question}</span>
          <motion.span
            className={styles.chevron}
            initial={false}
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: reduce ? 0 : DURATION.fast, ease: EASE }}
            aria-hidden="true"
          >
            <FontAwesomeIcon icon={faChevronDown} />
          </motion.span>
        </button>
      </h3>

      {/* Always in the HTML (crawlers and AI search read every answer); only
          the height animates. Closed panels are inert for keyboard/AT users. */}
      <motion.div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={styles.panel}
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0 }}
        transition={{ duration: reduce ? 0 : DURATION.base, ease: EASE }}
      >
        <motion.p
          className={styles.answer}
          initial={false}
          animate={{ opacity: isOpen ? 1 : 0, y: isOpen || reduce ? 0 : 24 }}
          transition={{
            duration: reduce ? 0 : isOpen ? DURATION.slow : DURATION.fast / 2,
            delay: isOpen && !reduce ? 0.08 : 0,
            ease: EASE_ENTER,
          }}
        >
          {answer}
        </motion.p>
      </motion.div>
    </div>
  );
};

export { FaqItem };
