import { useMotionValue, usePresence, useReducedMotion, type MotionValue } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

import { scrollToPendingSection } from '@/src/shared/helpers/navigation';
import { playTween } from '@/src/shared/helpers/play-tween';
import { useLenisStore } from '@/src/shared/stores/lenis.store';
import { useLoaderStore } from '@/src/shared/stores/loader.store';

import { playIntro } from './intro/play-intro';

type Ease = [number, number, number, number];

/** Everything the curtain draws depends on these values. */
type CurtainValues = {
  /** "H" → full page, 0…1 (-1: closed, no window). */
  open: MotionValue<number>;
  /** Outlines sent out when the "H" locks, 0…1. */
  echo: MotionValue<number>;
  opacity: MotionValue<number>;
};

const TIMING = { open: 1.25, close: 0.9, echo: 0.7, fade: 0.25 } as const;
const OPEN_EASE: Ease = [0.5, 0, 0.2, 1];
const CLOSE_EASE: Ease = [0.6, 0, 0.15, 1];
const ECHO_EASE: Ease = [0, 0, 0.58, 1];

const CLOSED = -1;

/**
 * Choreography of <PageTransition>: first load, entrance and exit. Each phase
 * starts from the current state of the curtain, so changing page halfway
 * through another change turns the movement around instead of cutting it.
 */
const usePageCurtain = () => {
  const [isPresent, safeToRemove] = usePresence();
  const reduce = useReducedMotion();
  const setReady = useLoaderStore((state) => state.setReady);
  const setOpen = useLoaderStore((state) => state.setOpen);
  // Fixed at mount: the intro only plays on the first page of the visit.
  const [isIntro] = useState(() => !useLoaderStore.getState().isReady);

  const overlayRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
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
        setOpen(true);
        scrollToPendingSection(useLenisStore.getState().lenis);
        return;
      }
      if (open.get() < 0 && introRef.current) {
        await playIntro(introRef.current, signal);
        if (signal.aborted) return;
        open.set(0);
        void playTween(echo, 1, { duration: TIMING.echo, ease: ECHO_EASE }, signal);
      }
      setReady();
      await playTween(open, 1, { duration: TIMING.open, ease: OPEN_EASE }, signal);
      setOpen(true);
      scrollToPendingSection(useLenisStore.getState().lenis);
    };

    const leave = async () => {
      setOpen(false);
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

  const values: CurtainValues = { open, echo, opacity };
  return { values, isIntro, overlayRef, introRef };
};

export { usePageCurtain };
export type { CurtainValues };
