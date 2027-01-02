import { clamp, DROP, f, f2, g, HEART, line, mix, type Node, path, rad, ramp, SPARK, STAR } from "./node";
import { blend } from "./palette";
import type { Target } from "./pose";
import type { Spots } from "./sports";

/**
 * Shows, rides and rich flexes (2 January 2027). Each is a pose over time (SHOW_MOVES), what stands
 * behind him (showBehind) and what goes in front (showFront). A ride moves with him: it is drawn round his own
 * middle and takes his place and his lean, so he always sits in it. No light flashes faster than about twice a second.
 */
type Pt = { x: number; y: number };
/** Where he is in the picture right now: what he rides takes the same. */
export type Seat = Pt & { rot: number };
const disc = (x: number, y: number, r: number, fill: string, more = {}): Node => [
  "circle",
  { cx: f(x), cy: f(y), r: f(r), fill, ...more },
];
const box = (x: number, y: number, width: number, height: number, rx: number, fill: string, more = {}): Node => [
  "rect",
  { x: f(x), y: f(y), width: f(width), height: f(height), rx, fill, ...more },
];
const spark = (x: number, y: number, k: number, fill = "#fff"): Node =>
  path(SPARK, { fill, transform: `translate(${f(x)} ${f(y)}) scale(${f(Math.max(0, k))})` });
/** A glint that comes and goes. */
const glint = (x: number, y: number, t: number, every: number, off: number, big = 20) =>
  spark(x, y, big * Math.max(0, Math.sin(((t / every + off) % 1) * Math.PI * 2)), "#fffbe0");

/** House music, near enough: the bump and the lights share this one beat. */
export const BEAT = 60 / 124;
const thump = (t: number) => Math.exp(-((t / BEAT) % 1) * 4.2);

/** Round the pride flag: how long, and where on his lap he is (0 is in front of the pole). */
const RAVE_S = 7.75;
const lap = (t: number) => (t / RAVE_S) * Math.PI * 4;
const PRIDE = ["#e5293f", "#ff8a1f", "#ffe14d", "#22a852", "#2468e5", "#7d2bc4"] as const;
/** A big six-stripe flag on a pole, rippling from the pole out. */
const prideFlag = (t: number, opacity: number): Node => {
  const ripple = (x: number) => Math.sin(t * 5.2 - x * 0.032) * 13 * (x / 210);
  const xs = Array.from({ length: 11 }, (_, i) => i * 21);
  const edge = (y: number, back = false) =>
    (back ? [...xs].reverse() : xs).map((x) => `${f(206 + x)},${f(y + ripple(x))}`).join("L");
  return g({ class: "bubbles__pride", opacity }, [
    line("M200,346V-104", "#8fa2b4", 13),
    line("M197,340V-100", "#eef4fb", 5),
    disc(200, -110, 11, "#ffd23f"),
    ["ellipse", { cx: 200, cy: 347, rx: 46, ry: 11, fill: "#5d6f8c" }],
    ...PRIDE.map((fill, i) => path(`M${edge(-98 + i * 24)}L${edge(-73.5 + i * 24, true)}Z`, { fill })),
  ]);
};

/* ---------------------------------------------------------------------- money, chains, rope */
const BILL: readonly Node[] = [
  ["rect", { x: -29, y: -16, width: 58, height: 32, rx: 4, fill: "#7ad68b", stroke: "#2f8f4e", "stroke-width": 3.5 }],
  ["circle", { r: 10, fill: "#d9f7df" }],
  path(DROP, { fill: "#2f8f4e", transform: "scale(.72)" }),
  line("M-22,-8V8M22,-8V8", "#2f8f4e", 3),
];
const bill = (x: number, y: number, turn: number, flat: number, opacity = 1): Node =>
  g({ transform: `translate(${f(x)} ${f(y)}) rotate(${f(turn)}) scale(1 ${f2(flat)})`, opacity: f2(opacity) }, BILL);
/** A wad lying on his palm, `n` high. */
const wad = (x: number, y: number, n: number, opacity: number): Node =>
  g(
    { opacity, transform: `translate(${f(x)} ${f(y)})` },
    Array.from({ length: 8 }, (_, i) =>
      g({ opacity: f2(clamp(n - i, 0, 1)), transform: `translate(${i % 2 ? 2 : -2} ${-i * 5.5})` }, [
        box(-30, -5, 60, 9, 3, i % 2 ? "#7ad68b" : "#5fc274", { stroke: "#2f8f4e", "stroke-width": 2.4 }),
      ])
    )
  );
const gold = (d: string, w: number): Node[] => [
  line(d, "#b97c00", w + 4),
  line(d, "#ffd23f", w),
  line(d, "#b97c00", w * 0.36, { "stroke-dasharray": ".1 10" }),
];
const rope = (d: string, w = 7): Node[] => [
  line(d, "#8a5a24", w + 3),
  line(d, "#e0b06a", w),
  line(d, "#a8722f", 2, { "stroke-dasharray": "2 9" }),
];
/** A lasso's loop, alive at the edge. */
const noose = (x: number, y: number, rx: number, ry: number, spin: number) =>
  `M${Array.from({ length: 29 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const w = 1 + 0.07 * Math.sin(a * 3 + spin);
    return `${f(x + Math.cos(a) * rx * w)},${f(y + Math.sin(a) * ry * w)}`;
  }).join("L")}`;

/* ---------------------------------------------------------------------- friends and foes: both face left */
export function manatee(t: number, caught = 0): Node[] {
  const w = Math.sin(t * 4.2) * 9;
  return [
    path(
      `M118,-16C166,${f(-20 + w)} 190,${f(-58 + w)} 226,${f(-40 + w)}C244,${f(-16 + w)} 240,${f(22 + w)} 220,${f(38 + w)}C188,${f(44 + w)} 166,${f(16 + w)} 118,26Z`,
      { fill: "#7b8d9b" }
    ),
    path("M-158,10C-160,-46 -84,-74 10,-70C84,-66 128,-34 150,-10C150,18 110,62 10,70C-84,76 -156,60 -158,10Z", {
      fill: "#7b8d9b",
    }),
    path("M-158,6C-160,-46 -84,-74 6,-70C74,-66 116,-36 138,-14C118,20 80,46 0,52C-84,58 -156,50 -158,6Z", { fill: "#9db0bd" }),
    path(`M-44,38C-30,30 -8,40 -6,${f(64 + w)}C-8,${f(92 + w)} -34,${f(98 + w)} -46,${f(78 + w)}Q-56,56 -44,38Z`, {
      fill: "#6d7f8d",
    }),
    path("M-164,8C-170,-14 -146,-26 -126,-16C-106,-20 -100,8 -110,26C-124,46 -160,40 -164,8Z", { fill: "#b9c8d2" }),
    line("M-150,-6v3M-134,-8v3", "#4f5f6c", 6),
    line("M-160,18Q-138,34 -114,16", "#4f5f6c", 5),
    line("M-154,8l-15,3M-154,13l-13,7M-118,8l12,4", "#e6eef3", 2.6),
    ["ellipse", { cx: -92, cy: -24, rx: 9, ry: f(10 - caught * 5), fill: "#2c3742" }],
    disc(-95, -28, 3.2, "#fff"),
    ["ellipse", { cx: -84, cy: 4, rx: 12, ry: 7, fill: "#f0a3a3", opacity: 0.7 }],
    line("M-46,-54Q0,-66 46,-52", "#c8d6df", 8, { opacity: 0.8 }),
  ];
}
function zombie(t: number): Node[] {
  const s = Math.sin(t * 5);
  const arm = s * 7;
  return [
    path("M60,-8C84,-40 110,-36 104,-10C98,0 98,4 106,14C108,40 82,38 60,12Z", { fill: "#4f7a3f" }),
    path(
      Array.from({ length: 12 }, (_, i) => {
        const a = rad(i * 30 + 15);
        const c = Math.cos(a);
        const n = Math.sin(a);
        return `M${f(c * 64 - n * 9)},${f(n * 60 + c * 9)}L${f(c * (i % 3 ? 90 : 78))},${f(n * (i % 3 ? 86 : 74))}L${f(c * 64 + n * 9)},${f(n * 60 - c * 9)}Z`;
      }).join(""),
      { fill: "#4f7a3f", stroke: "#4f7a3f", "stroke-width": 5, "stroke-linejoin": "round" }
    ),
    ["ellipse", { rx: 70, ry: 66, fill: "#6fa052" }],
    ["ellipse", { cx: -7, cy: -6, rx: 62, ry: 58, fill: "#8fc46a" }],
    path("M-36,46Q0,30 40,44Q10,74 -36,46Z", { fill: "#dbe6b4" }),
    line(`M-46,16Q-80,${f(2 + arm)} -106,${f(6 + arm)}M-40,34Q-70,${f(34 - arm)} -98,${f(36 - arm)}`, "#4f7a3f", 20),
    line(`M-110,${f(-2 + arm)}l-7,-3M-112,${f(8 + arm)}l-8,1M-102,${f(30 - arm)}l-7,-3M-103,${f(40 - arm)}l-8,2`, "#4f7a3f", 7),
    disc(-36, -18, 21, "#f6f7d8"),
    disc(8, -14, 15, "#f6f7d8"),
    disc(-40, -14 + s * 2, 6, "#a3212f"),
    disc(4, -12 - s * 2, 5, "#a3212f"),
    path("M-58,-22Q-38,-46 -14,-28L-16,-16Q-38,-30 -57,-14Z", { fill: "#6fa052" }),
    path("M-46,18Q-20,10 10,20Q-2,40 -22,38Q-42,36 -46,18Z", { fill: "#3a2230" }),
    path("M-34,15h9v9h-9ZM-6,17h8v10h-8Z", { fill: "#f6f7d8" }),
    line("M26,-46l20,14M30,-34l10,-9M38,-28l8,-10", "#3c5e2e", 4),
  ];
}

