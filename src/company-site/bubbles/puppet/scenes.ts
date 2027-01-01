import type { BubblesMood } from "../moods";
import { ramp } from "./node";
import type { Target } from "./pose";

/**
 * Bubbles' big moments (1 January 2027): little plays with props, each a few seconds long. A scene is a trick
 * (what his body does, in seconds since it began) that also moves its props, `act`; sceneArt.ts draws those.
 *
 * drinkUp: a drink was logged, so he has one too, and his belly fills. goalLeap: the day's number, over the
 * celebration's tide: a flip out of the water, then up again with a trophy. driedUp: hours without water; he
 * tips his glass and one drop falls out. bedtime: late at night; a yawn, the blanket, asleep.
 */
export const BUBBLES_SCENES = ["drinkUp", "goalLeap", "driedUp", "bedtime"] as const;
export type BubblesScene = (typeof BUBBLES_SCENES)[number];
export const isScene = (name: string): name is BubblesScene => (BUBBLES_SCENES as readonly string[]).includes(name);

/** The props, each from 0 to 1. */
export type Act = {
  /** The glass: raised to his mouth, how full, put away. */
  lift?: number;
  level?: number;
  away?: number;
  splash?: number;
  /** The empty glass tipping over, and the one drop that falls from it. */
  tip?: number;
  drip?: number;
  blanket?: number;
  asleep?: number;
  cup?: number;
};

/** How long each runs, in milliseconds. goalLeap is as long as the celebration's tide (a test keeps them in step). */
export const SCENE_MS: Readonly<Record<BubblesScene, number>> = { drinkUp: 3900, goalLeap: 4500, driedUp: 5400, bedtime: 6400 };
/** The moment that tells the story on its own, in seconds: what a still picture (reduced motion) shows. */
export const SCENE_STILL: Readonly<Record<BubblesScene, number>> = { drinkUp: 1.3, goalLeap: 3.4, driedUp: 2.35, bedtime: 4.2 };
/** The face under each scene. */
export const SCENE_MOOD: Readonly<Record<BubblesScene, BubblesMood>> = {
  drinkUp: "happy",
  goalLeap: "happy",
  driedUp: "parched",
  bedtime: "sleepy",
};
/** When he leaves the water and when he is back in it, in seconds (celebration.css moves him along the arc). */
export const LEAP_S = [0.95, 2.05] as const;

