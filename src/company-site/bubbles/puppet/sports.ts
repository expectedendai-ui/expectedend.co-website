import type { BubblesGear } from "../look";
import { clamp, f, f2, g, line, mix, type Node, path, rad, ramp, SPARK } from "./node";
import type { Target } from "./pose";

/**
 * Bubbles plays sports (2 January 2027). Three things live here: what he holds (GEAR), the balls,
 * and the drills: a drill is a list of hits, each with the moment the ball meets him, how he hits it, and which
 * way it flies off. The same drill plays in place (a move) and across the whole screen (a rally, see rallyAt).
 * All of it is worked out from the time alone, so nothing has to be remembered between frames.
 */
const dots = (list: readonly (readonly [number, number])[], r: number) =>
  list.map(([x, y]) => `M${f(x - r)},${f(y)}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`).join("");
const disc = (r: number, fill: string): Node => ["circle", { r, fill }];

/* ---------------------------------------------------------------------- balls: middle at 0,0 */
export const BALLS = {
  basketball: {
    r: 30,
    art: [
      disc(30, "#f07f23"),
      path("M0,-30A30,30 0 0 1 0,30A42,42 0 0 0 0,-30Z", { fill: "#c95e0e", opacity: 0.55 }),
      line("M-30,0H30M0,-30V30M-20,-22Q-4,0 -20,22M20,-22Q4,0 20,22", "#4a2410", 3.4),
    ],
  },
  football: {
    r: 26,
    art: [
      path("M-38,0C-26,-25 26,-25 38,0C26,25 -26,25 -38,0Z", { fill: "#9a4f23" }),
      path("M-38,0C-26,25 26,25 38,0C22,12 -22,12 -38,0Z", { fill: "#733614" }),
      line("M-25,-12Q-20,0 -25,12M25,-12Q20,0 25,12", "#fff", 5),
      line("M-12,-5H12M-8,-10V0M0,-10V0M8,-10V0", "#fff", 3.4),
    ],
  },
  soccer: {
    r: 28,
    art: [
      disc(28, "#fff"),
      path("M0,-28A28,28 0 0 1 0,28A38,38 0 0 0 0,-28Z", { fill: "#cfd9e6" }),
      path(
        "M0,-11L10.5,-3.4L6.5,9H-6.5L-10.5,-3.4ZM-7,-27L7,-27L0,-20ZM26,-10L27,4L20,-4ZM17,22L6,27L10,18ZM-17,22L-6,27L-10,18ZM-26,-10L-27,4L-20,-4Z",
        { fill: "#232a3d", stroke: "#232a3d", "stroke-width": 2, "stroke-linejoin": "round" }
      ),
      line("M0,-11V-20M10.5,-3.4L20,-5M6.5,9L11,18M-6.5,9L-11,18M-10.5,-3.4L-20,-5", "#232a3d", 2.6),
    ],
  },
  volleyball: {
    r: 29,
    art: [
      disc(29, "#fff6e2"),
      path("M-29,0A29,29 0 0 1 -6,-28Q-10,-8 0,2Q-16,-2 -29,0Z", { fill: "#2f7bf0" }),
      path("M29,0A29,29 0 0 1 8,28Q12,10 0,2Q16,-2 29,0Z", { fill: "#ffc93a" }),
      line("M-6,-28Q-12,-8 0,2Q-18,-3 -29,1M15,-25Q0,-16 0,2M0,2Q12,10 8,28M0,2Q16,-3 29,1M0,2Q-16,8 -20,21", "#a9b4c8", 2.8),
    ],
  },
  baseball: {
    r: 17,
    art: [
      disc(17, "#fff"),
      path("M0,-17A17,17 0 0 1 0,17A24,24 0 0 0 0,-17Z", { fill: "#d5dbe6" }),
      line("M-12,-12Q-4,0 -12,12M12,-12Q4,0 12,12", "#e5344b", 2.8, { "stroke-dasharray": "3 3.4" }),
    ],
  },
  tennis: {
    r: 17,
    art: [
      disc(17, "#d8f23c"),
      path("M0,-17A17,17 0 0 1 0,17A24,24 0 0 0 0,-17Z", { fill: "#a9c71d" }),
      line("M-12,-12Q-3,0 -12,12M12,-12Q3,0 12,12", "#fff", 3),
    ],
  },
  pickleball: {
    r: 17,
    art: [
      disc(17, "#ffe14a"),
      path(
        dots(
          [
            [0, 0],
            [-8, -6],
            [8, -6],
            [-8, 7],
            [8, 7],
            [0, -12],
            [0, 12],
          ],
          2.5
        ),
        { fill: "#b98d00" }
      ),
    ],
  },
  cricket: {
    r: 16,
    art: [
      disc(16, "#c5202f"),
      path("M0,-16A16,16 0 0 1 0,16A22,22 0 0 0 0,-16Z", { fill: "#8d1220" }),
      line("M-3,-15V15M3,-15V15", "#fff", 2, { "stroke-dasharray": "2.5 3" }),
    ],
  },
  lacrosse: { r: 15, art: [disc(15, "#fff"), path("M0,-15A15,15 0 0 1 0,15A21,21 0 0 0 0,-15Z", { fill: "#cfd6e2" })] },
  golf: {
    r: 11,
    art: [
      disc(11, "#fff"),
      path(
        dots(
          [
            [-4, -3],
            [3, -4],
            [0, 2],
            [-5, 4],
            [5, 4],
          ],
          1.3
        ),
        { fill: "#b9c3d2" }
      ),
    ],
  },
  puck: {
    r: 13,
    art: [
      path("M-22,-5C-22,-13 22,-13 22,-5V5C22,13 -22,13 -22,5Z", { fill: "#1a1f2c" }),
      ["ellipse", { cy: -5, rx: 22, ry: 7, fill: "#454e63" }],
    ],
  },
} as const satisfies Record<string, { r: number; art: readonly Node[] }>;
export type Ball = keyof typeof BALLS;

/* ---------------------------------------------------------------------- what he holds: his fist is at 0,0 and it points along x. Drawn under his fingers, so he grips it. */
const grip = (from: number, to: number, w: number, color: string, wrap: string): Node[] => [
  line(`M${from},0H${to}`, color, w),
  line(
    Array.from({ length: Math.floor((to - from) / 9) }, (_, i) => `M${from + 4 + i * 9},${-w / 2 + 2}l4,${w - 4}`).join(""),
    wrap,
    2.4,
    { opacity: 0.7 }
  ),
];
const mesh = (x: number, rx: number, ry: number, color: string) =>
  line(
    [-0.6, -0.2, 0.2, 0.6]
      .map(
        (k) =>
          `M${f(x + rx * k)},${f(-ry * Math.sqrt(1 - k * k))}V${f(ry * Math.sqrt(1 - k * k))}M${f(x - rx * Math.sqrt(1 - k * k))},${f(ry * k)}H${f(x + rx * Math.sqrt(1 - k * k))}`
      )
      .join(""),
    color,
    2
  );