/* ---------------------------------------------------------------------- the fights and the herd, worked out from the time alone */
const FIRST = 0.95;
const EACH = 0.78;
/** [side, how high]: who comes next. The last two are faster friends. */
const WAVE: readonly (readonly [1 | -1, number])[] = [
  [1, 20],
  [-1, -10],
  [1, -80],
  [-1, 50],
  [1, 40],
  [-1, -70],
  [1, -20],
];
export const FIGHT_S = FIRST + WAVE.length * EACH + 0.9;
const hitAt = (i: number) => FIRST + i * EACH;
function fightPose(t: number): Partial<Target> | null {
  if (t > FIGHT_S) return null;
  const q = clamp(Math.ceil((t - FIRST - 0.14) / EACH), 0, WAVE.length);
  const until = q < WAVE.length ? hitAt(q) - t : 9;
  const [side, high] = WAVE[Math.min(q, WAVE.length - 1)];
  const base: Partial<Target> = {
    eL: 0.78,
    eR: 0.78,
    lid: 14,
    ba: 18,
    by: -3,
    mw: 25,
    ms: -0.1,
    mo: 0.35,
    mt: 2,
    spk: 1.2,
    aL: -34,
    bL: -70,
  };
  if (q === WAVE.length)
    return { ...base, aR: 76, bR: 0, lR: 26, rot: -5, y: -10, ms: 1, mo: 0.9, ba: 0, lid: 0, by: 10, eL: 1, eR: 1, pitch: 0.12 };
  if (until > 0.16)
    return {
      ...base,
      aR: side > 0 ? 80 : 62,
      bR: side > 0 ? 14 : 10,
      lR: 22,
      yaw: side * 0.34,
      px: side * 0.7,
      rot: -side * 8,
      sq: -0.06,
      x: -side * 8,
      step: -side * 8,
    };
  return {
    ...base,
    aR: side > 0 ? clamp(-high * -0.25, -24, 24) : 168,
    bR: side > 0 ? -10 : 10,
    lR: side > 0 ? 40 : 74,
    yaw: side * 0.4,
    px: side * 0.7,
    rot: side * 13,
    x: side * 22,
    sq: 0.07,
    mo: 0.85,
    step: side * 12,
  };
}
/** The zombies, each swimming in from `far` away to his sword, and bursting into bubbles there. */
function fightArt(t: number, on: number, far: number): Node[] {
  return WAVE.flatMap(([side, high], i) => {
    const until = hitAt(i) - t;
    const k = clamp(1 - until / 2.3, 0, 1);
    const x = 200 + side * mix(far, 232, k ** 0.8);
    const y = 204 + high + Math.sin(t * 3 + i) * 12 * (1 - k);
    const pop = clamp(-until / 0.55, 0, 1);
    const alive = until > 0 && until < 2.3 ? on : 0;
    const R = 46 + pop * 74;
    return [
      g(
        { transform: `translate(${f(x)} ${f(y)}) scale(${side * 0.92} .92)`, opacity: f2(alive * Math.min(1, k * 8)) },
        zombie(t + i)
      ),
      g({ transform: `translate(${f(x)} ${f(y)})`, opacity: f2(pop > 0 && pop < 1 ? on * (1 - pop) : 0) }, [
        line(
          [0, 45, 90, 135, 180, 225, 270, 315]
            .map(
              (a) =>
                `M${f(Math.cos(rad(a)) * R)},${f(Math.sin(rad(a)) * R)}l${f(Math.cos(rad(a)) * 18)},${f(Math.sin(rad(a)) * 18)}`
            )
            .join(""),
          "#fff",
          8
        ),
        ...[20, 110, 200, 290].map(
          (a): Node => [
            "circle",
            {
              cx: f(Math.cos(rad(a)) * R * 0.72),
              cy: f(Math.sin(rad(a)) * R * 0.72 - pop * 26),
              r: 13,
              fill: "#dff8ff",
              "fill-opacity": 0.5,
              stroke: "#fff",
              "stroke-width": 4,
            },
          ]
        ),
      ]),
      path(
        `M${200 + side * 120},${f(y - 104)}Q${f(200 + side * 262)},${f(y - 10)} ${200 + side * 128},${f(y + 92)}Q${f(200 + side * 216)},${f(y - 6)} ${200 + side * 120},${f(y - 104)}Z`,
        { fill: "#c9f6ff", opacity: f2(until < 0.1 && until > -0.2 ? on * 0.9 * (1 - clamp(-until / 0.2, 0, 1)) : 0) }
      ),
    ];
  });
}

