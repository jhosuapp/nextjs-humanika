import { useMotionValue, type MotionValue } from 'framer-motion';
import { useEffect } from 'react';

import { playFrames } from '@/src/shared/helpers/play-tween';

const UNITS = [100, 10, 1] as const;
/** Speed of a figure that lands without hurry, and extra when it runs late. */
const SPEED = { settle: 8, late: 22 } as const;
/** Close enough to the next number to jump to it. */
const LANDED = 0.985;

type Roll = { from: number; progress: number };

/** One frame of a figure on its way to `target` (times it has changed). */
const step = (roll: Roll, target: number, dt: number): Roll => {
  if (roll.from >= target) return roll;
  // It always rolls between neighbours; the numbers it is late for are skipped.
  const isLate = target - roll.from > 1;
  const speed = SPEED.settle + (isLate ? SPEED.late : 0);
  const progress = roll.progress + (1 - roll.progress) * (1 - Math.exp(-speed * dt));
  if (progress < (isLate ? 0.9 : LANDED)) return { ...roll, progress };
  return { from: isLate ? target - 1 : target, progress: 0 };
};

/**
 * Hundreds, tens and units of the loading counter. Each figure hits the next
 * number and brakes softly on its own, instead of turning all the time like an
 * odometer. The values are digits, 0 … 9.99.
 */
const useCounterDigits = (fill: MotionValue<number>): MotionValue<number>[] => {
  const hundreds = useMotionValue(0);
  const tens = useMotionValue(0);
  const units = useMotionValue(0);

  useEffect(() => {
    const controller = new AbortController();
    const values = [hundreds, tens, units];
    const rolls: Roll[] = UNITS.map(() => ({ from: 0, progress: 0 }));
    void playFrames((dt) => {
      const count = Math.floor(fill.get() * 100 + 1e-6);
      UNITS.forEach((unit, index) => {
        const roll = step(rolls[index], Math.floor(count / unit), dt);
        rolls[index] = roll;
        values[index].set((roll.from % 10) + roll.progress);
      });
      return rolls[2].from >= 100;
    }, controller.signal);
    return () => controller.abort();
  }, [fill, hundreds, tens, units]);

  return [hundreds, tens, units];
};

export { useCounterDigits };