const carry = (ball: Ball, x: number, turn = 0): Node => g({ transform: `translate(${x} 0) rotate(${turn})` }, BALLS[ball].art);
export const GEAR_ART = {
  sword: {
    reach: 110,
    art: [
      line("M-16,0H20", "#7a4620", 12),
      disc(0, "none"),
      line("M22,-24V24", "#ffd23f", 11),
      path("M28,-11H142L170,0L142,11H28Z", { fill: "#bfeeff" }),
      path("M28,0H170L142,11H28Z", { fill: "#7cc9ee" }),
      line("M36,-5H134", "#fff", 4),
    ],
  },
  microphone: {
    reach: 40,
    art: [
      path("M-20,-9L34,-13V13L-20,9Z", { fill: "#2b3350" }),
      line("M-10,-3H24", "#5d6a90", 4),
      line("M36,-15V15", "#ffd23f", 8),
      ["circle", { cx: 54, r: 21, fill: "#c9d3e0" }],
      line("M40,-12L66,14M40,2L54,16M50,-18L72,4M68,-12L42,14M54,-18L38,0M72,-2L54,18", "#8fa2b4", 3),
    ],
  },
  cash: {
    reach: 40,
    art: [
      ["rect", { x: -30, y: -28, width: 104, height: 56, rx: 6, fill: "#5fc274", stroke: "#2f8f4e", "stroke-width": 5 }],
      line("M-24,16H70M-24,22H70", "#2f8f4e", 2.6),
      ["circle", { cx: 48, cy: -5, r: 13, fill: "#d9f7df" }],
      path("M0,-11C6,-2 8,2 8,6A8,8 0 0 1 -8,6C-8,2 -6,-2 0,-11Z", { fill: "#2f8f4e", transform: "translate(48 -6) scale(.9)" }),
      ["rect", { x: 14, y: -30, width: 17, height: 60, fill: "#fff3b8" }],
    ],
  },
  remote: {
    reach: 30,
    art: [
      ["rect", { x: -14, y: -13, width: 74, height: 26, rx: 9, fill: "#20283c" }],
      ["circle", { cx: 48, r: 6, fill: "#ff4f6d" }],
      line("M30,-5v0M30,5v0M18,-5v0M18,5v0", "#8fa2b4", 6),
    ],
  },
  lipstick: {
    reach: 40,
    art: [line("M-20,0H16", "#2b2f45", 20), line("M18,0H30", "#ffd23f", 17), path("M32,-8H48L60,8H32Z", { fill: "#e0246a" })],
  },
  mascara: {
    reach: 50,
    art: [
      line("M-22,0H22", "#e0709c", 17),
      line("M20,0H30", "#ffd23f", 15),
      line("M30,0H66", "#20283c", 4),
      line("M46,-6V6M52,-7V7M58,-6V6M64,-4V4", "#20283c", 5),
    ],
  },
  basketball: { reach: 30, art: [carry("basketball", 30, 20)] },
  football: { reach: 22, art: [carry("football", 20, 62)] },
  soccerBall: { reach: 30, art: [carry("soccer", 30)] },
  volleyball: { reach: 30, art: [carry("volleyball", 31, 30)] },
  baseballBat: {
    reach: 92,
    art: [
      line("M-20,0H22", "#8a4f1d", 11),
      disc(0, "none"),
      path("M14,-5.5L62,-13Q122,-18 126,0Q122,18 62,13L14,5.5Z", { fill: "#e2a557" }),
      path("M14,5.5L62,13Q122,18 126,0Q92,8 14,1Z", { fill: "#b97a2f" }),
      line("M-22,-7V7", "#8a4f1d", 7),
      line("M78,-6H108", "#f6cf95", 4),
    ],
  },
  tennisRacket: {
    reach: 84,
    art: [
      ...grip(-18, 24, 12, "#23304a", "#fff"),
      line("M22,0L46,-15M22,0L46,15", "#ff4f6d", 7),
      ["ellipse", { cx: 84, rx: 42, ry: 32, fill: "#eafcff", "fill-opacity": 0.35 }],
      mesh(84, 42, 32, "#fff"),
      ["ellipse", { cx: 84, rx: 42, ry: 32, fill: "none", stroke: "#ff4f6d", "stroke-width": 8 }],
    ],
  },
  pickleballPaddle: {
    reach: 58,
    art: [
      ...grip(-16, 22, 13, "#23304a", "#fff"),
      ["rect", { x: 20, y: -28, width: 74, height: 56, rx: 20, fill: "#7a4df0" }],
      path("M70,-28H74Q94,-28 94,-8V8Q94,28 74,28H62Q80,0 70,-28Z", { fill: "#5b34c4" }),
      line("M36,-14H58", "#c9b5ff", 6),
    ],
  },
  golfClub: {
    reach: 82,
    art: [
      ...grip(-18, 20, 9, "#23304a", "#8fa2b4"),
      line("M20,0H76", "#c9d3e0", 5),
      path("M70,-6Q86,-9 90,2L88,30Q72,34 66,20Z", { fill: "#5d6f8c" }),
      line("M74,20L82,22", "#c9d3e0", 3),
    ],
  },
  hockeyStick: {
    reach: 116,
    art: [
      line("M-20,0H112", "#e2a557", 10),
      line("M112,0Q118,2 119,12L122,36", "#23304a", 12),
      ...grip(-20, 8, 11, "#23304a", "#fff"),
    ],
  },
  lacrosseStick: {
    reach: 88,
    art: [
      line("M-24,0H56", "#c9d3e0", 8),
      path("M52,-5Q70,-28 104,-25Q118,0 104,25Q70,28 52,5Z", {
        fill: "#fff",
        "fill-opacity": 0.25,
        stroke: "#2468e5",
        "stroke-width": 7,
        "stroke-linejoin": "round",
      }),
      line("M70,-16L104,10M70,16L104,-10M84,-21L108,-2M84,21L108,2", "#fff", 2.6),
    ],
  },
  cricketBat: {
    reach: 74,
    art: [
      ...grip(-20, 20, 11, "#2468e5", "#fff"),
      path("M18,-6L32,-17H112Q120,-17 120,-9V9Q120,17 112,17H32L18,6Z", { fill: "#f0cf96" }),
      path("M32,17H112Q120,17 120,9V2H24L18,6Z", { fill: "#cfa35e" }),
      line("M52,-7H78", "#e5344b", 6),
    ],
  },
  dumbbell: {
    reach: 0,
    art: [
      g({ transform: "rotate(90)" }, [
        line("M-34,0H34", "#c9d3e0", 9),
        path("M-48,-22H-32V22H-48ZM32,-22H48V22H32Z", {
          fill: "#2b3550",
          stroke: "#2b3550",
          "stroke-width": 6,
          "stroke-linejoin": "round",
        }),
        path("M-60,-13H-52V13H-60ZM52,-13H60V13H52Z", {
          fill: "#46557c",
          stroke: "#46557c",
          "stroke-width": 5,
          "stroke-linejoin": "round",
        }),
      ]),
    ],
  },
  raceFlag: {
    reach: 60,
    art: [
      line("M-22,0H98", "#8a5a2c", 7),
      path("M36,4H96V66H36Z", { fill: "#fff" }),
      path(
        [0, 1, 2, 3]
          .flatMap((i) =>
            [0, 1, 2, 3].filter((j) => (i + j) % 2 === 0).map((j) => `M${36 + i * 15},${4 + j * 15.5}h15v15.5h-15Z`)
          )
          .join(""),
        { fill: "#1b2030" }
      ),
    ],
  },
} as const satisfies Record<string, { reach: number; art: readonly Node[] }>;
export type Gear = BubblesGear;
/** His gear in his hand, at the spot and the way his arm points. */
export const gearNode = (gear: Gear, x: number, y: number, c: number, s: number): Node =>
  g(
    { class: "bubbles__gear", transform: `translate(${f(x)} ${f(y)}) rotate(${f((Math.atan2(s, c) * 180) / Math.PI)})` },
    GEAR_ART[gear].art
  );

