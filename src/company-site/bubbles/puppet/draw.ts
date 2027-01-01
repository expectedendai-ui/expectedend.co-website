import { type BubblesHat, type BubblesLook, CLASSIC_LOOK } from "../look";
import type { BubblesMood } from "../moods";

type ReefMood = "thriving" | "good" | "okay" | "wilting";

import { CRESTS, HAIR_ON_TOP, HAIR_UNDER_HATS, hairBehind, hairInFront } from "./hair";
import { COVERING_HATS, hatNode, KING_FACE } from "./hats";
import { type Attrs, clamp, DROP, f, f2, g, HEART, line, mix, type Node, path, rad, SPARK, STAR } from "./node";
import { finStops, hairFor, paletteFor } from "./palette";
import type { Target } from "./pose";
import { grip, holding, inFront, inRoom, NIGHTCAP, ROOM_FIT, behind as sceneBehind } from "./sceneArt";
import type { BubblesScene } from "./scenes";

/** What he looks like, apart from how he is moving. */
export type Dress = {
  id: string;
  mood: BubblesMood;
  rank: ReefMood | null;
  look: BubblesLook | null;
  hat: BubblesHat;
  size: number;
  scene?: BubblesScene | null;
};

/** The moods that wear their own headgear (or lift the top of his head off): a look's hat waits for them to pass. */
export const OWN_HEADGEAR: readonly BubblesMood[] = ["party", "king", "birthday", "mindblown"];
/** Moods that redraw his crest or spikes, so the hairstyle in a look waits too. */
const OWN_CREST: readonly BubblesMood[] = [
  "rockstar",
  "punk",
  "king",
  "birthday",
  "frozen",
  "spikeburst",
  "bloated",
  "mindblown",
];
/** Moods holding something in front of him: what hangs under his chin comes off for them. */
const PROPS: readonly BubblesMood[] = ["nerd", "rockstar", "tea", "bloated"];

const CX = 200;
const CY = 204;
const RX0 = 112;
const RY0 = 106;
/** What of the picture shows: he fills about two thirds of it, as he always did, and the rest spills over the edge. */
export const VIEW = "36 42 330 330";

