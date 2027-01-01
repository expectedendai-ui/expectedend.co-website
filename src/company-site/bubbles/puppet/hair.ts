import type { BubblesSpikes } from "../look";
import { f, g, line, type Node, path, rad } from "./node";
import type { HairShade } from "./palette";

/**
 * His hairstyles, drawn round his body: 0,0 is his middle, and he is about 112 wide and 106 tall to each side.
 * `face` is where the middle of his face is (it slides as he turns) and `sway` swings what hangs loose. The
 * front goes over his body but under his eyes and brows, so no style ever hides his face.
 */
export const HAIR_ON_TOP: readonly BubblesSpikes[] = [
  "pompadour",
  "curlyTop",
  "highTop",
  "afro",
  "ponytail",
  "bun",
  "bob",
  "braids",
  "longSleek",
];
/** Long enough to still show under a hat that covers the top of his head. */
export const HAIR_UNDER_HATS: readonly BubblesSpikes[] = ["ponytail", "bob", "braids", "longSleek"];

const ring = (deg: number, rx: number, ry = rx * 0.95) => [Math.cos(rad(deg)) * rx, Math.sin(rad(deg)) * ry] as const;
const curl = ([x, y]: readonly [number, number], r: number) =>
  `M${f(x - r)},${f(y)}a${r},${r} 0 1 1 ${2 * r},0a${r},${r} 0 1 1 ${-2 * r},0Z`;
const PINK = "#ff6fae";

/** A cap of hair over the top of his head, with the hairline just above his brows. */
function crown(c: HairShade, face: number, parted: boolean, out = 126): Node[] {
  const edge = parted
    ? `C104,-62 ${f(face + 60)},-84 ${f(face)},-108C${f(face - 40)},-88 -104,-70 -114,-26`
    : `C106,-66 ${f(face + 74)},-96 ${f(face)},-98C${f(face - 50)},-96 -104,-70 -114,-26`;
  return [
    path(`M-114,-26C${-out - 4},-${out * 0.72} -66,-${out} 0,-${out}C66,-${out} ${out + 4},-${out * 0.72} 114,-26${edge}Z`, {
      fill: c.fill,
    }),
    line(`M-76,-92C-56,-109 -30,-116 -4,-116`, c.shine, 7, { opacity: 0.55 }),
  ];
}

/** One lock hanging down the side of his head. */
const lock = (c: HairShade, side: 1 | -1, to: number, sway: number, wide = 26) =>
  path(
    `M${side * 88},-62C${side * 124},-40 ${side * 126},10 ${f(side * 120 + sway)},${to}Q${f(side * (120 - wide * 0.6) + sway)},${to + 12} ${f(side * (120 - wide) + sway)},${to - 6}C${side * 104},0 ${side * 106},-30 ${side * 88},-62Z`,
    { fill: c.fill }
  );

export function hairBehind(style: BubblesSpikes, c: HairShade, sway: number): Node | null {
  const back = (...art: Node[]) => g({ class: "bubbles__hair-back" }, art);
  switch (style) {
    case "ponytail":
      return back(
        path(
          `M52,-96C96,-136 150,-112 ${f(148 + sway * 0.5)},-56C${f(146 + sway)},-20 ${f(128 + sway)},8 ${f(146 + sway * 1.6)},52C${f(112 + sway * 1.5)},46 ${f(96 + sway)},10 ${f(104 + sway * 0.6)},-30C108,-62 84,-72 62,-70Z`,
          { fill: c.fill }
        ),
        line(`M88,-106C122,-106 ${f(134 + sway * 0.4)},-78 ${f(128 + sway * 0.7)},-44`, c.shine, 6, { opacity: 0.55 })
      );
    case "bob":
      return back(
        path("M-104,54C-142,20 -132,-62 -96,-96C-60,-126 60,-126 96,-96C132,-62 142,20 104,54Q0,76 -104,54Z", { fill: c.line })
      );
    case "braids":
      return back(path("M-116,-20C-128,-90 -60,-118 0,-118C60,-118 128,-90 116,-20Z", { fill: c.line }));
    case "longSleek":
      return back(
        path(
          `M-112,-40C-134,20 -136,80 ${f(-128 + sway)},136Q${f(-96 + sway)},150 ${f(-66 + sway)},132Q0,120 ${f(66 + sway)},132Q${f(96 + sway)},150 ${f(128 + sway)},136C136,80 134,20 112,-40Z`,
          { fill: c.line }
        )
      );
    case "afro":
      return back(
        path(
          `${Array.from({ length: 17 }, (_, i) => {
            const [x, y] = ring(164 + i * 13.3, 122, 112);
            return curl([x, y - 30], 27);
          }).join("")}M-132,-10C-140,-170 140,-170 132,-10Z`,
          { fill: c.fill }
        )
      );
    default:
      return null;
  }
}

