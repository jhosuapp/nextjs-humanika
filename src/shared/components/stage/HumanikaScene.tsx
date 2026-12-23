import { useEffect, useRef, useState, type JSX } from 'react';
import { motion, type MotionValue } from 'framer-motion';

import type { Formation, HScene, Tone } from '@/src/shared/libs/h-scene/create-h-scene';
import { DURATION, EASE } from '@/src/shared/helpers/motion-variants';

import { useLoaderStore } from '@/src/shared/stores/loader.store';

import styles from './humanika-scene.module.css';

type HumanikaSceneProps = {
  formation: Formation;
  /** 0→1 scroll progress that drives the scene. */
  progress?: MotionValue<number>;
  /** Horizontal shift of the subject on wide screens (-1…1). */
  offsetX?: number;
  tone?: Tone;
  className?: string;
};

/**
 * Decorative 3D canvas. It never blocks the page: the WebGL code is imported
 * when the browser is idle after load, only renders while on screen, and
 * without WebGL2 the stage background stays as is.
 */
const HumanikaScene = ({
  formation,
  progress,
  offsetX = 0,
  tone = 'light',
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
        tone,
      });
      if (isCancelled) created?.destroy();
      if (isCancelled || !created) return;
      scene = created;
      scene.setProgress(progress?.get() ?? 0);
      syncActive();
      setIsReady(true);
    };

    let idleId = 0;
    const schedule = () => {
      if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(start, { timeout: 2500 });
      else idleId = setTimeout(start, 600) as unknown as number;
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

    const onPointer = (event: PointerEvent) => {
      if (!scene || !isVisible || event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = 1 - ((event.clientY - rect.top) / rect.height) * 2;
      scene.setPointer(x, y, Math.abs(x) <= 1 && Math.abs(y) <= 1);
    };
    // Touch: a tap or drag also pushes the pieces, and lets go on release.
    const onTouch = (event: PointerEvent) => {
      if (!scene || event.pointerType !== 'touch') return;
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = 1 - ((event.clientY - rect.top) / rect.height) * 2;
      const isDown = event.type !== 'pointerup' && event.type !== 'pointercancel';
      scene.setPointer(x, y, isDown && Math.abs(x) <= 1 && Math.abs(y) <= 1);
    };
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
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      touchEvents.forEach((type) => window.removeEventListener(type, onTouch));
      window.cancelIdleCallback?.(idleId);
      clearTimeout(idleId);
      visibility.disconnect();
      size.disconnect();
      unsubscribe?.();
      unsubscribeLoader();
      scene?.destroy();
    };
  }, [formation, offsetX, progress, tone]);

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
