import type { BubblesMood } from "../moods";
import { ramp } from "./node";
import { type Act, type BubblesScene, SCENES } from "./scenes";
import { SHOW_MOVES, type ShowMove } from "./shows";
import { type DRILLS, drillPose, SPORT_MOVES, SPORTS, type Sport, type SportMove } from "./sports";

/**
 * How Bubbles moves (1 January 2027). He is one puppet: every part has a number (how open an eye is, where a
 * fin points, how far he has turned), and each number is a spring. A face or a trick is only a new set of
 * numbers, so any face melts into any other, and the light parts (fins, crest, tail) trail behind the heavy
 * ones. draw.ts turns one set of numbers into one picture.
 */
export type Pose = {
  /** Where he is, how he leans, squash and stretch, and how blown up he is. */
  x: number;
  y: number;
  rot: number;
  sq: number;
  puff: number;
  /** Which way his round head has turned: side to side, and up and down. */
  yaw: number;
  pitch: number;
  /** Fins (they are his arms): angle up from flat, and how they curl. */
  aL: number;
  aR: number;
  bL: number;
  bR: number;
  /** How much further than usual each arm stretches. */
  lL: number;
  lR: number;
  /** Each arm flexed (the flex only): 0 is his fin, 1 is an elbow, a fist and a big round muscle. */
  mL: number;
  mR: number;
  /** What trails behind, and how far his spikes are out. */
  tail: number;
  crest: number;
  cape: number;
  spk: number;
  /** Eyes: open, size, lower lid, lid slant, where he looks, pupil size, and whether a shut eye smiles (1) or rests (-1). */
  eL: number;
  eR: number;
  zL: number;
  zR: number;
  low: number;
  lid: number;
  px: number;
  py: number;
  ps: number;
  arc: number;
  /** Brows: up, worried (-) or cross (+), one higher than the other. */
  by: number;
  ba: number;
  bs: number;
  /** Mouth: width, smile, open, crooked, teeth, tongue. */
  mw: number;
  ms: number;
  mo: number;
  mk: number;
  mt: number;
  tg: number;
  /** Cheeks, and a belly full of water. */
  ch: number;
  full: number;
};
export type PoseKey = keyof Pose;
/** A target: the numbers, plus turns that are followed exactly (no spring): round his own middle, or head over tail. */
export type Target = Pose & {
  spin?: number;
  turn?: number /** Which foot is up, in his sneakers. */;
  step?: number /** How long the move has run, for what it brings with it; null once over. */;
  moveT?: number | null /** The props of a scene (scenes.ts). */;
  act?: Act;
};

export const REST: Readonly<Pose> = {
  x: 0,
  y: 0,
  rot: 0,
  sq: 0,
  puff: 0,
  yaw: -0.3,
  pitch: 0,
  aL: -38,
  aR: -38,
  bL: 12,
  bR: 12,
  lL: 0,
  lR: 0,
  mL: 0,
  mR: 0,
  tail: 0,
  crest: 0,
  cape: 0,
  spk: 0.62,
  eL: 1,
  eR: 1,
  zL: 1,
  zR: 1,
  low: 0,
  lid: 0,
  px: 0,
  py: 0,
  ps: 1,
  arc: 1,
  by: 0,
  ba: 0,
  bs: 0,
  mw: 25,
  ms: 0.75,
  mo: 0,
  mk: 0,
  mt: 1,
  tg: 0,
  ch: 1,
  full: 0,
};
const KEYS = Object.keys(REST) as PoseKey[];

/** Stiffness and damping. Big parts are heavy; the crest and tail are loose and settle last; eyelids snap. */
const SOFT: Partial<Record<PoseKey, readonly [number, number]>> = {
  x: [90, 13],
  y: [120, 13],
  rot: [110, 11],
  sq: [330, 15],
  puff: [170, 11],
  yaw: [85, 14],
  pitch: [95, 14],
  aL: [150, 11],
  aR: [150, 11],
  bL: [90, 8],
  bR: [90, 8],
  lL: [240, 17],
  lR: [240, 17],
  mL: [300, 14],
  mR: [300, 14],
  tail: [80, 7],
  crest: [120, 6],
  cape: [50, 6],
  spk: [200, 9],
  eL: [900, 48],
  eR: [900, 48],
};

const LAUGH: Partial<Pose> = { eL: 0, eR: 0, arc: 1, mw: 37, ms: 0.9, mo: 1, by: 8, ch: 1.35, aL: -62, aR: -62, pitch: 0.1 };
const SMUG: Partial<Pose> = {
  eL: 0.52,
  eR: 0.62,
  low: 0.2,
  mw: 27,
  ms: 0.75,
  mk: 13,
  bs: 11,
  by: 2,
  px: -0.35,
  yaw: -0.42,
  aL: -50,
  aR: -50,
  bL: -30,
  bR: -30,
};
const SHOCK: Partial<Pose> = {
  zL: 1.18,
  zR: 1.18,
  ps: 0.46,
  mw: 15,
  ms: -0.1,
  mo: 0.95,
  mt: 0,
  by: 22,
  aL: 52,
  aR: 52,
  spk: 1.15,
  pitch: 0.05,
  ch: 0.4,
};
const MAD: Partial<Pose> = {
  eL: 0.66,
  eR: 0.66,
  lid: 20,
  low: 0.16,
  ps: 0.8,
  mw: 24,
  ms: -0.85,
  by: -7,
  ba: 27,
  aL: -22,
  aR: -22,
  bL: -75,
  bR: -75,
  spk: 1.1,
  ch: 1.5,
  yaw: -0.16,
};
const STAR: Partial<Pose> = { ps: 1.05, mw: 34, ms: 0.9, mo: 0.85, by: 12, ch: 1.2, aL: 42, aR: 42, zL: 1.06, zR: 1.06 };

