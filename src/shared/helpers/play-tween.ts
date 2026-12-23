import { cubicBezier, type MotionValue } from 'framer-motion';

/** Longest step per frame: after a freeze the movement goes on from where it
 *  was, instead of skipping the part nobody saw. */
const MAX_STEP = 1 / 20;

/** Calls `onFrame(dt)` (seconds) until it returns true or the signal aborts. */
const playFrames = (onFrame: (dt: number) => boolean, signal: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    let last = 0;
    const step = (now: number) => {
      if (signal.aborted) return;
      const dt = last ? Math.min((now - last) / 1000, MAX_STEP) : 0;
      last = now;
      if (onFrame(dt)) resolve();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

/** Like the rest of this file: once aborted, it never resolves. */
const wait = (seconds: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(() => {
      if (!signal.aborted) resolve();
    }, seconds * 1000);
  });

type TweenOptions = { duration: number; ease?: [number, number, number, number] };

/**
 * Tween for movements that must never be cut (the page curtain). Framer's
 * `animate` follows the wall clock, so a busy browser makes it jump; this one
 * waits. An aborted tween never resolves: nothing after it runs.
 */
const playTween = (
  value: MotionValue<number>,
  to: number,
  { duration, ease }: TweenOptions,
  signal: AbortSignal,
): Promise<void> => {
  const from = value.get();
  const curve = ease ? cubicBezier(...ease) : (t: number) => t;
  let time = 0;
  return playFrames((dt) => {
    time += dt;
    const progress = Math.min(1, time / duration);
    value.set(progress === 1 ? to : from + (to - from) * curve(progress));
    return progress === 1;
  }, signal);
};

export { playFrames, playTween, wait };
