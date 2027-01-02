import type { BubblesMood } from "../moods";
import type { Target } from "./pose";
import { aim, type NewTrick, newBody, type PuppetTrick, step, TRICKS } from "./pose";
import { BIG, type Big, bigShow, RIDES, type ShowMove } from "./shows";
import { rallySeconds, SPORTS, type Sport, type SportMove } from "./sports";

/**
 * Every move he can be asked for (2 January 2027): the list Dress up shows on its Moves tab, which of them are
 * small enough for a pop over the bottom bar or a tap, and the ones that go right across the screen.
 */
export type BubblesMove = NewTrick | SportMove | Exclude<ShowMove, "wrangle"> | Sport;
export const BUBBLES_MOVES: readonly BubblesMove[] = [
  "noseDance",
  "vibe",
  "flex",
  "dab",
  "prideBounce",
  "mediaDay",
  "watchFlex",
  "chainDangle",
  "moneyFlip",
  "makeItRain",
  "moneyPhone",
  "raceCar",
  "jet",
  "plane",
  "surf",
  "horse",
  "prideRave",
  "djSet",
  "handsUp",
  "singing",
  "slay",
  "getReady",
  "model",
  "ballet",
  "swordFight",
  "videoGame",
  "lasso",
  "couchPotato",
  ...SPORTS,
  "dribble",
  "spinBall",
  "oneHandCatch",
  "golfSwing",
  "boxing",
  "lift",
  "sprint",
  "yoga",
  "ribbonDance",
  "dance",
  "floss",
  "robot",
  "disco",
  "dj",
  "headbang",
  "moonwalk",
  "jacks",
  "clap",
  "bow",
  "karate",
  "juggle",
  "stretch",
  "kisses",
  "giggle",
  "hiccup",
  "sneeze",
  "dizzy",
  "facepalm",
];
export const isMove = (name: string): name is BubblesMove => (BUBBLES_MOVES as readonly string[]).includes(name);

/** Right across the screen: the sport swims, his hold nose swim, and the big scenes. */
export type Across = Sport | "noseSwim" | Big;
export const ACROSS: readonly Across[] = ["noseSwim", ...SPORTS, ...BIG];
export const isAcross = (name: string): name is Across => (ACROSS as readonly string[]).includes(name);
export const isBig = (name: string): name is Big => (BIG as readonly string[]).includes(name);
export const NOSE_SWIM_S = 9.6;
export const acrossSeconds = (kind: Across) =>
  kind === "noseSwim" ? NOSE_SWIM_S : isBig(kind) ? bigShow(kind, 1240, 2700).T : rallySeconds(kind);

/** The moves that bring things round him, so he steps back a little to fit them in. */
const ROOMY: readonly string[] = [
  ...RIDES,
  ...SPORTS,
  "prideRave",
  "djSet",
  "handsUp",
  "singing",
  "slay",
  "getReady",
  "model",
  "ballet",
  "swordFight",
  "videoGame",
  "lasso",
  "couchPotato",
  "moneyFlip",
  "makeItRain",
  "mediaDay",
  "dribble",
  "spinBall",
  "oneHandCatch",
  "golfSwing",
  "boxing",
  "lift",
  "sprint",
  "yoga",
  "ribbonDance",
];
export const isRoomy = (move: string) => ROOMY.includes(move);
const WIDE: readonly string[] = [...RIDES, "roundup", "prideRave"];
/** And these need the most room of all. */
export const isWide = (move: string) => WIDE.includes(move);

/** What he may do after a drink: short, and easy to read at the size of a pop. */
export const REACT_MOVES: readonly BubblesMove[] = [
  "noseDance",
  "flex",
  "dab",
  "prideBounce",
  "watchFlex",
  "moneyPhone",
  "dance",
  "floss",
  "robot",
  "disco",
  "clap",
  "bow",
  "karate",
  "kisses",
  "jacks",
  "moonwalk",
];
/** What a tap on him may set off. */
export const TAP_MOVES: readonly BubblesMove[] = [
  ...REACT_MOVES,
  "chainDangle",
  "headbang",
  "giggle",
  "hiccup",
  "dizzy",
  "stretch",
  "juggle",
];

/** How long a move lasts, in seconds, worked out from the move itself. */
const lengths = new Map<string, number>();
export function moveSeconds(move: PuppetTrick): number {
  let long = lengths.get(move);
  if (long === undefined) {
    long = 0;
    while (long < 12 && TRICKS[move](long)) long += 0.05;
    lengths.set(move, long);
  }
  return long;
}

/** The moment that says most about a move, for a still picture of it. */
const STILL_AT: Readonly<Record<BubblesMove | "noseSwim", number>> = {
  noseDance: 1.1,
  noseSwim: 1.1,
  vibe: 2.5,
  flex: 1.4,
  dab: 0.9,
  prideBounce: 0.9,
  mediaDay: 0.72,
  watchFlex: 3.2,
  chainDangle: 2,
  moneyFlip: 2.05,
  makeItRain: 2.5,
  moneyPhone: 2,
  raceCar: 2.2,
  jet: 2.2,
  plane: 1.2,
  surf: 2.2,
  horse: 2.2,
  prideRave: 0.35,
  djSet: 0.8,
  handsUp: 4.2,
  singing: 4.2,
  slay: 2.6,
  getReady: 1.6,
  model: 2.75,
  ballet: 0.8,
  swordFight: 2.4,
  videoGame: 2.4,
  lasso: 2.4,
  couchPotato: 3,
  tennis: 1.15,
  pickleball: 1.15,
  volleyball: 2.75,
  soccer: 1.15,
  basketball: 0.95,
  football: 0.9,
  baseball: 1.15,
  hockey: 1.15,
  cricket: 1.15,
  lacrosse: 0.95,
  dribble: 0.5,
  spinBall: 1.1,
  oneHandCatch: 1.2,
  golfSwing: 1.65,
  boxing: 0.5,
  lift: 1.4,
  sprint: 0.55,
  yoga: 1.2,
  ribbonDance: 1.8,
  dance: 1.3,
  floss: 1.33,
  robot: 1.3,
  disco: 1.3,
  dj: 0.9,
  headbang: 0.9,
  moonwalk: 0.9,
  jacks: 0.9,
  clap: 0.9,
  bow: 1.2,
  karate: 1.3,
  juggle: 0.9,
  stretch: 1,
  kisses: 1,
  giggle: 0.9,
  hiccup: 0.9,
  sneeze: 1.5,
  dizzy: 0.9,
  facepalm: 1.2,
};
type StillPose = Target & { moveT: number };
const stills = new Map<string, StillPose>();
/** Him caught at that moment: the move is played up to it, so his loose parts have swung as they would. */
export function stillPose(move: PuppetTrick, mood: BubblesMood): StillPose | null {
  const at = STILL_AT[move as BubblesMove];
  const key = `${move}:${mood}`;
  const known = stills.get(key);
  if (at === undefined || known) return known ?? null;
  const him = newBody(mood);
  him.clock = 1;
  him.blink = 99;
  for (let t = 0; t < at; t += 1 / 30) step(him, aim(him, mood, move), 1 / 30);
  const target = aim(him, mood, move);
  const pose = { ...him.p, spin: target.spin, turn: target.turn, step: target.step, act: target.act, moveT: him.trickT };
  stills.set(key, pose);
  return pose;
}