export function hairInFront(style: BubblesSpikes, c: HairShade, face: number, sway: number): Node | null {
  const front = (...art: Node[]) => g({ class: "bubbles__hair" }, art);
  switch (style) {
    case "pompadour":
      return front(
        path(
          `M-92,-58C-128,-84 -122,-146 -64,-152C-20,-166 52,-160 84,-122C102,-104 110,-78 112,-36C100,-58 84,-70 62,-78C20,-92 -44,-74 -92,-58Z`,
          { fill: c.fill }
        ),
        path("M-92,-58C-128,-84 -122,-146 -64,-152C-100,-128 -90,-96 -44,-92C0,-90 42,-96 62,-78C20,-92 -44,-74 -92,-58Z", {
          fill: c.line,
          opacity: 0.35,
        }),
        line("M-76,-126C-46,-146 8,-146 42,-126", c.shine, 8, { opacity: 0.6 })
      );
    case "curlyTop": {
      const rim = Array.from({ length: 11 }, (_, i) => curl(ring(196 + i * 14.8, 110, 112), 21)).join("");
      const fringe = Array.from({ length: 7 }, (_, i) => curl([(i - 3) * 27, -92 + Math.abs(i - 3) ** 2 * 3.4], 17)).join("");
      return front(
        path(`${rim}${fringe}M-100,-50C-96,-120 96,-120 100,-50C60,-96 -60,-96 -100,-50Z`, { fill: c.fill }),
        line(
          Array.from({ length: 6 }, (_, i) => {
            const [x, y] = ring(212 + i * 23, 108, 112);
            return `M${f(x - 7)},${f(y + 2)}a8,8 0 1 1 12,6`;
          }).join(""),
          c.line,
          4,
          { opacity: 0.55 }
        ),
        line("M-66,-112q10,-9 22,-9M-22,-122q10,-5 20,-3", c.shine, 6, { opacity: 0.6 })
      );
    }
    case "highTop":
      return front(
        path("M-84,-66L-90,-164Q-90,-182 -70,-182H70Q90,-182 90,-164L84,-66C50,-94 -50,-94 -84,-66Z", { fill: c.fill }),
        path("M46,-182H70Q90,-182 90,-164L84,-66Q72,-77 58,-82Z", { fill: c.line, opacity: 0.35 }),
        line("M-70,-152V-124M-70,-108V-100", c.shine, 7, { opacity: 0.55 }),
        line("M-36,-150h.1M0,-134h.1M34,-154h.1M-18,-112h.1M22,-108h.1", c.line, 7, { opacity: 0.5 })
      );
    case "afro":
      return front(
        path(
          `${Array.from({ length: 7 }, (_, i) => curl([(i - 3) * 30, -92 + Math.abs(i - 3) ** 2 * 4.6], 19)).join("")}M-106,-34C-104,-190 104,-190 106,-34C84,-80 50,-92 0,-94C-50,-92 -84,-80 -106,-34Z`,
          { fill: c.fill }
        ),
        line("M-92,-112C-72,-142 -36,-152 -8,-152", c.shine, 8, { opacity: 0.5 })
      );
    case "ponytail":
      return front(
        path(`M-112,-30C-124,-84 -66,-118 0,-118C60,-118 104,-94 110,-44C92,-74 66,-86 44,-88C0,-90 -74,-82 -112,-30Z`, {
          fill: c.fill,
        }),
        line("M-78,-86C-56,-104 -28,-109 0,-108", c.shine, 7, { opacity: 0.55 }),
        path(curl([60, -96], 11) + curl([74, -86], 11) + curl([50, -106], 10), { fill: PINK })
      );
    case "bun":
      return front(
        path(curl([f(sway * 0.3), -142], 36), { fill: c.fill }),
        line(`M${f(-18 + sway * 0.3)},-154a22,20 0 1 1 30,30`, c.line, 5, { opacity: 0.45 }),
        ...crown(c, face, false),
        path(curl([-18, -114], 9) + curl([-6, -117], 10) + curl([8, -117], 10) + curl([20, -114], 9), { fill: PINK }),
        line(`M108,-36q10,18 2,34`, c.fill, 7)
      );
    case "bob":
      return front(
        ...crown(c, face, false),
        lock(c, 1, 52, sway * 0.5, 30),
        lock(c, -1, 52, sway * 0.5, 12),
        line("M60,-92L86,-76", "#ffd54a", 11)
      );
    case "braids":
      return front(
        ...crown(c, face, true),
        ...([-1, 1] as const).map((side) => {
          const at = (i: number) => [side * 116 + sway * i * 0.16, -14 + i * 21] as const;
          return g({}, [
            path(Array.from({ length: 6 }, (_, i) => curl(at(i), 15.5 - i * 0.7)).join(""), { fill: c.fill }),
            line(
              Array.from({ length: 5 }, (_, i) => {
                const [x, y] = at(i);
                return `M${f(x - 10)},${f(y + 5)}Q${f(x)},${f(y + 15)} ${f(x + 10)},${f(y + 5)}`;
              }).join(""),
              c.line,
              3.6,
              { opacity: 0.55 }
            ),
            line(`M${f(at(6)[0] - 7)},${f(at(6)[1] - 7)}H${f(at(6)[0] + 7)}`, PINK, 9),
            path(
              `M${f(at(6)[0] - 9)},${f(at(6)[1] - 2)}L${f(at(6)[0] - 12 + sway * 0.1)},${f(at(6)[1] + 18)}H${f(at(6)[0] + 12 + sway * 0.1)}L${f(at(6)[0] + 9)},${f(at(6)[1] - 2)}Z`,
              { fill: c.fill }
            ),
          ]);
        })
      );
    case "longSleek":
      return front(
        ...crown(c, face, true),
        lock(c, 1, 126, sway, 32),
        lock(c, -1, 126, sway, 12),
        line(`M114,-10C118,30 118,60 ${f(112 + sway * 0.6)},92`, c.shine, 6, { opacity: 0.45 })
      );
    default:
      return null;
  }
}