/* ---------------------------------------------------------------------- ways to hit: wind up, strike, follow through */
type Swing = { up: Partial<Target>; hit: Partial<Target>; after: Partial<Target> };
const HITS = {
  fore: {
    up: { aR: -74, bR: -30, rot: 9, x: -8, sq: -0.07, aL: 20 },
    hit: { aR: 18, bR: 14, lR: 16, rot: -8, x: 12, sq: 0.06, aL: -50 },
    after: { aR: 70, bR: 8, lR: 20, rot: -9, x: 6 },
  },
  smash: {
    up: { aR: 84, bR: 4, lR: 34, rot: -11, y: 12, sq: -0.13, aL: 52, pitch: 0.18 },
    hit: { aR: 74, bR: 0, lR: 22, rot: 5, y: -46, sq: 0.1, aL: -40, pitch: 0.12 },
    after: { aR: -30, bR: -30, rot: 13, y: 0 },
  },
  bat: {
    up: { aR: 82, bR: 4, lR: 34, rot: -11, x: -8, sq: -0.06, aL: -20 },
    hit: { aR: 6, bR: 0, lR: 18, rot: 8, x: 12, sq: 0.05, aL: -62 },
    after: { aR: -66, bR: -40, rot: 16, x: 8, yaw: 0.1 },
  },
  low: {
    up: { aR: 66, bR: 24, rot: -10, sq: -0.04, aL: -30 },
    hit: { aR: -54, bR: 0, lR: 10, rot: 7, sq: -0.05, aL: -60 },
    after: { aR: 48, bR: 20, rot: -9 },
  },
  dig: {
    up: { aR: -66, aL: -60, y: 18, sq: -0.15, pitch: 0.16 },
    hit: { aR: 2, bR: 24, lR: 24, y: -14, sq: 0.09, rot: -5, pitch: 0.16 },
    after: { aR: 40, bR: 20, lR: 8 },
  },
  set: {
    up: { aR: 70, aL: 70, lR: 30, lL: 30, y: 16, sq: -0.14, pitch: 0.2 },
    hit: { aR: 112, aL: 112, bR: 14, bL: 14, lR: 84, lL: 84, y: -26, sq: 0.1, pitch: 0.2, yaw: 0 },
    after: { aR: 96, aL: 96, lR: 60, lL: 60, pitch: 0.2 },
  },
  spike: {
    up: { aR: 88, bR: 8, lR: 30, rot: -12, y: 14, sq: -0.14, aL: 58, pitch: 0.18 },
    hit: { aR: 72, lR: 62, rot: 6, y: -62, sq: 0.12, aL: -30, pitch: 0.12 },
    after: { aR: -50, rot: 12, y: 0 },
  },
  tail: {
    up: { tail: 46, rot: 10, x: -10, sq: -0.07, yaw: -0.5, aL: 20, aR: 30 },
    hit: { tail: -38, rot: -13, x: 10, sq: 0.06, yaw: -0.5, aL: 46, aR: -40 },
    after: { tail: -50, rot: -17, yaw: -0.5 },
  },
  bike: {
    up: { y: 24, sq: -0.18, yaw: -0.5, tail: 30, aL: -70, aR: -70 },
    hit: { y: -60, sq: 0.07, yaw: -0.5, tail: -34, aL: 30, aR: 30 },
    after: { y: -30, yaw: -0.5, tail: -30, aL: 40, aR: 40 },
  },
  head: {
    up: { y: 22, sq: -0.18, aL: -60, aR: -60, pitch: 0.16 },
    hit: { y: -44, sq: 0.13, aL: 30, aR: 30, pitch: 0.1, eL: 0.3, eR: 0.3 },
    after: { y: 0, sq: -0.05 },
  },
  toss: {
    up: { aR: 82, bR: 20, lR: 44, rot: -10, x: -8, sq: -0.05, aL: 34 },
    hit: { aR: 46, bR: 0, lR: 34, rot: 7, x: 12, sq: 0.06, aL: -50 },
    after: { aR: -44, bR: -20, rot: 13 },
  },
  shoot: {
    up: { aR: 62, bR: 40, lR: 20, aL: 46, y: 18, sq: -0.16, pitch: 0.14 },
    hit: { aR: 86, bR: 0, lR: 58, aL: 30, y: -54, sq: 0.13, pitch: 0.18 },
    after: { aR: 84, bR: 70, lR: 46, aL: 10, y: -10, pitch: 0.16 },
  },
} as const satisfies Record<string, Swing>;
export type Hit = keyof typeof HITS;
/** Where his hand (or his tail, or his head) is when he strikes, and which way it points: measured from the swings above. */
const MEET: Readonly<Record<Hit, readonly [x: number, y: number, c: number, s: number]>> = {
  fore: [363, 188, 0.9, -0.42],
  smash: [312, 98, 0.3, -0.95],
  bat: [370, 233, 1, -0.06],
  low: [339, 303, 0.56, 0.82],
  dig: [362, 190, 0.92, -0.38],
  set: [200, 39, 0, -1],
  spike: [326, 37, 0.28, -0.96],
  tail: [356, 132, 1, 0],
  bike: [175, 10, 0, -1],
  head: [196, 24, 0, -1],
  toss: [357, 157, 0.66, -0.75],
  shoot: [288, 33, 0, -1],
};
/** And where he catches it, for the throws: his hand is already up. */
const CATCH: Partial<Record<Hit, readonly [x: number, y: number, c: number, s: number]>> = {
  toss: [300, 110, 0.1, -1],
  shoot: [313, 150, -0.45, -0.89],
};
/** How far past his hand the ball sits. */
const beyond = (kind: Hit, gear: Gear | undefined, r: number) =>
  kind === "tail" || kind === "bike"
    ? r * 0.6
    : kind === "head"
      ? r
      : kind === "set"
        ? r * 0.7
        : gear
          ? GEAR_ART[gear].reach
          : 14 + r;
/** Blink and you miss it: the strike itself, how hard he is trying, and the joy after. */
const EFFORT: Partial<Target> = { eL: 0.74, eR: 0.74, lid: 9, by: -2, ba: 10, mw: 24, ms: 0, mo: 0.5, mt: 1, spk: 1 };
const READY: Partial<Target> = { aR: -18, aL: -34, bR: 10, bL: 10, lR: 0, lL: 0, mw: 30, ms: 0.9, mo: 0.28, by: 6, yaw: -0.3 };
function swing(kind: Hit, u: number): Partial<Target> {
  const s: Swing = HITS[kind];
  if (u < -0.62) return READY;
  const flip = kind === "bike" ? { turn: -360 * ramp(-0.22, 0.58, u) } : {};
  if (u < -0.17) return { ...READY, ...s.up, ...flip };
  if (u < 0.07) return { ...READY, ...EFFORT, ...s.hit, ...flip };
  return u < 0.42 ? { ...READY, mw: 34, ms: 1, mo: 0.7, by: 10, ...s.after, ...flip } : READY;
}

