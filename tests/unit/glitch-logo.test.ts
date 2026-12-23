import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { FACES } from "@/src/shared/components/logo/glitch/letter-faces";
import { SPAN, tearLetter } from "@/src/shared/components/logo/glitch/tear-letter";
import { createRandom } from "@/src/shared/libs/h-scene/math";

import { ROOT } from "./helpers/site-routes";

/** Where the "u" of the wordmark begins, in units of the logo file. */
const NEXT_LETTER = 42.3;
const CAP_HEIGHT = 38.86;

/** Box of a letter once seated in the wordmark. */
const boxOf = ({ path: outline, seat }: (typeof FACES)[number]) => {
  const [left, baseline, size] = seat.match(/-?[\d.]+/g)!.map(Number);
  const numbers = outline.match(/-?\d*\.?\d+/g)!.map(Number);
  const xs = numbers.filter((_, i) => i % 2 === 0).map((x) => left + x * size);
  const ys = numbers.filter((_, i) => i % 2 === 1).map((y) => baseline + y * size);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
};

describe("logo with a living H", () => {
  it.each(FACES.map((face, index) => [index, face] as const))("typeface %i fits in the wordmark", (_, face) => {
    const { left, right, top, bottom } = boxOf(face);
    expect(right).toBeLessThan(NEXT_LETTER - 1.5);
    expect(right).toBeGreaterThan(36);
    expect(left).toBeGreaterThan(-4);
    expect(top).toBeGreaterThan(-3);
    expect(bottom - top).toBeGreaterThan(CAP_HEIGHT * 0.92);
    expect(bottom).toBeLessThan(SPAN.bottom);
  });

  it("starts from the very same H the logo file draws", () => {
    const file = fs.readFileSync(path.join(ROOT, "public/svg/logo-humanika.svg"), "utf8");
    expect(file).toContain('viewBox="0 0 366 42"');
    // First contour of the wordmark: left edge, cap height and right edge of the "H".
    expect(file).toMatch(/d="M8\.69\d* 38\.86\d*H-0\.000\d*V0\.000\d*H8\.69\d*V15\.42\d*H28\.99\d*V0\.000\d*H37\.69/);
    const { left, right, top, bottom } = boxOf(FACES[0]);
    expect([left, top]).toEqual([0, 0]);
    expect(right).toBeCloseTo(37.7, 1);
    expect(bottom).toBeCloseTo(CAP_HEIGHT, 1);
  });

  it("tears from one typeface into the other without leaving holes", () => {
    for (let seed = 1; seed < 200; seed++) {
      const steps = tearLetter(2, 3, FACES.length, createRandom(seed));
      const torn = steps.filter((step) => step !== null);
      const facesOf = (step: (typeof torn)[number]) => new Set(step.strips.map(({ face }) => face));
      expect(facesOf(torn[0])).toEqual(new Set([2]));
      expect(facesOf(torn[torn.length - 1])).toEqual(new Set([3]));
      // Quiet at both ends: the colours have folded back when the letter is left whole.
      expect(torn[torn.length - 1].strips.every(({ shift, echo }) => shift === 0 && echo < 0.5)).toBe(true);
      torn.forEach(({ strips }) => {
        expect(strips[0].top).toBe(SPAN.top);
        strips.slice(1).forEach(({ top }, i) => expect(top).toBeCloseTo(strips[i].top + strips[i].height, 1));
        const last = strips[strips.length - 1];
        expect(last.top + last.height).toBeCloseTo(SPAN.bottom, 1);
        strips.forEach(({ face }) => expect(FACES[face]).toBeDefined());
      });
    }
  });
});