/** One point of his crest: where it stands (degrees from straight up), how long and how wide, and its colours. */
export type Point = readonly [lean: number, long: number, wide: number];
/** The spiky styles: his own crest in other shapes. They swing with him like the crest does. */
export const CRESTS: Partial<
  Record<
    BubblesSpikes | "rankUp" | "rankDown",
    { points: readonly Point[]; fill?: string; tips?: string; sharp?: boolean; sweep?: number }
  >
> = {
  normal: {
    points: [
      [-25, 0.68, 15],
      [0, 1, 18],
      [25, 0.72, 15],
    ],
  },
  rankUp: {
    points: [
      [-34, 0.9, 15],
      [-12, 1.35, 16],
      [12, 1.45, 16],
      [36, 1, 15],
    ],
  },
  rankDown: {
    points: [
      [-25, 0.5, 15],
      [0, 0.66, 17],
      [25, 0.5, 15],
    ],
    sweep: 26,
  },
  soft: {
    points: [
      [-30, 0.5, 19],
      [0, 0.62, 21],
      [30, 0.5, 19],
    ],
  },
  rockstar: {
    points: [
      [-38, 1.35, 15],
      [-20, 1.9, 16],
      [0, 2.1, 17],
      [20, 2, 16],
      [40, 1.7, 15],
      [58, 1.25, 14],
    ],
    sweep: 24,
  },
  punk: {
    points: [
      [-38, 1.2, 15],
      [-20, 1.75, 15],
      [0, 2.05, 16],
      [20, 1.8, 15],
      [38, 1.25, 15],
    ],
    fill: "#ff3d9a",
    tips: "#ff9dd0",
    sharp: true,
  },
  mohawk: {
    points: [
      [-46, 0.7, 14],
      [-31, 0.95, 14],
      [-16, 1.12, 14],
      [0, 1.2, 14],
      [16, 1.12, 14],
      [31, 0.95, 14],
      [46, 0.7, 14],
    ],
  },
  frostedTips: {
    points: [
      [-44, 0.8, 14],
      [-22, 1.05, 15],
      [0, 1.12, 15],
      [22, 1.05, 15],
      [44, 0.8, 14],
    ],
    tips: "#fff8dc",
  },
  libertySpikes: {
    points: [
      [-56, 1.6, 12],
      [-28, 1.9, 12],
      [0, 2.1, 12],
      [28, 1.9, 12],
      [56, 1.6, 12],
    ],
    sharp: true,
  },
  fauxHawk: {
    points: [
      [-22, 0.9, 13],
      [-11, 1.35, 13],
      [0, 1.65, 14],
      [11, 1.4, 13],
      [22, 0.95, 13],
    ],
    sharp: true,
  },
};
