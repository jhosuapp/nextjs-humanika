import { gzipSync } from "node:zlib";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { motionValue } from "framer-motion";

import { createPacer, playTween } from "@/src/shared/helpers/play-tween";
import { BAR, STEM, foldPose, letterPath } from "@/src/shared/layouts/pageTransition/h-window";
import { MAX_WAIT, simulateIntro, simulateWait } from "@/src/shared/layouts/pageTransition/intro/intro-timeline";
import { composeIntro, composeWaitStyles } from "@/src/shared/layouts/pageTransition/intro/intro-tracks";

describe("first load: timeline", () => {
  it("counts to 100, folds and ends, however late the page loads", () => {
    for (const loadedAt of [0, 0.4, 2, MAX_WAIT, 6]) {
      const last = simulateIntro(loadedAt).at(-1)!;
      expect(last.fill).toBe(1);
      expect(last.fold).toBe(1);
      expect(last.figures.map(({ from }) => from)).toEqual([1, 10, 100]);
    }
  });

  it("ends about two seconds after the page loads, or sooner", () => {
    for (const loadedAt of [0, 0.4, 2, MAX_WAIT])
      expect(simulateIntro(loadedAt).at(-1)!.time - loadedAt).toBeLessThan(2.1);
  });

  it("only goes forward", () => {
    simulateIntro(1.2).reduce((previous, frame) => {
      expect(frame.fill).toBeGreaterThanOrEqual(previous.fill);
      expect(frame.fold).toBeGreaterThanOrEqual(previous.fold);
      return frame;
    });
  });

  it("is the same until the page loads, so the score can change halfway", () => {
    const early = simulateIntro(1);
    const late = simulateIntro(3);
    const shared = early.findIndex(({ time }) => time >= 1);
    expect(early.slice(0, shared + 1)).toEqual(late.slice(0, shared + 1));
    expect(early.length).toBeLessThan(late.length);
    expect(simulateWait().slice(0, shared + 1)).toEqual(early.slice(0, shared + 1));
  });
});

describe("first load: keyframes", () => {
  const score = composeIntro(0.5);

  it("cover the whole animation, in order", () => {
    for (const keys of Object.values(score.keyframes)) {
      const offsets = keys.map(({ offset }) => Number(offset));
      expect(offsets[0]).toBe(0);
      expect(offsets.at(-1)).toBe(1);
      expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
    }
  });

  it("only use properties browsers animate without the main thread", () => {
    for (const key of Object.values(score.keyframes).flat())
      expect(["offset,transform", "offset,opacity"]).toContain(Object.keys(key).join());
    // Percentages of the box would bring it back to the main thread.
    expect(JSON.stringify(score.keyframes)).not.toContain("%");
  });

  it("travel light in the HTML of every page", () => {
    const css = composeWaitStyles();
    expect(gzipSync(css).length).toBeLessThan(2048);
    expect(css).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("leave the pieces exactly where the letter of the curtain is", () => {
    const { x, y, angle, thickness } = foldPose(1);
    // The stem stands up: its length is now its height.
    expect(angle).toBeCloseTo(-90);
    const corners = letterPath(0)
      .slice(1, -1)
      .split("L")
      .map((point) => point.split(" ").map(Number));
    const [right, bottom] = [0, 1].map((axis) => Math.max(...corners.map((c) => c[axis])));
    expect(x + STEM.width / 2).toBeCloseTo(right, 1);
    expect(y + STEM.height / 2).toBeCloseTo(bottom, 1);
    expect(thickness * STEM.width).toBeCloseTo(BAR.height, 5);
  });
});

describe("pace of the page curtain", () => {
  it("goes on from where it was after a freeze", () => {
    const pace = createPacer();
    expect(pace(1 / 60)).toBeCloseTo(1 / 60);
    expect(pace(0.5)).toBeCloseTo(0.05);
    expect(pace(1 / 60)).toBeCloseTo(1 / 60);
  });

  it("does not play in slow motion on a device that is always slow", () => {
    const pace = createPacer();
    const advanced = Array.from({ length: 20 }, () => pace(0.12)).reduce((a, b) => a + b, 0);
    expect(advanced / (20 * 0.12)).toBeGreaterThan(0.9);
  });

  describe("with frames", () => {
    let frames: FrameRequestCallback[] = [];
    beforeEach(() => {
      frames = [];
      vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
    });
    afterEach(() => vi.unstubAllGlobals());

    it("a slow phone takes about the same time as a fast one", async () => {
      const value = motionValue(0);
      const done = playTween(value, 1, { duration: 1.25 }, new AbortController().signal);
      let now = 1000;
      while (value.get() < 1) {
        const frame = frames.shift()!;
        frame(now);
        now += 110;
      }
      await done;
      expect((now - 1000) / 1000).toBeLessThan(1.25 + 0.4);
    });
  });
});
