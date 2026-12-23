/** How far a flick travels on its own, in seconds of its speed. */
const FLICK = 0.28;

/**
 * Where a carousel stops after being released: the card closest to the place
 * the flick would reach.
 */
const snapTarget = (stops: number[], max: number, from: number, speed: number): number => {
  const reach = from + speed * FLICK;
  const reachable = stops.map((stop) => Math.min(stop, max));
  return reachable.reduce((best, stop) =>
    Math.abs(stop - reach) < Math.abs(best - reach) ? stop : best,
  );
};

export { snapTarget };
