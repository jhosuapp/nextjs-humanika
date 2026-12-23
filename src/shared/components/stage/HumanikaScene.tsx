import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, type MotionValue } from 'framer-motion';

import type { Formation, HScene } from '@/src/shared/libs/h-scene/create-h-scene';
import { DURATION, EASE } from '@/src/shared/helpers/motion-variants';
import { whenIdle } from '@/src/shared/helpers/when-idle';

import { useLoaderStore } from '@/src/shared/stores/loader.store';

import styles from './humanika-scene.module.css';

type HumanikaSceneProps = {
  formation: Formation;
  /** 0→1 scroll progress that drives the scene. */
  progress?: MotionValue<number>;
  /** Horizontal shift of the subject on wide screens (-1…1). */
  offsetX?: number;
  className?: string;
};

/** Clicks on these do their own thing; the rest of the stage is for playing. */
const CONTROLS = 'a, button, input, select, textarea, label, [role="button"]';

/**
 * Decorative 3D canvas. It never blocks the page: the WebGL code is imported
 * when the browser is idle after load, only renders while on screen, and
 * without WebGL2 the stage background stays as is. The pointer pushes the
 * letters and, on a `cluster`, a click repaints them.
 */
const HumanikaScene = ({
  formation,
  progress,
  offsetX = 0,
  className = '',
}: HumanikaSceneProps): JSX.Element => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let scene: HScene | null = null;
    let isCancelled = false;
    let isStarting = false;
    let isVisible = false;
    // Behind the first-load intro the scene is prepared but not played yet.
    const syncActive = () => scene?.setActive(isVisible && useLoaderStore.getState().isReady);
    const unsubscribeLoader = useLoaderStore.subscribe(syncActive);
    const isStatic = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isWide = window.matchMedia('(min-width: 1024px)').matches;

    const start = async () => {
      if (scene || isStarting || isCancelled) return;
      isStarting = true;
      const { createHScene } = await import('@/src/shared/libs/h-scene/create-h-scene');
      if (isCancelled) return;
      const created = await createHScene(canvas, {
        formation,
        isStatic,
        offsetX: isWide ? offsetX : 0,
      });
      if (isCancelled) created?.destroy();
      if (isCancelled || !created) return;
      scene = created;
      scene.setProgress(progress?.get() ?? 0);
      syncActive();
      setIsReady(true);
    };

    let cancelIdle = () => {};
    const schedule = () => {
      cancelIdle();
      cancelIdle = whenIdle(start);
    };

    const visibility = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        syncActive();
        if (!isVisible || scene) return;
        if (document.readyState === 'complete') schedule();
        else window.addEventListener('load', schedule, { once: true });
      },
      { rootMargin: '15%' },
    );
    visibility.observe(canvas);

    const size = new ResizeObserver(() => scene?.resize());
    size.observe(canvas);

    /** Position over the canvas, from -1 to 1 on both axes. */
    const locate = ({ clientX, clientY }: MouseEvent) => {
      const { left, top, width, height } = canvas.getBoundingClientRect();
      const x = ((clientX - left) / width) * 2 - 1;
      const y = 1 - ((clientY - top) / height) * 2;
      return { x, y, isInside: Math.abs(x) <= 1 && Math.abs(y) <= 1 };
    };
    const onPointer = (event: PointerEvent) => {
      if (!scene || !isVisible || event.pointerType === 'touch') return;
      const { x, y, isInside } = locate(event);
      scene.setPointer(x, y, isInside);
    };
    // Touch: a tap or drag also pushes the pieces, and lets go on release.
    const onTouch = (event: PointerEvent) => {
      if (!scene || event.pointerType !== 'touch') return;
      const { x, y, isInside } = locate(event);
      const isDown = event.type !== 'pointerup' && event.type !== 'pointercancel';
      scene.setPointer(x, y, isDown && isInside);
    };
    const stage = formation === 'cluster' ? canvas.closest('section') : null;
    const onClick = (event: MouseEvent) => {
      const { x, y, isInside } = locate(event);
      if (isInside && !(event.target as Element).closest(CONTROLS)) scene?.pulse(x, y);
    };
    stage?.addEventListener('click', onClick);
    const touchEvents = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const;
    touchEvents.forEach((type) => window.addEventListener(type, onTouch, { passive: true }));
    window.addEventListener('pointermove', onPointer, { passive: true });
    const onLeaveWindow = () => scene?.setPointer(0, 0, false);
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);
    const unsubscribe = progress?.on('change', (value) => scene?.setProgress(value));

    return () => {
      isCancelled = true;
      window.removeEventListener('load', schedule);
      window.removeEventListener('pointermove', onPointer);
      stage?.removeEventListener('click', onClick);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      touchEvents.forEach((type) => window.removeEventListener(type, onTouch));
      cancelIdle();
      visibility.disconnect();
      size.disconnect();
      unsubscribe?.();
      unsubscribeLoader();
      scene?.destroy();
    };
  }, [formation, offsetX, progress]);

  return (
    <motion.canvas
      ref={canvasRef}
      className={`${styles.canvas} ${className}`}
      aria-hidden="true"
      initial={false}
      animate={{ opacity: isReady ? 1 : 0 }}
      transition={{ duration: DURATION.slow, ease: EASE }}
    />
  );
};

export { HumanikaScene };
