import { useMotionValueEvent, useReducedMotion, useScroll, useSpring, useVelocity } from 'framer-motion';
import type { RefObject } from 'react';

const MAX_RIPPLE = 0.15;

/** CSS matrix that maps the (0,0)-(w,h) box to four corners (tl, tr, br, bl). */
const quadMatrix = (w: number, h: number, q: number[]): string => {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const k = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + k * y3;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
};

/**
 * Bends `target` with the scroll speed: the faster the scroll, the wider the
 * edge that is close to the top or bottom of the screen (flat at the centre).
 * `anchor` is the untransformed parent used for measuring.
 */
const useScrollRipple = (
  anchor: RefObject<HTMLElement | null>,
  target: RefObject<HTMLElement | null>,
) => {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const ripple = useSpring(0, { stiffness: 90, damping: 22 });

  useMotionValueEvent(velocity, 'change', (value) => {
    if (reduce) return;
    ripple.set(Math.min(MAX_RIPPLE, (Math.abs(value) / window.innerHeight) * 0.05));
  });

  useMotionValueEvent(ripple, 'change', (value) => {
    const box = anchor.current?.getBoundingClientRect();
    const node = target.current;
    if (!box || !node) return;
    const vh = window.innerHeight;
    if (value < 0.0006 || box.bottom < -vh * 0.3 || box.top > vh * 1.3) {
      node.style.removeProperty('transform');
      return;
    }
    const vw = window.innerWidth;
    const h = node.offsetHeight;
    const { left, top, width: w } = box;
    const stretch = (y: number) =>
      1 + value * (1 - Math.sin(Math.max(0, Math.min(1, y / vh)) * Math.PI)) * (w / vw);
    const x = (edge: number, s: number) => vw / 2 + (edge - vw / 2) * s - left;
    const t = stretch(top);
    const b = stretch(top + h);
    node.style.setProperty('transform', quadMatrix(w, h, [
      x(left, t), 0, x(left + w, t), 0, x(left + w, b), h, x(left, b), h,
    ]));
  });
};

export { useScrollRipple };
