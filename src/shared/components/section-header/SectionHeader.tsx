import type { ReactNode } from 'react';

import { Text } from '@/src/shared/components/text/Text';
import { revealDelay } from '@/src/shared/helpers/motion-variants';

type SectionHeaderProps = {
  /** Optional kicker above the title; omitted when not provided. */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Wrapper class — owns the section head layout/spacing. */
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
};

/**
 * Shared section header: the eyebrow → title → description cascade reused
 * across home sections and feature views. Typography (variant/colour/weight)
 * and the reveal timing are fixed here so every section stays in lockstep;
 * layout stays with each consumer through the `*ClassName` props.
 */
const SectionHeader = ({
  eyebrow,
  title,
  description,
  className,
  titleClassName,
  descriptionClassName,
}: SectionHeaderProps) => (
  // One cascade only: each line reveals on scroll (REVEAL tokens), staggered
  // by revealDelay. No outer animated wrapper (it used to animate twice).
  <div className={className}>
    {eyebrow ? (
      <Text
        tag="p"
        variant="description_xs"
        color="primary"
        weight="semibold"
        delay={revealDelay(0)}
      >
        {eyebrow}
      </Text>
    ) : null}
    <Text
      className={titleClassName}
      tag="h2"
      variant="title_small"
      color="secondary"
      weight="semibold"
      delay={revealDelay(1)}
    >
      {title}
    </Text>
    {description ? (
      <Text
        className={descriptionClassName}
        tag="p"
        variant="description"
        color="muted"
        delay={revealDelay(2)}
      >
        {description}
      </Text>
    ) : null}
  </div>
);

export { SectionHeader };
