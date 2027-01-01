import { describe, expect, it } from "vitest";
import { createAtom, stepAtom } from "./logo-atom-motion";

describe("logo atom", () => {
  it("keeps crashing for two minutes without losing a logo", () => {
    const atom = createAtom(13);
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let crashes = 0;
    let big = 0;
    let farthest = 0;
    for (let frame = 0; frame < 7200; frame += 1) {
      for (const crash of stepAtom(atom, 1 / 60, null, random)) {
        crashes += 1;
        if (crash.power > 1) big += 1;
      }
      for (const e of atom.electrons) farthest = Math.max(farthest, Math.hypot(e.x, e.y));
    }
    expect(crashes).toBeGreaterThan(40);
    expect(crashes).toBeLessThan(260); // more than about two a second is noise
    expect(big).toBeGreaterThan(8);
    expect(farthest).toBeLessThan(1.7);
  });
});
