import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef, type ElementType, type JSX, type Ref } from 'react';

type WordProps = { word: string; range: [number, number]; progress: MotionValue<number> };

const Word = ({ word, range, progress }: WordProps): JSX.Element => {
  const reduce = useReducedMotion();
  const opacity = useTransform(progress, range, reduce ? [1, 1] : [0.16, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
};

type ScrollTextProps = { text: string; as?: ElementType; className?: string };

/** Text that lights up word by word as it crosses the screen. */
const ScrollText = ({ text, as: Tag = 'p', className }: ScrollTextProps): JSX.Element => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.88', 'end 0.5'] });
  const words = text.split(' ');

  return (
    <Tag ref={ref as Ref<HTMLElement>} className={className}>
      {words.map((word, index) => (
        <Word
          key={`${word}-${index}`}
          word={word}
          progress={scrollYProgress}
          range={[index / words.length, Math.min(1, (index + 1.5) / words.length)]}
        />
      ))}
    </Tag>
  );
};

export { ScrollText };
