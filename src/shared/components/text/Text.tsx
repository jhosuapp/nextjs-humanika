import { motion, useReducedMotion } from 'framer-motion';
import { WrapperMotion } from '@/src/shared/components/wrapper-motion/WrapperMotion';
import type { JSX } from 'react';
import styles from './text.module.css';
import { RiseTitle } from '@/src/shared/components/motion/RiseTitle';
import { revealVariants } from '@/src/shared/motion/reveal.motion';

type Tag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p';
type Variant = 'title' | 'title_small' | 'subtitle' | 'subtitle_small' | 'description' | 'description_small' | 'description_xs';
type Color = 'primary' | 'secondary' | 'tertiary' | 'muted';
type Weight = 'thin' | 'extralight' | 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';

type TextProps = {
  /** On scroll: seconds to wait once it is on screen. */
  delay?: number;
  /** Page heroes: plays on mount at this place of the cascade. */
  heroOrder?: number;
  tag: Tag;
  variant: Variant;
  color?: Color;
  weight?: Weight;
  className?: string;
  children?: React.ReactNode;
  zoomIn?: boolean;
  staggerItem?: boolean;
  /** Render the styled tag without any built-in motion wrapper, so an outer
   *  component can own the animation (used by the article reveal system). */
  noMotion?: boolean;
};

const Text = ({
  delay,
  tag: Tag,
  variant,
  color,
  weight,
  className: customClass,
  children,
  zoomIn,
  staggerItem,
  heroOrder,
  noMotion
}: TextProps): JSX.Element => {
  const reduce = useReducedMotion();

  const className = [
    styles[variant],
    color ? styles[`color_${color}`] : '',
    weight ? styles[`weight_${weight}`] : '',
    customClass ?? '',
  ].filter(Boolean).join(' ');

  if (noMotion) {
    return <Tag className={className}>{children}</Tag>;
  }

  if (staggerItem) {
    const MotionTag = motion[Tag as keyof typeof motion] as typeof motion.div;
    return (
      <MotionTag className={className} variants={revealVariants({ reduce: !!reduce })}>
        {children}
      </MotionTag>
    );
  }

  if (Tag === 'h1' || Tag === 'h2') {
    return (
      <div className="relative w-full">
        <RiseTitle as={Tag} className={className} heroOrder={heroOrder} delay={delay}>
          {children}
        </RiseTitle>
      </div>
    );
  }

  return (
    <WrapperMotion delay={delay} heroOrder={heroOrder} zoomIn={zoomIn}>
      <Tag className={className}>
        {children}
      </Tag>
    </WrapperMotion>
  );
};

export { Text };
