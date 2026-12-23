import {
  animate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type AnimationPlaybackControls,
} from 'framer-motion';
import { useRef, useState, type JSX, type MouseEvent, type PointerEvent, type ReactNode } from 'react';

import { DragCursor } from './DragCursor';
import styles from './drag-carousel.module.css';
import { snapTarget } from './snap-target';

type DragCarouselProps = {
  /** Cards, as `<li>`. */
  children: ReactNode;
  /** Text of the sign that follows the mouse. */
  dragText: string;
};

/** Pixels the mouse moves before a click becomes a drag. */
const THRESHOLD = 5;
const FOLLOW = { stiffness: 290, damping: 20 } as const;
const SETTLE = { type: 'spring', stiffness: 150, damping: 26 } as const;

const hasMore = (list: HTMLElement) => list.scrollWidth > list.clientWidth + 1;

/**
 * Row of cards: three per view on desktop, two on tablets and one on phones.
 * It is a native scroller (touch, trackpad, keyboard and no-JS work as is);
 * with a mouse it can also be dragged, and only when there are more cards than
 * fit a "Drag" sign follows the cursor.
 */
const DragCarousel = ({ children, dragText }: DragCarouselProps): JSX.Element => {
  const settling = useRef<AnimationPlaybackControls | null>(null);
  const drag = useRef({ isDown: false, hasMoved: false, startX: 0, startLeft: 0, lastX: 0, lastTime: 0, speed: 0 });
  const reduce = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const x = useSpring(useMotionValue(0), FOLLOW);
  const y = useSpring(useMotionValue(0), FOLLOW);

  const handleEnter = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== 'mouse' || !hasMore(event.currentTarget)) return;
    // Shows up right under the mouse instead of flying from its last place.
    x.jump(event.clientX);
    y.jump(event.clientY);
    setIsHovered(true);
  };

  const handleDown = (event: PointerEvent<HTMLUListElement>) => {
    const list = event.currentTarget;
    drag.current.hasMoved = false;
    if (event.pointerType !== 'mouse' || event.button !== 0 || !hasMore(list)) return;
    settling.current?.stop();
    drag.current = {
      isDown: true,
      hasMoved: false,
      startX: event.clientX,
      startLeft: list.scrollLeft,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      speed: 0,
    };
  };

  const handleMove = (event: PointerEvent<HTMLUListElement>) => {
    x.set(event.clientX);
    y.set(event.clientY);

    const state = drag.current;
    if (!state.isDown) return;
    const list = event.currentTarget;
    if (!state.hasMoved) {
      if (Math.abs(event.clientX - state.startX) < THRESHOLD) return;
      state.hasMoved = true;
      list.setPointerCapture(event.pointerId);
      // Before the first move: snapping would fight the hand.
      list.dataset.dragging = 'true';
      setIsDragging(true);
    }
    const dt = Math.max(1, event.timeStamp - state.lastTime) / 1000;
    state.speed += ((state.lastX - event.clientX) / dt - state.speed) * 0.35;
    state.lastX = event.clientX;
    state.lastTime = event.timeStamp;
    list.scrollLeft = state.startLeft - (event.clientX - state.startX);
  };

  const handleUp = (event: PointerEvent<HTMLUListElement>) => {
    const state = drag.current;
    if (!state.isDown) return;
    state.isDown = false;
    if (!state.hasMoved) return;
    setIsDragging(false);

    const list = event.currentTarget;
    const cards = Array.from(list.children) as HTMLElement[];
    const stops = cards.map((card) => card.offsetLeft - cards[0].offsetLeft);
    // Held still before letting go: no flick.
    const speed = event.timeStamp - state.lastTime > 80 ? 0 : state.speed;
    const target = snapTarget(stops, list.scrollWidth - list.clientWidth, list.scrollLeft, speed);
    const release = () => {
      delete list.dataset.dragging;
    };
    if (reduce) {
      list.scrollLeft = target;
      release();
      return;
    }
    settling.current = animate(list.scrollLeft, target, {
      ...SETTLE,
      velocity: speed,
      onUpdate: (left) => {
        list.scrollLeft = left;
      },
      onComplete: release,
    });
  };

  // The end of a drag is not a click on the card under the mouse.
  const handleClick = (event: MouseEvent) => {
    if (!drag.current.hasMoved) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <>
      <ul
        className={styles.list}
        data-more={isHovered}
        onPointerEnter={handleEnter}
        onPointerLeave={() => setIsHovered(false)}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onClickCapture={handleClick}
        onDragStart={(event) => event.preventDefault()}
      >
        {children}
      </ul>
      <DragCursor x={x} y={y} text={dragText} isActive={isHovered || isDragging} isPressed={isDragging} />
    </>
  );
};

export { DragCarousel };