/* ---------------------------------------------------------------------- poses */
const PROUD: Partial<Target> = { eL: 0.5, eR: 0.58, low: 0.16, by: 5, bs: 9, mw: 29, ms: 0.95, mk: 10, mo: 0, ch: 1.5 };
const RIDE: Partial<Target> = { puff: -0.12, spk: 0.5, yaw: -0.42, step: 0 };
/** Seconds since each began: what changes, and null once it is over. */
export const SHOW_MOVES = {
  // One wrist up, then the other, then both crossed right under his eyes.
  watchFlex: (t) => {
    if (t > 5) return null;
    const s = Math.sin(t * 9);
    const up = { aR: 128, bR: 26, lR: 34 };
    const upL = { aL: 128, bL: 26, lL: 34 };
    if (t < 0.3) return { sq: -0.1, aL: -60, aR: -60 };
    if (t < 1.35) return { ...PROUD, ...up, aR: 124 + s * 3, yaw: 0.16, px: 0.5, py: 0.3, rot: 6 };
    if (t < 2.4) return { ...PROUD, ...upL, aL: 124 + s * 3, yaw: -0.16, px: -0.5, py: 0.3, rot: -6, mk: -10 };
    return {
      ...PROUD,
      ...up,
      ...upL,
      aR: 172 + s * 4,
      aL: 172 - s * 4,
      bR: 20,
      bL: 20,
      lR: -4,
      lL: -4,
      yaw: 0,
      pitch: 0.1,
      px: 0,
      rot: Math.sin(t * 4.5) * 5,
      sq: 0.03 + Math.abs(s) * 0.02,
      eL: t > 3.9 ? 0 : 0.5,
      arc: 1,
      mo: t > 3.4 ? 0.3 : 0,
    };
  },
  // Lifts the chains off over his head and lets them swing in front of his face.
  chainDangle: (t) => {
    if (t > 5.4) return null;
    if (t < 0.55) return { ...PROUD, aR: -160, bR: -8, lR: 16, py: 0.5, yaw: 0, pitch: -0.08 };
    if (t < 0.95) return { ...PROUD, aR: 130, bR: 10, lR: 40, yaw: 0, py: -0.5, pitch: 0.1, by: 9 };
    const w = Math.sin((t - 0.95) * 4.4);
    return {
      ...PROUD,
      aR: 112 + w * 3,
      bR: 40,
      lR: 70,
      aL: -24,
      bL: -112,
      yaw: 0.06,
      px: w * 0.65,
      py: 0,
      pitch: 0.06,
      rot: -5 + w * 3,
      mo: t > 3.6 ? 0.35 : 0,
      step: w * 7,
    };
  },
  // Bills drop onto one fin until it is a stack; then they riffle across to the other, and back.
  moneyFlip: (t) => {
    if (t > 6.2) return null;
    const hold = { aL: -8, bL: 62, lL: 8, aR: -8, bR: 62, lR: 8 };
    if (t < 1.5) return { ...PROUD, ...hold, aR: 36, yaw: -0.34, px: -0.7, py: 0.3, sq: -thump(t * 1.6) * 0.04, rot: -4 };
    const q = Math.floor((t - 1.5) / 1.15);
    const side = q % 2 ? -1 : 1;
    return {
      ...PROUD,
      ...hold,
      aL: -8 + side * 9,
      aR: -8 - side * 9,
      yaw: side * 0.24,
      px: side * 0.55,
      py: 0.55,
      rot: side * 5,
      mk: side * 9,
      mo: t > 5 ? 0.45 : 0,
      y: -Math.abs(Math.sin(t * 6.5)) * 6,
      step: side * 8,
    };
  },
  // A stack on one fin, the other flicks them off into the water.
  makeItRain: (t) => {
    if (t > 5.2) return null;
    const k = (t % 0.42) / 0.42;
    return {
      ...PROUD,
      aL: k < 0.45 ? 52 : 14,
      bL: 24,
      lL: 20,
      aR: k < 0.45 ? 14 : 52,
      bR: 24,
      lR: 20,
      yaw: -0.3,
      px: -0.3,
      py: -0.5,
      pitch: 0.12,
      rot: -5 + Math.sin(t * 7.5) * 3,
      mk: -8,
      mo: 0.35,
      step: Math.sin(t * 7.5) * 8,
    };
  },
  // Hold on, it's the bank: a brick of cash for a phone.
  moneyPhone: (t) => {
    if (t > 5) return null;
    const talk = t > 0.6 && t < 4.1;
    return {
      ...PROUD,
      aR: 96,
      bR: 62,
      lR: 6,
      aL: talk ? -14 + Math.sin(t * 7) * 18 : -24,
      bL: talk ? 40 : -112,
      rot: 9 + Math.sin(t * 2.6) * 3,
      yaw: -0.16,
      px: t > 2.4 ? -0.7 : 0.5,
      py: -0.2,
      mo: talk ? 0.16 + Math.abs(Math.sin(t * 11)) * 0.42 : 0,
      eL: t > 4.1 ? 0 : 0.5,
      arc: 1,
      by: 7,
    };
  },
  // The booth: one fin on the deck, one in the air, the whole of him on the beat.
  djSet: (t) => {
    if (t > BEAT * 18) return null;
    const b = t / BEAT;
    const h = thump(t);
    const n = Math.floor(b / 4) % 4;
    const side = Math.sin(b * Math.PI) > 0 ? 1 : -1;
    const drop = n === 3;
    const all: Partial<Target> = {
      y: -20 + h * 15,
      sq: -h * 0.08,
      rot: side * 4,
      pitch: -0.06 + (1 - h) * 0.16,
      mw: 34,
      ms: 1,
      mo: 0.35,
      by: 7,
      tail: side * 20,
    };
    if (drop)
      return {
        ...all,
        aL: 66 + h * 14,
        aR: 66 + h * 14,
        bL: 8,
        bR: 8,
        lL: 22,
        lR: 22,
        mo: 0.95,
        eL: 0,
        eR: 0,
        arc: 1,
        yaw: 0,
        y: -34 + h * 30,
      };
    return n % 2
      ? { ...all, aL: 66 + h * 16, lL: 22, aR: -58, bR: 30 + Math.sin(t * 20) * 14, lR: 4, yaw: 0.16, eL: 0.56, eR: 0.56 }
      : { ...all, aR: 66 + h * 16, lR: 22, aL: -58, bL: 30 + Math.sin(t * 20) * 14, lL: 4, yaw: -0.22, eL: 0, eR: 0, arc: -1 };
  },
  // We are the mirror: a hair flip, a look over the shoulder, a wink, a kiss.
  slay: (t) => {
    if (t > 7) return null;
    const s = Math.sin(t * 3.4);
    if (t < 1.2)
      return {
        aR: 72,
        bR: 62,
        lR: 6,
        aL: -24,
        bL: -112,
        yaw: -0.3,
        px: 0.5,
        rot: -6,
        eL: 0.66,
        eR: 0.66,
        low: 0.1,
        mw: 24,
        ms: 0.9,
        mk: 8,
        by: 8,
        pitch: 0.08,
      };
    if (t < 2.1)
      return {
        aR: 54,
        bR: -30,
        lR: 20,
        aL: -24,
        bL: -112,
        yaw: t < 1.5 ? 0.55 : -0.4,
        rot: t < 1.5 ? 12 : -11,
        pitch: 0.16,
        eL: 0,
        eR: 0,
        arc: -1,
        mw: 27,
        ms: 1,
        by: 9,
        cape: t < 1.5 ? -40 : 36,
      };
    if (t < 3.7)
      return {
        aL: 62 + s * 6,
        bL: 68,
        lL: 4,
        aR: -24,
        bR: -112,
        yaw: 0.3,
        px: -0.7,
        rot: 8,
        x: s * 8,
        eL: 0.6,
        eR: 0.66,
        low: 0.14,
        mw: 27,
        ms: 1,
        mk: -9,
        by: 7,
        bs: 8,
      };
    if (t < 5)
      return {
        aL: 46,
        aR: 46,
        bL: 96,
        bR: 96,
        lL: 2,
        lR: 2,
        yaw: 0,
        rot: Math.sin(t * 7) * 6,
        eR: 0,
        arc: 1,
        eL: 1,
        mw: 32,
        ms: 1,
        mo: 0.4,
        by: 11,
        ch: 1.9,
        pitch: 0.06,
      };
    return t < 5.7
      ? { aR: 148, bR: 40, lR: 2, mw: 8, ms: 0, mo: 0.13, mt: 0, eL: 0.35, eR: 0.35, ch: 1.9, yaw: 0.05 }
      : { aR: 30, bR: -10, lR: 16, aL: -24, bL: -112, mw: 32, ms: 1, mo: 0.5, eR: 0, arc: 1, rot: -7, ch: 1.9, by: 9, yaw: 0 };
  },
  // Getting ready: patches on, mascara face, then the lips, then the look.
  getReady: (t) => {
    if (t > 7.4) return null;
    if (t < 2.9)
      return {
        aR: 108 + Math.sin(t * 10) * 3,
        bR: 60,
        lR: 14,
        aL: -30,
        yaw: -0.1,
        px: -0.1,
        py: -0.5,
        pitch: 0.1,
        zL: 1.1,
        zR: 1.1,
        by: 15,
        mw: 15,
        mo: 0.55,
        ms: 0,
        mt: 0,
        rot: 3,
      };
    if (t < 5)
      return {
        aR: 142 + Math.sin(t * 9) * 4,
        bR: 50,
        lR: 10,
        aL: -30,
        yaw: 0,
        py: 0.2,
        mw: 17,
        mo: 0.16,
        ms: 0.1,
        mt: 0,
        eL: 0.7,
        eR: 0.7,
        by: 6,
        pitch: 0.08,
        rot: -3,
      };
    return {
      aL: -24,
      aR: -24,
      bL: -112,
      bR: -112,
      yaw: t < 6.1 ? -0.45 : 0.3,
      rot: t < 6.1 ? -6 : 7,
      eL: t < 6.1 ? 0.6 : 0,
      eR: 0.66,
      arc: 1,
      mw: 30,
      ms: 1,
      mk: 8,
      mo: t < 6.1 ? 0 : 0.4,
      by: 9,
      bs: 6,
      ch: 1.7,
    };
  },
  raceCar: (t) => {
    if (t > 6) return null;
    const rev = t < 1;
    const buzz = Math.sin(t * 52) * (rev ? 2.4 : 1.3);
    return {
      ...RIDE,
      x: rev ? 14 : -18 + Math.sin(t * 1.9) * 16,
      y: -14 + buzz,
      rot: rev ? 1.5 : Math.sin(t * 1.9 + 1) * 1.6 - (t < 1.5 ? -5 : 0),
      aL: -8 + Math.sin(t * 3.8) * 9,
      bL: 30,
      lL: -6,
      aR: -150,
      lR: 6,
      px: -0.7,
      eL: 0.74,
      eR: 0.74,
      lid: 11,
      ba: 8,
      mw: 28,
      ms: 0.9,
      mo: rev ? 0 : 0.5,
      mk: -7,
      crest: rev ? 0 : 34,
      tail: 10,
    };
  },
  plane: (t) => {
    if (t > 7) return null;
    const loop = ramp(2.6, 4.2, t);
    return {
      ...RIDE,
      turn: 360 * loop,
      x: Math.sin(t * 1.1) * 14,
      y: -10 + Math.sin(t * 1.7) * 16 - Math.sin(loop * Math.PI) * 50,
      rot: Math.sin(t * 1.7 + 1.2) * 6,
      aL: 26 + Math.sin(t * 9) * 12,
      bL: 10,
      aR: t > 4.4 ? 58 + Math.sin(t * 12) * 18 : -140,
      px: -0.5,
      py: -0.2,
      mw: 34,
      ms: 1,
      mo: loop > 0 && loop < 1 ? 1 : 0.55,
      by: 11,
      crest: 26,
    };
  },
  jet: (t) => {
    if (t > 6) return null;
    const go = t > 1.1;
    const roll = ramp(3, 3.9, t);
    return {
      ...RIDE,
      turn: -360 * roll,
      x: go ? -30 + Math.sin(t * 2.4) * 20 : 26 + Math.sin(t * 60) * 2,
      y: -12 + (go ? Math.sin(t * 2.1) * 18 : 0) + Math.sin(t * 48) * 1.3,
      rot: go ? 7 + Math.sin(t * 2.1 + 1) * 7 : -2,
      aL: -20,
      aR: -150,
      px: -0.7,
      eL: 0.66,
      eR: 0.66,
      lid: 12,
      ba: 12,
      mw: 30,
      ms: go ? 0.9 : 0.2,
      mo: go ? 0.75 : 0.1,
      mt: 2,
      ch: 1.8,
      crest: go ? 44 : 0,
      sq: go && t < 1.5 ? -0.08 : 0,
    };
  },
  // Knees he does not have, balance he does.
  surf: (t) => {
    if (t > 7) return null;
    const s = Math.sin(t * 2.2);
    const low = t > 3.4 && t < 4.9;
    return {
      puff: -0.1,
      x: s * 22,
      y: -26 + Math.cos(t * 2.2) * 12 + (low ? 10 : 0),
      rot: -7 + s * 11,
      yaw: -0.4,
      aL: 16 - s * 32,
      aR: 22 + s * 32,
      bL: 8,
      bR: 8,
      lL: 20,
      lR: 20,
      sq: low ? -0.14 : 0,
      px: -0.6,
      mw: 34,
      ms: 1,
      mo: low ? 0.9 : 0.5,
      by: 9,
      crest: 24 + s * 10,
      tail: s * 20,
      spk: 0.5,
    };
  },
  horse: (t) => {
    if (t > 5.6) return null;
    const b = Math.sin(t * 11.4);
    return {
      ...RIDE,
      puff: -0.1,
      x: Math.sin(t * 2) * 12,
      y: -22 - Math.max(0, b) * 24,
      rot: Math.cos(t * 11.4) * 6,
      aL: -2 + b * 6,
      bL: 14,
      lL: 0,
      aR: 62 + Math.sin(t * 15) * 22,
      lR: 10,
      px: -0.4,
      mw: 35,
      ms: 1,
      mo: 0.8,
      by: 10,
      crest: b * 22,
    };
  },
  // Spins it up over his head, lets it fly, hauls it in.
  lasso: (t) => {
    if (t > 6) return null;
    const s = Math.sin(t * 11);
    const c = Math.cos(t * 11);
    if (t < 3.3)
      return {
        aR: 76 + s * 9,
        bR: 8,
        lR: 26,
        aL: -24,
        bL: -112,
        rot: s * 4 - 3,
        x: c * 6,
        y: -6,
        yaw: -0.22,
        px: -0.5,
        eL: 0.7,
        eR: 0.7,
        lid: 7,
        mw: 29,
        ms: 0.95,
        mk: -9,
        by: 3,
        bs: 7,
        step: s * 8,
      };
    if (t < 3.9)
      return {
        aR: 166,
        bR: -6,
        lR: 84,
        aL: -40,
        rot: -13,
        x: -16,
        yaw: -0.5,
        px: -0.9,
        mw: 27,
        mo: 0.7,
        ms: 0.4,
        by: 5,
        sq: 0.07,
      };
    const pull = Math.sin(t * 7);
    return {
      aR: 172,
      bR: -10,
      lR: 60 + pull * 10,
      aL: 10,
      bL: 20,
      lL: 18,
      rot: 10 + pull * 4,
      x: 12 + pull * 6,
      yaw: -0.5,
      px: -0.8,
      mw: 29,
      mo: 0.45,
      mt: 2,
      ms: 0.8,
      ba: 9,
      by: 2,
      step: pull * 9,
    };
  },
  // The herding gallop, for the round-up across the screen.
  wrangle: (t) => {
    const s = Math.sin(t * 11);
    const b = Math.sin(t * 11.4);
    return {
      ...RIDE,
      puff: -0.1,
      y: -22 - Math.max(0, b) * 24,
      rot: Math.cos(t * 11.4) * 6,
      aL: -2 + b * 6,
      bL: 14,
      aR: 74 + s * 9,
      lR: 26,
      px: -0.7,
      mw: 34,
      ms: 1,
      mo: 0.7,
      by: 7,
      crest: b * 20,
    };
  },
  // Strike, hold, strike: a new pose for each round of flashes.
  model: (t) => {
    if (t > 7) return null;
    const n = Math.floor(t / 1.16);
    const k = t % 1.16;
    const hit = k < 0.14 ? 0.07 : 0;
    const hips = { bL: -112, bR: -112, aL: -24, aR: -24 };
    const pose: Partial<Target> = (
      [
        { ...hips, yaw: -0.5, rot: -8, px: 0.7, x: -10 },
        { ...hips, aR: 74, bR: 62, lR: 6, yaw: 0.3, rot: 9, px: -0.7, x: 12 },
        { ...hips, aL: 74, bL: 62, lL: 6, yaw: -0.3, rot: -10, pitch: 0.16, x: -12 },
        { aL: 44, aR: 44, bL: 92, bR: 92, yaw: 0, pitch: 0.1, rot: 0 },
        { ...hips, aL: 30, bL: -20, yaw: 0.55, rot: 8, px: -0.9, x: 14 },
        { ...hips, yaw: 0, rot: -5, pitch: 0.14, y: -10 },
      ] as Partial<Target>[]
    )[n % 6];
    return {
      eL: 0.5,
      eR: 0.54,
      low: 0.2,
      by: 4,
      bs: 9,
      mw: 20,
      ms: 0.35,
      mk: 6,
      mo: 0,
      mt: 0,
      ch: 1.2,
      spk: 0.8,
      step: n % 2 ? 9 : -9,
      ...pose,
      sq: hit,
    };
  },
  couchPotato: (t) => {
    if (t > 7) return null;
    const munch = t % 2.3 < 1.1;
    const chew = Math.abs(Math.sin(t * 9));
    return {
      y: 22,
      sq: -0.1,
      full: 0.9,
      yaw: -0.1,
      rot: 5 + Math.sin(t * 0.9) * 2,
      eL: 0.42,
      eR: 0.38,
      low: 0.12,
      px: -0.15,
      py: 0.1,
      by: -2,
      mw: munch ? 15 : 23,
      ms: 0.45,
      mo: munch ? chew * 0.34 : 0,
      ch: munch ? 2.2 : 1.6,
      aL: munch ? 140 : -44,
      bL: munch ? 44 : 20,
      lL: munch ? 8 : 0,
      aR: -26 + (t % 3 > 2.6 ? 10 : 0),
      bR: 40,
      spk: 0.3,
      mt: 0,
    };
  },
  // Hands up on the drop, the whole crowd with him.
  // Two laps of the flag, hands pumping on the beat: past the front of it one way, round the back the other.
  prideRave: (t) => {
    if (t > RAVE_S) return null;
    const a = lap(t);
    const hop = Math.abs(Math.sin((t / BEAT) * Math.PI));
    const pump = Math.sin((t / BEAT) * Math.PI);
    const near = Math.cos(a);
    return {
      x: Math.sin(a) * 128,
      y: -12 - hop * 26 - (near < 0 ? -near * 22 : 0),
      puff: near * 0.05,
      yaw: near * 0.42,
      rot: near * 7 + pump * 4,
      sq: -0.05 + hop * 0.07,
      aR: 74 + pump * 20,
      aL: 74 - pump * 20,
      lR: 20,
      lL: 20,
      bR: pump * 16,
      bL: -pump * 16,
      tail: pump * 26,
      step: pump * 10,
      eL: 0,
      eR: 0,
      arc: 1,
      mw: 36,
      ms: 1,
      mo: 0.95,
      mt: 1,
      by: 12,
      ch: 1.8,
      spk: 1.2,
    };
  },
  handsUp: (t) => {
    if (t > BEAT * 16) return null;
    const h = thump(t);
    const s = Math.sin((t / BEAT) * Math.PI);
    const build = t < BEAT * 4;
    if (build)
      return {
        aL: 30 + t * 16,
        aR: 30 + t * 16,
        bL: 20,
        bR: 20,
        lL: 10,
        lR: 10,
        eL: 0,
        eR: 0,
        arc: -1,
        pitch: 0.18,
        rot: Math.sin(t * 3) * 7,
        mw: 27,
        ms: 0.9,
        by: 9,
        y: -6,
      };
    return {
      aL: 68 + s * 15,
      aR: 68 - s * 15,
      bL: 6,
      bR: 6,
      lL: 30,
      lR: 30,
      y: -46 + h * 52,
      sq: 0.07 - h * 0.15,
      rot: s * 7,
      yaw: s * 0.14,
      pitch: 0.1,
      eL: 0,
      eR: 0,
      arc: 1,
      mw: 38,
      ms: 1,
      mo: 1,
      by: 12,
      ch: 1.7,
      tail: s * 26,
      step: s * 12,
    };
  },
  // First position, a rise, two turns, and a curtsy.
  ballet: (t) => {
    if (t > 6.6) return null;
    const calm = { eL: 0, eR: 0, arc: -1, by: 9, mw: 20, ms: 0.9, mo: 0, mt: 0, ch: 1.5, spk: 0.3 } as Partial<Target>;
    if (t < 1.2) return { ...calm, aL: -46, aR: -46, bL: -50, bR: -50, yaw: -0.1, sq: -0.05, rot: -4 };
    if (t < 2.1) return { ...calm, aL: 62, aR: 62, bL: 62, bR: 62, lL: 40, lR: 40, sq: 0.13, y: -24, yaw: -0.1, pitch: 0.1 };
    if (t < 3.9)
      return {
        ...calm,
        spin: ramp(2.1, 3.85, t) * 2,
        aL: 62,
        aR: 62,
        bL: 62,
        bR: 62,
        lL: 40,
        lR: 40,
        sq: 0.13,
        y: -30,
        rot: Math.sin(t * 5) * 2,
      };
    if (t < 5.1)
      return {
        ...calm,
        aL: 34,
        aR: -10,
        bL: 12,
        bR: -12,
        lL: 30,
        lR: 30,
        rot: 13,
        x: -12,
        y: -22,
        sq: 0.08,
        yaw: -0.4,
        tail: -30,
      };
    return { ...calm, arc: 1, aL: -22, aR: -22, bL: 20, bR: 20, lL: 18, lR: 18, sq: -0.14, y: 12, pitch: -0.24, mw: 27 };
  },
  // Soft verse, then the big note.
  singing: (t) => {
    if (t > 7) return null;
    const s = Math.sin(t * 2.6);
    const big = t > 3.6 && t < 5.8;
    const mic = { aR: 198, bR: -14, lR: 0 };
    if (big)
      return {
        ...mic,
        aL: 58 + Math.sin(t * 20) * 4,
        bL: 10,
        lL: 24,
        eL: 0,
        eR: 0,
        arc: -1,
        lid: 0,
        by: 9,
        ba: -16,
        mw: 27,
        mo: 1.15 + Math.sin(t * 22) * 0.06,
        ms: 0.1,
        mt: 1.4,
        tg: 0,
        pitch: 0.14,
        rot: -8,
        y: -14,
        sq: 0.07,
        ch: 1.4,
      };
    return {
      ...mic,
      aL: -10 + s * 24,
      bL: 30,
      yaw: -0.06 + s * 0.1,
      rot: s * 7,
      x: s * 10,
      eL: t < 2 ? 0 : 0.8,
      eR: t < 2 ? 0 : 0.8,
      arc: -1,
      by: 7,
      mw: 21 + Math.sin(t * 7) * 5,
      mo: t > 6.2 ? 0.1 : 0.28 + Math.abs(Math.sin(t * 6.5)) * 0.36,
      ms: 0.7,
      step: s * 8,
    };
  },
  // Thumbs going, leaning into every corner; then the win.
  videoGame: (t) => {
    if (t > 6.4) return null;
    const hold = { aL: -142, aR: -142, bL: -24, bR: -24, lL: 2, lR: 2 };
    const s = Math.sin(t * 3.4);
    if (t > 4.9)
      return {
        aL: 60 + Math.sin(t * 15) * 14,
        aR: 60 - Math.sin(t * 15) * 14,
        y: -16 - Math.abs(Math.sin(t * 9)) * 18,
        yaw: 0,
        mw: 38,
        ms: 1,
        mo: 1,
        by: 13,
        eL: 0,
        eR: 0,
        arc: 1,
        ch: 1.6,
      };
    return {
      ...hold,
      lL: 2 + Math.max(0, Math.sin(t * 17)) * 5,
      lR: 2 + Math.max(0, Math.cos(t * 21)) * 5,
      yaw: 0,
      rot: s * 11,
      x: s * 13,
      px: s * 0.35,
      py: 0.25,
      eL: 0.84,
      eR: 0.84,
      lid: 9,
      ba: 9,
      by: -1,
      mw: 20,
      ms: 0.1,
      mo: 0.14,
      tg: 0.5,
      mt: 0,
      mk: s * 5,
    };
  },
  swordFight: fightPose,
} as const satisfies Record<string, (t: number) => Partial<Target> | null>;
export type ShowMove = keyof typeof SHOW_MOVES;
export const isShow = (move: string): move is ShowMove => move in SHOW_MOVES;
/** What a show puts on him while it lasts. */
export const SHOW_HAIR: Readonly<Record<string, string | undefined>> = { slay: "blowout", getReady: "halfUp", ballet: "bun" };
export const SHOW_MORE: Readonly<Record<string, readonly string[] | undefined>> = { getReady: ["eyePatches"], slay: ["glam"] };
export const SHOW_CANS = ["djSet", "videoGame"];
export const RIDES = ["raceCar", "jet", "plane", "surf", "horse"] as const;
export type Ride = (typeof RIDES)[number];