/* ---------------------------------------------------------------------- drills */
/** One hit: how, and which way the ball leaves (degrees up from the right) and comes back. */
type Shot = readonly [kind: Hit, away: number, back: number];
type Drill = {
  ball: Ball;
  gear?: Gear;
  shots: readonly Shot[] /** Seconds from one hit to the next. */;
  every: number /** How high it is lobbed. */;
  lob?: number /** It bounces off the floor on the way back. */;
  bounce?: boolean /** He catches it and holds on this long before sending it off again. */;
  hold?: number;
};
export const DRILLS = {
  tennis: {
    ball: "tennis",
    gear: "tennisRacket",
    every: 1.45,
    bounce: true,
    shots: [
      ["fore", 12, 30],
      ["smash", 24, 60],
      ["fore", 32, 8],
      ["fore", 4, 40],
      ["smash", 50, 20],
      ["fore", 16, 20],
    ],
  },
  pickleball: {
    ball: "pickleball",
    gear: "pickleballPaddle",
    every: 1.12,
    lob: 60,
    shots: [
      ["fore", 10, 16],
      ["fore", 24, 10],
      ["fore", 6, 50],
      ["smash", 20, 24],
      ["fore", 30, 14],
      ["smash", 36, 20],
    ],
  },
  volleyball: {
    ball: "volleyball",
    every: 1.6,
    lob: 150,
    shots: [
      ["dig", 66, 80],
      ["set", 84, 96],
      ["spike", 14, 50],
      ["dig", 52, 88],
      ["set", 100, 74],
    ],
  },
  soccer: {
    ball: "soccer",
    every: 1.65,
    lob: 90,
    shots: [
      ["tail", 14, 40],
      ["tail", 42, 82],
      ["head", 64, 90],
      ["bike", 104, 24],
      ["tail", 8, 30],
    ],
  },
  basketball: {
    ball: "basketball",
    every: 2.1,
    lob: 150,
    bounce: true,
    hold: 0.62,
    shots: [
      ["shoot", 62, 22],
      ["shoot", 78, 12],
      ["shoot", 48, 30],
    ],
  },
  football: {
    ball: "football",
    every: 2,
    lob: 110,
    hold: 0.6,
    shots: [
      ["toss", 24, 44],
      ["toss", 40, 62],
      ["toss", 12, 30],
      ["toss", 32, 50],
    ],
  },
  baseball: {
    ball: "baseball",
    gear: "baseballBat",
    every: 1.75,
    shots: [
      ["bat", 30, 4],
      ["bat", 52, 10],
      ["bat", 12, 2],
      ["bat", 40, 8],
    ],
  },
  hockey: {
    ball: "puck",
    gear: "hockeyStick",
    every: 1.55,
    shots: [
      ["low", 2, 0],
      ["low", 12, 4],
      ["low", -4, -2],
      ["low", 20, 2],
    ],
  },
  cricket: {
    ball: "cricket",
    gear: "cricketBat",
    every: 1.75,
    bounce: true,
    shots: [
      ["bat", 44, 10],
      ["bat", 14, 16],
      ["bat", 58, 12],
    ],
  },
  lacrosse: {
    ball: "lacrosse",
    gear: "lacrosseStick",
    every: 1.8,
    hold: 0.5,
    lob: 70,
    shots: [
      ["toss", 26, 40],
      ["toss", 44, 54],
      ["toss", 10, 34],
      ["toss", 34, 46],
    ],
  },
} as const satisfies Record<string, Drill>;
export type Sport = keyof typeof DRILLS;
export const SPORTS = Object.keys(DRILLS) as Sport[];
const LEAD = 1.15;
const drillOf = (sport: Sport): Drill => DRILLS[sport];
const when = (d: Drill, i: number) => LEAD + i * d.every;
/** How long it lasts in place (the first three or so hits), and how long as a swim across the screen. */
const STAGE_HITS = 3;
export const drillSeconds = (sport: Sport, hits = STAGE_HITS) => when(drillOf(sport), hits - 1) + 1.1;
export const rallySeconds = (sport: Sport) => when(drillOf(sport), drillOf(sport).shots.length - 1) + 1.9;

/** What he is doing at a moment of a drill. */
export function drillPose(sport: Sport, t: number, hits = STAGE_HITS): Partial<Target> | null {
  const d = drillOf(sport);
  if (t > drillSeconds(sport, hits)) return null;
  const i = clamp(Math.round((t - LEAD) / d.every), 0, hits - 1);
  const u = t - when(d, i);
  const hold = d.hold ?? 0;
  // The catches: his hand is up and waiting before the ball lands in it.
  if (hold && u < -0.17 && u > -hold - 0.5)
    return { ...READY, ...HITS[d.shots[i][0]].up, ...(u < -hold ? { sq: 0, y: 0, mo: 0.2, by: 12 } : {}) };
  return { ...swing(d.shots[i][0], u) };
}

/** Where his hands, his tail and the top of his head are right now, in the picture (draw.ts works it out). */
export type Spots = {
  r: { x: number; y: number; c: number; s: number };
  l: { x: number; y: number; c: number; s: number };
  tail: { x: number; y: number };
  head: { x: number; y: number };
};
/** The very spot that meets the ball. */
function striker(kind: Hit, s: Spots, gear: Gear | undefined, r: number) {
  if (kind === "tail" || kind === "bike") {
    const a = Math.atan2(s.tail.y - 204, s.tail.x - 200);
    return { x: s.tail.x + Math.cos(a) * r * 0.6, y: s.tail.y + Math.sin(a) * r * 0.6 };
  }
  if (kind === "head") return { x: s.head.x, y: s.head.y - r };
  if (kind === "set") return { x: (s.r.x + s.l.x) / 2, y: Math.min(s.r.y, s.l.y) - r * 0.7 };
  const reach = beyond(kind, gear, r);
  return { x: s.r.x + s.r.c * reach, y: s.r.y + s.r.s * reach };
}
type Place = {
  /** Where he is, in his own units, at a moment. */ him: (
    t: number
  ) => readonly [number, number] /** How far from a spot, in a direction, until the ball is out of sight. */;
  out: (x: number, y: number, deg: number) => number;
};
/** Off the stage round him, when he plays in place. */
const STAGE: Place = { him: () => [0, 0], out: () => 430 };

/**
 * Where the ball is. It meets him exactly (near a hit it is pulled to wherever his racket, hand or tail really
 * is), flies out of sight, and comes back from the same side for the next one. `near` is 1 at the moment of a hit.
 */
