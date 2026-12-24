import { MAX_WAIT } from './intro-timeline';
import { composeIntro } from './intro-tracks';

/** Seconds the browser gets to take the new score before anything changes. */
const LEAD = 0.06;

const waitForLoad = (seconds: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    if (document.readyState === 'complete') resolve();
    window.addEventListener('load', () => resolve(), { once: true, signal });
    setTimeout(resolve, seconds * 1000);
  });

/**
 * Follows <Intro>, which plays by itself since the first paint, until the "H" is
 * locked. When the page loads, every part goes on from where it is with the
 * score that finishes sooner. Nothing here runs frame by frame.
 */
const playIntro = async (root: HTMLElement, signal: AbortSignal): Promise<void> => {
  const parts = [...root.querySelectorAll<HTMLElement>('[data-part]')];
  const waiting = parts.flatMap((part) => part.getAnimations());
  const startTime = Number(waiting[0]?.startTime ?? performance.now());
  const elapsed = () => (performance.now() - startTime) / 1000;

  await waitForLoad(MAX_WAIT - elapsed(), signal);
  if (signal.aborted) return;

  const { duration, keyframes } = composeIntro(elapsed() + LEAD);
  const playing = parts.map((part) => {
    const animation = part.animate(keyframes[part.dataset.part ?? ''], {
      duration: duration * 1000,
      fill: 'both',
    });
    animation.startTime = startTime;
    return animation;
  });
  waiting.forEach((animation) => animation.cancel());
  await Promise.allSettled(playing.map(({ finished }) => finished));
};

export { playIntro };