/** Every face, as what is different from resting. */
export const FACES: Readonly<Record<BubblesMood, Partial<Pose>>> = {
  normal: { low: 0.14 },
  happy: { low: 0.1, mw: 33, ms: 0.95, mo: 0.55, by: 7, ch: 1.25, aL: -14, aR: -14 },
  thirsty: {
    eL: 0.5,
    eR: 0.44,
    mw: 21,
    ms: -0.3,
    mo: 0.42,
    tg: 0.45,
    by: -1,
    ba: -16,
    ps: 0.86,
    py: 0.18,
    aL: -74,
    aR: -74,
    rot: 6,
    pitch: -0.1,
    spk: 0.35,
    ch: 0.3,
    tail: -14,
    crest: 20,
  },
  parched: {
    eL: 0.42,
    eR: 0.38,
    mw: 23,
    ms: -0.35,
    mo: 0.6,
    tg: 1.2,
    mt: 0,
    by: 0,
    ba: -24,
    ps: 0.8,
    py: 0.3,
    aL: -84,
    aR: -84,
    rot: 9,
    pitch: -0.16,
    spk: 0.28,
    ch: 0.1,
    tail: -20,
    crest: 34,
  },
  dried: {
    mw: 23,
    ms: -0.4,
    mo: 0.6,
    tg: 1.7,
    mt: 0,
    by: 2,
    ba: -20,
    aL: -88,
    aR: -88,
    rot: 14,
    pitch: -0.12,
    spk: 0.22,
    ch: 0,
    tail: -24,
    crest: 46,
  },
  laughing: LAUGH,
  love: { ps: 1.05, mw: 31, ms: 1, mo: 0.62, by: 9, ch: 1.5, aL: 28, aR: 28, bL: 85, bR: 85, rot: -5 },
  wink: { eR: 0, arc: 1, mw: 30, ms: 1, mo: 0.36, mk: 5, by: 7, bs: 5, rot: 6, ch: 1.2 },
  shocked: SHOCK,
  sleepy: {
    eL: 0,
    eR: 0,
    arc: -1,
    mw: 12,
    ms: 0.1,
    mo: 0.34,
    mt: 0,
    by: -1,
    ba: -7,
    aL: -78,
    aR: -78,
    rot: 9,
    pitch: -0.18,
    ch: 1.1,
  },
  proud: {
    eL: 0,
    eR: 0,
    arc: 1,
    pitch: 0.17,
    rot: -4,
    mw: 27,
    ms: 1,
    by: 9,
    ch: 1.35,
    aL: -16,
    aR: -16,
    bL: -115,
    bR: -115,
    spk: 0.85,
  },
  cheeky: { mw: 27, ms: 1, mo: 0.42, tg: 0.75, mt: 0, by: 9, bs: 4, rot: 5, ch: 1.35, low: 0.16, aL: 30, aR: 30, bL: 40, bR: 40 },
  sad: {
    eL: 0.8,
    eR: 0.8,
    lid: -15,
    ps: 1.22,
    py: 0.24,
    mw: 21,
    ms: -0.95,
    mt: 0,
    by: 2,
    ba: -25,
    aL: -78,
    aR: -78,
    pitch: -0.16,
    spk: 0.4,
    ch: 0.6,
    crest: 24,
  },
  grumpy: MAD,
  nervous: { zL: 1.05, zR: 1.05, ps: 0.64, px: 0.42, mw: 25, ms: -0.15, by: 9, ba: -20, aL: 22, aR: 22, bL: 98, bR: 98, ch: 0.8 },
  party: { ps: 1.18, mw: 36, ms: 1, mo: 0.9, by: 11, ch: 1.35, aL: 56, aR: 56, low: 0.06 },
  cool: { mw: 27, ms: 0.85, mk: 9, by: 3, bs: 8, yaw: -0.36, pitch: 0.05, aL: -46, aR: -46, bL: -40, bR: -40 },
  giga: {
    eL: 0.4,
    eR: 0.5,
    low: 0.24,
    mw: 23,
    ms: 0.45,
    mk: 11,
    mt: 0,
    by: 1,
    bs: 19,
    ba: 9,
    px: -0.25,
    yaw: -0.48,
    pitch: -0.06,
    rot: -6,
    ps: 0.9,
    aL: -44,
    aR: -44,
    bL: -70,
    bR: -70,
    ch: 0.7,
  },
  smirk: SMUG,
  wtf: {
    zL: 1.24,
    zR: 0.92,
    eR: 0.42,
    ps: 0.55,
    mw: 22,
    ms: -0.2,
    mo: 0.6,
    mk: 6,
    mt: 0,
    by: 9,
    bs: -14,
    rot: -6,
    aL: 34,
    aR: -40,
    ch: 0.5,
  },
  freaky: {
    eL: 0.55,
    eR: 0.5,
    low: 0.18,
    mw: 27,
    ms: 0.95,
    mo: 0.4,
    tg: 0.85,
    mt: 0,
    mk: 9,
    by: 10,
    bs: 6,
    px: -0.3,
    yaw: -0.4,
    rot: 6,
    ch: 1.6,
  },
  excuseme: {
    eL: 0.55,
    eR: 0.5,
    px: 0.95,
    py: 0,
    mw: 17,
    ms: -0.15,
    mt: 0,
    mk: -5,
    by: 3,
    bs: 10,
    ps: 0.85,
    yaw: -0.38,
    aL: -30,
    aR: -30,
    bL: -60,
    bR: -60,
  },
  sideeye: { eL: 0.5, eR: 0.46, px: -0.95, py: 0.1, mw: 18, ms: -0.3, mt: 0, mk: 4, by: -3, bs: 5, ps: 0.85, yaw: -0.08 },
  skull: { ...LAUGH, mw: 39, mo: 1.12, rot: -7, by: 12, aL: 20, aR: -20 },
  bruh: { eL: 0.45, eR: 0.45, mw: 21, ms: 0, mt: 0, by: -3, ps: 0.9, ch: 0.5, yaw: -0.2, aL: -66, aR: -66 },
  sus: {
    eL: 0.44,
    eR: 0.4,
    low: 0.2,
    py: 0.15,
    mw: 19,
    ms: -0.3,
    mt: 0,
    mk: 7,
    by: -4,
    ba: 12,
    bs: 9,
    ps: 0.85,
    yaw: -0.36,
    ch: 0.6,
  },
  nerd: { mw: 26, ms: 0.85, mt: 1.5, by: 8, py: 0.2, ps: 0.95, yaw: -0.16, aL: -52, aR: -52, bL: 105, bR: 105 },
  pleading: {
    ps: 1.5,
    zL: 1.1,
    zR: 1.1,
    py: -0.08,
    mw: 15,
    ms: -0.35,
    mt: 0,
    by: 9,
    ba: -24,
    ch: 1.35,
    aL: 6,
    aR: 6,
    bL: 118,
    bR: 118,
    pitch: 0.05,
  },
  mindblown: { ...SHOCK, zL: 1.12, zR: 1.12, by: 8, spk: 0.9 },
  tea: { eL: 0.52, eR: 0.48, px: 0.75, mw: 9, ms: 0.1, mo: 0.07, mt: 0, by: 5, bs: 8, ps: 0.9, yaw: -0.12, ch: 1.3 },
  spikeburst: { ...SHOCK, spk: 3, mo: 0.55, puff: 0.03 },
  bloated: {
    puff: 0.1,
    full: 1.5,
    eL: 0.56,
    eR: 0.52,
    mw: 10,
    ms: -0.1,
    mo: 0.12,
    mt: 0,
    by: 4,
    ba: -12,
    ch: 2.1,
    aL: -18,
    aR: -18,
    spk: 0.45,
  },
  rockstar: {
    eL: 0,
    eR: 0,
    arc: 1,
    lid: 12,
    mw: 36,
    ms: 0.9,
    mo: 1,
    tg: 0.7,
    mt: 1,
    by: 2,
    ba: 16,
    ch: 1.1,
    aL: -50,
    aR: -42,
    bL: 95,
    bR: 75,
    yaw: -0.24,
    spk: 0.9,
  },
  punk: { ...SMUG, by: -2, ba: 12, spk: 1 },
  king: { eL: 0.6, eR: 0.66, mw: 28, ms: 0.95, mk: 5, by: 3, bs: 7, pitch: 0.08, aL: -16, aR: -16, bL: -115, bR: -115 },
  frozen: { ps: 0.66, zL: 1.04, zR: 1.04, mw: 27, ms: 0, mo: 0.36, by: 8, ba: -18, aL: 4, aR: 4, bL: 112, bR: 112, ch: 0 },
  birthday: { low: 0.08, mw: 36, ms: 1, mo: 0.88, by: 11, ch: 1.4, ps: 1.12, aL: 40, aR: 40 },
  starstruck: STAR,
  firedUp: { ...MAD, mw: 29, ms: -0.35, mk: 5, ba: 22, by: -5, aL: 24, aR: 24, bL: 62, bR: 62 },
  chill: { eL: 0, eR: 0, arc: -1, mw: 25, ms: 0.85, mt: 0, by: 6, ch: 1.3, aL: -30, aR: -30, pitch: 0.06, spk: 0.5 },
  silly: { eR: 0, arc: 1, zL: 1.12, mw: 31, ms: 1, mo: 0.72, tg: 1.1, mt: 1, by: 11, bs: 4, rot: 7, ch: 1.4, aL: 46, aR: 46 },
};