export function ballAt(sport: Sport, t: number, spots: Spots, place: Place = STAGE, hits = STAGE_HITS) {
  const d = drillOf(sport);
  const r = BALLS[d.ball].r;
  const hold = d.hold ?? 0;
  const floor = 318;
  const live = (kind: Hit) => {
    const s = striker(kind, spots, d.gear, r);
    const [hx, hy] = place.him(t);
    return { x: s.x + hx, y: s.y + hy };
  };
  const spot = (i: number, caught: boolean) => {
    const kind = d.shots[i][0];
    const [hx, hy] = place.him(when(d, i) - (caught ? hold : 0));
    const at = (caught && CATCH[kind]) || MEET[kind];
    const on = beyond(kind, d.gear, r);
    return { x: at[0] + at[2] * on + hx, y: at[1] + at[3] * on + hy };
  };
  const fly = (a: { x: number; y: number }, deg: number, k: number, lob: number) => {
    const long = place.out(a.x, a.y, deg);
    return { x: a.x + Math.cos(rad(deg)) * long * k, y: a.y - Math.sin(rad(deg)) * long * k - Math.sin(k * Math.PI) * lob };
  };
  let i = 0;
  while (i < hits && t > when(d, i)) i += 1;
  // `i` is the hit that is coming; the last one is behind us.
  const since = i > 0 ? t - when(d, i - 1) : Number.POSITIVE_INFINITY;
  const until = i < hits ? when(d, i) - hold - t : Number.POSITIVE_INFINITY;
  const gap = d.every - hold;
  const half = Math.min(gap / 2, 0.85);
  const rel = (kind: Hit, away: number) => {
    const l = live(kind);
    const k = Math.exp(-((away / 0.07) ** 2));
    return { l, k };
  };
  if (until <= 0) {
    const l = live(d.shots[i][0]);
    return { ...l, r, turn: 0, near: 0, seen: 1, dir: 0 };
  }
  let p = { x: -999, y: -999 };
  let seen = 0;
  let near = 0;
  let dir = 0;
  if (since < half) {
    const [kind, away] = d.shots[i - 1];
    const k = since / half;
    dir = away;
    p = fly(spot(i - 1, false), away, k, (d.lob ?? 0) * 0.5);
    seen = 1 - ramp(0.8, 1, k);
    const b = rel(kind, since);
    p = { x: mix(p.x, b.l.x, b.k), y: mix(p.y, b.l.y, b.k) };
    near = hold ? b.k * 0.6 : b.k;
  } else if (until < half) {
    const [kind, , back] = d.shots[i];
    const k = until / half;
    const to = spot(i, !!hold);
    const far = fly(to, back, 1, 0);
    dir = back;
    p = fly(to, back, k, d.lob ?? 0);
    seen = 1 - ramp(0.8, 1, k);
    // Down to the floor, and up off it into his reach.
    if (d.bounce && back < 45) {
      const [, hy] = place.him(t);
      const low = floor + hy - r;
      const e = 1 - k;
      p.y = e < 0.62 ? mix(far.y, low, (e / 0.62) ** 2) : mix(low, to.y, 1 - (1 - (e - 0.62) / 0.38) ** 2);
    }
    const b = rel(kind, until);
    p = { x: mix(p.x, b.l.x, b.k), y: mix(p.y, b.l.y, b.k) };
    near = hold ? b.k * 0.6 : b.k;
  }
  return {
    ...p,
    r,
    turn: d.ball === "football" ? -dir + Math.sin(t * 30) * 5 : d.ball === "puck" ? 0 : t * 420,
    near,
    seen,
    dir,
  };
}
export type BallNow = ReturnType<typeof ballAt>;
/** The ball, squashed for a moment when it is struck, with a little burst. Always the same parts. */
export function ballNode(sport: Sport, b: BallNow): Node {
  const art = BALLS[drillOf(sport).ball].art;
  const rays = [-70, -35, 0, 35, 70]
    .map((a) => {
      const q = rad(a - b.dir);
      const i = b.r + 12;
      const o = b.r + 12 + 24 * b.near;
      return `M${f(Math.cos(q) * i)},${f(Math.sin(q) * i)}L${f(Math.cos(q) * o)},${f(Math.sin(q) * o)}`;
    })
    .join("");
  return g({ class: "bubbles__ball", transform: `translate(${f(b.x)} ${f(b.y)})`, opacity: f2(b.seen) }, [
    line(rays, "#fff", 6, { opacity: f2(clamp((b.near - 0.35) * 2, 0, 1)) }),
    g(
      { transform: `rotate(${f(-b.dir)}) scale(${f2(1 - b.near * 0.3)} ${f2(1 + b.near * 0.18)}) rotate(${f(b.dir + b.turn)})` },
      art
    ),
  ]);
}

/* ---------------------------------------------------------------------- across the whole screen */
/** Where he is and where he looks in a rally, in his own units, on a screen `W` by `H` units. He swims right to left. */
export function rally(sport: Sport, W: number, H: number) {
  const d = drillOf(sport);
  const T = rallySeconds(sport);
  const n = d.shots.length;
  const ground = sport === "hockey";
  const mid = H / 2 - 204;
  const swing_ = Math.min(H * 0.2, 260);
  const high = (i: number) =>
    ground ? Math.min(mid + H * 0.24, H - 400) + (i % 2) * 24 : mid + Math.sin(i * 2.3 + 0.6) * swing_;
  const him = (t: number): readonly [number, number] => {
    const q = clamp((t - LEAD) / d.every, -0.9, n);
    const i = Math.floor(q);
    const k = q - i;
    const e = k * k * (3 - 2 * k);
    // In quickly, so every hit is well on the screen; slowly across while he plays; then off.
    const first = W - 600;
    const end = when(d, n - 1);
    const last = Math.min(first - 120, 0);
    const x =
      t < LEAD
        ? mix(W + 90, first, 1 - (1 - clamp(t / LEAD, 0, 1)) ** 2.2)
        : t < end
          ? mix(first, last, (t - LEAD) / (end - LEAD))
          : mix(last, -560, clamp((t - end) / (T - end), 0, 1) ** 1.5);
    return [x, mix(high(i), high(i + 1), e)];
  };
  const place: Place = {
    him,
    out: (x, y, deg) => {
      const c = Math.cos(rad(deg));
      const s = -Math.sin(rad(deg));
      const pad = 70;
      const tx = c > 0.01 ? (W + pad - x) / c : c < -0.01 ? (-pad - x) / c : Number.POSITIVE_INFINITY;
      const ty = s > 0.01 ? (H + pad - y) / s : s < -0.01 ? (-pad - y) / s : Number.POSITIVE_INFINITY;
      return Math.max(260, Math.min(tx, ty));
    },
  };
  return {
    T,
    him,
    hits: n,
    gear: d.gear ?? null,
    ball: (t: number, spots: Spots) => ballAt(sport, t, spots, place, n),
    /** His pose, with his eyes on the ball and his tail going while he swims. */
    pose: (t: number, ball: { x: number; y: number; seen: number } | null): Partial<Target> => {
      const at = him(t);
      const base = drillPose(sport, t, n) ?? { ...READY, mw: 36, ms: 1, mo: 0.8, by: 10 };
      const kicks = base.tail !== undefined;
      const dx = ball && ball.seen > 0 ? ball.x - at[0] - 200 : 300;
      const dy = ball && ball.seen > 0 ? ball.y - at[1] - 180 : -120;
      const far = Math.hypot(dx, dy) || 1;
      return {
        ...base,
        tail: kicks ? base.tail : Math.sin(t * 13) * 20,
        yaw: sport === "soccer" ? -0.5 : clamp(dx / 1400, -0.4, 0.22) - 0.08,
        px: (dx / far) * 0.85,
        py: (dy / far) * 0.7,
      };
    },
  };
}