/* ---------------------------------------------------------------------- what stands behind him */
const lights = ["#ff4fa0", "#43d9ff", "#ffe15a", "#9b6bff"];
const beams = (t: number, n: number, on: number, strong: number): Node[] =>
  Array.from({ length: n }, (_, i) => {
    const x = 200 + (i - (n - 1) / 2) * 92;
    const a = Math.sin(t * 1.5 + i * 1.7) * 24 - (i - (n - 1) / 2) * 5;
    const c = lights[(i + Math.floor(t / BEAT / 2)) % 4];
    return path(`M-7,0H7L64,470H-64Z`, {
      fill: c,
      transform: `translate(${f(x)} -110) rotate(${f(a)})`,
      opacity: f2(on * (0.16 + strong * 0.22)),
    });
  });
const seated = (s: Seat, nodes: Node[], on: number): Node =>
  g({ transform: `translate(${f(s.x)} ${f(s.y)}) rotate(${f(s.rot)})`, opacity: on }, nodes);
const cloud = (x: number, y: number, k: number, opacity: number): Node =>
  path("M-52,16C-78,16 -78,-16 -50,-16C-44,-44 0,-46 10,-24C36,-38 62,-18 50,0C66,4 62,18 48,18Z", {
    fill: "#fff",
    transform: `translate(${f(x)} ${f(y)}) scale(${k})`,
    opacity: f2(opacity),
  });
const rush = (
  t: number,
  rows: readonly (readonly [number, number])[],
  speed: number,
  on: number,
  from = -220,
  over = 780
): Node[] =>
  rows.map(([y, off]) => {
    const k = (t * speed + off) % 1;
    return line(`M${f(from + k * over)},${y}h${f(70 + 50 * Math.sin(k * Math.PI))}`, "#fff", 7, {
      opacity: f2(on * 0.75 * Math.sin(k * Math.PI)),
    });
  });

export function showBehind(move: string, t: number | null, s: Seat, paint: string): Node[] {
  const at = t ?? 0;
  const on = t === null ? 0 : 1;
  const dark = blend(paint, "#101626", 0.3);
  if (move === "djSet") {
    const h = thump(at);
    return [
      ...beams(at, 5, on, h),
      ...[-1, 1].map(
        (q): Node =>
          g({ transform: `translate(${200 + q * 232} 262)`, opacity: on }, [
            box(-50, -96, 100, 220, 12, "#1a2036"),
            ...[
              [-44, 30],
              [44, 38],
            ].flatMap(([y, r]): Node[] => [
              disc(0, y, r + 4, "#39425f"),
              disc(0, y, r * (0.84 + h * 0.13), "#0c1020"),
              disc(0, y, r * (0.3 + h * 0.08), "#5d6a90"),
            ]),
          ])
      ),
    ];
  }
  if (move === "prideRave")
    return [
      ...PRIDE.map((fill, i) =>
        path("M-7,0H7L58,470H-58Z", {
          fill,
          transform: `translate(${f(200 + (i - 2.5) * 78)} -110) rotate(${f(Math.sin(at * 1.5 + i * 1.3) * 20 - (i - 2.5) * 5)})`,
          opacity: f2(on * (0.16 + thump(at) * 0.16)),
        })
      ),
      prideFlag(at, on && Math.cos(lap(at)) >= 0 ? 1 : 0),
    ];
  if (move === "handsUp") return beams(at, 5, on, thump(at));
  if (move === "model")
    return [
      path("M150,-110H170L150,350H10ZM230,-110H250L390,350H250Z", { fill: "#fff", opacity: 0.16 * on }),
      ["ellipse", { cx: 200, cy: 332, rx: 190, ry: 26, fill: "#fff", opacity: 0.3 * on }],
    ];
  if (move === "singing")
    return [
      path("M176,-120H224L372,336H28Z", { fill: "#fff6c9", opacity: 0.24 * on }),
      ["ellipse", { cx: 200, cy: 334, rx: 172, ry: 22, fill: "#fff6c9", opacity: 0.4 * on }],
    ];
  if (move === "ballet") return [["ellipse", { cx: 200, cy: 336, rx: 160, ry: 20, fill: "#ffd9ec", opacity: 0.4 * on }]];
  if (move === "slay" || move === "getReady") return [box(-4, 8, 408, 342, 46, "#ffd9e8", { opacity: 0.5 * on })];
  if (move === "couchPotato")
    return [
      g({ opacity: on }, [
        path("M12,330V150C12,96 44,78 90,78H310C356,78 388,96 388,150V330Z", { fill: "#a8475c" }),
        path("M26,318V152C26,110 52,94 92,94H194V318Z", { fill: "#c55c72" }),
        path("M206,318V94H308C348,94 374,110 374,152V318Z", { fill: "#b9526a" }),
        line("M110,150v2M110,220v2M290,150v2M290,220v2", "#8e374b", 10),
      ]),
    ];
  if (move === "surf") {
    const r = Math.sin(at * 2.2) * 6;
    return [
      g({ opacity: on, transform: `translate(0 ${f(r)})` }, [
        path(
          "M-170,400C20,410 330,372 412,210C452,120 420,0 300,-40C200,-70 96,-40 74,22C110,-10 176,-10 220,20C286,70 268,170 170,232C80,290 -60,340 -200,396Z",
          { fill: "#2bb3e6" }
        ),
        path("M-170,400C60,404 340,380 430,200C470,110 430,-10 320,-46C410,40 400,190 260,272C140,336 -40,350 -200,398Z", {
          fill: "#1288c4",
        }),
        line(`M318,10C352,80 330,176 232,240M352,40C380,110 350,214 250,276M280,-8C318,52 296,150 210,208`, "#8fe2ff", 7, {
          opacity: 0.75,
        }),
        path(
          [
            [74, 22, 20],
            [100, 0, 18],
            [60, 42, 13],
            [132, -12, 17],
            [168, -18, 16],
            [206, -14, 18],
            [84, 48, 11],
            [244, -22, 14],
          ]
            .map(([x, y, q], i) => {
              const z = q + Math.sin(at * 7 + i) * 3;
              return `M${f(x - z)},${y}a${f(z)},${f(z)} 0 1 0 ${f(2 * z)},0a${f(z)},${f(z)} 0 1 0 ${f(-2 * z)},0Z`;
            })
            .join(""),
          { fill: "#fff" }
        ),
      ]),
    ];
  }
  if (move === "raceCar")
    return [
      ...rush(
        at,
        [
          [110, 0],
          [176, 0.4],
          [60, 0.7],
        ],
        1.7,
        on
      ),
      seated(
        s,
        [
          path("M150,70V-20H232L244,-30V74Z", { fill: dark }),
          path("M128,-34H250V-10H140Z", { fill: paint, stroke: paint, "stroke-width": 6, "stroke-linejoin": "round" }),
          path("M40,60C50,-20 84,-92 124,-88C150,-60 170,10 196,56Z", { fill: dark }),
        ],
        on
      ),
    ];
  if (move === "plane")
    return [
      ...[
        [40, 0, 0.9],
        [300, 0.45, 1.1],
        [150, 0.75, 0.7],
      ].map(([y, o, k]) => {
        const q = (at * 0.42 + o) % 1;
        return cloud(-280 + q * 960, y, k, on * 0.85 * Math.min(1, Math.sin(q * Math.PI) * 3));
      }),
      seated(
        s,
        [
          path("M176,44C196,-14 214,-60 250,-64C268,-62 262,-10 240,40Z", { fill: dark }),
          path(
            `M70,40C110,${f(20 + Math.sin(at * 13) * 12)} 150,${f(44 + Math.sin(at * 13 - 1.4) * 16)} 196,${f(18 + Math.sin(at * 13 - 2.6) * 20)}L200,${f(42 + Math.sin(at * 13 - 2.6) * 20)}C156,${f(68 + Math.sin(at * 13 - 1.4) * 16)} 110,54 74,66Z`,
            { fill: "#fff6ea" }
          ),
        ],
        on
      ),
    ];
  if (move === "jet") {
    const go = at > 1.1 ? 1 : 0.25;
    return [
      ...rush(
        at,
        [
          [40, 0],
          [120, 0.3],
          [210, 0.6],
          [290, 0.15],
          [350, 0.8],
        ],
        2.6,
        on * go
      ),
      seated(
        s,
        [
          path(`M228,56Q${f(300 + go * 110 + Math.sin(at * 50) * 22)},${f(74 + Math.sin(at * 37) * 5)} 228,98Z`, {
            fill: "#ff7a2d",
          }),
          path(`M228,64Q${f(270 + go * 70 + Math.sin(at * 61) * 14)},${f(76 + Math.sin(at * 43) * 3)} 228,90Z`, {
            fill: "#ffe98a",
          }),
          path("M120,42L196,-96H246L224,52Z", { fill: dark }),
          path("M206,-78H242L238,-52H194Z", { fill: "#fff" }),
        ],
        on
      ),
    ];
  }
  if (move === "horse" || move === "wrangle") {
    const w = Math.sin(at * 11.4);
    return [
      seated(
        s,
        [
          path(
            `M92,66C150,${f(20 - w * 14)} 196,${f(66 - w * 20)} 186,${f(136 - w * 26)}C170,${f(114 - w * 20)} 150,${f(150 - w * 20)} 128,${f(128 - w * 10)}C140,104 124,92 92,98Z`,
            { fill: "#4a2c17" }
          ),
          leg(64, -w, "#8a5529"),
          leg(-44, w, "#8a5529"),
        ],
        on
      ),
    ];
  }
  return [];
}
/** A stubby blown-up leg, swinging from under the horse. */
const leg = (x: number, swing: number, fill: string): Node =>
  g({ transform: `translate(${x} 112) rotate(${f(swing * 30)})` }, [
    line("M0,0V40", fill, 32),
    path("M-17,42H17V56Q17,62 10,62H-10Q-17,62 -17,56Z", { fill: "#4a2c17" }),
  ]);
