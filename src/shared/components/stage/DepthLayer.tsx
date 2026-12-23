import { useEffect, useRef, type JSX, type RefObject } from 'react';

import type { DepthPhoto } from '@/src/shared/libs/depth-photo/depth-pool';

import styles from './depth-layer.module.css';

type DepthLayerProps = {
  /** Grey map of the photo: white is near, black is far. */
  src: string;
  /** Card that listens to the pointer; the link around it by default. */
  card?: RefObject<HTMLElement | null>;
};

/** Gives depth to the photo next to it while the card is hovered (mouse only). */
const DepthLayer = ({ src, card }: DepthLayerProps): JSX.Element => {
  const layerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const host = card ? card.current : layer?.closest('a');
    const photo = layer?.parentElement?.querySelector('img');
    if (!layer || !host || !photo) return;
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

    let scene: DepthPhoto | null = null;
    let isOpening = false;
    let hasFailed = false;
    let pointer: [number, number] | null = null;

    const open = async () => {
      isOpening = true;
      try {
        const { openDepthPhoto } = await import('@/src/shared/libs/depth-photo/depth-pool');
        scene = await openDepthPhoto(layer, photo, src, () => pointer !== null);
        if (pointer && !scene) hasFailed = true;
        if (pointer) scene?.move(...pointer);
      } catch {
        hasFailed = true;
      }
      isOpening = false;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const box = layer.getBoundingClientRect();
      const inside = (value: number) => Math.max(0, Math.min(1, value));
      pointer = [
        inside((event.clientX - box.left) / box.width),
        inside((event.clientY - box.top) / box.height),
      ];
      if (scene && !scene.isStale()) scene.move(...pointer);
      else if (!isOpening && !hasFailed) void open();
    };
    const onLeave = () => {
      pointer = null;
      scene?.leave();
    };

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    return () => {
      pointer = null;
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      scene?.close();
    };
  }, [card, src]);

  return <span ref={layerRef} className={styles.layer} aria-hidden="true" />;
};

export { DepthLayer };