/* ---------------------------------------------------------------------- the moves that are not drills */
const FLOOR = 332;
const DRIBBLE = 0.46;
const SIDES = [1, 1, 1, -1, -1, 1, 1, -1, 1, 1] as const;
const beat = (t: number) => {
  const n = Math.min(SIDES.length - 1, Math.floor(t / DRIBBLE));
  return { n, k: t / DRIBBLE - n, from: SIDES[n], to: SIDES[Math.min(SIDES.length - 1, n + 1)] };
};
const CATCH_AT = 1.15;
const YELL: Partial<Target> = {
  eL: 0.72,
  eR: 0.72,
  lid: 16,
  ba: 24,
  by: -5,
  mw: 36,
  ms: 0.15,
  mo: 1.25,
  mt: 2,
  tg: 0.35,
  spk: 1.6,
  ch: 1.8,
};
/** Seconds since each began: what changes, and null once it is over. */
export const SPORT_MOVES = {
  // Face into one elbow, both arms one way; then the other.
  dab: (t) => {
    if (t > 3.5) return null;
    if (t < 0.34) return { sq: -0.15, y: 14, aL: -60, aR: -60, mw: 28, ms: 0.9, mk: 8, by: 4 };
    const right = t < 1.5 || t > 2.5;
    const pop = t < 1.5 ? t - 0.34 : t < 2.5 ? t - 1.5 : t - 2.5;
    const k = pop < 0.14 ? 0.06 : 0;
    return {
      aR: right ? 38 : 146,
      aL: right ? 146 : 38,
      bR: right ? 0 : 22,
      bL: right ? 22 : 0,
      lR: right ? 46 : 62,
      lL: right ? 62 : 46,
      rot: right ? 15 : -15,
      x: right ? -9 : 9,
      yaw: right ? -0.3 : 0.3,
      pitch: -0.14,
      sq: k,
      eL: 0,
      eR: 0,
      arc: -1,
      by: -2,
      ba: 6,
      mw: 25,
      ms: 0.85,
      mk: right ? 9 : -9,
      mo: 0,
      step: right ? 12 : -12,
      tail: right ? 26 : -26,
    };
  },
  // Chest out, chin up, fins on his hips, bouncing side to side like he owns the reef.
  prideBounce: (t) => {
    if (t > 4.8) return null;
    const b = (t / 0.6) * Math.PI;
    const s = Math.sin(b);
    const side = Math.tanh(s * 2.4);
    const hop = Math.abs(Math.cos(b));
    return {
      x: side * 34,
      y: -24 * (1 - hop) + 4,
      rot: side * 8,
      sq: 0.05 - hop * 0.13,
      puff: 0.06,
      pitch: 0.16,
      yaw: -0.05 + side * 0.24,
      aL: -22,
      aR: -22,
      bL: -118,
      bR: -118,
      lL: 8,
      lR: 8,
      eL: 0.5,
      eR: 0.58,
      low: 0.18,
      by: 6,
      bs: 8,
      mw: 30,
      ms: 0.95,
      mk: side * 9,
      mo: 0,
      ch: 1.5,
      spk: 1.1,
      tail: side * 28,
      step: side * 12,
    };
  },
  // Media day: fist flexed, ball tucked away, screaming at the camera.
  mediaDay: (t) => {
    if (t > 4.6) return null;
    if (t < 0.45)
      return {
        sq: -0.2,
        y: 20,
        aR: -40,
        bR: -60,
        aL: -60,
        mL: 0,
        eL: 0.4,
        eR: 0.4,
        lid: 16,
        ba: 20,
        by: -7,
        mw: 18,
        ms: -0.4,
        mo: 0,
        step: 0,
      };
    const roar = Math.sin(t * 34) * 0.5 + 0.5;
    const turn = t > 2.5;
    return {
      ...YELL,
      mw: 31,
      ms: 0.5,
      mo: 0.84 + roar * 0.14,
      mL: 1 + roar * 0.16,
      aL: 4 + roar * 3,
      aR: -40,
      bR: -66,
      lR: 2,
      rot: turn ? 9 : -9,
      yaw: turn ? 0.24 : -0.34,
      y: -14,
      x: roar * 1.6,
      sq: 0.06,
      puff: 0.05,
      step: 1,
      tail: 18,
    };
  },
  dribble: (t) => {
    if (t > SIDES.length * DRIBBLE) return null;
    const { k, from, to } = beat(t);
    const push = Math.cos(k * Math.PI * 2);
    const cross = from !== to;
    const now = k < 0.5 ? from : to;
    const low = cross ? 14 : 0;
    const on = -24 + push * 20;
    return {
      aR: now > 0 ? on : -44,
      aL: now < 0 ? on : -44,
      bR: now > 0 ? -34 : 20,
      bL: now < 0 ? -34 : 20,
      lR: now > 0 ? 18 : 0,
      lL: now < 0 ? 18 : 0,
      x: now * 9,
      rot: now * 5,
      y: low + 6 - Math.max(0, push) * 6,
      sq: -0.05 - low * 0.004,
      yaw: now * 0.2 - 0.06,
      px: now * 0.5,
      py: k > 0.25 && k < 0.75 ? 0.5 : 0.1,
      mw: 29,
      ms: 0.9,
      mk: now * 7,
      mo: 0.18,
      tg: cross ? 0.5 : 0,
      step: now * 11,
      tail: -now * 20,
      eL: 0.84,
      eR: 0.84,
    };
  },
  // The ball spinning on one fin.
  spinBall: (t) =>
    t > 4
      ? null
      : t < 0.3
        ? { aR: -50, sq: -0.1, y: 8 }
        : {
            aR: 74,
            bR: 10,
            lR: 34,
            aL: -24,
            bL: -110,
            rot: -6 + Math.sin(t * 3) * 2,
            yaw: 0.2,
            px: 0.75,
            py: -0.7,
            pitch: 0.12,
            mw: 30,
            ms: 0.95,
            mk: 9,
            mo: 0,
            by: 8,
            bs: 7,
            eL: 0.8,
            eR: 0.8,
            step: 6,
          },
  // Up, one hand, got it. Then he lets everyone know.
  oneHandCatch: (t) => {
    if (t > 4) return null;
    if (t < 0.62)
      return { aL: -20, aR: -20, yaw: -0.5, px: -0.7, py: -0.75, by: 14, mw: 14, mo: 0.3, ms: 0, zL: 1.08, zR: 1.08, pitch: 0.1 };
    if (t < 0.84) return { sq: -0.2, y: 24, aR: -50, aL: -60, yaw: -0.2, py: -0.8, mw: 20, mo: 0.2, ms: 0 };
    if (t < 1.75)
      return {
        sq: 0.14,
        y: -84,
        x: 24,
        rot: 15,
        aR: 72,
        bR: 0,
        lR: 62,
        aL: -50,
        bL: -30,
        yaw: 0.2,
        px: 0.7,
        py: -0.8,
        eL: 1,
        eR: 1,
        by: 12,
        mw: 26,
        mo: 0.8,
        ms: 0.3,
        tail: -30,
      };
    if (t < 2.05) return { sq: -0.16, y: 12, aR: -30, bR: -50, aL: -20, mw: 26, mo: 0.2, ms: 0.8 };
    return {
      ...YELL,
      mo: 1.1 + Math.sin(t * 34) * 0.1,
      aR: -38,
      bR: -66,
      aL: 58 + Math.sin(t * 15) * 10,
      rot: -6,
      sq: 0.05,
      y: -8 - Math.abs(Math.sin(t * 8)) * 14,
    };
  },
  golfSwing: (t) =>
    t > 3.9
      ? null
      : t < 0.9
        ? {
            aR: -36 + Math.sin(t * 14) * 4,
            lR: 4,
            yaw: 0.14,
            px: 0.6,
            py: 0.7,
            rot: 4,
            eL: 0.7,
            eR: 0.7,
            mw: 18,
            ms: 0,
            tg: 0.4,
            mo: 0.14,
          }
        : t < 1.45
          ? { aR: 84, bR: 20, rot: -12, yaw: 0, px: 0.5, py: 0.7, sq: -0.06, mw: 18, ms: 0 }
          : t < 1.68
            ? { aR: -34, lR: 8, rot: 3, sq: 0.04, mw: 22, mo: 0.4 }
            : {
                aR: 72,
                bR: 6,
                lR: 24,
                rot: -8,
                yaw: 0.24,
                px: 0.85,
                py: -0.7,
                aL: 20,
                by: 14,
                mw: 20,
                mo: t > 2.7 ? 0.9 : 0.25,
                ms: t > 2.7 ? 1 : 0,
                zL: 1.08,
                zR: 1.08,
                pitch: 0.1,
              },
  // Jab, jab, cross, and a duck in between.
  boxing: (t) => {
    if (t > 4.2) return null;
    const n = Math.floor(t / 0.34);
    const k = (t / 0.34) % 1;
    const seq = [0, 1, 0, 2, 1, 0, 1, 2][n % 8];
    const out = k < 0.5;
    const guard = { aR: 62, bR: 60, aL: 62, bL: 60 };
    const bob = Math.sin(t * 12) * 4;
    const base: Partial<Target> = {
      ...guard,
      y: bob,
      eL: 0.74,
      eR: 0.74,
      lid: 13,
      ba: 16,
      by: -4,
      mw: 20,
      ms: -0.1,
      mo: out ? 0.4 : 0.1,
      spk: 1.1,
      yaw: 0,
      step: n % 2 ? 9 : -9,
    };
    if (seq === 2) return { ...base, y: 30, sq: -0.2, x: n % 4 ? 18 : -18 };
    return seq === 0
      ? { ...base, aR: out ? 12 : 52, bR: out ? 0 : 60, lR: out ? 62 : 0, rot: out ? 9 : 0, x: out ? 12 : 0 }
      : { ...base, aL: out ? 12 : 52, bL: out ? 0 : 60, lL: out ? 62 : 0, rot: out ? -9 : 0, x: out ? -12 : 0 };
  },
  // A heavy bar: two clean presses, and the last one shakes.
  lift: (t) => {
    if (t > 4.8) return null;
    const up = (t > 0.8 && t < 1.7) || (t > 2.5 && t < 4.2);
    const shake = t > 2.5 && up ? Math.sin(t * 46) * 2.2 : 0;
    return {
      aL: up ? 84 : 14,
      aR: up ? 84 : 14,
      bL: up ? 6 : 40,
      bR: up ? 6 : 40,
      lL: up ? 64 : 10,
      lR: up ? 64 : 10,
      yaw: 0,
      x: shake,
      sq: up ? 0.06 : -0.1,
      y: up ? -8 : 10,
      eL: up ? 0.5 : 0.8,
      eR: up ? 0.5 : 0.8,
      lid: 12,
      ba: up ? -10 : 10,
      by: up ? 2 : -3,
      mw: 28,
      ms: -0.2,
      mo: up ? 0.45 : 0.12,
      mt: 2,
      ch: up ? 2.2 : 1.3,
      rot: 0,
      step: 0,
    };
  },
  // Fins together high over his head, floating, breathing slow.
  yoga: (t) => {
    if (t > 6) return null;
    const br = Math.sin(t * 1.9);
    return {
      aL: 104,
      aR: 104,
      bL: 26,
      bR: 26,
      lL: 78,
      lR: 78,
      yaw: 0,
      rot: 0,
      y: -18 + br * 9,
      sq: br * 0.035,
      puff: br * 0.02,
      eL: 0,
      eR: 0,
      arc: -1,
      by: 7,
      mw: 22,
      ms: 0.85,
      mo: 0,
      mt: 0,
      ch: 1.4,
      pitch: 0.05,
      tail: br * 8,
      spk: 0.45,
    };
  },
  sprint: (t) => {
    if (t > 3.6) return null;
    const s = Math.sin(t * 19);
    return {
      yaw: -0.58,
      rot: -11,
      x: Math.sin(t * 2) * 14,
      y: -Math.abs(s) * 11,
      aL: -8 + s * 52,
      aR: -8 - s * 52,
      bL: 62,
      bR: 62,
      step: s * 20,
      sq: Math.abs(s) * 0.05,
      tail: Math.sin(t * 26) * 22,
      eL: 0.78,
      eR: 0.78,
      lid: 8,
      mw: 25,
      ms: 0.2,
      mo: 0.45,
      mt: 2,
      by: 0,
      ba: 8,
      crest: 26,
    };
  },
  ribbonDance: (t) => {
    if (t > 5) return null;
    const s = Math.sin(t * 3.6);
    const up = Math.cos(t * 3.6);
    return {
      aR: 24 + s * 56,
      bR: up * 24,
      lR: 26,
      aL: 30 - s * 30,
      bL: 30,
      rot: s * 11,
      x: s * 16,
      y: -14 - Math.abs(up) * 16,
      yaw: s * 0.3,
      eL: 0,
      eR: 0,
      arc: 1,
      by: 9,
      mw: 28,
      ms: 1,
      mo: 0.2,
      pitch: 0.1,
      tail: -s * 24,
      step: s * 14,
      sq: 0.03,
    };
  },
} as const satisfies Record<string, (t: number) => Partial<Target> | null>;
export type SportMove = keyof typeof SPORT_MOVES;

