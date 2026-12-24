import { cubicBezier, type MotionValue } from 'framer-motion';

/** Longest step per frame of a device that keeps up: after a freeze the
 *  movement goes on from where it was, instead of skipping what nobody saw. */
const MAX_STEP = 1 / 20;
/** Frames that tell the pace of the device, and how much one can exceed it. */
const PACE = { frames: 5, margin: 1.5 } as const;

const median = (values: number[]): number =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/**
 * Seconds to advance after a frame that took `elapsed`. One long frame among
 * short ones is a freeze and gets cut; when they are all long the device is just
 * slow, and it skips frames but never plays in slow motion.
 */
const createPacer = (): ((elapsed: number) => number) => {
  const recent: number[] = Array(PACE.frames).fill(1 / 60);
  return (elapsed) => {
    recent.shift();
    recent.push(elapsed);
    return Math.min(elapsed, Math.max(MAX_STEP, median(recent) * PACE.margin));
  };
};

/** Calls `onFrame(dt)` (seconds) until it returns true or the signal aborts. */
const playFrames = (onFrame: (dt: number) => boolean, signal: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const pace = createPacer();
    let last = 0;
    const step = (now: number) => {
      if (signal.aborted) return;
      const dt = last ? pace((now - last) / 1000) : 0;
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

export { createPacer, playFrames, playTween, wait };
