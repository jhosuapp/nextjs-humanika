import { useEffect, useState } from 'react';

import { GLITCH } from '@/src/shared/helpers/motion-variants';
import { playFrames, wait } from '@/src/shared/helpers/play-tween';

import { FACES } from './letter-faces';
import { tearLetter, type Tear } from './tear-letter';

type Glitch = {
  /** Typeface on show while the letter is whole. */
  face: number;
  tear: Tear | null;
};

/** Goes through the typefaces for as long as the component lives. */
const useGlitchLoop = (): Glitch => {
  const [glitch, setGlitch] = useState<Glitch>({ face: 0, tear: null });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const change = (from: number, to: number) => {
      const steps = tearLetter(from, to, FACES.length);
      let time = 0;
      let shown = -1;
      return playFrames((dt) => {
        time += dt;
        const step = Math.min(steps.length, Math.floor(time / GLITCH.step));
        const isOver = step === steps.length;
        if (step !== shown) {
          shown = step;
          setGlitch({ face: isOver ? to : from, tear: steps[step] ?? null });
        }
        return isOver;
      }, signal);
    };

    const run = async () => {
      for (let face = 0; ; face = (face + 1) % FACES.length) {
        await wait(face ? GLITCH.hold : GLITCH.first, signal);
        await change(face, (face + 1) % FACES.length);
      }
    };
    run();
    return () => controller.abort();
  }, []);

  return glitch;
};

export { useGlitchLoop };