const wheel = (x: number, y: number, r: number, turn: number): Node =>
  g({ transform: `translate(${x} ${y})` }, [
    ["circle", { r, fill: "#151a28" }],
    ["circle", { r: f(r * 0.6), fill: "#c9d3e0" }],
    line(
      [0, 72, 144, 216, 288]
        .map((a) => `M0,0L${f(Math.cos(rad(a + turn)) * r * 0.5)},${f(Math.sin(rad(a + turn)) * r * 0.5)}`)
        .join(""),
      "#5d6f8c",
      7
    ),
    ["circle", { r: f(r * 0.17), fill: "#ffd23f" }],
    line(`M${f(-r * 0.62)},${f(-r * 0.56)}A${f(r * 0.84)},${f(r * 0.84)} 0 0 1 ${f(r * 0.2)},${f(-r * 0.82)}`, "#ffd23f", 4),
  ]);
const SIXTY_FOUR = "M-9,-17C-20,-21 -31,-9 -31,5C-31,23 -9,23 -9,7C-9,-6 -27,-6 -30,6M26,20V-19L6,8H33";

/* ---------------------------------------------------------------------- what goes in front */
export function showFront(move: string, t: number | null, spots: Spots, s: Seat, paint: string, mouth: Pt, far = 620): Node[] {
  const at = t ?? 0;
  const on = t === null ? 0 : 1;
  const { l, r } = spots;
  const light = blend(paint, "#ffffff", 0.35);
  const dark = blend(paint, "#101626", 0.3);
  const stripe = paint === "#f4f6fa" ? "#2468e5" : "#fff";
  const wrist = (h: Spots["r"]) => ({ x: h.x - h.c * 24, y: h.y - h.s * 24 });
  if (move === "watchFlex") {
    const a = wrist(r);
    const b = wrist(l);
    return [
      g({ opacity: on }, [
        glint(a.x + 16, a.y - 16, at, 0.9, 0, 26),
        glint(b.x - 16, b.y - 16, at, 0.9, 0.5, 26),
        glint(a.x - 22, a.y + 14, at, 1.3, 0.3, 14),
        glint(b.x + 22, b.y + 14, at, 1.3, 0.8, 14),
      ]),
    ];
  }
  if (move === "chainDangle") {
    const go = at > 0.95 && at < 5.1;
    const k = at - 0.95;
    const w = Math.sin(k * 4.4 - 0.5) * 20;
    const w2 = Math.sin(k * 4.4 - 1.1) * 25;
    const hx = r.x + r.c * 12;
    const hy = r.y + r.s * 12;
    const one = (turn: number, long: number, wide: number, charm: Node[]): Node =>
      g({ transform: `rotate(${f(turn)})` }, [
        ...gold(
          `M0,0C${-wide},${f(long * 0.34)} ${f(-wide * 1.05)},${f(long * 0.76)} 0,${long}C${f(wide * 1.05)},${f(long * 0.76)} ${wide},${f(long * 0.34)} 0,0`,
          7
        ),
        g({ transform: `translate(0 ${long + 12})` }, charm),
      ]);
    return [
      g({ opacity: go ? on : 0 }, [
        g({ transform: `translate(${f(hx)} ${f(hy)})` }, [
          one(w2, 92, 20, [
            path(STAR, {
              fill: "#ffe98a",
              stroke: "#b97c00",
              "stroke-width": 0.22,
              "stroke-linejoin": "round",
              transform: "scale(17)",
            }),
          ]),
          one(w, 132, 27, [
            disc(0, 4, 21, "#ffd23f", { stroke: "#b97c00", "stroke-width": 5 }),
            path(DROP, { fill: "#2aa7dc", transform: "translate(0 5) scale(1.05)" }),
          ]),
        ]),
        glint(hx - Math.sin(rad(w)) * 150, hy + 146, at, 1, 0.2, 26),
        glint(hx + 30, hy + 50, at, 1.4, 0.6, 16),
      ]),
    ];
  }
  if (move === "moneyFlip") {
    const q = (at - 1.5) / 1.15;
    const n = Math.floor(q);
    const side = n % 2 ? -1 : 1;
    const k = clamp(q - n, 0, 1);
    const flip = at > 1.5 && at < 6.1 ? 1 : 0;
    const L = { x: l.x, y: l.y - 20 };
    const R = { x: r.x, y: r.y - 20 };
    const a = side > 0 ? L : R;
    const z = side > 0 ? R : L;
    const moved = clamp((k - 0.15) / 0.7, 0, 1) * 7;
    const left = flip ? (side > 0 ? 7 - moved : moved) : clamp(at / 0.19, 0, 7);
    const right = flip ? 7 - left : 0;
    return [
      g({ opacity: on }, [
        wad(L.x, L.y + 8, left + 0.6, 1),
        wad(R.x, R.y + 8, flip ? right + 0.6 : 0, 1),
        ...Array.from({ length: 7 }, (_, i) => {
          const u = flip ? clamp((k - i * 0.095) / 0.38, 0, 1) : clamp((at - i * 0.19) / 0.3, 0, 1);
          const y0 = flip ? mix(a.y, z.y, u) + Math.sin(u * Math.PI) * (62 + i * 2) : mix(L.y - 210, L.y, u * u);
          return bill(
            flip ? mix(a.x, z.x, u) : L.x + (1 - u) * (i % 2 ? 40 : -40),
            y0,
            flip ? side * (20 - u * 40) : (1 - u) * 60,
            flip ? 0.25 + 0.75 * Math.abs(Math.cos(u * Math.PI * 2.5)) : 0.5,
            u > 0 && u < 1 ? 1 : 0
          );
        }),
        glint(L.x - 20, L.y - 50, at, 1.6, 0, 18),
        glint(R.x + 20, R.y - 50, at, 1.6, 0.5, 18),
      ]),
    ];
  }
  if (move === "makeItRain")
    return [
      g({ opacity: on }, [
        wad(l.x, l.y - 12, 6 - at, 1),
        wad(r.x, r.y - 12, 6 - at, 1),
        ...Array.from({ length: 12 }, (_, i) => {
          const k = at / 2.5 - i * 0.084;
          const u = k - Math.floor(k);
          const live = k > 0 && at < 5.1 ? 1 : 0;
          const tx = -50 + ((i * 167) % 500);
          const up = clamp(u / 0.26, 0, 1);
          const down = clamp((u - 0.26) / 0.74, 0, 1);
          return bill(
            mix(i % 2 ? r.x : l.x, tx, up) + Math.sin(down * 9 + i) * 24,
            mix((i % 2 ? r.y : l.y) - 30, -60 + (i % 3) * 26, 1 - (1 - up) ** 2) + down * 420,
            Math.sin(down * 8 + i * 2) * 40 + up * 200,
            0.3 + 0.7 * Math.abs(Math.cos(down * 8 + i)),
            live * (1 - ramp(0.86, 1, u))
          );
        }),
      ]),
    ];
  if (move === "moneyPhone")
    return [
      g({ opacity: on }, [
        line(
          [0, 1, 2]
            .map((i) => `M${f(r.x + 24 + i * 13)},${f(r.y - 62 - i * 9)}q${14 + i * 4},${14 + i * 6} 0,${34 + i * 18}`)
            .join(""),
          "#fff",
          6,
          { opacity: f2(0.35 + 0.6 * Math.abs(Math.sin(at * 5))) }
        ),
        glint(r.x - 30, r.y - 70, at, 1.2, 0, 20),
      ]),
    ];
  if (move === "prideRave")
    return [
      prideFlag(at, on && Math.cos(lap(at)) < 0 ? 1 : 0),
      // A glow stick in each hand, and hearts in every colour going up.
      ...[l, r].map((h, i) =>
        g(
          {
            opacity: on,
            transform: `translate(${f(h.x + h.c * 8)} ${f(h.y + h.s * 8)}) rotate(${f((Math.atan2(h.s, h.c) * 180) / Math.PI + Math.sin(at * 9 + i) * 24)})`,
          },
          [
            line("M-6,0H50", i ? "#43d9ff" : "#ff4fa0", 17, { opacity: 0.35 }),
            line("M-6,0H50", i ? "#43d9ff" : "#ff4fa0", 9),
            line("M0,0H46", "#fff", 3.5),
          ]
        )
      ),
      ...PRIDE.map((fill, i) => {
        const k = (at * 0.42 + i / 6) % 1;
        return path(HEART, {
          fill,
          transform: `translate(${f(-20 + i * 88 + Math.sin(k * 7 + i) * 16)} ${f(340 - k * 440)}) scale(${f2(13 + (i % 3) * 3)})`,
          opacity: f2(on * Math.min(1, Math.sin(k * Math.PI) * 2)),
        });
      }),
    ];
  if (move === "djSet" || move === "handsUp") {
    const h = thump(at);
    const shine = (x: number, y: number, size: number): Node =>
      g({ transform: `translate(${x} ${y})` }, [
        line("M0,-120V-44", "#c9d3e0", 4),
        ["circle", { r: size, fill: "#aebbd0" }],
        path(`M0,${-size}A${size},${size} 0 0 1 0,${size}A${size * 1.5},${size * 1.5} 0 0 0 0,${-size}Z`, { fill: "#7f8dab" }),
        line(
          [-0.6, -0.2, 0.2, 0.6]
            .map((k) => `M${f(-size * Math.sqrt(1 - k * k))},${f(size * k)}H${f(size * Math.sqrt(1 - k * k))}`)
            .join("") +
            [0, 1, 2, 3]
              .map((i) => {
                const q = Math.cos(at * 1.4 + (i * Math.PI) / 4) * size * 1.3;
                return `M0,${-size}C${f(q)},${f(-size * 0.5)} ${f(q)},${f(size * 0.5)} 0,${size}`;
              })
              .join(""),
          "#eef4fb",
          2.4
        ),
        glint(-size * 0.4, -size * 0.4, at, BEAT * 4, 0, 22),
        glint(size * 0.5, size * 0.1, at, BEAT * 4, 0.5, 17),
      ]);
    const spots_ = Array.from({ length: 8 }, (_, i) => {
      const a = at * 0.8 + (i * Math.PI) / 4;
      return [
        "ellipse",
        {
          cx: f(200 + Math.cos(a) * 250),
          cy: f(130 + Math.sin(a * 1.3 + i) * 130),
          rx: 11,
          ry: 7,
          fill: lights[i % 4],
          opacity: f2(on * (0.35 + h * 0.4)),
        },
      ] as Node;
    });
    if (move === "handsUp")
      return [
        ...spots_,
        g({ opacity: on }, [
          ...Array.from({ length: 14 }, (_, i) => {
            const k = (at * 0.5 + i * 0.37) % 1;
            const late = at > BEAT * 4 ? 1 : 0;
            return box(-6, -9, 12, 18, 3, lights[i % 4], {
              transform: `translate(${f(-50 + ((i * 139) % 500) + Math.sin(k * 8 + i) * 16)} ${f(-90 + k * 440)}) rotate(${f(k * 500 + i * 40)})`,
              opacity: f2(late * Math.sin(k * Math.PI)),
            });
          }),
          ...Array.from({ length: 7 }, (_, i) => {
            const x = -60 + i * 87;
            const up = Math.sin((at / BEAT) * Math.PI + i * 0.5);
            const y = 372 + h * 14 + (i % 2) * 12;
            return g({ transform: `translate(${x} ${f(y)})` }, [
              path("M-46,70C-46,-12 46,-12 46,70Z", { fill: i % 2 ? "#0a2b4d" : "#0e3963" }),
              line(
                `M-32,20Q-44,${f(-16)} ${f(-34 + up * 10)},-48M32,20Q44,-16 ${f(34 + up * 10)},-48`,
                i % 2 ? "#0a2b4d" : "#0e3963",
                19
              ),
            ]);
          }),
        ]),
      ];
    return [
      ...spots_,
      g({ opacity: on }, [
        shine(200, -38, 42),
        path("M6,292H394L414,316H-14Z", { fill: "#2b3350" }),
        box(-14, 314, 428, 92, 10, "#141a2e"),
        ...[86, 314].map(
          (x, i): Node =>
            g({ transform: `translate(${x} 300)` }, [
              ["ellipse", { rx: 62, ry: 15, fill: "#0b0f1d", stroke: "#8fa2b4", "stroke-width": 4 }],
              ["ellipse", { rx: 20, ry: 5.5, fill: i ? "#43d9ff" : "#ff4fa0" }],
              line(
                `M${f(Math.cos(at * 6) * 24)},${f(Math.sin(at * 6) * 6)}L${f(Math.cos(at * 6) * 54)},${f(Math.sin(at * 6) * 13)}`,
                "#fff",
                4
              ),
            ])
        ),
        box(162, 288, 76, 26, 5, "#39425f"),
        path([176, 200, 224].map((x) => `M${x - 6},297a6,4 0 1 0 12,0a6,4 0 1 0 -12,0Z`).join(""), { fill: "#ffe15a" }),
        line(`M176,304v6M200,304v6M224,304v6`, "#fff", 4),
        ...Array.from({ length: 13 }, (_, i) => {
          const tall = 12 + 46 * Math.abs(Math.sin(at * 5.2 + i * 1.9)) * (0.35 + h * 0.65);
          return box(12 + i * 29, 394 - tall, 19, tall, 4, lights[(i + Math.floor(at / BEAT / 2)) % 4]);
        }),
      ]),
    ];
  }
  if (move === "slay" || move === "getReady") {
    const bulbs = [
      ...[0, 1, 2, 3, 4, 5].map((i) => [30 + i * 68, 8]),
      ...[0, 1, 2, 3].flatMap((i) => [
        [-4, 62 + i * 70],
        [404, 62 + i * 70],
      ]),
    ];
    return [
      g({ opacity: on }, [
        ["rect", { x: -4, y: 8, width: 408, height: 342, rx: 46, fill: "none", stroke: "#e0709c", "stroke-width": 24 }],
        ["rect", { x: -4, y: 8, width: 408, height: 342, rx: 46, fill: "none", stroke: "#ffb3d0", "stroke-width": 11 }],
        ...bulbs.flatMap(([x, y], i): Node[] => [
          disc(x, y, 21, "#fff3b8", { opacity: f2(0.4 + 0.12 * Math.sin(at * 2 + i)) }),
          disc(x, y, 12, "#fffdf0"),
        ]),
        line("M36,86L92,30M40,124L62,102", "#fff", 9, { opacity: 0.7 }),
        box(-34, 344, 468, 22, 9, "#c2527e"),
        box(6, 308, 24, 36, 4, "#2b2f45"),
        path("M9,308V288L26,276V308Z", { fill: "#e0246a" }),
        box(4, 322, 28, 7, 2, "#ffd23f"),
        box(338, 300, 44, 44, 9, "#8fe2ff"),
        line("M348,300L342,262M360,300V252M371,300L380,266", "#8a4f1d", 6),
        line("M342,262l-2,-14M360,252v-15M380,266l4,-13", "#ff8cc6", 15),
        ...(move === "slay"
          ? [0, 1, 2, 3, 4].map((i) => glint([70, 330, 96, 318, 200][i], [90, 110, 250, 236, 48][i], at, 1.5, i * 0.21, 24))
          : [glint(300, 110, at, 1.6, at > 5 ? 0 : 0.5, at > 5 ? 32 : 0), glint(96, 130, at, 1.6, 0.4, at > 5 ? 26 : 0)]),
        path("M0,.92C-1.75,-.15 -.9,-1.3 0,-.48C.9,-1.3 1.75,-.15 0,.92Z", {
          fill: "#ff3d78",
          transform: `translate(${f(mouth.x + 50 + clamp((at - 5.7) / 1, 0, 1) * 70)} ${f(mouth.y - clamp((at - 5.7) / 1, 0, 1) * 110)}) scale(${f(14 + clamp((at - 5.7) / 1, 0, 1) * 26)})`,
          opacity: move === "slay" && at > 5.7 && at < 6.9 ? 1 : 0,
        }),
      ]),
    ];
  }
  if (move === "model")
    return [
      g({ opacity: on }, [
        ...[-40, 62, 166, 270, 374, 446].flatMap((x, i): Node[] => {
          const every = 1.16 * 2;
          const off = ((i * 5) % 6) * 0.19 + (i % 2) * 1.16;
          const k = (((at - off) % every) + every) % every;
          const pop = k < 0.34 ? 1 - k / 0.34 : 0;
          const y = 350 + (i % 2) * 12;
          return [
            g({ transform: `translate(${x} ${y})` }, [
              path("M-44,70C-44,-14 44,-14 44,70Z", { fill: i % 2 ? "#0a2b4d" : "#0e3963" }),
              box(-27, -34, 54, 34, 7, "#20283c"),
              box(-12, -43, 24, 11, 4, "#20283c"),
              disc(0, -17, 12, "#5d6f8c"),
              disc(0, -17, 6, "#0c1020"),
            ]),
            disc(x + 16, y - 46, 14 + pop * 34, "#fff", { opacity: f2(pop * 0.4) }),
            spark(x + 16, y - 46, pop * 62),
          ];
        }),
        glint(96, 96, at, 1.16, 0.1, 22),
        glint(312, 88, at, 1.16, 0.55, 20),
      ]),
    ];
  if (move === "couchPotato") {
    const munch = at % 2.3 < 1.1;
    return [
      g({ opacity: on }, [
        path("M-4,352V318Q0,300 30,300H370Q400,300 404,318V352Q404,362 392,362H8Q-4,362 -4,352Z", { fill: "#c55c72" }),
        line("M200,304V358", "#8e374b", 5),
        path(
          "M-34,358V218C-34,180 34,180 34,218V358Q34,366 24,366H-24Q-34,366 -34,358ZM366,358V218C366,180 434,180 434,218V358Q434,366 424,366H376Q366,366 366,358Z",
          { fill: "#a8475c" }
        ),
        line("M-16,222C-14,204 12,202 16,216M384,222C386,204 412,202 416,216", "#d87c90", 8),
        g({ transform: "translate(104 292)" }, [
          path("M-36,-34H36L27,34H-27Z", { fill: "#fff" }),
          path("M-36,-34H-20L-15,34H-27ZM-5,-34H10L7,34H-4ZM24,-34H36L27,34H18Z", { fill: "#e5344b" }),
          path(
            [
              [-26, -38, 12],
              [-8, -44, 14],
              [12, -40, 13],
              [28, -37, 11],
              [0, -54, 11],
              [-17, -52, 9],
              [18, -52, 9],
            ]
              .map(([x, y, q]) => `M${x - q},${y}a${q},${q} 0 1 0 ${2 * q},0a${q},${q} 0 1 0 ${-2 * q},0Z`)
              .join(""),
            { fill: "#fff0bd" }
          ),
          line("M-22,-42q5,-6 10,0M4,-48q5,-6 10,0", "#e5b94a", 3.5),
        ]),
        disc(l.x, l.y - 16, 11, "#fff0bd", { opacity: munch ? 1 : 0 }),
        ...[0, 1, 2].map((i) => {
          const k = (at * 1.3 + i / 3) % 1;
          return disc(mouth.x - 10 + i * 12, mouth.y + 14 + k * 76, 4, "#ffe9a8", { opacity: munch ? f2(1 - k) : 0 });
        }),
        [
          "ellipse",
          {
            cx: 200,
            cy: 262,
            rx: 190,
            ry: 120,
            fill: "#8fd8ff",
            opacity: f2(0.06 + 0.03 * Math.sin(at * 2.1) + 0.02 * Math.sin(at * 3.7)),
          },
        ],
      ]),
    ];
  }
  if (move === "ballet")
    return [
      g(
        { opacity: on },
        Array.from({ length: 8 }, (_, i) => {
          const a = at * 1.7 + (i * Math.PI) / 4;
          const y = 320 - ((at * 46 + i * 44) % 330);
          return spark(200 + Math.cos(a) * 176, y, 9 + 7 * Math.abs(Math.sin(at * 3 + i)), i % 2 ? "#ffd9ec" : "#fffbe0");
        })
      ),
    ];
  if (move === "singing")
    return [
      g(
        { opacity: on },
        [0, 1, 2, 3].map((i) => {
          const k = (at * 0.62 + i / 4) % 1;
          const big = at > 3.6 && at < 5.8 ? 1.5 : 1;
          return path("M-9,10a7,5.5 -20 1 0 .1,0ZM-3,8V-18L14,-23V-15L2,-11V8Z", {
            fill: ["#fff", "#ffe08a", "#ff9ac2", "#8fe2ff"][i],
            transform: `translate(${f([66, 338, 104, 304][i] + Math.sin(k * 7) * 12)} ${f(190 - k * 150)}) rotate(${f(Math.sin(k * 8) * 16)}) scale(${f2(1.5 * big * Math.min(1, k * 5))})`,
            opacity: f2(Math.sin(k * Math.PI)),
          });
        })
      ),
    ];
  if (move === "videoGame") {
    const won = at > 4.9;
    const pix = (cells: readonly string[], x: number, y: number, k: number, fill: string, opacity: number): Node =>
      path(
        cells
          .flatMap((row, j) =>
            [...row].map((c, i) =>
              c === "#" ? `M${(i - row.length / 2) * k},${(j - cells.length / 2) * k}h${k + 0.4}v${k + 0.4}h${-k - 0.4}Z` : ""
            )
          )
          .join(""),
        { fill, transform: `translate(${f(x)} ${f(y)})`, opacity: f2(opacity) }
      );
    const HEART_PX = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
    const BUG = ["..#...#..", ".#######.", "##.###.##", "#########", "#.#...#.#", "..##.##.."];
    const CUP = ["#######", "#######", ".#####.", "..###..", "...#...", "..###.."];
    return [
      g({ opacity: on }, [
        ...[0, 1, 2].map((i) => pix(HEART_PX, 120 + i * 62, 18, 6, "#ff4f6d", won ? 0 : at < 2.1 || i < 2 ? 1 : 0.25)),
        ...[0, 1, 2].map((i) => {
          const k = clamp((at - 0.5 - i * 1.4) / 1.4, 0, 1);
          return pix(
            BUG,
            i % 2 ? mix(430, 320, k) : mix(-30, 80, k),
            120 + i * 18 + Math.sin(at * 6) * 6,
            7,
            ["#8cf05a", "#43d9ff", "#ff8cc6"][i],
            k > 0 && k < 1 ? 1 : 0
          );
        }),
        ...[0, 1, 2].map((i) => {
          const k = clamp((at - 1.9 - i * 1.4) / 0.4, 0, 1);
          const x = i % 2 ? 320 : 80;
          return line(
            [0, 60, 120, 180, 240, 300]
              .map(
                (a) =>
                  `M${f(x + Math.cos(rad(a)) * (16 + k * 30))},${f(120 + i * 18 + Math.sin(rad(a)) * (16 + k * 30))}l${f(Math.cos(rad(a)) * 13)},${f(Math.sin(rad(a)) * 13)}`
              )
              .join(""),
            "#fff",
            9,
            { opacity: k > 0 && k < 1 ? 1 : 0, "stroke-linecap": "butt" }
          );
        }),
        pix(CUP, 200, 14 - Math.abs(Math.sin(at * 6)) * 14, 13, "#ffd23f", won ? 1 : 0),
        glint(150, 0, at, 0.9, 0, won ? 26 : 0),
        glint(256, 20, at, 0.9, 0.5, won ? 22 : 0),
      ]),
    ];
  }
  if (move === "swordFight") return fightArt(at, on, far);
  if (move === "raceCar") {
    const spin = -at * (at < 1 ? 200 : 1150);
    return [
      seated(
        s,
        [
          path(
            "M-290,104C-250,78 -200,66 -140,58C-116,54 -104,42 -90,34Q0,62 92,30C126,22 156,34 184,52L246,62Q256,66 256,82V104Q256,118 240,118H-262Q-296,118 -290,104Z",
            { fill: paint }
          ),
          path("M-292,106C-200,92 -60,94 60,88C140,84 200,82 256,84V104Q256,118 240,118H-262Q-296,118 -292,106Z", { fill: dark }),
          path("M-90,34Q0,62 92,30L100,42Q0,78 -100,46Z", { fill: "#1a2036" }),
          line("M-226,82C-180,70 -150,68 -112,62", light, 7),
          path("M104,52C132,42 156,52 170,66L122,76C108,72 102,62 104,52Z", { fill: "#1a2036" }),
          path("M-204,74L-176,68L-196,116H-224Z", { fill: stripe }),
          g({ transform: "translate(10 88) scale(.78)" }, [
            disc(0, 0, 36, "#fff"),
            line(SIXTY_FOUR, "#1a2036", 8.5, { transform: "translate(-1 0) scale(.78)" }),
          ]),
          path("M-322,122L-300,98H-246V122Z", { fill: stripe, stroke: stripe, "stroke-width": 5, "stroke-linejoin": "round" }),
          line("M-92,6L-80,42", "#1a2036", 12),
          wheel(-176, 112, 43, spin),
          wheel(178, 108, 49, spin),
          ...[0, 1, 2].map((i) => {
            const k = (at * 2.6 + i / 3) % 1;
            return path("M-16,0a16,16 0 1 0 32,0a16,16 0 1 0 -32,0Z", {
              fill: "#fff",
              transform: `translate(${f(232 + k * 130)} ${f(136 - k * 34 - i * 7)}) scale(${f2(0.5 + k)})`,
              opacity: f2(0.8 * (1 - k)),
            });
          }),
        ],
        on
      ),
      line([0, 1, 2, 3].map((i) => `M${f(-240 + ((at * (at < 1 ? 60 : 900) + i * 240) % 960))},366h110`).join(""), "#fff", 9, {
        opacity: 0.55 * on,
      }),
    ];
  }
  if (move === "plane")
    return [
      seated(
        s,
        [
          path(
            "M-178,12C-196,50 -184,104 -124,116C-30,132 120,108 236,58C248,50 246,28 232,26C180,34 130,38 92,30Q0,62 -90,32C-124,20 -160,-6 -178,12Z",
            { fill: paint }
          ),
          path("M-188,62C-120,92 80,82 242,46C246,52 242,56 236,58C120,108 -30,132 -124,116C-166,108 -186,86 -188,62Z", {
            fill: dark,
          }),
          path("M-90,32Q0,62 92,30L98,40Q0,76 -98,42Z", { fill: "#1a2036" }),
          line("M-164,24C-150,16 -130,24 -112,34", light, 8),
          path("M-112,36C-122,10 -112,-10 -96,-14L-86,34Z", {
            fill: "#d8f3ff",
            "fill-opacity": 0.75,
            stroke: "#fff",
            "stroke-width": 5,
            "stroke-linejoin": "round",
          }),
          path("M138,42L164,36L160,86L134,94Z", { fill: stripe }),
          path("M-84,86H84Q102,86 102,98Q102,110 84,110H-84Q-102,110 -102,98Q-102,86 -84,86Z", {
            fill: light,
            stroke: dark,
            "stroke-width": 4,
          }),
          path(STAR, { fill: "#fff", transform: "translate(52 98) scale(10)" }),
          ["ellipse", { cx: -196, cy: 52, rx: 9, ry: 84, fill: "#fff", opacity: 0.35 }],
          path(
            `M-202,52L-198,${f(52 - 84 * Math.cos(at * 31))}H-190L-190,52ZM-202,52L-198,${f(52 + 84 * Math.cos(at * 31))}H-190L-190,52Z`,
            { fill: "#8a4f1d" }
          ),
          path("M-186,34C-214,38 -214,68 -186,72Z", { fill: "#ffd23f" }),
          line("M-70,122L-82,146M40,118L50,142", "#1a2036", 8),
          disc(-84, 152, 17, "#151a28"),
          disc(52, 148, 17, "#151a28"),
          disc(-84, 152, 7, "#c9d3e0"),
          disc(52, 148, 7, "#c9d3e0"),
        ],
        on
      ),
    ];
  if (move === "jet")
    return [
      seated(
        s,
        [
          path(
            "M-324,82C-250,56 -180,36 -132,24C-112,20 -100,26 -90,32Q0,60 92,28C150,20 196,36 238,48V104C150,122 -100,122 -210,104C-260,98 -300,92 -324,82Z",
            { fill: paint }
          ),
          path("M-324,82C-220,82 60,88 238,76V104C150,122 -100,122 -210,104C-260,98 -300,92 -324,82Z", { fill: dark }),
          path("M-90,32Q0,60 92,28L98,38Q0,74 -98,42Z", { fill: "#1a2036" }),
          path("M-128,26C-120,-190 124,-190 116,26Q0,62 -128,26Z", {
            fill: "#d8f3ff",
            "fill-opacity": 0.07,
            stroke: "#eaf8ff",
            "stroke-width": 6,
            "stroke-linejoin": "round",
          }),
          line("M-88,-62C-76,-96 -50,-116 -22,-122", "#fff", 9, { opacity: 0.85 }),
          path("M-30,76H116L214,146H122Z", { fill: light, stroke: dark, "stroke-width": 4, "stroke-linejoin": "round" }),
          path("M150,102L196,135H172L128,102Z", { fill: stripe }),
          line("M-256,72C-214,60 -176,50 -146,44", light, 7),
          path("M236,46H252V106H236Z", { fill: "#39425f" }),
          path("M-170,78h60l-10,16h-62Z", { fill: "#1a2036" }),
          g({ transform: "translate(152 64) scale(.5)" }, [line(SIXTY_FOUR, "#fff", 10)]),
        ],
        on
      ),
    ];
  if (move === "surf")
    return [
      seated(
        s,
        [
          path("M-226,84C-196,92 -150,92 -60,92H110C160,92 190,100 206,112C180,128 120,132 20,132C-110,132 -190,122 -226,84Z", {
            fill: paint,
          }),
          path("M-210,98C-160,118 -60,118 60,118C120,118 170,116 204,112C180,128 120,132 20,132C-100,132 -176,124 -210,98Z", {
            fill: dark,
          }),
          path("M-60,92h34l-16,40h-34ZM0,92h16l-16,40h-16Z", { fill: stripe }),
          path("M140,126L170,160L176,122Z", { fill: dark }),
        ],
        on
      ),
      g({ opacity: on }, [
        path(
          `M-180,352${Array.from({ length: 10 }, (_, i) => `q19,${f(-16 + Math.sin(at * 5 + i) * 7)} 38,0t38,0`).join("")}C480,396 340,412 200,412C60,412 -80,396 -180,352Z`,
          { fill: "#5fd0f5" }
        ),
        path(
          Array.from({ length: 12 }, (_, i) => {
            const q = 12 + (i % 3) * 5 + Math.sin(at * 8 + i) * 3;
            const x = -170 + i * 64;
            return `M${f(x - q)},352a${f(q)},${f(q)} 0 1 0 ${f(2 * q)},0a${f(q)},${f(q)} 0 1 0 ${f(-2 * q)},0Z`;
          }).join(""),
          { fill: "#fff" }
        ),
        ...[0, 1, 2, 3, 4].map((i) => {
          const k = (at * 1.5 + i / 5) % 1;
          return disc(330 + k * 100 + i * 6, 326 - Math.sin(k * 2.6) * (70 + i * 16), 8 - k * 4, "#fff", { opacity: f2(1 - k) });
        }),
      ]),
    ];
  if (move === "horse" || move === "wrangle") {
    const w = Math.sin(at * 11.4);
    const hx = -4 * w;
    return [
      seated(
        s,
        [
          leg(84, w, "#a8672f"),
          leg(-64, -w, "#a8672f"),
          g({ transform: `translate(-24 2) rotate(${f(w * 4)} -100 80)` }, [
            path(`M-134,-58C-96,-78 -82,-40 -100,-20C-72,-16 -72,18 -92,26C-70,34 -78,66 -100,66L-140,20Z`, { fill: "#4a2c17" }),
            path(
              "M-84,64C-116,46 -112,-10 -132,-44C-142,-66 -172,-68 -190,-52L-250,-16C-268,-4 -262,22 -240,24C-216,26 -202,12 -184,10C-176,56 -160,96 -112,122Z",
              { fill: "#b9743a" }
            ),
            path("M-250,-16C-268,-4 -262,22 -240,24C-226,25 -218,20 -210,16C-220,4 -226,-10 -222,-32Z", { fill: "#e8c39a" }),
            path("M-160,-62L-158,-94L-134,-60Z", {
              fill: "#b9743a",
              stroke: "#b9743a",
              "stroke-width": 6,
              "stroke-linejoin": "round",
            }),
            ["ellipse", { cx: -184, cy: -28, rx: 8, ry: 10, fill: "#2c1730" }],
            disc(-187, -32, 3, "#fff"),
            line("M-244,2v4", "#4a2c17", 6),
            line("M-246,16Q-232,18 -222,10", "#4a2c17", 4),
            line("M-222,-34L-210,16M-218,-18L-150,-8", "#e5293f", 7),
          ]),
          path("M-98,40Q0,74 98,36C146,46 156,98 124,122C70,142 -60,144 -112,124C-142,102 -134,56 -98,40Z", { fill: "#b9743a" }),
          path("M-130,86C-60,110 80,106 146,78C148,98 140,112 124,122C70,142 -60,144 -112,124C-124,114 -130,100 -130,86Z", {
            fill: "#9a5c2a",
          }),
          path("M-98,40Q0,74 98,36L104,50Q0,92 -106,54Z", { fill: "#e5293f" }),
          line("M-104,62Q0,98 104,58", "#ffd23f", 4, { "stroke-dasharray": "7 9" }),
          line("M-92,72C-80,78 -62,82 -46,84", "#e0a468", 9),
          disc(112, 96, 8, "#e0a468", { stroke: "#7a4620", "stroke-width": 4 }),
          path(`M${f(-216 + hx)},-10Q-160,${f(44 + w * 6)} -104,26`, {
            fill: "none",
            stroke: "#e5293f",
            "stroke-width": 6,
            "stroke-linecap": "round",
          }),
        ],
        on
      ),
      ...(move === "wrangle"
        ? []
        : [
            line(
              [0, 1, 2]
                .map((i) => {
                  const k = (at * 1.8 + i / 3) % 1;
                  return `M${f(250 + k * 130)},${f(356 - k * 20 - i * 6)}h${f(40 * (1 - k))}`;
                })
                .join(""),
              "#fff",
              9,
              { opacity: 0.7 * on }
            ),
          ]),
    ];
  }
  if (move === "lasso") {
    const fly = clamp((at - 3.3) / 0.4, 0, 1);
    const back = clamp((at - 4) / 1.9, 0, 1);
    const hx = r.x + r.c * 10;
    const hy = r.y + r.s * 10;
    const spin = at * 11;
    const ox = 200 + Math.sin(at * 3) * 10;
    const oy = -22;
    const x = fly < 1 ? mix(ox, -60, fly) : mix(-60, 10, back);
    const y = fly < 1 ? mix(oy, 250, fly) - Math.sin(fly * Math.PI) * 80 : 250;
    const rx = mix(112, 62, fly) * (1 - back * 0.3);
    const ry = mix(26, 50, fly) * (1 - back * 0.3);
    const ex = fly > 0 ? x + rx : x + Math.cos(spin) * rx;
    const ey = fly > 0 ? y - 8 : y + Math.sin(spin) * ry;
    const sag = fly > 0 ? 44 - back * 30 : 0;
    return [
      g({ opacity: on }, [
        ...rope(noose(x, y, rx, ry, spin * 1.3)),
        ...rope(`M${f(hx)},${f(hy)}Q${f((hx + ex) / 2)},${f((hy + ey) / 2 + sag)} ${f(ex)},${f(ey)}`),
        ...rope(`M${f(l.x)},${f(l.y)}m-20,10a22,16 0 1 1 40,0a22,16 0 1 1 -40,0`),
        glint(x - rx, y, at, 0.8, 0, fly === 1 && back < 0.3 ? 24 : 0),
      ]),
    ];
  }
  return [];
}