/** A face held: what a still picture shows. */
export const held = (mood: BubblesMood, extra?: Partial<Pose>): Target => ({ ...REST, ...FACES[mood], ...extra });

export type PuppetTrick =
  | "hello"
  | "puff"
  | "spin"
  | "flip"
  | "wave"
  | "cheer"
  | "float"
  | "bounce"
  | "zoom"
  | "blow"
  | "peek"
  | "shimmy"
  | "roll"
  | NewTrick
  | SportMove
  | ShowMove
  | Sport
  | "noseSwim"
  | "swim"
  | "dart"
  | "balloon"
  | BubblesScene;

/** Moves shown in the closet (2 January 2027). Motion only: each goes to the music in his head. */
export const NEW_TRICKS = [
  "dance",
  "floss",
  "robot",
  "disco",
  "jacks",
  "flex",
  "clap",
  "bow",
  "dizzy",
  "sneeze",
  "hiccup",
  "giggle",
  "karate",
  "moonwalk",
  "facepalm",
  "kisses",
  "juggle",
  "stretch",
  "dj",
  "headbang",
  "noseDance",
  "vibe",
] as const;
export type NewTrick = (typeof NEW_TRICKS)[number];

/** Blown up: spikes out, cheeks full, eyes wide, a little "o", fins flapping for balance. */
const puffed = (t: number, puff: number): Partial<Target> => ({
  // He swells up from his belly, so he never drops over a caption under him.
  puff,
  y: -106 * puff,
  spk: 2,
  zL: 1.15,
  zR: 1.15,
  eL: 1,
  eR: 1,
  ps: 0.5,
  mw: 11,
  mo: 0.2,
  ms: -0.2,
  mt: 0,
  tg: 0,
  by: 18,
  ch: 1.7,
  aL: 8 + Math.sin(t * 26) * 9,
  aR: 8 - Math.sin(t * 26) * 9,
  sq: Math.sin(t * 22) * 0.012,
});
const gulp: Partial<Target> = {
  sq: -0.11,
  puff: -0.1,
  eL: 0,
  eR: 0,
  arc: -1,
  mw: 9,
  mo: 0,
  ms: 0,
  tg: 0,
  ch: 1.6,
  spk: 0.3,
  aL: -70,
  aR: -70,
};
const wave = (t: number): Partial<Target> => ({
  yaw: -0.12,
  rot: -5,
  aR: 62 + Math.sin(t * 13) * 23,
  bR: Math.sin(t * 13 - 1) * 26,
});