/** What a move puts in his hand, and on him, while it lasts. */
export const MOVE_GEAR: Readonly<Record<string, Gear | undefined>> = {
  mediaDay: "football",
  golfSwing: "golfClub",
  singing: "microphone",
  swordFight: "sword",
  couchPotato: "remote",
  moneyPhone: "cash",
  getReady: "mascara",
  ...Object.fromEntries(SPORTS.map((s) => [s, drillOf(s).gear])),
};
export const MOVE_WEARS: Readonly<Record<string, readonly string[] | undefined>> = {
  watchFlex: ["twoWatches"],
  chainDangle: ["goldChains"],
  ballet: ["tutu"],
  boxing: ["gloves"],
  sprint: ["sneakers"],
  prideBounce: ["sneakers"],
};
/** Moves that need both hands, or bring things of their own: what he holds is put away for them. */
export const HANDS_FULL: readonly string[] = [
  ...SPORTS,
  "dribble",
  "spinBall",
  "oneHandCatch",
  "boxing",
  "lift",
  "yoga",
  "ribbonDance",
  "dab",
  "flex",
  "clap",
  "juggle",
  "dj",
  "jacks",
  "kisses",
  "facepalm",
  "karate",
  "noseDance",
  "noseSwim",
  "watchFlex",
  "chainDangle",
  "moneyFlip",
  "makeItRain",
  "raceCar",
  "jet",
  "plane",
  "surf",
  "horse",
  "djSet",
  "handsUp",
  "prideRave",
  "slay",
  "ballet",
  "videoGame",
  "lasso",
  "wrangle",
];
export const isSport = (move: string): move is Sport => move in DRILLS;
export const SPORT_ART: readonly string[] = [
  ...SPORTS,
  "mediaDay",
  "dribble",
  "spinBall",
  "oneHandCatch",
  "golfSwing",
  "boxing",
  "lift",
  "yoga",
  "sprint",
  "ribbonDance",
];