/** His controller, held under both fins. */
export const controller = (x: number, y: number): Node =>
  g({ class: "bubbles__pad", transform: `translate(${f(x)} ${f(y)})` }, [
    path("M-52,-30H52C82,-30 92,20 88,44C84,62 60,58 46,26H-46C-60,58 -84,62 -88,44C-92,20 -82,-30 -52,-30Z", {
      fill: "#2b3350",
      stroke: "#2b3350",
      "stroke-width": 6,
      "stroke-linejoin": "round",
    }),
    line("M-50,-27H50", "#5d6a90", 5),
    line("M-54,-14V10M-66,-2H-42", "#eef4fb", 9),
    disc(46, -12, 6.5, "#54e08a"),
    disc(64, -2, 6.5, "#ff4f6d"),
    disc(46, 8, 6.5, "#43d9ff"),
    disc(28, -2, 6.5, "#ffe15a"),
    box(-9, -10, 18, 8, 3, "#8fa2b4"),
  ]);

/* ---------------------------------------------------------------------- across the whole screen: in his own units, right to left */
export const BIG = ["roundup", "zombies", ...RIDES] as const;
export type Big = (typeof BIG)[number];
export type Scene = {
  T: number;
  move: ShowMove /** He is told a move's art is his own: the big scene draws it instead. */;
  own: boolean;
  him: (t: number) => readonly [number, number];
  pose: (t: number) => Partial<Target>;
  art: (t: number, spots: Spots) => Node;
};
export function bigShow(kind: Big, W: number, H: number): Scene {
  const mid = H / 2 - 204;
  if (kind === "zombies") {
    const far = Math.min(W / 2 + 130, 1100);
    return {
      T: FIGHT_S + 1.1,
      move: "swordFight",
      own: false,
      him: (t) => [
        W / 2 - 200,
        t < 0.5 ? mix(-460, mid, 1 - (1 - t / 0.5) ** 3) : t > FIGHT_S ? mid - ((t - FIGHT_S) / 1.1) ** 2 * (mid + 560) : mid,
      ],
      pose: (t) => fightPose(Math.min(t, FIGHT_S - 0.1)) ?? {},
      art: (t) => g({ transform: `translate(${f(W / 2 - 200)} ${f(mid)})` }, fightArt(t, 1, far)),
    };
  }
  if (kind === "roundup") {
    // The herd ahead, him galloping behind: he ropes the last one, and it takes him for a ride.
    const T = 11.5;
    const THROW = 5;
    const GOT = 5.5;
    const go = (t: number) =>
      t < 2.2
        ? mix(W + 120, W * 0.56, 1 - (1 - t / 2.2) ** 2)
        : t < 7
          ? W * 0.56 - (t - 2.2) * 14
          : W * 0.56 - 67 - ((t - 7) / (T - 7)) ** 1.7 * (W + 760);
    const k = Math.min(1, W / 1700);
    const herd = [
      [-400, 60, 0.95],
      [-620, -190, 0.8],
      [-760, 150, 0.86],
      [-960, -40, 0.75],
    ] as const;
    const cow = (i: number, t: number) => {
      const [dx, dy, size] = herd[i];
      const lead = t < 3 ? (3 - t) * 60 : 0;
      return { x: go(t) + 200 + dx * (0.62 + 0.38 * k) - lead, y: mid + 224 + dy + Math.sin(t * 2.1 + i * 1.9) * 30, size };
    };
    return {
      T,
      move: "wrangle",
      own: true,
      him: (t) => [go(t), mid + Math.sin(t * 1.6) * 20],
      pose: (t) => ({
        ...SHOW_MOVES.wrangle(t),
        ...(t > THROW && t < GOT + 0.2
          ? { aR: 166, lR: 84, bR: -6, rot: -10, mo: 1 }
          : t >= GOT + 0.2
            ? { aR: 170, lR: 62, bR: -8, rot: 9 + Math.sin(t * 9) * 4, mo: 1, by: 13 }
            : {}),
      }),
      art: (t, spots) => {
        const at = go(t);
        const my = mid + Math.sin(t * 1.6) * 20;
        const hx = spots.r.x + at + spots.r.c * 10;
        const hy = spots.r.y + my + spots.r.s * 10;
        const c = cow(0, t);
        const fly = clamp((t - THROW) / (GOT - THROW), 0, 1);
        const spin = t * 11;
        const neck = { x: c.x - 62 * c.size, y: c.y - 4 };
        const x = mix(at + 200, neck.x, fly);
        const y = mix(my - 30, neck.y, fly) - Math.sin(fly * Math.PI) * 90;
        const rx = mix(112, 15, fly ** 3);
        const ry = mix(26, 66, fly);
        const ex = fly > 0 ? x + rx : x + Math.cos(spin) * rx;
        const ey = fly > 0 ? y - 10 : y + Math.sin(spin) * ry;
        return g({}, [
          ...[3, 2, 1, 0].map((i) => {
            const m = cow(i, t);
            return g(
              { transform: `translate(${f(m.x)} ${f(m.y)}) rotate(${f(Math.cos(t * 2.1 + i * 1.9) * 5)}) scale(${m.size})` },
              manatee(t + i, i ? 0 : fly)
            );
          }),
          ...rope(noose(x, y, rx, ry, spin * 1.3), 9),
          ...rope(
            `M${f(hx)},${f(hy)}Q${f((hx + ex) / 2)},${f((hy + ey) / 2 + (fly === 1 ? Math.max(0, 60 - (t - GOT) * 70) : fly * 50))} ${f(ex)},${f(ey)}`,
            9
          ),
          ...[0, 1, 2, 3].map((i): Node => {
            const q = (t * 0.7 + i / 4) % 1;
            const m = cow(i, t);
            return [
              "circle",
              {
                cx: f(m.x - 130 * m.size),
                cy: f(m.y - 30 - q * 170),
                r: f(7 + q * 12),
                fill: "#e8fbff",
                "fill-opacity": 0.35,
                stroke: "#fff",
                "stroke-width": 4,
                opacity: f2(Math.sin(q * Math.PI)),
              },
            ];
          }),
        ]);
      },
    };
  }
  const T = kind === "jet" ? 4.2 : kind === "raceCar" ? 5 : 8.5;
  const fast = kind === "jet" || kind === "raceCar";
  const floor = Math.max(mid, H - 470);
  return {
    T,
    move: kind,
    own: true,
    art: () => g({}),
    him: (t) => {
      const k = t / T;
      return [
        mix(W + 420, -760, fast ? k ** 1.25 : k),
        kind === "raceCar"
          ? floor
          : kind === "horse"
            ? mix(mid, floor, 0.5)
            : kind === "jet"
              ? mix(mid + H * 0.14, mid - H * 0.2, k)
              : mid + Math.sin(k * 7) * H * 0.07,
      ];
    },
    pose: (t) =>
      SHOW_MOVES[kind](kind === "jet" ? Math.max(1.2, t * 1.25) : kind === "raceCar" ? t + 1 : t % 6.9) ??
      SHOW_MOVES[kind](2) ??
      {},
  };
}