/** One hand on his nose, the other waving over his head: 1.6 seconds a side, sinking as he goes. */
const noseMove = (t: number): Partial<Target> => {
  const turn = 1.6;
  const right = Math.floor(t / turn) % 2 === 0;
  const k = (t % turn) / turn;
  const s = Math.sin(t * 7.85 * 1.25);
  const sway = 54 + s * 24;
  const pinch = { a: NOSE_A, b: NOSE_B, l: NOSE_L };
  return {
    aR: right ? pinch.a : sway,
    bR: right ? pinch.b : s * 34,
    lR: right ? pinch.l : 16,
    aL: right ? sway : pinch.a,
    bL: right ? s * 34 : pinch.b,
    lL: right ? 16 : pinch.l,
    rot: s * 8,
    x: s * 10,
    y: -14 + k * 44,
    sq: -Math.abs(s) * 0.03,
    yaw: 0,
    pitch: 0.04,
    eL: 0,
    eR: 0,
    arc: k < 0.5 ? 1 : -1,
    by: 9,
    mw: 13,
    ms: 0.5,
    mo: 0,
    mt: 0,
    ch: 2,
    tail: s * 24,
    step: s * 9,
  };
};
const NOSE_A = 132;
const NOSE_B = 70;
const NOSE_L = 36;

/**
 * The tricks, in seconds since each began: what changes, and null once it is over. They crouch first, then
 * go, then settle. bubbles.css carries the ones that travel (hops, the zoom, the float); here is what his
 * body does meanwhile.
 */