const smooth = (points: readonly (readonly [number, number])[]) => {
  const n = points.length;
  let d = `M${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const a = points[(i + n - 1) % n];
    const b = points[i];
    const c = points[(i + 1) % n];
    const e = points[(i + 2) % n];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)},${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
  }
  return `${d}Z`;
};
const ball = (x: number, y: number, r: number) => `M${f(x - r)},${f(y)}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`;

/** A fin: a curved paddle with three soft fingers, so it can wave, point and hold things. */
function fin(x: number, y: number, angle: number, bend: number, long: number) {
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  const n = 7;
  const each = long / n;
  let a = angle;
  let px = x - Math.cos(rad(angle)) * 10;
  let py = y + Math.sin(rad(angle)) * 10;
  let end = { x: px, y: py, c: 1, s: 0 };
  for (let i = 0; i <= n; i += 1) {
    const c = Math.cos(rad(a));
    const s = -Math.sin(rad(a));
    const w = mix(12.5, 21, Math.sin((Math.min(1, (i / n) * 1.15) * Math.PI) / 2));
    left.push([px - s * w, py + c * w]);
    right.unshift([px + s * w, py - c * w]);
    end = { x: px, y: py, c, s };
    px += c * each;
    py += s * each;
    a += bend / n;
  }
  const on = (out: number, across: number) =>
    [end.x + end.c * out - end.s * across, end.y + end.s * out + end.c * across] as const;
  const d = `M${[...left, ...right].map((p) => `${f(p[0])},${f(p[1])}`).join("L")}Z${[
    [3, 12.5, 9.5],
    [9, 0, 10],
    [3, -12.5, 9.5],
  ]
    .map(([o, z, r]) => ball(...on(o, z), r))
    .join("")}`;
  const lines = [6.3, -6.3]
    .map((z) => {
      const p = on(6, z);
      const q = on(-12, z * 0.75);
      return `M${f(p[0])},${f(p[1])}L${f(q[0])},${f(q[1])}`;
    })
    .join("");
  return { d, lines };
}

/** Everything the parts below share: his size right now, and where a spot on his round body lands. */
function measure(p: Target) {
  const RX = RX0 * (1 + p.puff);
  const RY = RY0 * (1 + p.puff);
  const yaw = p.yaw + (p.spin ?? 0) * Math.PI * 2;
  return {
    RX,
    RY,
    yaw,
    p,
    front: Math.cos(yaw) > 0,
    /** A spot seen from the front: how far round to the side, and how far up. */
    at(lon: number, lat: number) {
      const a = lon + yaw;
      const b = clamp(lat + p.pitch, -1.5, 1.5);
      return {
        x: CX + RX * Math.cos(b) * Math.sin(a),
        y: CY - RY * Math.sin(b),
        kx: Math.cos(a),
        ky: Math.cos(b),
        front: Math.cos(a) > 0,
      };
    },
    /** The edge of his body at an angle. A little fuller low down, more so when he is full of water. */
    rim(deg: number) {
      const c = Math.cos(rad(deg));
      const s = Math.sin(rad(deg));
      const k = 2 / 2.1;
      const y = Math.sign(s) * Math.abs(s) ** k;
      const x = Math.sign(c) * Math.abs(c) ** k * (mix(1, 1.03, (y + 1) / 2) + p.full * 0.07 * Math.max(0, y + 0.3));
      return [CX + RX * x, CY + RY * y] as const;
    },
  };
}
type Body = ReturnType<typeof measure>;

/** A line that goes round him like a collar, `lat` high at the sides and dipping in front. */
function collar(b: Body, lat: number, dip: number) {
  const l = b.at(-1.25, lat);
  const r = b.at(1.25, lat);
  const c = b.at(0, lat - dip);
  return {
    l,
    r,
    c,
    d: `M${f(l.x)},${f(l.y)}Q${f(c.x)},${f(c.y + (c.y - l.y))} ${f(r.x)},${f(r.y)}`,
    low: { x: (l.x + 2 * c.x + r.x) / 4, y: c.y },
  };
}

/** How low each hat sits and how big it is, for those that do not pull down over his brows. */
const HAT_AT: Partial<Record<BubblesHat, readonly [number, number]>> = {
  halo: [-10, 1],
  party: [-12, 1],
  princess: [-6, 1.1],
  sweatband: [6, 1.06],
  visor: [6, 1.06],
  king: [5, 1.15],
};
const KEEP_EYES: readonly BubblesMood[] = ["dried", "skull"];

/** One picture of him. `t` is his clock, for the small things round him (z's, hearts, steam); 0 is the still picture. */
export function draw(dress: Dress, p: Target, t: number, pop = 1): Node {
  const { mood, rank, id, scene } = dress;
  const act = p.act ?? {};
  // In bed he wears his nightcap, which covers his head the way a beanie does.
  const hat: BubblesHat = scene === "bedtime" ? "beanie" : dress.hat;
  const look = dress.look ?? CLASSIC_LOOK;
  const extras = look.extras;
  const wilting = rank === "wilting";
  const c = paletteFor(look.color, wilting);
  const pale = c.ink !== "#4a1f12";
  const b = measure(p);
  const { RX, RY, yaw } = b;
  // At small sizes the lines are drawn a little heavier, so his face still reads.
  const bold = dress.size <= 34 ? 1.4 : dress.size <= 56 ? 1.2 : 1;
  const url = (name: string) => `url(#${id}${name})`;
  const finFill = extras.finColor ? url("fin") : c.fin;
  const finLine = extras.finColor ? finStops(extras.finColor).at(-1)! : c.finDark;
  const icy = mood === "frozen";
  const bare = PROPS.includes(mood);
  const show = (on: boolean) => (on ? 1 : 0);

  /* ------------------------------------------------------------------ body */
  const edge: (readonly [number, number])[] = [];
  for (let a = 0; a < 360; a += 15) edge.push(b.rim(a));
  const outline = smooth(edge);

  const covered = COVERING_HATS.includes(hat) || ["king", "birthday"].includes(mood);
  const style = OWN_CREST.includes(mood) ? "normal" : look.spikes;
  const hairy = HAIR_ON_TOP.includes(style) && (!COVERING_HATS.includes(hat) || HAIR_UNDER_HATS.includes(style));
  const soft = look.spikes === "soft" && !OWN_CREST.includes(mood);
  const out = 21 * p.spk * (p.puff > 0.2 ? 1.25 : 1);
  const sag = (1 - Math.min(1, p.spk)) * 16;
  const around =
    covered || HAIR_ON_TOP.includes(style)
      ? [-14, 14, 44, 68, 112, 136, 166, 194]
      : mood === "spikeburst"
        ? [-70, -44, -14, 14, 44, 68, 112, 136, 166, 194, 224, 250]
        : [-44, -14, 14, 44, 68, 112, 136, 166, 194, 224];
  const spikes = around
    .map((a) => {
      const [x, y] = b.rim(a);
      const [x1, y1] = b.rim(a - (soft ? 9 : 7.5));
      const [x2, y2] = b.rim(a + (soft ? 9 : 7.5));
      const ux = Math.cos(rad(a));
      const uy = Math.sin(rad(a));
      const long = soft ? out * 0.7 : out;
      return `M${f(x1 - ux * 9)},${f(y1 - uy * 9)}L${f(x + ux * long)},${f(y + uy * long + sag)}L${f(x2 - ux * 9)},${f(y2 - uy * 9)}Z`;
    })
    .join("");
  const spikeFill = icy ? "#d9f6ff" : c.fin;
  const spikeNode = path(spikes, {
    class: `bubbles__spikes${mood === "spikeburst" ? " bubbles__shoot" : ""}`,
    fill: spikeFill,
    stroke: spikeFill,
    "stroke-width": soft ? 15 : 9,
    "stroke-linejoin": "round",
  });

  /* The crest: soft points, like hair, that trail behind every move. */
  const crestName =
    mood === "rockstar"
      ? "rockstar"
      : mood === "punk"
        ? "punk"
        : style === "normal" && rank === "thriving"
          ? "rankUp"
          : style === "normal" && wilting
            ? "rankDown"
            : style;
  const crest = covered || hairy || !CRESTS[crestName] || COVERING_HATS.includes(hat) ? null : CRESTS[crestName]!;
  const crestNodes: Node[] = [];
  if (crest) {
    const spot = b.at(0, 1.25);
    const x0 = mix(CX, spot.x, 0.9) + 6;
    const y0 = CY - RY * 0.96;
    const H = 46 * mix(1, p.spk, 0.35);
    const one = ([lean, long, wide]: readonly [number, number, number], from: number) => {
      const a = rad(-90 + lean * 0.95 + p.crest * (0.75 + long * 0.15) + (crest.sweep ?? 0) - yaw * 16);
      const bx = x0 + lean * 0.95;
      const by = y0 + Math.abs(lean) * 0.22 + 9;
      const tx = bx + Math.cos(a) * H * long;
      const ty = by + Math.sin(a) * H * long;
      const ix = mix(bx, tx, from);
      const iy = mix(by, ty, from);
      const w = wide * (1 - from);
      const k = crest.sharp ? 0.15 : 0.4;
      return `M${f(ix - w)},${f(iy + 4)}Q${f(ix - w * (crest.sharp ? 0.75 : 0.6))},${f(mix(iy, ty, k))} ${f(tx)},${f(ty)}Q${f(ix + w * 0.9)},${f(mix(iy, ty, k * 0.85))} ${f(ix + w)},${f(iy + 4)}Z`;
    };
    const color = icy ? "#d9f6ff" : (crest.fill ?? c.fin);
    crestNodes.push(
      path(crest.points.map((point) => one(point, 0)).join(""), {
        class: "bubbles__crest",
        fill: color,
        stroke: color,
        "stroke-width": crest.sharp ? 5 : 9,
        "stroke-linejoin": "round",
      })
    );
    if (crest.tips)
      crestNodes.push(
        path(crest.points.map((point) => one(point, 0.58)).join(""), {
          class: "bubbles__tips",
          fill: crest.tips,
          stroke: crest.tips,
          "stroke-width": crest.sharp ? 4 : 7,
          "stroke-linejoin": "round",
        })
      );
  }

  /* The tail sits behind him on the side away from his face, and in front while his back is turned. */
  const away = -Math.tanh(Math.sin(yaw) * 4);
  const side = Math.sign(away) || 1;
  const wag = rad((p.tail + p.cape * 0.3) * side);
  const tx = CX + RX * 0.93 * away;
  const tp = (x: number, y: number) => {
    const X = x * 1.22 * Math.abs(away) * side;
    const Y = y * 1.22;
    return `${f(tx + X * Math.cos(wag) - Y * Math.sin(wag))},${f(188 + X * Math.sin(wag) + Y * Math.cos(wag))}`;
  };
  const tailFill = extras.finColor ? finFill : c.tail;
  const tail = (on: boolean) =>
    g({ class: on ? "bubbles__tail" : "bubbles__tail-front", opacity: show(on === b.front) }, [
      path(
        `M${tp(-12, -16)}C${tp(18, -20)} ${tp(28, -54)} ${tp(60, -50)}C${tp(74, -44)} ${tp(62, -18)} ${tp(56, 0)}C${tp(62, 18)} ${tp(74, 44)} ${tp(60, 50)}C${tp(28, 54)} ${tp(18, 20)} ${tp(-12, 16)}Z`,
        { fill: tailFill, stroke: tailFill, "stroke-width": 9, "stroke-linejoin": "round" }
      ),
      line(
        `M${tp(36, -13)}L${tp(53, -31)}M${tp(38, 0)}L${tp(48, 0)}M${tp(36, 13)}L${tp(53, 31)}`,
        extras.finColor ? finLine : c.tailDark,
        5,
        { opacity: 0.8 }
      ),
    ]);

  const low = b.at(0, -0.98);
  const bellyOn = show(b.front);
  const bellyW = f(RX * 0.74 * Math.max(0.05, clamp(Math.cos(yaw) * 1.6, 0, 1)));
  const bellyH = f(RY * (0.46 + p.full * 0.1));
  const bellyY = CY + RY * 0.9;
  const spot = ([lon, lat, w, h]: readonly number[]): Node => {
    const o = b.at(lon, lat);
    return [
      "ellipse",
      {
        cx: f(o.x),
        cy: f(o.y),
        rx: f(Math.max(0.1, w * o.kx)),
        ry: f(h * Math.max(0.5, o.ky)),
        fill: c.shade,
        opacity: show(o.front),
      },
    ];
  };
  const frostLine = b.at(0, 0.98);
  const inside: Node[] = [
    path(outline, { fill: c.body, transform: "translate(-13 -11)" }),
    ["ellipse", { cx: f(low.x + 9), cy: f(bellyY + 5), rx: bellyW, ry: bellyH, fill: c.bellyShade, opacity: bellyOn }],
    ["ellipse", { cx: f(low.x), cy: f(bellyY), rx: bellyW, ry: bellyH, fill: c.belly, opacity: bellyOn }],
    ...[
      [0.62, 0.86, 13, 9],
      [0.98, 0.62, 11, 10],
      [0.86, 1.06, 8, 5],
      [-1.02, 0.74, 11, 10],
    ].map(spot),
    ...(icy
      ? [
          path(
            `M60,60H340V${f(frostLine.y + 46)}Q${f(CX + 92)},${f(frostLine.y + 62)} ${f(CX + 74)},${f(frostLine.y + 24)}T${f(CX + 34)},${f(frostLine.y + 8)}T${f(CX - 14)},${f(frostLine.y + 6)}T${f(CX - 62)},${f(frostLine.y + 16)}T60,${f(frostLine.y + 62)}Z`,
            { class: "bubbles__frost", fill: "#f4fcff" }
          ),
        ]
      : []),
    ...(mood === "nerd"
      ? [
          [
            "ellipse",
            { class: "bubbles__glow", cx: f(low.x), cy: f(CY + RY * 0.62), rx: 96, ry: 52, fill: "#c9f6ff", opacity: 0.4 },
          ] as Node,
        ]
      : []),
  ];
  const hair = hairFor(look.hairColor, look.color, true);
  const face = clamp(Math.sin(yaw) * 90, -90, 90);
  const sway = clamp(p.cape * 1.1 + p.crest * 0.35, -34, 34);
  const fit: Attrs = { transform: `translate(${CX} ${CY}) scale(${f2(RX / RX0)} ${f2(RY / RY0)})` };
  const behind = hairy ? hairBehind(style, hair, sway) : null;
  const ahead = hairy ? hairInFront(style, hair, b.front ? face : 0, sway) : null;
  const torso = (): Node[] => [
    ...(behind ? [g(fit, [behind])] : []),
    spikeNode,
    ...crestNodes,
    path(outline, { class: "bubbles__body", fill: c.shade }),
    g({ "clip-path": url("b") }, inside),
    ...(ahead ? [g(fit, [ahead])] : []),
  ];
  /* mindblown: the top of his head has lifted off, and hangs there with stars pouring out. */
  const cut = CY - RY * 0.78;
  const half = RX * 0.63;
  const lift = -60 + Math.sin(t * 3) * 6;
  const torsoNodes: Node[] =
    mood !== "mindblown"
      ? torso()
      : [
          g({ "clip-path": url("under") }, torso()),
          ["ellipse", { cx: CX, cy: f(cut), rx: f(half), ry: 13, fill: "#8f2f45" }],
          ["ellipse", { cx: CX, cy: f(cut + 2), rx: f(half - 9), ry: 8, fill: "#5d1830" }],
          g(
            {
              class: "bubbles__pop",
              transform: `translate(${f(Math.sin(t * 2) * 3)} ${f(lift)}) rotate(${f(-9 + Math.sin(t * 2.3) * 4)} ${CX} ${f(cut)})`,
            },
            [g({ "clip-path": url("over") }, torso())]
          ),
          g(
            { class: "bubbles__sparks" },
            [
              [-44, -18, 13, "#fff3a8"],
              [0, -30, 17, "#ffd84a"],
              [42, -16, 12, "#8ff0ff"],
              [-96, -62, 9, "#ff9ac2"],
              [98, -58, 10, "#fff3a8"],
            ].map(([x, y, k, color], i) =>
              path(SPARK, {
                fill: color,
                transform: `translate(${CX + Number(x)} ${f(cut + Number(y) + Math.sin(t * 3 + i) * 3)}) scale(${f(Number(k) * (1 + Math.sin(t * 5 + i * 1.7) * 0.18))})`,
              })
            )
          ),
        ];

  /* ------------------------------------------------------------------ cheeks, brows and eyes */
  const cheek = (lon: number): Node => {
    const o = b.at(lon, -0.19);
    const k = 0.7 + Math.min(p.ch, 2.2) * 0.35;
    return [
      "ellipse",
      {
        class: "bubbles__cheek",
        cx: f(o.x),
        cy: f(o.y),
        rx: f(Math.max(0.1, 15 * o.kx * k)),
        ry: f(8.5 * k),
        fill: icy ? "#d9f6ff" : c.cheek,
        opacity: o.front ? f2(clamp(0.28 + p.ch * 0.45, 0, 1)) : 0,
      },
    ];
  };
  const freckle = (lon: number, lat: number, r: number): Node => {
    const o = b.at(lon, lat);
    return ["circle", { cx: f(o.x), cy: f(o.y), r: f(r * bold), opacity: show(o.kx > 0.12) }];
  };
  const iris = mood === "love" ? "heart" : mood === "starstruck" ? "star" : "dot";
  const swell = 1 + Math.sin(pop * Math.PI) * 0.3;
  const crossed = KEEP_EYES.includes(mood);
  const eyes = ([-1, 1] as const).map((s, i) => {
    const z = s < 0 ? p.zL : p.zR;
    const open = clamp(s < 0 ? p.eL : p.eR, 0, 1);
    const o = b.at(s * 0.36, 0.3);
    const rx = Math.max(0.5, 39 * z * Math.max(0.02, Math.abs(o.kx)) ** 0.62);
    const ry = 42.9 * z;
    const shown = o.front && o.kx > 0.2;
    const shut = crossed || open < 0.13;
    const X = o.x + (p.px * 0.34 - s * 0.12 * o.kx + yaw * 0.2) * rx;
    const Y = o.y + (p.py * 0.34 + 0.03) * ry;
    const R = 21.8 * p.ps;
    const top = o.y - ry - 3;
    const lidY = top + (1 - open) * (ry * 2 + 4);
    const lowY = o.y + ry - p.low * ry * 1.1;
    const far = rx + 14;
    const slant = Math.tan(rad(p.lid * s + (open < 0.95 ? 4 * s : 0))) * far;
    const upper = (d: number) =>
      `M${f(o.x - far)},${f(top - 30)}H${f(o.x + far)}V${f(lidY + d - slant)}Q${f(o.x)},${f(lidY + d - 7)} ${f(o.x - far)},${f(lidY + d + slant)}Z`;
    const lower = (d: number) =>
      p.low < 0.02
        ? ""
        : `M${f(o.x - far)},${f(o.y + ry + 9)}H${f(o.x + far)}V${f(lowY + d + 9)}Q${f(o.x)},${f(lowY + d - 9)} ${f(o.x - far)},${f(lowY + d + 9)}Z`;
    const wide = open > 0.97 && Math.abs(p.lid) < 2;
    const aw = rx * 0.66;
    const ah = p.arc * 15;
    const shape: Attrs = { cx: f(o.x), cy: f(o.y), rx: f(rx), ry: f(ry) };
    const inner: Node[] =
      iris === "dot"
        ? [
            ["ellipse", { cx: f(X), cy: f(Y), rx: f(R * clamp(o.kx + 0.12, 0, 1)), ry: f(R * 1.08), fill: c.eye }],
            ["circle", { cx: f(X - R * 0.34), cy: f(Y - R * 0.42), r: f(R * 0.34), fill: "#fff" }],
            ["circle", { cx: f(X + R * 0.34), cy: f(Y + R * 0.42), r: f(R * 0.15), fill: "#fff", opacity: 0.9 }],
            ...(mood === "pleading" || mood === "sad"
              ? [
                  [
                    "ellipse",
                    {
                      class: "bubbles__well",
                      cx: f(o.x),
                      cy: f(o.y + ry),
                      rx: f(rx),
                      ry: f(ry * (0.34 + Math.sin(t * 3) * 0.03)),
                      fill: "#a9ecff",
                      opacity: 0.85,
                    },
                  ] as Node,
                ]
              : []),
          ]
        : [
            path(iris === "heart" ? HEART : STAR, {
              fill: iris === "heart" ? "#ff3d62" : "#ffb300",
              stroke: iris === "heart" ? "#ff3d62" : "#ffb300",
              "stroke-width": 0.16,
              "stroke-linejoin": "round",
              transform: `translate(${f(X)} ${f(Y)}) scale(${f(27 * swell * Math.min(1, o.kx + 0.1))} ${f(27 * swell)})`,
            }),
          ];
    return {
      o,
      rx,
      ry,
      shown,
      s,
      clip: ["clipPath", { id: `${id}e${i}` }, [["ellipse", shape]]] as Node,
      node: g({ class: "bubbles__eye", opacity: show(shown) }, [
        ["ellipse", { ...shape, fill: "#fff", opacity: show(!shut) }],
        g({ "clip-path": url(`e${i}`), opacity: show(!shut) }, [
          ...inner,
          path((wide ? "" : upper(4.5)) + lower(-4), { fill: c.shade }),
          path((wide ? "" : upper(0)) + lower(0), { class: "bubbles__lid", fill: c.body }),
        ]),
        crossed
          ? line(
              `M${f(o.x - aw * 0.8)},${f(o.y - 20)}L${f(o.x + aw * 0.8)},${f(o.y + 20)}M${f(o.x + aw * 0.8)},${f(o.y - 20)}L${f(o.x - aw * 0.8)},${f(o.y + 20)}`,
              c.ink,
              11 * bold,
              { class: "bubbles__x" }
            )
          : line(
              shut
                ? mood === "rockstar"
                  ? `M${f(o.x + s * aw * 0.8)},${f(o.y - 18)}L${f(o.x - s * aw * 0.6)},${f(o.y)}L${f(o.x + s * aw * 0.8)},${f(o.y + 18)}`
                  : `M${f(o.x - aw)},${f(o.y + ah * 0.5 + 3)}Q${f(o.x)},${f(o.y - ah * 1.35 + 3)} ${f(o.x + aw)},${f(o.y + ah * 0.5 + 3)}`
                : "",
              c.ink,
              9 * bold,
              { class: "bubbles__shut" }
            ),
      ]),
    };
  });
  // Under a fringe his brows take the hair's own dark line (or the shine of black hair), so they still read.
  const browColor = !ahead || pale ? c.brow : look.hairColor === "black" ? hair.shine : hair.line;
  const brows = eyes.map(({ o, rx, ry, shown, s }) => {
    const open = s < 0 ? p.eL : p.eR;
    const w = rx * 0.66;
    const y = o.y - ry - 11 - p.by + (1 - clamp(open, 0, 1)) * 3 + (s > 0 ? -p.bs : p.bs * 0.3);
    const dy = Math.tan(rad(-p.ba * s)) * w;
    const d = `M${f(o.x - w)},${f(y - dy + 3)}Q${f(o.x)},${f(y - 8 + Math.abs(p.ba) * 0.2)} ${f(o.x + w)},${f(y + dy + 3)}`;
    return line(d, browColor, 10.5 * bold, { opacity: show(shown) });
  });

  /* ------------------------------------------------------------------ mouth */
  const drop = extras.mustache ? -0.09 : 0;
  const m = b.at(0, -0.25 + drop);
  const wk = 0.55 + 0.45 * Math.max(0, m.kx);
  const W = p.mw * wk * (extras.grill && mood !== "sleepy" ? 1.1 : 1);
  const S = p.ms * 11;
  const grill = extras.grill && p.tg < 0.1;
  const teethOut = icy || (grill && p.mo < 0.3);
  const O = Math.max(teethOut ? 0.36 : 0, p.mo) * 48;
  const x = m.x;
  const my = m.y - (O / 48) * 9;
  const lx = x - W;
  const rx = x + W;
  const yl = my - S + p.mk * 0.35;
  const yr = my - S - p.mk * 0.75;
  const uy = my + S * 0.62;
  const wobbly = mood === "nervous" || mood === "pleading";
  const lipTop = wobbly
    ? `M${f(lx)},${f(my)}Q${f(lx + W * 0.33)},${f(my - 13)} ${f(lx + W * 0.66)},${f(my)}T${f(lx + W * 1.33)},${f(my)}T${f(rx)},${f(my)}`
    : `M${f(lx)},${f(yl)}C${f(x - W * 0.5)},${f(uy)} ${f(x + W * 0.5)},${f(uy)} ${f(rx)},${f(yr)}`;
  const open = O > 2.5;
  const round = clamp((O / W) * 0.42, 0.55, 0.96);
  const shape = open
    ? `${lipTop}C${f(x + W * 1.04)},${f(my + O * 0.62)} ${f(x + W * round)},${f(my + O + 4)} ${f(x)},${f(my + O + 4)}C${f(x - W * round)},${f(my + O + 4)} ${f(x - W * 1.04)},${f(my + O * 0.62)} ${f(lx)},${f(yl)}Z`
    : "";
  const toothY = (yl + yr) / 8 + uy * 0.75;
  const tw = 9.5 * wk * (mood === "nerd" ? 1.15 : 1);
  const th = (open ? 12 : 10) * clamp(p.mt, 0, 1.5);
  const two =
    p.mt > 0.1 && !wobbly && !teethOut && (open ? O > 14 : p.ms > 0.3)
      ? [-1, 1]
          .map(
            (s) =>
              `M${f(x + (s < 0 ? -tw - 0.8 : 0.8))},${f(toothY + 1)}h${f(tw)}v${f(Math.max(0, th - 4))}q0,4 -4,4h${f(-tw + 8)}q-4,0 -4,-4Z`
          )
          .join("")
      : "";
  const gold = "#ffd23f";
  const lips = "#e0246a";
  const mouthOn = show(m.front && m.kx > 0.25);
  const mouthClip = url("m");
  const mouthLine = open
    ? shape
    : lipTop + (p.ms > 0.5 && !wobbly ? `M${f(lx - 5)},${f(yl + 2)}Q${f(lx - 3)},${f(yl - 4)} ${f(lx + 3)},${f(yl - 4)}` : "");
  const mouth = g({ class: "bubbles__smile", opacity: mouthOn }, [
    path(shape, { fill: c.mouth }),
    g({ "clip-path": mouthClip }, [
      [
        "ellipse",
        { cx: f(x), cy: f(my + O + 2), rx: f(W * 0.68), ry: f(O * 0.42), fill: c.tongue, opacity: show(open && !teethOut) },
      ],
      ...(icy || extras.grill
        ? [
            g({ class: icy ? "bubbles__chatter" : "bubbles__grill", opacity: show(teethOut) }, [
              ["rect", { x: f(lx - 6), y: f(my - 26), width: f(W * 2 + 12), height: f(O + 40), fill: icy ? "#fff" : gold }],
              line(
                [-0.6, -0.2, 0.2, 0.6].map((k) => `M${f(x + W * k)},${f(my - 26)}V${f(my + O + 10)}`).join("") +
                  `M${f(lx - 6)},${f(my + O * 0.42)}H${f(rx + 6)}`,
                icy ? "#9ccbe0" : "#b87a00",
                3
              ),
            ]),
          ]
        : []),
    ]),
    path(two, {
      fill: extras.grill ? gold : "#fff",
      stroke: open ? "none" : extras.grill ? "#b87a00" : "none",
      "stroke-width": 1.5,
    }),
    path(p.tg > 0.05 && open ? `M${f(x - 10 + p.mk * 0.6)},${f(my + O * 0.6)}h20v${f(10 + 26 * p.tg)}a10,10 0 0 1 -20,0Z` : "", {
      class: "bubbles__tongue",
      fill: c.tongue,
    }),
    line(
      mouthLine,
      extras.lipstick ? lips : open ? (pale ? c.ink : c.mouth) : c.ink,
      (extras.lipstick ? 10 : open ? 5 : 7.5) * bold
    ),
    ...(extras.lipstick
      ? [line(`M${f(x - W * 0.35)},${f(mix(uy, my - S * 0.4, 0.45) - 2)}h${f(W * 0.25)}`, "#ff8fb5", 3, { opacity: show(!open) })]
      : []),
  ]);

  /* ------------------------------------------------------------------ extras on his face */
  const faceHair = hairFor(look.hairColor, look.color, false);
  const nose = b.at(0, -0.13);
  const mustache = (): Node =>
    g(
      {
        class: "bubbles__mustache",
        opacity: mouthOn,
        transform: `translate(${f(nose.x)} ${f(nose.y + 3)}) scale(${f2(Math.max(0.1, nose.kx))} 1)`,
      },
      [
        path(
          "M0,-5C-8,-13 -24,-11 -32,-2C-38,5 -46,3 -49,-5C-52,12 -32,20 -16,13C-8,10 -3,5 0,4C3,5 8,10 16,13C32,20 52,12 49,-5C46,3 38,5 32,-2C24,-11 8,-13 0,-5Z",
          { fill: faceHair.fill }
        ),
        line("M-30,3Q-20,-4 -9,2M30,3Q20,-4 9,2", faceHair.shine, 3, { opacity: 0.6 }),
      ]
    );
  const beard = (): Node => {
    const l = b.at(-1.3, -0.12);
    const r = b.at(1.3, -0.12);
    const chin = m.y - 9;
    const tufts = Array.from({ length: 9 }, (_, i) => {
      const [bx, by] = b.rim(26 + i * 16);
      return ball(mix(bx, CX, 0.07), mix(by, CY, 0.04), 15);
    }).join("");
    return g({ class: "bubbles__beard", opacity: show(b.front) }, [
      path(tufts, { fill: faceHair.fill }),
      g({ "clip-path": url("b") }, [
        path(
          `M${f(l.x - 30)},${f(l.y - 6)}L${f(l.x)},${f(l.y)}C${f(l.x + 12)},${f(chin + 4)} ${f(x - 54)},${f(chin - 2)} ${f(x)},${f(chin - 2)}C${f(x + 54)},${f(chin - 2)} ${f(r.x - 12)},${f(chin + 4)} ${f(r.x)},${f(r.y)}L${f(r.x + 30)},${f(r.y - 6)}V330H${f(l.x - 30)}Z`,
          { fill: faceHair.fill }
        ),
        line(
          `M${f(x - 46)},${f(chin + 42)}q4,14 14,20M${f(x - 8)},${f(chin + 58)}v14M${f(x + 42)},${f(chin + 42)}q-2,14 -12,20`,
          faceHair.shine,
          5,
          { opacity: 0.55 }
        ),
      ]),
    ]);
  };
  const [eyeL, eyeR] = eyes;
  const glasses = (): Node => {
    const r = 47;
    const ink = mood === "nerd" ? "#1f2d3a" : "#2b3947";
    const lens = ({ o, rx: ex, s }: typeof eyeL) => ({ x: o.x + s * 8, y: o.y, w: Math.max(6, 42 * Math.min(1, ex / 35)) });
    const L = lens(eyeL);
    const R = lens(eyeR);
    const arm = b.at(1.2, 0.34);
    return g({ class: "bubbles__glasses", opacity: show(eyeL.shown && eyeR.shown) }, [
      line(`M${f(R.x + R.w)},${f(R.y - 8)}L${f(Math.max(R.x + R.w, arm.x))},${f(arm.y)}`, ink, 8 * bold),
      ...[L, R].map(
        (e): Node => [
          "ellipse",
          {
            cx: f(e.x),
            cy: f(e.y),
            rx: f(e.w),
            ry: r,
            fill: "#c9efff",
            "fill-opacity": 0.22,
            stroke: ink,
            "stroke-width": f(8 * bold),
          },
        ]
      ),
      line([L, R].map((e) => `M${f(e.x - e.w * 0.66)},${f(e.y - 18)}q4,-14 16,-20`).join(""), "#fff", 6, { opacity: 0.85 }),
    ]);
  };
  const shades = (): Node => {
    const L = eyeL.o;
    const R = eyeR.o;
    const lw = Math.max(20, eyeL.rx + 13);
    const rw = Math.max(20, eyeR.rx + 13);
    const y = L.y;
    const mid = (L.x + lw + R.x - rw) / 2;
    const arm = b.at(1.2, 0.34);
    const pane = (px: number, w: number) =>
      `M${f(px - w)},${f(y - 32)}Q${f(px)},${f(y - 40)} ${f(px + w)},${f(y - 32)}Q${f(px + w + 2)},${f(y + 30)} ${f(px + w * 0.3)},${f(y + 38)}Q${f(px - w * 0.9)},${f(y + 38)} ${f(px - w)},${f(y - 32)}Z`;
    return g({ class: "bubbles__shades" }, [
      line(
        `M${f(R.x + rw - 4)},${f(y - 24)}L${f(Math.max(R.x + rw, arm.x))},${f(arm.y - 4)}M${f(mid - 12)},${f(y - 26)}H${f(mid + 12)}`,
        "#15263a",
        10
      ),
      path(pane(L.x, lw) + pane(R.x, rw), { fill: "#15263a", stroke: "#15263a", "stroke-width": 6, "stroke-linejoin": "round" }),
      path(
        [
          [L.x, lw],
          [R.x, rw],
        ]
          .map(([px, w]) => `M${f(px - w * 0.62)},${f(y - 26)}h${f(w * 0.5)}l${f(-w * 0.55)},44h${f(-w * 0.24)}Z`)
          .join(""),
        { fill: "#5f86ad", opacity: 0.75 }
      ),
    ]);
  };
  const patchNode = (): Node => {
    const o = eyeR.o;
    const w = Math.max(12, eyeR.rx + 7);
    const up = b.at(-0.75, 0.98);
    const back = b.at(1.25, 0.2);
    return g({ class: "bubbles__eyepatch", opacity: show(eyeR.shown) }, [
      line(
        `M${f(o.x - w * 0.6)},${f(o.y - 28)}L${f(up.x)},${f(up.y)}M${f(o.x + w * 0.7)},${f(o.y - 20)}L${f(back.x)},${f(back.y)}`,
        "#1b1f2a",
        7
      ),
      path(
        `M${f(o.x - w)},${f(o.y - 32)}Q${f(o.x)},${f(o.y - 52)} ${f(o.x + w)},${f(o.y - 32)}Q${f(o.x + w + 2)},${f(o.y + 22)} ${f(o.x)},${f(o.y + 46)}Q${f(o.x - w - 2)},${f(o.y + 22)} ${f(o.x - w)},${f(o.y - 32)}Z`,
        { fill: "#1b1f2a" }
      ),
      line(`M${f(o.x - w * 0.5)},${f(o.y - 27)}Q${f(o.x)},${f(o.y - 36)} ${f(o.x + w * 0.35)},${f(o.y - 31)}`, "#5a6378", 5),
    ]);
  };

  /* ------------------------------------------------------------------ what he wears on his head and under his chin */
  const crown = b.at(0, 1.02);
  const tilt = f(p.yaw * 13 + p.crest * 0.16);
  const onHead = (lower: number, art: Node, k = 1): Node =>
    g(
      {
        transform: `translate(${f(mix(CX, crown.x, 0.85))} ${f(CY - RY * 0.9 - p.pitch * 18 + lower)}) rotate(${tilt}) scale(${f2((RX * 0.8 * k) / 90)})`,
      },
      [art]
    );
  const turn = b.front ? yaw : 0;
  const bow = (): Node => {
    const o = b.at(-0.62, 1.02);
    return g(
      { class: "bubbles__bow", transform: `translate(${f(o.x - 4)} ${f(o.y - 8)}) rotate(${f(-26 + p.crest * 0.3)}) scale(1.3)` },
      [
        path("M0,0C-14,-26 -42,-26 -40,-4C-40,22 -14,24 0,0C14,-26 42,-26 40,-4C40,22 14,24 0,0Z", { fill: "#ff4d8d" }),
        line("M-27,-8Q-18,-8 -10,-2M27,-8Q18,-8 10,-2", "#ffa9c8", 5),
        ["circle", { r: 12, fill: "#d81b60" }],
      ]
    );
  };
  const ears = { l: b.at(-1.32, 0.12), r: b.at(1.32, 0.12) };
  const band = (): Node => {
    const d = `M${f(ears.l.x - 8)},${f(ears.l.y)}C${f(CX - RX - 26)},${f(CY - RY - 34)} ${f(CX + RX + 26)},${f(CY - RY - 34)} ${f(ears.r.x + 8)},${f(ears.r.y)}`;
    return g({ class: "bubbles__headband" }, [line(d, "#c6d0de", 19), line(d, "#f4f7fb", 11)]);
  };
  const cup = (o: { x: number; y: number }, s: 1 | -1): Node =>
    g({ transform: `translate(${f(o.x + s * 12)} ${f(o.y)}) rotate(${s * 6}) scale(1.2)` }, [
      ["rect", { x: -17, y: -32, width: 34, height: 64, rx: 16, fill: "#22b8d8" }],
      ["rect", { x: s > 0 ? 6 : -18, y: -22, width: 12, height: 44, rx: 6, fill: "#f4f7fb" }],
      line(`M${-s * 6},-16V4`, "#a5ecfa", 5),
    ]);
  const chain = (): Node => {
    const n = collar(b, -0.42, 0.42);
    const sw = p.cape * 0.3;
    return g({ class: "bubbles__chain", opacity: show(b.front) }, [
      line(n.d, "#c98a00", 11),
      line(n.d, "#ffd23f", 7),
      line(n.d, "#c98a00", 2.6, { "stroke-dasharray": ".1 10" }),
      g({ transform: `translate(${f(n.low.x + sw)} ${f(n.low.y + 7)})` }, [
        ["circle", { r: 17, fill: "#ffd23f", stroke: "#e99a00", "stroke-width": 4.5 }],
        path(DROP, { fill: "#2aa7dc", transform: "scale(.82)" }),
      ]),
    ]);
  };
  const bowtie = (): Node => {
    const o = b.at(0, -0.82);
    return g(
      {
        class: "bubbles__bowtie",
        opacity: show(o.front),
        transform: `translate(${f(o.x)} ${f(o.y)}) scale(${f2(Math.max(0.1, o.kx) * 1.1)} 1.1) rotate(${f(p.cape * 0.3)})`,
      },
      [
        path("M0,0L-38,-20Q-46,0 -38,20Z", { fill: "#f0283f", stroke: "#f0283f", "stroke-width": 6, "stroke-linejoin": "round" }),
        path("M0,0L38,-20Q46,0 38,20Z", { fill: "#f0283f", stroke: "#f0283f", "stroke-width": 6, "stroke-linejoin": "round" }),
        path(
          [
            [-28, -6],
            [-20, 7],
            [-34, 7],
            [28, -6],
            [20, 7],
            [34, 7],
          ]
            .map(([dx, dy]) => ball(dx, dy, 3.4))
            .join(""),
          { fill: "#fff" }
        ),
        ["rect", { x: -10, y: -12, width: 20, height: 24, rx: 7, fill: "#c3152b" }],
      ]
    );
  };
  const scarf = (): Node => {
    const n = collar(b, -0.34, 0.42);
    const w = p.cape;
    const ex = n.l.x + 44;
    const ey = n.l.y + 32;
    return g({ class: "bubbles__scarf", opacity: show(b.front) }, [
      path(`M${f(ex - 14)},${f(ey)}L${f(ex - 20 + w)},${f(ey + 62)}H${f(ex + 14 + w)}L${f(ex + 16)},${f(ey)}Z`, {
        fill: "#c92a3a",
        stroke: "#c92a3a",
        "stroke-width": 7,
        "stroke-linejoin": "round",
      }),
      line(`M${f(ex - 16 + w * 0.7)},${f(ey + 42)}H${f(ex + 13 + w * 0.7)}`, "#fff", 9),
      line(n.d, "#e23b4a", 29),
      ["path", { fill: "none", stroke: "#fff", "stroke-width": 29, "stroke-dasharray": "9 25", d: n.d }],
    ]);
  };
  const earring = (): Node => {
    const o = b.at(1.3, 0.04);
    return g(
      {
        class: "bubbles__earring",
        opacity: show(o.kx > -0.2),
        transform: `translate(${f(o.x)} ${f(o.y)}) rotate(${f(-p.cape * 0.8 + p.rot * -0.6)})`,
      },
      [
        line("M0,-4V13", "#e0a000", 5),
        ["circle", { r: 6, cy: -4, fill: "#ffe15a", stroke: "#c98a00", "stroke-width": 3.5 }],
        path(STAR, {
          fill: "#ffe15a",
          stroke: "#c98a00",
          "stroke-width": 0.26,
          "stroke-linejoin": "round",
          transform: "translate(0 28) scale(18)",
        }),
      ]
    );
  };

  /* ------------------------------------------------------------------ fins, and what they hold */
  const reach = 230 + p.full * 4;
  const xl = CX - RX * 0.92 + yaw * 8;
  const xr = CX + RX * 0.92 + yaw * 8;
  const left = fin(xl, reach, 180 - p.aL, -p.bL, 54);
  const cupAt = { x: m.x + 50, y: m.y + 54 };
  let right = fin(xr, reach, p.aR, p.bR, 54);
  if (mood === "tea") {
    const dx = cupAt.x + 22 - xr;
    const dy = -(cupAt.y + 6 - reach);
    right = fin(xr, reach, (Math.atan2(dy, dx) * 180) / Math.PI - 50, 100, Math.max(44, Math.hypot(dx, dy) * 1.14));
  }
  const holds = scene ? grip(scene, act, { x: m.x, y: m.y }, xr) : null;
  if (holds?.on) {
    const dx = holds.x + (scene === "drinkUp" ? 24 : 4) - xr;
    const dy = -(holds.y + (scene === "goalLeap" ? 14 : 4) - reach);
    const bend = scene === "drinkUp" ? 100 : 36;
    right = fin(
      xr,
      reach,
      (Math.atan2(dy, dx) * 180) / Math.PI - bend / 2,
      bend,
      Math.max(44, Math.hypot(dx, dy) * (1 + bend / 720))
    );
  }
  const arm = (d: { d: string; lines: string }, name: string): Node =>
    g({ class: `bubbles__fin ${name}` }, [
      path(d.d, { fill: finFill }),
      line(d.lines, finLine, 4.5, { opacity: extras.finColor ? 0.55 : 1 }),
    ]);
  const held: Node[] = scene && holds ? holding(scene, act, holds, { x: m.x, y: my + 3 }) : [];
  if (mood === "tea") {
    held.push(
      g({ class: "bubbles__tea", transform: `translate(${f(cupAt.x)} ${f(cupAt.y)}) scale(1.35)` }, [
        line(`M6,22L-1,-34L${f((m.x - cupAt.x) / 1.35)},${f((my + 3 - cupAt.y) / 1.35)}`, "#ff5fa2", 7),
        path("M-20,-24L-15,24Q-14,29 -9,29H9Q14,29 15,24L20,-24Z", { fill: "#d9a066" }),
        path("M-20,-24L-19,-14H19L20,-24Z", { fill: "#fbeedd" }),
        path(
          [
            [-7, 22],
            [2, 24],
            [10, 20],
            [-2, 15],
            [7, 12],
            [-9, 12],
          ]
            .map(([dx, dy]) => ball(dx, dy, 3.7))
            .join(""),
          { fill: "#3b1d0c" }
        ),
        line("M-22,-25H22", "#fff", 6.5),
        line("M-12,-10L-10,8", "#fff", 3.6, { opacity: 0.6 }),
      ])
    );
  }
  if (mood === "nerd") {
    held.push(
      g(
        { class: "bubbles__laptop", transform: `translate(${f(CX + yaw * 40)} ${f(CY + RY * 0.72)}) rotate(${f(-p.rot * 0.5)})` },
        [
          path("M-58,-38Q-58,-46 -50,-46H50Q58,-46 58,-38L62,26H-62Z", { fill: "#dce6ef" }),
          path("M34,-46H50Q58,-46 58,-38L62,26H44Z", { fill: "#bccbd9" }),
          path("M-74,24H74Q76,38 64,38H-64Q-76,38 -74,24Z", { fill: "#8fa2b4" }),
          path(DROP, { fill: "#35b6f2", transform: "translate(0 -8) scale(1.25)" }),
        ]
      )
    );
  }
  if (mood === "rockstar") {
    held.push(
      g({ class: "bubbles__guitar", transform: `translate(${f(CX - 44 + yaw * 20)} ${f(CY + RY * 0.66)}) rotate(-22)` }, [
        path("M28,-8H176V8H28Z", { fill: "#a8672f" }),
        line("M62,-8V8M90,-8V8M114,-8V8M136,-8V8M156,-8V8", "#f1e1c6", 3),
        path("M172,-12L210,-18Q217,-16 215,-8L211,12Q208,17 200,15L172,11Z", { fill: "#2b2f45" }),
        path(
          "M-50,0C-50,-32 -28,-40 -10,-32C4,-25 12,-28 20,-37C32,-46 46,-42 42,-28C38,-18 30,-12 30,0C30,10 38,17 42,28C46,42 32,46 20,38C10,29 2,26 -10,32C-28,40 -50,32 -50,0Z",
          { fill: "#ff4d6d" }
        ),
        path("M-32,-9C-24,-22 6,-20 18,-11C16,9 -6,17 -26,11Z", { fill: "#fff" }),
        line("M-4,-13V13M12,-13V13", "#2b2f45", 7),
        line("M-28,-3H200M-28,3H200", "#e6ebf2", 1.8),
      ])
    );
    held.push(
      g(
        { class: "bubbles__notes", fill: "#fff" },
        [
          [60, 250, 0],
          [338, 120, 1.4],
          [86, 84, 2.6],
        ].map(([nx, ny, at]) => {
          const k = t ? (t * 0.6 + at) % 1 : 0.35;
          return path("M-9,10a7,5.5 -20 1 0 .1,0ZM-3,8V-18L14,-23V-15L2,-11V8Z", {
            transform: `translate(${f(nx + Math.sin(k * 7) * 6)} ${f(ny - k * 46)}) scale(${f2(1.1 * Math.min(1, k * 5))})`,
            opacity: f2(1 - clamp((k - 0.7) / 0.3, 0, 1)),
          });
        })
      )
    );
  }

  /* ------------------------------------------------------------------ round him: each loops on his clock, and holds a good moment when he is still */
  const loop = (every: number, offset: number, still: number) => (t ? (t / every + offset) % 1 : still);
  const fade = (k: number, from: number) => f2(Math.min(1, k * 6) * (1 - clamp((k - from) / (1 - from), 0, 1)));
  const round_: Node[] = [];
  const sweat = (sx: number, sy: number, every: number, offset: number): Node => {
    const k = loop(every, offset, 0.3);
    return path(DROP, {
      class: "bubbles__sweat",
      fill: "#a9ecff",
      transform: `translate(${f(sx + k * 14)} ${f(sy + k * k * 70)}) rotate(-14) scale(${f2(1.45 * Math.min(1, k * 7))})`,
      opacity: fade(k, 0.6),
    });
  };
  if (wilting || mood === "thirsty" || mood === "nervous" || mood === "parched")
    round_.push(sweat(300, 104, mood === "nervous" ? 0.9 : 1.6, 0));
  if (mood === "parched") round_.push(sweat(74, 128, 1.9, 0.5));
  if (mood === "sad") {
    const o = b.at(-0.5, -0.02);
    const k = loop(1.7, 0, 0.3);
    round_.push(
      path(DROP, {
        class: "bubbles__sweat",
        fill: "#8fe7ff",
        transform: `translate(${f(o.x - k * 10)} ${f(o.y + k * k * 110)}) scale(${f2(1.5 * Math.min(1, k * 6))})`,
        opacity: fade(k, 0.75),
      })
    );
  }
  if (mood === "sleepy")
    round_.push(
      g(
        { class: "bubbles__zzz", opacity: scene === "bedtime" ? f2(act.asleep ?? 0) : 1 },
        [0, 1, 2].map((i) => {
          const k = loop(3.3, i / 3, 0.2 + i * 0.25);
          return line("M-10,-10H10L-10,10H10", "#fff", 6, {
            transform: `translate(${f(112 - k * 52 + Math.sin(k * 7) * 8)} ${f(104 - k * 84)}) scale(${f2((dress.size < 60 ? 1.35 : 1) * (0.45 + k * 0.8))})`,
            opacity: fade(k, 0.75),
          });
        })
      )
    );
  if (mood === "love")
    round_.push(
      g(
        { class: "bubbles__hearts" },
        [
          [98, 92],
          [284, 84],
          [140, 62],
          [248, 56],
        ].map(([hx, hy], i) => {
          const k = loop(2.2, i / 4, i < 2 ? 0.3 : 0.55);
          return path(HEART, {
            fill: "#ff5d7c",
            transform: `translate(${f(hx + Math.sin(k * 6) * 10)} ${f(hy - k * 64)}) scale(${f((i % 2 ? 13 : 17) * Math.min(1, k * 6))})`,
            opacity: fade(k, 0.6),
          });
        })
      )
    );
  if (mood === "wtf")
    round_.push(
      g({ class: "bubbles__huh", transform: `translate(92 ${f(66 + Math.sin(t * 3) * 5)}) rotate(-12)` }, [
        line("M-24,-14Q-24,-34 -6,-34Q12,-34 12,-17Q12,-5 -4,1V10M36,-34L33,8", "#fff", 12),
        path(ball(-4, 28, 7.5) + ball(32, 26, 7.5), { fill: "#fff" }),
      ])
    );
  if (mood === "skull") {
    const stream = (s: -1 | 1) => {
      const e = s < 0 ? eyeL : eyeR;
      const o = b.at(s * 0.98, -0.5);
      const sy = e.o.y + 20;
      const sx = e.o.x + s * e.rx * 0.5;
      return `M${f(sx)},${f(sy)}Q${f(o.x + s * 4)},${f((sy + o.y) / 2)} ${f(o.x + s * 2)},${f(o.y + Math.sin(t * 12 + s) * 3)}`;
    };
    const k = loop(3, 0, 0.45);
    round_.push(line(stream(-1) + stream(1), "#8fe7ff", 14, { class: "bubbles__tears" }));
    round_.push(
      g(
        {
          class: "bubbles__ghost",
          transform: `translate(${f(96 + Math.sin(k * 8) * 5)} ${f(92 - k * 46)}) rotate(-10) scale(2.5)`,
          opacity: fade(k, 0.7),
        },
        '<path fill="#f4fbff" d="M0,-11C7,-11 10,-5 10,1L10,11L6.5,8L3.3,11L0,8L-3.3,11L-6.5,8L-10,11L-10,1C-10,-5 -7,-11 0,-11Z"/><path fill="#2c3e57" d="M-5.4,-2a1.9,2.6 0 1 0 3.8,0a1.9,2.6 0 1 0 -3.8,0ZM1.6,-2a1.9,2.6 0 1 0 3.8,0a1.9,2.6 0 1 0 -3.8,0ZM-1.8,3.4a1.8,1.5 0 1 0 3.6,0a1.8,1.5 0 1 0 -3.6,0Z"/>'
      )
    );
  }
  const spark = (sx: number, sy: number, k: number, i: number, color = "#fff3a8"): Node =>
    path(SPARK, {
      fill: color,
      transform: `translate(${f(sx)} ${f(sy)}) scale(${f(k * (1 + Math.sin(t * 4 + i * 1.9) * 0.2))})`,
    });
  if (mood === "proud" || mood === "giga")
    round_.push(
      g({ class: mood === "giga" ? "bubbles__smolder" : "bubbles__glint" }, [spark(88, 112, 19, 0), spark(112, 84, 9, 1)])
    );
  if (rank === "thriving")
    round_.push(
      g(
        { class: "bubbles__sparks" },
        [
          [70, 90, 14],
          [330, 84, 13],
          [352, 268, 11],
          [58, 280, 10],
        ].map(([sx, sy, k], i) => spark(sx, sy, k, i))
      )
    );
  if (mood === "party" || mood === "birthday" || scene === "goalLeap")
    round_.push(
      g(
        { class: "bubbles__confetti", opacity: scene === "goalLeap" ? f2(act.cup ?? 0) : 1 },
        [
          [70, 110, "#ff5fa2"],
          [330, 96, "#8fe2ff"],
          [96, 62, "#7be495"],
          [300, 56, "#ffe08a"],
          [58, 176, "#ffe08a"],
          [346, 160, "#ff9ac2"],
        ].map(([sx, sy, color], i) => {
          const k = loop(2.6, i / 6, 0.35);
          return [
            "rect",
            {
              x: -5,
              y: -7,
              width: 10,
              height: 14,
              rx: 3,
              fill: color,
              transform: `translate(${f(Number(sx) + Math.sin(k * 7 + i) * 8)} ${f(Number(sy) - 20 + k * 60)}) rotate(${f(k * 300 + i * 50)})`,
              opacity: fade(k, 0.7),
            },
          ];
        })
      )
    );
  if (mood === "firedUp")
    round_.push(
      g(
        { class: "bubbles__steam", fill: "#fff" },
        (
          [
            [-1, 74, 210],
            [1, 322, 206],
          ] as const
        ).map(([s, sx, sy]) => {
          const k = loop(0.9, s > 0 ? 0.5 : 0, 0.5);
          return path(ball(0, 0, 11) + ball(s * 13, -5, 9) + ball(s * 22, 3, 7), {
            transform: `translate(${f(sx + s * k * 26)} ${f(sy - k * 12)}) scale(${f2(0.55 + k * 0.7)})`,
            opacity: f2(0.95 * Math.min(1, k * 6) * (1 - clamp((k - 0.55) / 0.45, 0, 1))),
          });
        })
      )
    );
  if (mood === "spikeburst")
    round_.push(
      line(
        Array.from({ length: 10 }, (_, i) => {
          const a = rad(i * 36 + 30);
          const k = 158 + Math.sin(t * 9 + i) * 5;
          return `M${f(CX + Math.cos(a) * k)},${f(CY + Math.sin(a) * k)}L${f(CX + Math.cos(a) * (k + 20))},${f(CY + Math.sin(a) * (k + 20))}`;
        }).join(""),
        "#fff",
        7,
        { class: "bubbles__burstfx", opacity: 0.9 }
      )
    );
  if (mood === "bloated")
    round_.push(
      g(
        { class: "bubbles__hic", fill: "#e8fbff", "fill-opacity": 0.35, stroke: "#fff", "stroke-width": 4 },
        [0, 1].map((i) => {
          const k = loop(2.6, i * 0.4, 0.3 + i * 0.35);
          return [
            "circle",
            { cx: f(106 - k * 26 + Math.sin(k * 8) * 6), cy: f(130 - k * 84), r: f(5 + k * 9), opacity: fade(k, 0.75) },
          ];
        })
      )
    );
  if (icy)
    round_.push(
      line(
        [
          [74, 96, 15],
          [330, 84, 13],
          [346, 196, 9],
        ]
          .map(([sx, sy, k], i) => {
            const y = sy + Math.sin(t * 1.6 + i) * 6;
            return [0, 60, 120]
              .map(
                (a) =>
                  `M${f(sx - Math.cos(rad(a)) * k)},${f(y - Math.sin(rad(a)) * k)}L${f(sx + Math.cos(rad(a)) * k)},${f(y + Math.sin(rad(a)) * k)}`
              )
              .join("");
          })
          .join(""),
        "#e6fbff",
        4.5,
        { class: "bubbles__flakes" }
      )
    );

  const candles = (): Node =>
    g(
      { class: "bubbles__candles" },
      [
        [-44, "#ff7fb6"],
        [-15, "#8fe2ff"],
        [15, "#7be495"],
        [44, "#ffe08a"],
      ].map(([dx, color], i) => {
        const x0 = Number(dx);
        const y0 = -4 + Math.abs(x0) * 0.24;
        return g({ transform: `translate(${x0} ${f(y0)}) rotate(${f(x0 * 0.45)})` }, [
          ["rect", { x: -8, y: -50, width: 16, height: 62, rx: 5, fill: color }],
          line("M-8,-34L8,-42M-8,-14L8,-22", "#fff", 5),
          g(
            {
              class: "bubbles__flame",
              transform: `translate(0 -64) rotate(${f(Math.sin(t * 11 + i * 2) * 8 - p.crest * 0.4)}) scale(${f2(1 + Math.sin(t * 14 + i) * 0.1)})`,
            },
            `<path fill="#ff9d2e" d="${DROP}" transform="scale(1.3)"/><path fill="#fff6c9" d="${DROP}" transform="translate(0 4) scale(.62)"/>`
          ),
        ]);
      })
    );

  /* ------------------------------------------------------------------ all of it, back to front */
  const sq = clamp(p.sq, -0.24, 0.2);
  const chest = !bare;
  const roomy = inRoom(scene);
  const fitted = (nodes: Node[]): Node[] => (roomy ? [g({ transform: ROOM_FIT }, nodes)] : nodes);
  return [
    "svg",
    { class: "bubbles__fish", viewBox: VIEW },
    [
      [
        "defs",
        {},
        [
          ["clipPath", { id: `${id}b` }, [path(outline, {})]],
          ...(scene ? [["clipPath", { id: `${id}room` }, [["circle", { cx: 200, cy: 204, r: 162 }]]] as Node] : []),
          ["clipPath", { id: `${id}m` }, [path(shape || "M0,0", {})]],
          eyes[0].clip,
          eyes[1].clip,
          ...(mood === "mindblown"
            ? [
                ["clipPath", { id: `${id}under` }, [["rect", { x: -100, y: f(cut), width: 600, height: 400 }]]] as Node,
                ["clipPath", { id: `${id}over` }, [["rect", { x: -100, y: -200, width: 600, height: f(cut + 200) }]]] as Node,
              ]
            : []),
          ...(extras.finColor
            ? [
                [
                  "linearGradient",
                  { id: `${id}fin`, x1: 0, y1: 0, x2: 1, y2: 1 },
                  finStops(extras.finColor).map(
                    (stop, n, all): Node => ["stop", { offset: f2(n / (all.length - 1)), "stop-color": stop }]
                  ),
                ] as Node,
              ]
            : []),
        ],
      ],
      ...(scene ? sceneBehind(scene, t, url("room")) : []),
      ...fitted([
        g(
          {
            class: "bubbles__all",
            transform: `translate(${f(CX + p.x)} ${f(CY + p.y)}) rotate(${f(p.rot + (p.turn ?? 0))}) translate(0 ${f(RY)}) scale(${f2(1 - sq * 0.75)} ${f2(1 + sq)}) translate(${-CX} ${f(-CY - RY)})`,
          },
          [
            tail(true),
            ...torsoNodes,
            ...(extras.headphones && mood !== "mindblown" ? [cup(ears.l, -1)] : []),
            g({ class: "bubbles__cheeks" }, [cheek(-0.84), cheek(0.84)]),
            ...(extras.freckles
              ? [
                  g(
                    { class: "bubbles__freckles", fill: pale ? "#ffe2c4" : "#b5651d", opacity: 0.8 },
                    [-1, 1].flatMap((s) => [
                      freckle(s * 0.72, -0.1, 3.2),
                      freckle(s * 0.86, -0.04, 2.9),
                      freckle(s * 1, -0.11, 3.2),
                      freckle(s * 0.79, -0.23, 2.9),
                      freckle(s * 0.94, -0.25, 2.7),
                    ])
                  ),
                ]
              : []),
            ...(extras.beard && !icy && mood !== "bloated" ? [beard()] : []),
            ...(extras.scarf && chest ? [scarf()] : []),
            ...(extras.chain && chest ? [chain()] : []),
            ...(extras.bowtie && chest ? [bowtie()] : []),
            g({ class: "bubbles__eyes" }, [eyes[0].node, eyes[1].node]),
            g({ class: "bubbles__brows" }, brows),
            mouth,
            ...(extras.mustache && mood !== "tea" ? [mustache()] : []),
            ...(mood === "nerd" || (extras.glasses && mood !== "cool") ? [glasses()] : []),
            ...(mood === "cool" ? [shades()] : []),
            ...(extras.eyepatch && mood !== "cool" ? [patchNode()] : []),
            ...(extras.headphones && mood !== "mindblown" ? [band()] : []),
            ...(mood === "king"
              ? [onHead(0, hatNode(KING_FACE, turn, 0))]
              : mood === "birthday"
                ? [onHead(0, candles())]
                : mood === "party"
                  ? [onHead(-12, hatNode("party", turn, 0))]
                  : hat !== "none"
                    ? [
                        onHead(
                          HAT_AT[hat]?.[0] ?? 7,
                          hatNode(scene === "bedtime" ? NIGHTCAP : (hat as Exclude<BubblesHat, "none">), turn, p.crest * 0.35),
                          HAT_AT[hat]?.[1] ?? 1.2
                        ),
                      ]
                    : []),
            ...(extras.bow && mood !== "mindblown" ? [bow()] : []),
            ...(extras.headphones && mood !== "mindblown" ? [g({ class: "bubbles__headphones" }, [cup(ears.r, 1)])] : []),
            tail(false),
            ...held,
            arm(left, "bubbles__fin--left"),
            arm(right, "bubbles__fin--right"),
            ...(extras.starEarring ? [earring()] : []),
          ]
        ),
      ]),
      ...(scene ? inFront(scene, act, holds, url("room")) : []),
      ...fitted(round_),
    ],
  ];
}