/** The balls and the rest of it, round him. Always the same parts, whatever the moment. */
export function sportArt(move: string, t: number | null, spots: Spots): Node[] {
  const at = t ?? 0;
  const on = t === null ? 0 : 1;
  const { l, r } = spots;
  if (isSport(move)) return [g({ opacity: on }, [ballNode(move, ballAt(move, at, spots))])];
  const ball = (kind: Ball, x: number, y: number, turn: number, opacity = 1, sx = 1, sy = 1) =>
    g(
      {
        class: "bubbles__ball",
        transform: `translate(${f(x)} ${f(y)}) scale(${f2(sx)} ${f2(sy)}) rotate(${f(turn)})`,
        opacity: f2(opacity * on),
      },
      BALLS[kind].art
    );
  const burst = (x: number, y: number, k: number, from = 20) =>
    line(
      Array.from({ length: 7 }, (_, i) => {
        const a = (i * Math.PI * 2) / 7;
        return `M${f(x + Math.cos(a) * from)},${f(y + Math.sin(a) * from)}L${f(x + Math.cos(a) * (from + 8 + k * 20))},${f(y + Math.sin(a) * (from + 8 + k * 20))}`;
      }).join(""),
      "#fff",
      6,
      { opacity: f2(clamp(k, 0, 1) * on) }
    );
  if (move === "mediaDay")
    return [
      [72, 92, 0.6],
      [330, 84, 1.5],
      [346, 190, 2.4],
      [58, 214, 3.2],
    ].map(([x, y, when_]) => {
      const k = clamp(1 - Math.abs(at - when_ - 0.12) / 0.16, 0, 1);
      return path(SPARK, { fill: "#fff", transform: `translate(${x} ${y}) scale(${f(10 + 40 * k)})`, opacity: f2(k * on) });
    });
  if (move === "dribble") {
    const { k, from, to } = beat(at);
    const h = Math.abs(2 * k - 1);
    const hand = (side: number) => (side > 0 ? { x: r.x + 10, y: r.y + 40 } : { x: l.x - 10, y: l.y + 40 });
    const a = hand(from);
    const z = hand(to);
    const R = BALLS.basketball.r;
    const top = k < 0.5 ? a.y : z.y;
    const y = FLOOR - R - (FLOOR - R - top) * (1 - (1 - h) ** 1.5);
    const flat = clamp(1 - h * 7, 0, 1);
    return [
      [
        "ellipse",
        {
          cx: f(mix(a.x, z.x, k)),
          cy: FLOOR + 2,
          rx: f(32 - h * 12),
          ry: 6,
          fill: "#04263f",
          opacity: f2((0.32 - h * 0.18) * on),
        },
      ],
      ball("basketball", mix(a.x, z.x, k), y + flat * 4, at * 260, 1, 1 + flat * 0.16, 1 - flat * 0.2),
    ];
  }
  if (move === "spinBall") {
    const k = clamp((at - 0.3) / 0.3, 0, 1);
    const spin = at * 9;
    return [
      g(
        {
          class: "bubbles__ball",
          transform: `translate(${f(r.x + r.c * 18)} ${f(r.y - 46 - Math.sin(k * Math.PI) * 50)}) rotate(${f(Math.sin(at * 5) * 5)})`,
          opacity: k > 0 ? on : 0,
        },
        [
          disc(30, "#f07f23"),
          path("M0,-30A30,30 0 0 1 0,30A42,42 0 0 0 0,-30Z", { fill: "#c95e0e", opacity: 0.55 }),
          line(
            `M-30,0H30${[0, 1, 2]
              .map((i) => {
                const q = Math.cos(spin + (i * Math.PI) / 3) * 30;
                return `M0,-30C${f(q * 1.33)},-20 ${f(q * 1.33)},20 0,30`;
              })
              .join("")}`,
            "#4a2410",
            3.4
          ),
        ]
      ),
      line(`M${f(r.x + r.c * 18 - 46)},${f(r.y - 58)}q-5,12 0,24M${f(r.x + r.c * 18 + 46)},${f(r.y - 58)}q5,12 0,24`, "#fff", 5, {
        opacity: f2(k * on * 0.8),
      }),
    ];
  }
  if (move === "oneHandCatch") {
    const k = clamp(at / CATCH_AT, 0, 1);
    const got = ramp(CATCH_AT - 0.1, CATCH_AT, at);
    const hx = r.x + r.c * 18;
    const hy = r.y + r.s * 18;
    const x = mix(-330, 336, k);
    const y = mix(150, 40, k) - Math.sin(k * Math.PI) * 120;
    return [
      ball(
        "football",
        mix(x, hx, got),
        mix(y, hy, got),
        at < CATCH_AT ? -20 + k * 46 + Math.sin(at * 30) * 5 : (Math.atan2(r.s, r.c) * 180) / Math.PI + 62
      ),
      burst(hx, hy, clamp(1 - (at - CATCH_AT) / 0.3, 0, 1) * (at > CATCH_AT ? 1 : 0), 40),
    ];
  }
  if (move === "golfSwing") {
    const k = clamp((at - 1.58) / 0.8, 0, 1);
    return [
      ["ellipse", { cx: 424, cy: FLOOR + 16, rx: 54, ry: 9, fill: "#3fae5a", opacity: on }],
      line(`M424,${FLOOR + 12}V${FLOOR + 2}`, "#fff", 4, { opacity: on }),
      ball("golf", 424 + k * 330, FLOOR - 9 - Math.sin(k * 1.75) * 470, at * 300, 1 - ramp(0.8, 1, k)),
    ];
  }
  if (move === "boxing") {
    const k = (at / 0.34) % 1;
    const seq = [0, 1, 0, 2, 1, 0, 1, 2][Math.floor(at / 0.34) % 8];
    const hit = k > 0.3 && k < 0.62 && seq < 2 ? 1 : 0;
    return [burst(seq === 0 ? r.x + r.c * 40 : l.x + l.c * 40, seq === 0 ? r.y + r.s * 40 : l.y + l.s * 40, hit, 22)];
  }
  if (move === "lift") {
    const tilt = (Math.atan2(r.y - l.y, r.x - l.x) * 180) / Math.PI;
    const long = Math.max(120, Math.hypot(r.x - l.x, r.y - l.y)) / 2 + 24;
    const plate = (s: number) =>
      path(`M${f(s * long - 9)},-44h18v88h-18ZM${f(s * (long + 24) - 7)},-31h14v62h-14Z`, {
        fill: s < 0 ? "#e5344b" : "#c22a42",
        stroke: s < 0 ? "#e5344b" : "#c22a42",
        "stroke-width": 9,
        "stroke-linejoin": "round",
      });
    return [
      g(
        {
          class: "bubbles__bar",
          transform: `translate(${f((l.x + r.x) / 2)} ${f((l.y + r.y) / 2 - 4)}) rotate(${f(tilt)})`,
          opacity: on,
        },
        [line(`M${f(-long - 44)},0H${f(long + 44)}`, "#d7dfea", 9), plate(-1), plate(1)]
      ),
    ];
  }
  if (move === "yoga")
    return [
      ["rect", { x: 92, y: FLOOR + 12, width: 216, height: 13, rx: 6.5, fill: "#9b6bff", opacity: on }],
      ...[0, 1, 2].map((i): Node => {
        const k = (at * 0.28 + i / 3) % 1;
        return [
          "circle",
          {
            cx: 200,
            cy: 204,
            r: f(128 + k * 64),
            fill: "none",
            stroke: "#fff",
            "stroke-width": 4,
            opacity: f2(on * 0.4 * Math.min(1, k * 5) * (1 - k)),
          },
        ];
      }),
    ];
  if (move === "sprint")
    return [
      [150, 0],
      [196, 0.35],
      [246, 0.7],
    ].map(([y, o]) => {
      const k = (at * 2.2 + o) % 1;
      return line(`M${f(330 + k * 60)},${y}h${f(50 - k * 20)}`, "#fff", 7, {
        opacity: f2(on * 0.85 * Math.min(1, k * 5) * (1 - k)),
      });
    });
  if (move === "ribbonDance") {
    const sx = r.x + r.c * 44;
    const sy = r.y + r.s * 44;
    const pts = Array.from({ length: 26 }, (_, i) => {
      const k = i / 25;
      const w = at * 7 - k * 11;
      return `${f(sx + k * 150 * (0.7 + 0.3 * Math.cos(at * 1.8)) + Math.cos(w) * 30 * k)},${f(sy + k * 84 + Math.sin(w) * 34 * Math.min(1, k * 2.4))}`;
    }).join("L");
    return [
      line(`M${f(r.x)},${f(r.y)}L${f(sx)},${f(sy)}`, "#fff", 6, { opacity: on }),
      line(`M${pts}`, "#ff4f9a", 13, { opacity: on }),
      line(`M${pts}`, "#ffb3d6", 4, { opacity: on }),
    ];
  }
  return [];
}