export const TRICKS: Readonly<Record<PuppetTrick, (t: number) => Partial<Target> | null>> = {
  ...SCENES,
  ...SPORT_MOVES,
  ...SHOW_MOVES,
  ...(Object.fromEntries(SPORTS.map((sport) => [sport, (t: number) => drillPose(sport, t)])) as Record<
    keyof typeof DRILLS,
    (t: number) => Partial<Target> | null
  >),
  swim: () => null,
  // Side to side on the beat, one arm up, then the other.
  dance: (t) => {
    if (t > 4) return null;
    const b = t * 7.4;
    const s = Math.sin(b);
    const up = Math.sin(b / 2) > 0;
    return {
      x: s * 15,
      rot: s * 9,
      y: -Math.abs(Math.cos(b)) * 15,
      sq: Math.cos(b * 2) * 0.06,
      aL: up ? 74 : -34,
      aR: up ? -34 : 74,
      bL: up ? 12 : -95,
      bR: up ? -95 : 12,
      yaw: s * 0.24,
      tail: s * 24,
      step: s * 11,
      mw: 35,
      ms: 1,
      mo: 0.6,
      by: 9,
    };
  },
  // Both arms swing across together while he leans the other way.
  floss: (t) => {
    if (t > 3.6) return null;
    const s = Math.sin(t * 11.5);
    const k = Math.tanh(s * 3);
    return {
      rot: -k * 8,
      x: -k * 11,
      aL: -52 + k * 42,
      aR: -52 - k * 42,
      bL: 10,
      bR: 10,
      yaw: k * 0.1,
      sq: Math.abs(s) * 0.03,
      step: k * 9,
      mw: 29,
      ms: 0.9,
      mo: 0.2,
      by: 7,
      tail: k * 20,
    };
  },
  // Stops dead on each beat, like a machine.
  robot: (t) => {
    if (t > 4) return null;
    const n = Math.floor(t / 0.42) % 6;
    const at = [
      [0, 86, -0.5, 0],
      [90, 0, 0.35, -7],
      [0, 0, 0.35, 0],
      [-80, 0, -0.5, 7],
      [0, -80, -0.1, 0],
      [86, 86, -0.1, 0],
    ][n];
    return {
      aL: at[0],
      aR: at[1],
      bL: n % 2 ? 88 : 0,
      bR: n % 2 ? 0 : 88,
      yaw: at[2],
      rot: at[3],
      sq: t % 0.42 < 0.07 ? -0.05 : 0,
      mw: 25,
      ms: 0,
      mo: n % 2 ? 0.26 : 0,
      mt: 1,
      eL: 0.8,
      eR: 0.8,
      by: 3,
      low: 0,
      step: n % 2 ? 9 : -9,
    };
  },
  // One finger to the ceiling, then down across his body.
  disco: (t) => {
    if (t > 3.8) return null;
    const up = Math.sin(t * 6.6) > 0;
    return {
      aR: up ? 58 : -150,
      bR: 0,
      lR: up ? 22 : 8,
      aL: -40,
      bL: -105,
      rot: up ? -9 : 7,
      x: up ? -7 : 7,
      y: up ? -13 : 0,
      yaw: up ? 0.24 : -0.36,
      px: up ? 0.6 : -0.3,
      py: up ? -0.6 : 0.35,
      sq: up ? 0.07 : -0.05,
      step: up ? 10 : -10,
      mw: 34,
      ms: 1,
      mo: 0.55,
      by: 10,
    };
  },
  jacks: (t) => {
    if (t > 3.2) return null;
    const k = (1 - Math.cos(t * 9.5)) / 2;
    return {
      y: -34 * Math.sin(k * Math.PI) * 0.8,
      aL: -66 + k * 142,
      aR: -66 + k * 142,
      sq: -0.07 + k * 0.13,
      mw: 27,
      ms: 0.5,
      mo: 0.35 + k * 0.3,
      ch: 1.9,
      by: 5,
      step: 0,
    };
  },
  // Winds up, then both arms pop out and pump; then he turns and shows off one, looking right at it.
  flex: (t) => {
    if (t > 4.4) return null;
    if (t < 0.4) return { sq: -0.15, y: 12, aL: -60, aR: -60, ch: 1.7, eL: 0.5, eR: 0.5, lid: 12, mw: 18, ms: -0.1, by: -5 };
    const pump = Math.max(0, Math.sin((t - 0.4) * 8.2));
    const strong = { bL: 20, bR: 20, spk: 1.25, eL: 0.62, eR: 0.66, lid: 9, by: -3, step: 0 };
    if (t < 2.3)
      return {
        ...strong,
        aL: 2 + pump * 7,
        aR: 2 + pump * 7,
        mL: 0.7 + pump * 0.5,
        mR: 0.7 + pump * 0.5,
        sq: 0.04 + pump * 0.045,
        puff: 0.03,
        yaw: 0,
        mw: 30,
        ms: 0.5,
        mo: 0.35,
        tg: 0,
        mt: 2,
      };
    return {
      ...strong,
      aL: -46,
      mL: 0,
      aR: 4 + pump * 9,
      mR: 0.9 + pump * 0.65,
      yaw: 0.3,
      px: 0.85,
      py: -0.1,
      rot: -7,
      sq: 0.03 + pump * 0.04,
      mw: 29,
      ms: 0.9,
      mk: 9,
      bs: 10,
    };
  },
  // Pinches his nose, one arm up and swaying, and wiggles down as if going under; then up, and the other hand.
  noseDance: (t) => (t > 6.4 ? null : noseMove(t)),
  // Head back, rocking side to side to the music in his headphones, eyes mostly shut.
  vibe: (t) => {
    if (t > 8.1) return null;
    const b = (t / 0.81) * Math.PI;
    const s = Math.sin(b);
    const side = Math.tanh(s * 2.2);
    const nod = Math.abs(Math.cos(b));
    const open = t % 3.24 > 2.1;
    return {
      rot: side * 13,
      x: side * 13,
      yaw: -0.08 + side * 0.2,
      pitch: 0.24 - nod * 0.07,
      y: nod * 9,
      sq: -nod * 0.035,
      eL: open ? 0.52 : 0,
      eR: open ? 0.52 : 0,
      arc: -1,
      low: 0,
      px: side * 0.25,
      py: -0.75,
      by: 9 + nod * 3,
      ba: -5,
      mw: 27,
      ms: 0.75,
      mk: side * 4,
      mo: 0,
      ch: 1.2,
      aL: -46 + side * 14,
      aR: -46 - side * 14,
      bL: 34,
      bR: 34,
      tail: side * 16,
      step: side * 7,
    };
  },
  clap: (t) => {
    if (t > 2.6) return null;
    const k = Math.abs(Math.sin(t * 9.5));
    return {
      aL: -164 + (1 - k) * 34,
      aR: -164 + (1 - k) * 34,
      bL: -12,
      bR: -12,
      lL: 10 * k,
      lR: 10 * k,
      y: -k * 9,
      sq: k * 0.035,
      yaw: 0,
      mw: 33,
      ms: 1,
      mo: 0.28,
      by: 10,
      ch: 1.5,
      pitch: 0.16,
      step: k * 8,
    };
  },
  bow: (t) =>
    t > 2.3
      ? null
      : t < 0.4
        ? { aR: 60, aL: 20, sq: 0.05, by: 8 }
        : t < 1.5
          ? {
              rot: 13,
              pitch: -0.3,
              aR: -166,
              bR: -8,
              aL: 14,
              bL: -20,
              lL: 8,
              eL: 0,
              eR: 0,
              arc: 1,
              sq: -0.09,
              mw: 28,
              ms: 0.9,
              mo: 0,
            }
          : { aL: 30, aR: 30, mw: 34, ms: 1, mo: 0.5, by: 9 },
  dizzy: (t) => {
    if (t > 3.2) return null;
    const k = 1 - t / 3.2;
    return {
      rot: Math.sin(t * 5) * 17 * k,
      x: Math.sin(t * 5 + 1) * 15 * k,
      yaw: -0.1 + Math.sin(t * 5) * 0.3 * k,
      px: Math.cos(t * 13) * 0.75 * k,
      py: Math.sin(t * 13) * 0.75 * k,
      ps: 0.6,
      zL: 1.14,
      zR: 1.14,
      eL: 1,
      eR: 1,
      mw: 21,
      ms: -0.1,
      mo: 0.35,
      mk: Math.sin(t * 7) * 8,
      tg: 0.5,
      by: 9,
      ba: -13,
      aL: 12 + Math.sin(t * 9) * 20,
      aR: 12 - Math.sin(t * 9) * 20,
    };
  },
  sneeze: (t) =>
    t > 2.5
      ? null
      : t < 1.15
        ? {
            pitch: 0.1 + t * 0.14,
            sq: t * 0.09,
            eL: 1 - t * 0.75,
            eR: 1 - t * 0.75,
            mw: 17,
            mo: 0.2 + t * 0.55,
            ms: -0.1,
            by: 9 + t * 7,
            ba: -14,
            aL: -22,
            aR: -22,
            puff: t * 0.07,
            ch: 1.5,
          }
        : t < 1.4
          ? {
              pitch: -0.34,
              sq: -0.24,
              y: 17,
              eL: 0,
              eR: 0,
              arc: -1,
              mw: 27,
              mo: 1,
              tg: 0.6,
              spk: 2.5,
              aL: 46,
              aR: 46,
              by: -6,
              puff: -0.1,
            }
          : { sq: Math.sin(t * 20) * 0.02, mw: 15, ms: -0.1, mo: 0.1, eL: 0.7, eR: 0.7, by: 7, ba: -8, ch: 2 },
  hiccup: (t) => {
    if (t > 3.1) return null;
    const k = t % 1.02;
    return k < 0.15
      ? {
          y: -36,
          sq: 0.15,
          eL: 1,
          eR: 1,
          zL: 1.14,
          zR: 1.14,
          ps: 0.6,
          mw: 10,
          mo: 0.24,
          ms: -0.1,
          mt: 0,
          by: 20,
          aL: 22,
          aR: 22,
          spk: 1.5,
        }
      : { y: 0, mw: 17, ms: -0.1, mo: 0, px: k > 0.5 ? -0.5 : 0, by: 4, ba: -9, aL: -10, bL: 0, lL: 0, aR: -150, bR: -10 };
  },
  giggle: (t) => {
    if (t > 2.5) return null;
    return {
      eL: 0,
      eR: 0,
      arc: 1,
      aR: 142,
      bR: 40,
      lR: 4,
      aL: -150,
      bL: -12,
      sq: Math.sin(t * 25) * 0.032,
      y: Math.sin(t * 25) * 4,
      rot: 5 + Math.sin(t * 5) * 3,
      mw: 17,
      ms: 0.9,
      mo: 0.15,
      ch: 2,
      by: 7,
      yaw: -0.05,
    };
  },
  karate: (t) => {
    if (t > 2.9) return null;
    const k = Math.floor(t / 0.48) % 2;
    return t < 0.4
      ? { sq: -0.11, aL: 30, aR: 30, bL: 90, bR: 90, eL: 0.7, eR: 0.7, lid: 14, ms: -0.2 }
      : {
          rot: k ? -13 : 13,
          x: k ? 15 : -15,
          aR: k ? 12 : 40,
          bR: k ? 0 : 105,
          aL: k ? 40 : 12,
          bL: k ? 105 : 0,
          yaw: k ? 0.35 : -0.5,
          sq: t % 0.48 < 0.1 ? 0.08 : 0,
          eL: 0.76,
          eR: 0.76,
          lid: 15,
          ba: 18,
          by: -4,
          mw: 22,
          ms: -0.1,
          mo: 0.6,
          spk: 1.1,
          step: k ? 14 : -14,
        };
  },
  // Slides back while his feet walk forward.
  moonwalk: (t) => {
    if (t > 4) return null;
    const k = Math.sin((t / 4) * Math.PI * 2);
    return {
      x: k * 44,
      yaw: -0.58,
      rot: -7,
      aL: -52 + Math.sin(t * 9) * 26,
      aR: -52 - Math.sin(t * 9) * 26,
      step: Math.sin(t * 9) * 15,
      sq: Math.sin(t * 18) * 0.016,
      eL: 0.55,
      eR: 0.55,
      mw: 27,
      ms: 0.85,
      mk: 10,
      by: 3,
      bs: 8,
      tail: Math.sin(t * 9) * 16,
    };
  },
  facepalm: (t) =>
    t > 2.8
      ? null
      : t < 0.3
        ? { aR: 60, by: -2, mw: 20, ms: -0.3 }
        : {
            aR: 104,
            bR: 62,
            lR: 46,
            pitch: -0.1,
            rot: 6 + (t > 1 && t < 2 ? Math.sin(t * 9) * 5 : 0),
            eL: 0,
            eR: 0,
            arc: -1,
            mw: 19,
            ms: -0.55,
            mo: 0,
            by: 0,
            ba: -9,
            sq: -0.04,
            aL: -74,
            yaw: 0.06,
          },
  kisses: (t) => {
    if (t > 2.9) return null;
    const k = (t % 1.4) / 1.4;
    return k < 0.38
      ? { aR: 148, bR: 40, lR: 2, mw: 8, ms: 0, mo: 0.13, mt: 0, eL: 0.4, eR: 0.4, ch: 1.9, pitch: 0.1, yaw: 0.05 }
      : { aR: 34, bR: -10, lR: 12, mw: 31, ms: 1, mo: 0.4, eR: 0, arc: 1, rot: -6, ch: 1.9, by: 8, yaw: 0.04 };
  },
  juggle: (t) => {
    if (t > 4) return null;
    const s = Math.sin(t * 9);
    return {
      aL: 2 + s * 27,
      aR: 2 - s * 27,
      bL: 34,
      bR: 34,
      px: Math.sin(t * 4.5) * 0.7,
      py: -0.75,
      pitch: 0.13,
      yaw: -0.05,
      mw: 25,
      ms: 0.7,
      mo: 0.3,
      by: 12,
      rot: s * 2.4,
      step: s * 6,
    };
  },
  stretch: (t) =>
    t > 2.9
      ? null
      : t < 1.35
        ? {
            sq: 0.17,
            y: -11,
            aL: 78,
            aR: 78,
            eL: 0,
            eR: 0,
            arc: -1,
            mw: 19,
            mo: 0.6,
            ms: 0,
            pitch: 0.15,
            by: 10,
            rot: Math.sin(t * 4) * 5,
          }
        : t < 1.8
          ? { sq: -0.13, aL: -62, aR: -62, mw: 27, ms: 1, mo: 0, eL: 0, eR: 0, arc: 1 }
          : { mw: 31, ms: 1, mo: 0.35, by: 7, aL: -10, aR: -10 },
  dj: (t) => {
    if (t > 4) return null;
    const s = Math.sin(t * 8.2);
    return {
      aR: 18,
      bR: 140 + Math.sin(t * 16.4) * 12,
      aL: -22 + Math.sin(t * 19) * 11,
      bL: 46,
      pitch: s * 0.1,
      y: -Math.abs(s) * 9,
      rot: s * 5,
      yaw: -0.16 + s * 0.12,
      eL: 0.6,
      eR: 0.6,
      mw: 31,
      ms: 0.95,
      mk: 7,
      by: 4,
      bs: 6,
      step: s * 8,
    };
  },
  headbang: (t) => {
    if (t > 3.2) return null;
    const s = Math.sin(t * 13.5);
    return {
      pitch: s * 0.33,
      y: s * 15,
      sq: s * 0.06,
      aR: 64,
      aL: -36,
      bL: 82,
      eL: 0,
      eR: 0,
      arc: -1,
      lid: 10,
      mw: 34,
      ms: 0.4,
      mo: 0.9,
      tg: 0.5,
      ba: 17,
      by: -2,
      crest: s * 32,
      rot: -4,
    };
  },
  hello: (t) => (t > 2.1 ? null : t < 0.45 ? { aL: 20, aR: 30 } : { ...wave(t), mw: 33, mo: 0.55, ms: 0.95 }),
  wave: (t) => (t > 1.9 ? null : t < 0.16 ? { sq: -0.1, aR: -60 } : wave(t)),
  puff: (t) =>
    t > 1.55
      ? null
      : t < 0.24
        ? gulp
        : t < 1.05
          ? puffed(t, 0.36)
          : { puff: -0.05, sq: 0.1, x: Math.sin(t * 30) * 9, rot: Math.sin(t * 24) * 8, spk: 0.9 },
  float: (t) => (t > 2.3 ? null : t < 0.2 ? gulp : t < 1.9 ? puffed(t, 0.3) : { puff: -0.04, sq: 0.06 }),
  cheer: (t) => {
    if (t > 2.3) return null;
    if (t < 0.26) return { sq: -0.17, y: 18, aL: -88, aR: -88, pitch: -0.12 };
    if (t < 0.7) return { sq: 0.1, y: -66, aL: 66, aR: 66, bL: -16, bR: -16, pitch: 0.2, spk: 1, mw: 36, mo: 0.95, ms: 1 };
    if (t < 0.86) return { sq: -0.13, y: 12, aL: 10, aR: 10, mw: 36, mo: 0.9, ms: 1 };
    return {
      sq: Math.sin(t * 17) * 0.035,
      aL: 48 + Math.sin(t * 17) * 16,
      aR: 48 - Math.sin(t * 17) * 16,
      rot: Math.sin(t * 8.5) * 6,
      mw: 36,
      mo: 0.9,
      ms: 1,
      by: 10,
    };
  },
  spin: (t) =>
    t > 1.7
      ? null
      : t < 0.2
        ? { sq: -0.12, yaw: 0.35 }
        : t < 1
          ? { spin: ramp(0.2, 0.98, t) * 2, sq: 0.06, y: -30, aL: -14, aR: -14, spk: 0.8 }
          : { sq: t < 1.15 ? -0.1 : 0, aL: 60, aR: 60, yaw: -0.1 },
  flip: (t) =>
    t > 1.5
      ? null
      : t < 0.16
        ? { sq: -0.14, aL: -80, aR: -80 }
        : t < 0.95
          ? { turn: -360 * ramp(0.14, 0.9, t), sq: 0.06, aL: -10, aR: -10 }
          : { sq: t < 1.1 ? -0.1 : 0, aL: 58, aR: 58 },
  bounce: (t) => (t > 1.5 ? null : { aL: 20 + Math.sin(t * 16) * 30, aR: 20 + Math.sin(t * 16) * 30 }),
  zoom: (t) => (t > 1.7 ? null : { tail: Math.sin(t * 40) * 26, aL: -70, aR: -70, sq: -0.05, yaw: -0.5 }),
  blow: (t) =>
    t > 1.5
      ? null
      : t < 0.3
        ? { ch: 1.9, mw: 9, mo: 0, ms: 0, tg: 0, sq: 0.04, by: 5 }
        : t < 0.95
          ? { ch: 1.3, mw: 10, mo: 0.24, ms: -0.1, mt: 0, tg: 0, by: 10, eL: 0.7, eR: 0.7 }
          : { mw: 30, ms: 1, mo: 0.4, by: 8 },
  peek: (t) => (t > 1.7 ? null : t < 1 ? { aL: -84, aR: -84, px: Math.sin(t * 7), by: 8 } : { aL: 50, aR: 50, by: 12 }),
  shimmy: (t) =>
    t > 1.3
      ? null
      : {
          rot: Math.sin(t * 20) * 11,
          x: Math.sin(t * 20) * 9,
          tail: Math.sin(t * 30) * 24,
          aL: 20 + Math.sin(t * 20) * 30,
          aR: 20 - Math.sin(t * 20) * 30,
        },
  roll: (t) => (t > 1.4 ? null : t < 1.1 ? { aL: -84, aR: -84, sq: -0.04, eL: 0, eR: 0 } : { aL: 50, aR: 50 }),
  /** Swimming hard, for the background cameos: seen from the side, tail going, fins back. */
  /** The same dance while he swims by: turned a little the way he is going, so each hand reaches that much more or less. */
  noseSwim: (t) => {
    const p = noseMove(t);
    const right = (p.aR ?? 0) === NOSE_A;
    return { ...p, y: 0, yaw: -0.2, tail: Math.sin(t * 13) * 24, lR: right ? NOSE_L + 20 : p.lR, lL: right ? p.lL : NOSE_L - 18 };
  },
  dart: (t) => ({ yaw: -0.62, tail: Math.sin(t * 13) * 20, aL: -62 + Math.sin(t * 13) * 10, aR: -62 - Math.sin(t * 13) * 10 }),
  /** The cameo where he blows up, drifts like a balloon and lets go (bubblesCameo.css, 'puff'): timed as its parts are. */
  balloon: (t) => {
    const k = t / BALLOON_S;
    if (k < 0.15) return { yaw: -0.5, tail: Math.sin(t * 13) * 18 };
    if (k < 0.18) return gulp;
    if (k < 0.77) return { ...puffed(t, 0.02), y: 0 };
    if (k < 0.85) return { mw: 20, mo: 1, ms: -0.1, mt: 0, eL: 1, eR: 1, zL: 1.2, zR: 1.2, ps: 0.5, by: 20, aL: 60, aR: 60 };
    return { yaw: -0.5, tail: Math.sin(t * 16) * 20 };
  },
};
/** How long the balloon cameo lasts, in seconds (CAMEO_MS.puff; a test keeps the two in step). */
export const BALLOON_S = 11;

