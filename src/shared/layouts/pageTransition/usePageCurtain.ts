import { useMotionValue, usePresence, useReducedMotion, type MotionValue } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

import { scrollToPendingSection } from '@/src/shared/helpers/navigation';
import { playFrames, playTween } from '@/src/shared/helpers/play-tween';
import { useLenisStore } from '@/src/shared/stores/lenis.store';
import { useLoaderStore } from '@/src/shared/stores/loader.store';

type Ease = [number, number, number, number];

/** Everything the curtain draws depends on these values. */
type CurtainValues = {
  /** Loading bar and counter, 0…1. */
  fill: MotionValue<number>;
  /** Flat bar → "H", 0…1. */
  fold: MotionValue<number>;
  /** "H" → full page, 0…1 (-1: closed, no window). */
  open: MotionValue<number>;
  /** Outlines sent out when the "H" locks, 0…1. */
  echo: MotionValue<number>;
  opacity: MotionValue<number>;
};

const TIMING = { fold: 0.8, open: 1.25, close: 0.9, echo: 0.7, fade: 0.25 } as const;
const OPEN_EASE: Ease = [0.5, 0, 0.2, 1];
const CLOSE_EASE: Ease = [0.6, 0, 0.15, 1];
const ECHO_EASE: Ease = [0, 0, 0.58, 1];

/** Never keep the visitor waiting for slow assets longer than this. */
const MAX_WAIT_MS = 3500;
/** How far the bar gets on its own while the page is still loading. */
const WAIT_LIMIT = 0.94;
const CLOSED = -1;

/**
 * Fills the bar with one continuous movement: the speed changes gradually, so
 * it never stalls or jumps when the page finishes loading.
 */
const playFill = (fill: MotionValue<number>, signal: AbortSignal): Promise<void> => {
  const deadline = performance.now() + MAX_WAIT_MS;
  let speed = 0;
  return playFrames((dt) => {
    const isLoaded = document.readyState === 'complete' || performance.now() > deadline;
    const target = isLoaded ? 1.35 : Math.max(0, WAIT_LIMIT - fill.get()) * 1.4;
    speed += (target - speed) * (1 - Math.exp(-5 * dt));
    fill.set(Math.min(1, fill.get() + speed * dt));
    return fill.get() >= 1;
  }, signal);
};

/**
 * Choreography of <PageTransition>: first load, entrance and exit. Each phase
 * starts from the current state of the curtain, so changing page halfway
 * through another change turns the movement around instead of cutting it.
 */
const usePageCurtain = () => {
  const [isPresent, safeToRemove] = usePresence();
  const reduce = useReducedMotion();
  const setReady = useLoaderStore((state) => state.setReady);
  // Fixed at mount: the intro only plays on the first page of the visit.
  const [isIntro] = useState(() => !useLoaderStore.getState().isReady);

  const overlayRef = useRef<HTMLDivElement>(null);
  const fill = useMotionValue(0);
  const fold = useMotionValue(0);
  const open = useMotionValue(isIntro ? CLOSED : 0);
  const echo = useMotionValue(0);
  const opacity = useMotionValue(1);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    // The CSS safety net is only for pages without scripts: left on, it would
    // hide the curtain for good a few seconds after the page loads.
    const overlay = overlayRef.current;
    const isRevealed = !!overlay && getComputedStyle(overlay).visibility === 'hidden';
    if (overlay) overlay.style.animation = 'none';

    const enter = async () => {
      // Scripts came so late that the page is already in view: no intro.
      if (isIntro && isRevealed) open.set(1);
      if (reduce) {
        setReady();
        await playTween(opacity, 0, { duration: TIMING.fade }, signal);
        scrollToPendingSection(useLenisStore.getState().lenis);
        return;
      }
      if (open.get() < 0) {
        await playFill(fill, signal);
        // Linear: `foldPath` already eases each move, and nothing stops in between.
        await playTween(fold, 1, { duration: TIMING.fold }, signal);
        open.set(0);
        void playTween(echo, 1, { duration: TIMING.echo, ease: ECHO_EASE }, signal);
      }
      setReady();
      await playTween(open, 1, { duration: TIMING.open, ease: OPEN_EASE }, signal);
      scrollToPendingSection(useLenisStore.getState().lenis);
    };

    const leave = async () => {
      if (reduce) {
        await playTween(opacity, 1, { duration: TIMING.fade }, signal);
      } else {
        if (open.get() < 0) open.set(0);
        echo.set(1);
        // Interrupted entrance: less way to go, less time.
        const duration = TIMING.close * Math.max(0.4, open.get());
        await playTween(open, 0, { duration, ease: CLOSE_EASE }, signal);
      }
      setReady();
      safeToRemove?.();
    };

    void (isPresent ? enter() : leave());
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per phase (enter / leave)
  }, [isPresent]);

  const values: CurtainValues = { fill, fold, open, echo, opacity };
  return { values, isIntro, overlayRef };
};

export { usePageCurtain };
export type { CurtainValues };
