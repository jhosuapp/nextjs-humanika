import { useEffect, useRef, type JSX, type RefObject } from 'react';

import type { DepthPhoto } from '@/src/shared/libs/depth-photo/create-depth-photo';

import styles from './depth-layer.module.css';

type DepthLayerProps = {
  /** Grey map of the photo: white is near, black is far. */
  src: string;
  /** Card that listens to the pointer and holds the photo. */
  card: RefObject<HTMLElement | null>;
};

/** Gives depth to the photo next to it while the card is hovered (mouse only). */
const DepthLayer = ({ src, card }: DepthLayerProps): JSX.Element => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = card.current;
    const photo = canvas?.parentElement?.querySelector('img');
    if (!canvas || !host || !photo) return;
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

    let scene: DepthPhoto | null = null;
    let isStarted = false;
    let isCancelled = false;
    let pointer: [number, number] | null = null;

    const start = async () => {
      isStarted = true;
      const { createDepthPhoto } = await import('@/src/shared/libs/depth-photo/create-depth-photo');
      const created = await createDepthPhoto(canvas, photo, src).catch(() => null);
      if (isCancelled) created?.destroy();
      else scene = created;
      if (pointer) scene?.move(...pointer);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      const inside = (value: number) => Math.max(0, Math.min(1, value));
      pointer = [
        inside((event.clientX - box.left) / box.width),
        inside((event.clientY - box.top) / box.height),
      ];
      if (!isStarted) void start();
      scene?.move(...pointer);
    };
    const onLeave = () => {
      pointer = null;
      scene?.leave();
    };

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    return () => {
      isCancelled = true;
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      scene?.destroy();
    };
  }, [card, src]);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
};

export { DepthLayer };
