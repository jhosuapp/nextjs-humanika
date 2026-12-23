import Image from 'next/image';
import { useRouter } from 'next/router';
import {
  motion,
  useAnimationFrame,
  useInView,
  useReducedMotion,
  useScroll,
  useVelocity,
  type PanInfo,
} from 'framer-motion';
import { useRef, type CSSProperties, type JSX, type PointerEvent } from 'react';

import { navigateTo } from '@/src/shared/helpers/navigation';
import { useLenisStore } from '@/src/shared/stores/lenis.store';
import { useLoaderStore } from '@/src/shared/stores/loader.store';

import styles from './product-ring.module.css';

type RingItem = { href: string; image: string; title: string };
type ProductRingProps = { items: RingItem[] };

/** Degrees per second. */
const SPEED = { idle: 3.5, entrance: 110 } as const;
/** How fast the wall goes back to its own pace. */
const FRICTION = 2.2;
const SCROLL_PUSH = 0.012;
/** Fixed tilt of the wall, and how much it turns towards the cursor. */
const TILT = -3;
const LEAN = 6;
/** Further than this from the centre a picture is out of the stage. */
const HIDDEN_FROM = 82;

const START: CSSProperties = { transform: `translateZ(var(--r)) rotateX(${TILT}deg)` };

/** Signed distance to the front, -180…180. */
const fromFront = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;

/**
 * Curved wall of product pictures seen from inside. It turns on its own, can
 * be dragged, follows the scroll and turns a little, only sideways, with the cursor. Decorative: the
 * same links are listed, with text, right below.
 */
const ProductRing = ({ items }: ProductRingProps): JSX.Element => {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const isInView = useInView(stageRef);
  const isReady = useLoaderStore((state) => state.isReady);
  const { scrollY } = useScroll();
  const scrollSpeed = useVelocity(scrollY);
  const state = useRef({ angle: 0, speed: SPEED.entrance as number, isDragging: false, hasMoved: false });
  const lean = useRef({ now: 0, goal: 0 });
  const step = 360 / items.length;

  useAnimationFrame((_, delta) => {
    const ring = ringRef.current;
    if (!ring || reduce || !isInView || !isReady) return;
    const dt = Math.min(delta / 1000, 1 / 20);
    const wall = state.current;
    const view = lean.current;

    if (!wall.isDragging) {
      wall.speed += (SPEED.idle - wall.speed) * (1 - Math.exp(-FRICTION * dt));
      wall.angle += (wall.speed + scrollSpeed.get() * SCROLL_PUSH) * dt;
    }
    view.now += (view.goal - view.now) * (1 - Math.exp(-4 * dt));

    ring.style.transform = `translateZ(var(--r)) rotateX(${TILT}deg) rotateY(${wall.angle + view.now * LEAN}deg)`;
    Array.from(ring.children).forEach((card, i) => {
      const isHidden = Math.abs(fromFront(wall.angle - i * step)) > HIDDEN_FROM;
      (card as HTMLElement).style.visibility = isHidden ? 'hidden' : 'visible';
    });
  });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    lean.current.goal = 0.5 - (event.clientX - box.left) / box.width;
  };

  const handlePan = (_: unknown, info: PanInfo) => {
    // Seen from inside, the wall follows the hand.
    const degrees = 62 / (stageRef.current?.offsetWidth || 1);
    state.current.angle -= info.delta.x * degrees;
    state.current.speed = -info.velocity.x * degrees;
  };

  const handleOpen = (href: string) => {
    if (state.current.hasMoved) return;
    navigateTo(href, router, useLenisStore.getState().lenis);
  };

  return (
    <motion.div
      ref={stageRef}
      className={styles.stage}
      aria-hidden="true"
      onPointerDown={() => {
        state.current.hasMoved = false;
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        lean.current.goal = 0;
      }}
      onPanStart={() => {
        state.current.isDragging = true;
        state.current.hasMoved = true;
      }}
      onPan={handlePan}
      onPanEnd={() => {
        state.current.isDragging = false;
      }}
    >
      <div ref={ringRef} className={styles.ring} style={START}>
        {items.map((item, i) => {
          const distance = Math.abs(fromFront(i * step));
          return (
            <div
              key={item.href}
              className={styles.card}
              style={{
                transform: `rotateY(${-i * step}deg) translateZ(calc(var(--r) * -1))`,
                visibility: distance > HIDDEN_FROM ? 'hidden' : 'visible',
              }}
              onClick={() => handleOpen(item.href)}
            >
              <Image
                src={item.image}
                alt=""
                fill
                draggable={false}
                // The front picture is the largest thing painted first.
                priority={i === 0}
                sizes="(max-width: 1023px) 16rem, 28rem"
                className={styles.image}
              />
              <span className={styles.label}>{item.title}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export { ProductRing };
export type { RingItem };