/** Faces that keep moving while they are held. The held pose is always one of the moments in it. */
const ALIVE: Partial<Record<BubblesMood, (t: number) => Partial<Target>>> = {
  laughing: (t) => ({ sq: Math.sin(t * 19) * 0.03, y: -Math.abs(Math.sin(t * 9.5)) * 7 }),
  skull: (t) => ({ sq: Math.sin(t * 21) * 0.035, rot: -7 + Math.sin(t * 5) * 5 }),
  love: (t) => ({ rot: Math.sin(t * 2.4) * 6 }),
  parched: (t) => ({ tg: 1.1 + Math.sin(t * 8) * 0.16, sq: Math.sin(t * 8) * 0.018 }),
  thirsty: (t) => ({ tg: 0.4 + Math.sin(t * 7) * 0.12 }),
  nervous: (t) => ({ px: Math.sin(t * 1.7) > 0 ? 0.5 : -0.5, x: Math.sin(t * 40) * 1.2 }),
  freaky: (t) => ({ by: 10 + (Math.sin(t * 1.7) > 0.2 ? Math.sin(t * 15) * 6 : 0) }),
  sus: (t) => ({ px: Math.sin(t * 1.9) > 0 ? 0.85 : -0.85 }),
  // Wide eyes, then he slides them over and holds the look.
  excuseme: (t) => (t % 4.2 < 0.8 ? { eL: 1, eR: 1, px: 0, zL: 1.1, zR: 1.1, by: 14, bs: 0 } : {}),
  rockstar: (t) => ({
    pitch: Math.sin(t * 8.2) * 0.14,
    rot: Math.sin(t * 8.2) * 7,
    y: Math.abs(Math.sin(t * 4.1)) * -8,
    aR: -42 + Math.sin(t * 16.4) * 16,
  }),
  frozen: (t) => ({ x: Math.sin(t * 46) * 2.6, mo: 0.36 + Math.sin(t * 38) * 0.06 }),
  party: (t) => ({
    rot: Math.sin(t * 6.4) * 7,
    y: -Math.abs(Math.sin(t * 6.4)) * 9,
    aL: 56 + Math.sin(t * 12.8) * 14,
    aR: 56 - Math.sin(t * 12.8) * 14,
  }),
  starstruck: (t) => ({ y: -Math.abs(Math.sin(t * 5)) * 8 }),
  firedUp: (t) => ({ sq: Math.sin(t * 24) * 0.012, aL: 24 + Math.sin(t * 9) * 12, aR: 24 - Math.sin(t * 9) * 12 }),
  bloated: (t) => ({ aL: -18 + Math.sin(t * 24) * 14, aR: -18 - Math.sin(t * 24) * 14, sq: t % 2.6 < 0.16 ? 0.12 : 0 }),
  spikeburst: (t) => ({ x: Math.sin(t * 50) * (t < 0.7 ? 4 : 0) }),
  sleepy: (t) => ({ sq: Math.sin(t * 1.9) * 0.035, mo: 0.3 + Math.sin(t * 1.9) * 0.12 }),
};