export const SCENES: Readonly<Record<BubblesScene, (t: number) => Partial<Target>>> = {
  drinkUp: (t) => {
    const gulp = ramp(0.75, 2.3, t);
    const act: Act = { lift: ramp(0.35, 0.7, t), level: 1 - gulp, away: ramp(2.5, 2.75, t), splash: ramp(2.65, 3.45, t) };
    if (t < 0.6) return { act, yaw: -0.04, px: 0.5, py: 0.45, mw: 29, mo: 0.4, aL: 24 };
    if (t < 2.35)
      return {
        act,
        yaw: -0.04,
        pitch: -0.05,
        aL: -18,
        eL: t < 1.6 ? 0.78 : 0,
        eR: t < 1.6 ? 0.78 : 0,
        arc: 1,
        low: 0,
        px: 0.5,
        py: 0.5,
        mw: 9,
        ms: 0.1,
        mo: 0.07,
        mt: 0,
        ch: 1.7,
        by: 5,
        full: gulp,
        puff: gulp * 0.07,
        sq: Math.sin(t * 20) * 0.016,
      };
    if (t < 2.65)
      return { act, yaw: -0.04, sq: -0.1, full: 1, puff: 0.08, eL: 0, eR: 0, arc: 1, mw: 10, ms: 0.5, mo: 0, ch: 1.6 };
    return {
      act,
      full: 1,
      puff: 0.04,
      sq: t < 2.85 ? 0.09 : Math.sin(t * 16) * 0.02,
      y: -14,
      mw: 36,
      mo: 0.9,
      ms: 1,
      aL: 44 + Math.sin(t * 16) * 12,
      aR: 44 - Math.sin(t * 16) * 12,
      by: 12,
      pitch: 0.1,
    };
  },
  goalLeap: (t) => {
    const [out, back] = LEAP_S;
    if (t < out) return { act: { cup: 0 }, sq: -0.14, aL: -84, aR: -84, tail: Math.sin(t * 30) * 22 };
    if (t < back)
      return {
        act: { cup: 0 },
        turn: 360 * ramp(out + 0.1, back - 0.1, t),
        sq: 0.08,
        aL: 30,
        aR: 30,
        spk: 1,
        mw: 36,
        mo: 0.95,
        ms: 1,
        by: 12,
      };
    const cup = ramp(2.55, 2.95, t);
    const beat = Math.sin(t * 9);
    return {
      act: { cup },
      pitch: 0.1,
      rot: beat * 4,
      y: -Math.abs(beat) * 9,
      sq: beat * 0.02,
      aL: 50 + Math.sin(t * 18) * 14,
      mw: 37,
      mo: 0.95,
      ms: 1,
      by: 12,
      ch: 1.5,
      eL: t > 3.1 ? 0 : 1,
      eR: t > 3.1 ? 0 : 1,
      arc: 1,
    };
  },
  driedUp: (t) => {
    const tip = ramp(1.1, 1.8, t);
    const drip = ramp(2.1, 2.7, t) ** 1.5;
    const act: Act = { tip, drip };
    if (t < 1) return { act, sq: Math.sin(t * 8) * 0.03 };
    if (t < 2.05) return { act, px: 0.85, py: -0.1, yaw: 0.02, rot: 3, mo: 0.4, tg: 0.5, by: 8 };
    if (t < 2.95)
      return {
        act,
        px: 0.85,
        py: mix2(-0.1, 0.9, drip),
        yaw: 0.04,
        rot: 5,
        pitch: -0.12,
        mw: 17,
        mo: 0.3,
        tg: 0,
        by: 12,
        eL: 0.9,
        eR: 0.9,
      };
    return {
      act,
      px: 0,
      py: -0.06,
      yaw: -0.14,
      rot: 5,
      ps: 1.45,
      eL: 0.95,
      eR: 0.95,
      zL: 1.08,
      zR: 1.08,
      mw: 15,
      ms: -0.5,
      mo: 0,
      tg: 0,
      by: 9,
      ba: -25,
      pitch: 0.02,
      aL: -70,
      sq: Math.sin(t * 2) * 0.02,
    };
  },
  bedtime: (t) => {
    const act: Act = { blanket: ramp(2, 2.7, t), asleep: ramp(3, 3.6, t) };
    if (t < 0.55) return { act, eL: 0.42, eR: 0.36, mw: 15, mo: 0, ms: 0.2, aL: -60, aR: -60, rot: 3, py: 0.2 };
    // A yawn that goes through all of him.
    if (t < 1.75)
      return {
        act,
        eL: 0,
        eR: 0,
        arc: 1,
        mw: 21,
        ms: -0.1,
        mo: 1.15 * Math.sin(Math.min(1, (t - 0.55) / 1.1) * Math.PI),
        pitch: 0.16,
        sq: 0.1,
        rot: -4,
        aL: 58,
        aR: 58,
        by: 12,
      };
    if (t < 2.75)
      return { act, eL: 0.4, eR: 0.3, mw: 17, mo: 0, ms: 0.7, rot: 0, aL: t < 2.1 ? -50 : 4, aR: t < 2.1 ? -50 : 4, py: 0.4 };
    return {
      act,
      eL: 0,
      eR: 0,
      arc: -1,
      mw: 13,
      ms: 0.5,
      mo: 0.1 + Math.sin(t * 2.2) * 0.08,
      rot: 7,
      pitch: -0.1,
      sq: Math.sin(t * 2.2) * 0.035,
      aL: -60,
      aR: -60,
    };
  },
};
function mix2(a: number, b: number, k: number) {
  return a + (b - a) * k;
}