/** One Bubbles' own numbers as they are now, and how fast each is moving. */
export type Body = { p: Pose; v: Pose; clock: number; moodT: number; trickT: number; blink: number; pop: number };
const zero = () => Object.fromEntries(KEYS.map((key) => [key, 0])) as Pose;
export const newBody = (mood: BubblesMood, extra?: Partial<Pose>): Body => ({
  p: { ...REST, ...FACES[mood], ...extra },
  v: zero(),
  clock: Math.random() * 9,
  moodT: 0,
  trickT: 0,
  blink: 1 + Math.random() * 3,
  pop: 1,
});

/** Is he doing something (a trick, a lively face, or still settling)? Then the clock runs full speed; if not, half. */
export function busy(body: Body, mood: BubblesMood, trick: PuppetTrick) {
  return body.moodT < 1 || mood in ALIVE || TRICKS[trick](body.trickT) !== null;
}

/** Where every part wants to be right now. */
export function aim(body: Body, mood: BubblesMood, trick: PuppetTrick, extra?: Partial<Pose>): Target {
  const t = body.clock;
  const target = held(mood, extra);
  target.y += Math.sin(t * 1.7) * 6;
  target.sq += Math.sin(t * 1.7 + 1) * 0.016;
  target.rot += Math.sin(t * 0.9) * 1.6;
  target.aL += Math.sin(t * 2.6) * 7;
  target.aR += Math.sin(t * 2.6 + 0.6) * 7;
  target.tail += Math.sin(t * 3.2) * 13;
  target.yaw += Math.sin(t * 0.47) * 0.05;
  const alive = ALIVE[mood]?.(body.moodT);
  if (alive) Object.assign(target, alive);
  const doing = TRICKS[trick](body.trickT);
  if (doing) Object.assign(target, doing);
  if (body.blink < 0) {
    target.eL = Math.min(target.eL, 0);
    target.eR = Math.min(target.eR, 0);
  }
  return target;
}

/** Moves every part a little way to where it wants to be. */
export function step(body: Body, target: Target, dt: number) {
  const { p, v } = body;
  body.clock += dt;
  body.moodT += dt;
  body.trickT += dt;
  body.pop = Math.min(1, body.pop + dt * 4);
  body.blink -= dt;
  if (body.blink < -0.11) body.blink = Math.random() < 0.2 ? 0.18 : 1.6 + Math.random() * 3.4;
  const was = { x: p.x, y: p.y, rot: p.rot, yaw: p.yaw };
  // Small steps, so the quick springs stay steady however long a frame took.
  const n = Math.max(2, Math.ceil(dt / 0.006));
  const h = dt / n;
  for (let i = 0; i < n; i += 1) {
    for (const key of KEYS) {
      const [stiff, damp] = SOFT[key] ?? [260, 19];
      v[key] += ((target[key] - p[key]) * stiff - v[key] * damp) * h;
      p[key] += v[key] * h;
    }
  }
  if (dt <= 0) return;
  // What he does drags the loose parts along: the crest and hair lag a turn, the fins lift as he drops.
  const dx = (p.x - was.x) / dt;
  const dy = (p.y - was.y) / dt;
  const dr = (p.rot - was.rot) / dt;
  const dw = (p.yaw - was.yaw) / dt;
  const k = dt * 60;
  v.crest -= (dx * 0.05 + dr * 0.12 + dw * 7) * k * 0.16;
  v.cape -= (dx * 0.03 + dw * 8 + dr * 0.1) * k * 0.13;
  v.bL += dy * 0.022 * k;
  v.bR += dy * 0.022 * k;
  v.tail -= dw * 0.9 * k;
}
