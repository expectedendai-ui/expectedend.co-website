import { BUBBLES_HAIRSTYLES, type BubblesSpikes } from "../look";
import { f, g, line, type Node, path, rad } from "./node";
import type { HairShade } from "./palette";
import { blend } from "./palette";

/**
 * His hairstyles, drawn round his body: 0,0 is his middle, and he is about 112 wide and 106 tall to each side.
 * `face` is where the middle of his face is (it slides as he turns) and `sway` swings what hangs loose. The
 * front goes over his body but under his eyes and brows, so no style ever hides his face.
 *
 * Grown, not worn (2 January 2027): every style hugs his head down to the sideburns, is lit like his body (a light
 * side and a shaded side), and its hairline fades into his skin (hairRoots), so there is no edge where it starts.
 */
export const HAIR_ON_TOP: readonly BubblesSpikes[] = BUBBLES_HAIRSTYLES;
/** Long enough to still show under a hat that covers the top of his head. */
export const HAIR_UNDER_HATS: readonly BubblesSpikes[] = [
  "ponytail",
  "bob",
  "braids",
  "longSleek",
  "locs",
  "bigCurls",
  "sleekPony",
  "blowout",
  "boxBraids",
  "halfUp",
];

const ring = (deg: number, rx: number, ry = rx * 0.95) => [Math.cos(rad(deg)) * rx, Math.sin(rad(deg)) * ry] as const;
const curl = ([x, y]: readonly [number, number], r: number) =>
  `M${f(x - r)},${f(y)}a${r},${r} 0 1 1 ${2 * r},0a${r},${r} 0 1 1 ${-2 * r},0Z`;
const PINK = "#ff6fae";
const GOLD = "#ffd23f";
const shadeOf = (c: HairShade) => blend(c.fill, c.line, 0.5);

/** Where his hair starts, from the right sideburn over his brow to the left one: round, parted in the middle, or squared off. */
const HAIRLINE: Record<"round" | "parted" | "sharp" | "blunt" | "rag" | "slick", (face: number) => string> = {
  // Straight across, cut with a ruler, high and faded at the sides.
  blunt: (x) =>
    `C112,-26 108,-50 ${f(x * 0.4 + 94)},-66L${f(x * 0.5 + 84)},-72${Array.from({ length: 12 }, (_, i) => `L${f(x * 0.5 + 77 - i * 14)},${i % 2 ? -70 : -63}L${f(x * 0.5 + 70 - i * 14)},-71`).join("")}L${f(x * 0.4 - 94)},-66C-108,-50 -112,-26 -113,14`,
  rag: (x) =>
    `C117,4 117,-32 ${f(x * 0.4 + 88)},-66C${f(x + 44)},-86 ${f(x - 44)},-86 ${f(x * 0.4 - 88)},-66C-117,-32 -117,4 -113,14`,
  slick: (x) => `C110,-30 104,-62 ${f(x + 66)},-84C${f(x + 34)},-99 ${f(x - 34)},-99 ${f(x - 66)},-84C-104,-62 -110,-30 -113,14`,
  round: (x) => `C108,-22 103,-52 ${f(x + 68)},-76C${f(x + 34)},-92 ${f(x - 34)},-92 ${f(x - 68)},-76C-103,-52 -108,-22 -113,14`,
  parted: (x) =>
    `C110,-24 106,-50 ${f(x + 74)},-70C${f(x + 44)},-84 ${f(x + 16)},-94 ${f(x)},-106C${f(x - 16)},-94 ${f(x - 44)},-84 ${f(x - 74)},-70C-106,-50 -110,-24 -113,14`,
  sharp: (x) =>
    `C110,-18 106,-40 ${f(x * 0.4 + 92)},-52Q${f(x * 0.5 + 78)},-62 ${f(x * 0.6 + 68)},-82Q${f(x * 0.6)},-95 ${f(x * 0.6 - 68)},-82Q${f(x * 0.5 - 78)},-62 ${f(x * 0.4 - 92)},-52C-106,-40 -110,-18 -113,14`,
};
const LINE_OF: Partial<Record<BubblesSpikes, keyof typeof HAIRLINE>> = {
  braids: "parted",
  longSleek: "parted",
  locs: "parted",
  spaceBuns: "parted",
  highTop: "sharp",
  waves: "sharp",
  edgar: "blunt",
  durag: "rag",
  sleekPony: "slick",
  bigCurls: "parted",
  blowout: "parted",
  boxBraids: "parted",
};
const lineOf = (style: BubblesSpikes, face: number) => HAIRLINE[LINE_OF[style] ?? "round"](clamp(face * 0.55, -34, 34));
const clamp = (v: number, a: number, z: number) => Math.min(z, Math.max(a, v));

/** What stands up from his head, from temple to temple. */
const bumps = (n: number, from: number, rx: number, ry: number, r: number, lift = 0) =>
  Array.from({ length: n }, (_, i) => {
    const [x, y] = ring(from + (i * (180 + 2 * (180 - from))) / (n - 1), rx, ry);
    return curl([x, y + lift], r);
  }).join("");
const TOPS: Partial<Record<BubblesSpikes, string>> = {
  pompadour: "C-136,-104 -124,-166 -62,-168C0,-186 122,-172 120,-116C119,-100 110,-90 102,-78",
  highTop: "L-96,-166Q-96,-186 -76,-186H76Q96,-186 96,-166L102,-78",
  curlyTop: "C-84,-136 84,-136 102,-78",
  afro: "C-150,-120 -96,-176 0,-176C96,-176 150,-120 82,-98",
  waves: "C-52,-119 52,-119 82,-98",
  edgar: "C-64,-142 64,-142 84,-94",
  durag: "C-54,-122 54,-122 82,-98",
  sleekPony: "C-54,-121 54,-121 82,-98",
};
const CAP = "C-54,-130 54,-130 82,-98";
/** The whole mass of hair as one shape: sideburns tight to his head, whatever stands up on top, and the hairline. */
function mass(style: BubblesSpikes, face: number): string {
  const full = style === "pompadour" || style === "highTop" || style === "curlyTop";
  const wide = full
    ? "M-113,14C-121,-22 -116,-54 -102,-78"
    : style === "afro"
      ? "M-113,14C-150,-16 -142,-70 -82,-98"
      : "M-113,14C-124,-34 -112,-76 -82,-98";
  const back = full ? "C116,-54 121,-22 113,14" : style === "afro" ? "C142,-70 150,-16 113,14" : "C112,-76 124,-34 113,14";
  const extra = style === "afro" ? bumps(17, 176, 128, 122, 25, -32) : style === "curlyTop" ? bumps(13, 184, 110, 112, 20) : "";
  return `${wide}${TOPS[style] ?? CAP}${back}${lineOf(style, face)}Z${extra}`;
}
/** Hair lit like his body: its own shape in shade, and the same shape again a little up and to the left. */
const lit = (d: string, c: HairShade, id: string, more: readonly Node[] = []): Node =>
  g({}, [
    ["clipPath", { id }, [path(d, {})]],
    g({ "clip-path": `url(#${id})` }, [
      path(d, { fill: shadeOf(c) }),
      path(d, { fill: c.fill, transform: "translate(-11 -7)" }),
      ...more,
    ]),
  ]);

/** Widths and strengths of a soft edge, built up from many faint lines so no step shows. */
export const MELT: readonly (readonly [number, number])[] = [
  [34, 0.05],
  [30, 0.05],
  [26, 0.06],
  [22, 0.07],
  [18, 0.08],
  [14, 0.1],
  [10, 0.13],
  [6, 0.18],
];
/** The hairline melting into his skin: the same line again and again, wider and fainter. Drawn inside his body, under the hair. */
export function hairRoots(style: BubblesSpikes, c: HairShade, face: number): Node | null {
  if (!HAIR_ON_TOP.includes(style) || style === "durag") return null;
  const d = `M113,14${lineOf(style, face)}`;
  return g(
    { class: "bubbles__hair-roots" },
    MELT.map(([w, opacity]) =>
      line(d, c.fill, style === "highTop" || style === "waves" ? w * 0.6 : style === "edgar" ? w * 0.5 : w, { opacity })
    )
  );
}

/** One lock hanging down the side of his head, tapering to a soft tip. */
const lock = (c: HairShade, side: 1 | -1, to: number, sway: number, wide: number, id: string) =>
  lit(
    `M${side * 92},-74C${side * 128},-46 ${side * 130},6 ${f(side * 126 + sway * 0.6)},${f(to * 0.6)}Q${f(side * 124 + sway)},${to} ${f(side * (118 - wide * 0.5) + sway)},${to + 10}Q${f(side * (116 - wide) + sway)},${f(to * 0.7)} ${f(side * (114 - wide) + sway * 0.5)},${f(to * 0.35)}C${side * 103},-10 ${side * 102},-40 ${side * 92},-74Z`,
    c,
    id,
    [
      line(
        `M${side * 110},-40C${side * 119},-6 ${side * 118},20 ${f(side * 114 + sway * 0.7)},${f(to * 0.75)}`,
        side < 0 ? c.shine : c.line,
        4.5,
        { opacity: 0.35 }
      ),
    ]
  );

/** The satin of his do-rag, whatever colour his hair is. */
const SATIN: HairShade = { fill: "#3a2a8c", line: "#1f1558", shine: "#a99bff" };
/** Where the curls of the big curly style sit down one side. */
const CURLS = [
  [104, -66, 27],
  [122, -34, 29],
  [132, 2, 30],
  [134, 38, 30],
  [128, 74, 29],
  [116, 106, 25],
] as const;

export function hairBehind(style: BubblesSpikes, c: HairShade, sway: number): Node | null {
  const back = (...art: Node[]) => g({ class: "bubbles__hair-back" }, art);
  const deep = blend(c.fill, c.line, 0.7);
  switch (style) {
    case "ponytail":
      return back(
        path(
          `M48,-100C96,-144 156,-116 ${f(152 + sway * 0.5)},-56C${f(150 + sway)},-20 ${f(132 + sway)},8 ${f(150 + sway * 1.6)},54C${f(112 + sway * 1.5)},46 ${f(92 + sway)},10 ${f(98 + sway * 0.6)},-30C100,-62 84,-72 62,-70Z`,
          { fill: shadeOf(c) }
        ),
        path(
          `M48,-100C92,-138 144,-112 ${f(141 + sway * 0.5)},-58C${f(139 + sway)},-24 ${f(120 + sway)},6 ${f(132 + sway * 1.6)},44C${f(106 + sway * 1.5)},30 ${f(92 + sway)},6 ${f(98 + sway * 0.6)},-30C100,-62 84,-72 62,-70Z`,
          { fill: c.fill }
        ),
        line(`M92,-108C120,-108 ${f(130 + sway * 0.4)},-82 ${f(124 + sway * 0.7)},-46`, c.shine, 6, { opacity: 0.5 })
      );
    case "bob":
      return back(
        path(
          `M-108,40C-146,16 -136,-66 -96,-98C-60,-126 60,-126 96,-98C136,-66 146,16 ${f(112 + sway * 0.3)},62Q92,76 80,50Q0,72 -80,50Q-92,76 ${f(-112 + sway * 0.3)},62Z`,
          { fill: deep }
        )
      );
    case "braids":
    case "locs":
    case "spaceBuns":
      return back(path("M-116,0C-130,-84 -60,-120 0,-120C60,-120 130,-84 116,0Z", { fill: deep }));
    case "boxBraids":
      return back(
        path("M-116,0C-130,-84 -60,-120 0,-120C60,-120 130,-84 116,0Z", { fill: deep }),
        line(
          [-116, -98, -80, 80, 98, 116]
            .map(
              (x, i) => `M${x},-40C${f(x * 1.12)},20 ${f(x * 1.1 + sway * 0.5)},80 ${f(x * 1.08 + sway)},${140 - (i % 2) * 12}`
            )
            .join(""),
          deep,
          15
        )
      );
    case "bigCurls":
      return back(
        path("M-116,0C-140,-94 -60,-134 0,-134C60,-134 140,-94 116,0Z", { fill: deep }),
        path(
          ([-1, 1] as const)
            .flatMap((s) => CURLS.map(([x, y, r], i) => curl([s * (x + 12) + sway * i * 0.16, y + 6], r + 5)))
            .join(""),
          { fill: deep }
        )
      );
    case "sleekPony":
      return back(
        path(
          `M-16,-116C10,-196 120,-196 ${f(150 + sway * 0.4)},-110C${f(176 + sway * 0.8)},-40 ${f(146 + sway)},30 ${f(168 + sway * 1.4)},122C${f(126 + sway * 1.3)},96 ${f(104 + sway)},20 ${f(116 + sway * 0.8)},-44C${f(118 + sway * 0.4)},-100 70,-138 26,-112Z`,
          { fill: shadeOf(c) }
        ),
        path(
          `M-16,-116C10,-190 108,-190 ${f(138 + sway * 0.4)},-108C${f(162 + sway * 0.8)},-40 ${f(134 + sway)},26 ${f(150 + sway * 1.4)},102C${f(122 + sway * 1.3)},76 ${f(104 + sway)},20 ${f(116 + sway * 0.8)},-44C${f(118 + sway * 0.4)},-100 70,-138 26,-112Z`,
          { fill: c.fill }
        ),
        line(
          `M20,-146C70,-170 ${f(122 + sway * 0.3)},-130 ${f(130 + sway * 0.7)},-60C${f(136 + sway)},-10 ${f(126 + sway)},30 ${f(136 + sway * 1.2)},70`,
          c.shine,
          7,
          { opacity: 0.45 }
        )
      );
    case "blowout":
    case "halfUp":
      return back(
        path(
          `M-112,-44C-142,10 -140,64 ${f(-142 + sway)},98Q${f(-164 + sway)},118 ${f(-176 + sway)},104Q${f(-172 + sway)},146 ${f(-128 + sway)},142Q${f(-60 + sway)},138 0,116Q${f(60 + sway)},138 ${f(128 + sway)},142Q${f(172 + sway)},146 ${f(176 + sway)},104Q${f(164 + sway)},118 ${f(142 + sway)},98C140,64 142,10 112,-44Z`,
          { fill: deep }
        )
      );
    case "durag":
      return back(
        path(
          `M70,-70C112,-60 ${f(150 + sway)},-30 ${f(160 + sway * 1.3)},40C${f(150 + sway * 1.2)},34 ${f(140 + sway)},36 ${f(132 + sway)},46C${f(128 + sway)},6 110,-20 84,-34Z`,
          { fill: SATIN.line }
        ),
        path(
          `M76,-64C130,-70 ${f(176 + sway)},-44 ${f(196 + sway * 1.5)},10C${f(186 + sway * 1.4)},8 ${f(178 + sway * 1.3)},14 ${f(172 + sway * 1.3)},24C${f(160 + sway)},-16 120,-36 84,-36Z`,
          { fill: SATIN.fill }
        )
      );
    case "longSleek":
      return back(
        path(
          `M-112,-40C-136,20 -138,80 ${f(-130 + sway)},124Q${f(-112 + sway)},152 ${f(-88 + sway)},132Q${f(-46 + sway)},112 0,116Q${f(46 + sway)},112 ${f(88 + sway)},132Q${f(112 + sway)},152 ${f(130 + sway)},124C138,80 136,20 112,-40Z`,
          { fill: deep }
        )
      );
    default:
      return null;
  }
}

export function hairInFront(style: BubblesSpikes, c: HairShade, face: number, sway: number, id: string): Node | null {
  const front = (...art: Node[]) => g({ class: "bubbles__hair" }, art);
  const shade = blend(c.fill, c.line, 0.75);
  const top = (...more: Node[]) => lit(mass(style, face), c, `${id}hair`, more);
  /** Strands combed from his hairline over the top, so the cap reads as hair and not as a hat. */
  const combed = (spread = 1) => [
    line(
      [-66, -34, 0, 34, 66]
        .map((x) => `M${f(x * 1.22)},${f(-82 + Math.abs(x) * 0.28)}Q${f(x * 1.02 * spread)},-106 ${f(x * 0.62 * spread)},-119`)
        .join(""),
      shade,
      3.6,
      { opacity: 0.38 }
    ),
    line("M-84,-80C-62,-104 -34,-112 -8,-113", c.shine, 7, { opacity: 0.5 }),
  ];
  switch (style) {
    case "pompadour":
      return front(
        top(
          path(
            "M-102,-78C-136,-104 -124,-166 -62,-168C-104,-146 -100,-112 -56,-104C0,-96 60,-104 102,-78C60,-96 -60,-98 -102,-78Z",
            { fill: shade, opacity: 0.35 }
          ),
          line(
            "M-50,-112C-6,-104 44,-112 82,-126M-64,-126C-20,-116 40,-124 88,-144M-64,-142C-20,-136 30,-142 74,-158",
            shade,
            4,
            { opacity: 0.38 }
          ),
          line("M-84,-132C-60,-154 -10,-158 30,-156", c.shine, 8, { opacity: 0.5 })
        )
      );
    case "curlyTop":
      return front(
        top(
          line(
            Array.from({ length: 8 }, (_, i) => {
              const [x, y] = ring(200 + i * 20, 104, 108);
              return `M${f(x - 9)},${f(y + 3)}a9,9 0 1 1 13,7`;
            }).join("") + [-54, -18, 18, 54].map((x) => `M${x - 6},-94a8,8 0 1 1 11,6`).join(""),
            shade,
            4,
            { opacity: 0.6 }
          ),
          line("M-86,-88q8,-14 20,-16M-42,-116q12,-8 24,-7", c.shine, 6, { opacity: 0.55 })
        )
      );
    case "highTop":
      return front(
        top(
          line("M-98,-40H-76M-101,-28H-82M98,-40H76M101,-28H82", c.shine, 3, { opacity: 0.35 }),
          line(
            [
              [-60, -164],
              [-24, -170],
              [14, -164],
              [50, -170],
              [-44, -140],
              [-4, -144],
              [34, -138],
              [68, -146],
              [-62, -116],
              [-22, -118],
              [20, -114],
              [56, -118],
            ]
              .map(([x, y]) => `M${x - 6},${y}a6,6 0 1 1 9,5`)
              .join(""),
            shade,
            3.6,
            { opacity: 0.6 }
          ),
          line("M-78,-164V-128", c.shine, 7, { opacity: 0.5 })
        )
      );
    case "afro":
      return front(
        top(
          line(
            Array.from({ length: 16 }, (_, i) => {
              const a = 196 + (i % 8) * 21;
              const r = i < 8 ? 128 : 100;
              const [x, y] = ring(a, r, r * 1.02);
              return `M${f(x - 7)},${f(y - 24)}a7,7 0 1 1 10,6`;
            }).join(""),
            shade,
            4,
            { opacity: 0.5 }
          ),
          line("M-112,-104C-92,-140 -54,-160 -16,-162", c.shine, 8, { opacity: 0.45 })
        )
      );
    case "edgar":
      return front(
        top(
          line(
            [-78, -52, -26, 0, 26, 52, 78].map((x) => `M${f(x * 0.6)},-124Q${f(x * 0.95)},-102 ${f(x * 1.06)},-76`).join(""),
            shade,
            4,
            { opacity: 0.5 }
          ),
          line([-64, -38, -12, 14, 40, 66].map((x) => `M${f(x * 0.7)},-118Q${f(x)},-98 ${f(x * 1.1)},-80`).join(""), c.shine, 3, {
            opacity: 0.3,
          }),
          line("M-72,-106C-52,-120 -28,-126 -4,-126", c.shine, 6, { opacity: 0.45 })
        )
      );
    case "durag": {
      const x = clamp(face * 0.55, -34, 34);
      return front(
        lit(mass(style, face), SATIN, `${id}hair`, [
          line(`M${f(x * 0.9)},-82Q${f(x * 0.5)},-104 0,-124`, SATIN.line, 5),
          line(
            `M${f(x + 30)},-82Q52,-98 60,-112M${f(x + 62)},-72Q84,-84 92,-96M${f(x - 30)},-82Q-52,-98 -60,-112`,
            SATIN.line,
            4,
            { opacity: 0.5 }
          ),
          line("M-90,-70C-74,-94 -50,-106 -24,-110", SATIN.shine, 9, { opacity: 0.75 }),
        ]),
        line(
          `M113,8C117,-32 ${f(x * 0.4 + 92)},-62 ${f(x * 0.4 + 86)},-67C${f(x + 44)},-87 ${f(x - 44)},-87 ${f(x * 0.4 - 86)},-67C${f(x * 0.4 - 92)},-62 -117,-32 -113,8`,
          SATIN.line,
          11
        ),
        line(
          `M113,8C117,-32 ${f(x * 0.4 + 92)},-62 ${f(x * 0.4 + 86)},-67C${f(x + 44)},-87 ${f(x - 44)},-87 ${f(x * 0.4 - 86)},-67C${f(x * 0.4 - 92)},-62 -117,-32 -113,8`,
          "#5a48c4",
          6
        )
      );
    }
    case "bigCurls":
      return front(
        ...([1, -1] as const).map((s) =>
          lit(CURLS.map(([x, y, r], i) => curl([s * (x + 4) + sway * i * 0.18, y], r * 0.82)).join(""), c, `${id}curls${s}`, [
            line(
              CURLS.map(([x, y], i) => {
                const q = s * (x + 4) + sway * i * 0.18;
                return `M${f(q - 11)},${y + 2}a11,11 0 1 1 15,9`;
              }).join(""),
              shade,
              4.5,
              { opacity: 0.55 }
            ),
            line(
              CURLS.map(([x, y], i) => `M${f(s * (x + 4) + sway * i * 0.18 - 15)},${y - 7}q5,-9 13,-10`).join(""),
              c.shine,
              4,
              { opacity: 0.5 }
            ),
          ])
        ),
        top(...combed())
      );
    case "sleekPony":
      return front(
        top(
          line(
            "M-104,-46C-84,-86 -36,-112 4,-118M-82,-80C-52,-104 -20,-114 4,-119M104,-46C88,-86 44,-112 10,-118M82,-80C56,-104 28,-114 10,-119M0,-98V-118",
            shade,
            3.8,
            { opacity: 0.45 }
          ),
          line("M-92,-66C-72,-92 -46,-106 -20,-112", c.shine, 7, { opacity: 0.55 })
        ),
        path(curl([5, -124], 14), { fill: GOLD }),
        line("M-4,-128q9,-5 18,0", "#fff3b8", 4)
      );
    case "blowout":
      return front(
        ...([1, -1] as const).map((s) =>
          lit(
            `M${s * 84},-82C${s * 124},-56 ${s * 128},0 ${f(s * 128 + sway * 0.6)},54C${f(s * 128 + sway)},86 ${f(s * 150 + sway)},104 ${f(s * 166 + sway)},94Q${f(s * 158 + sway)},130 ${f(s * 120 + sway)},122Q${f(s * 92 + sway)},110 ${f(s * 102 + sway * 0.6)},48C${s * 106},0 ${s * 104},-44 ${s * 84},-82Z`,
            c,
            `${id}lock${s}`,
            [
              line(
                `M${s * 104},-50C${s * 119},-6 ${f(s * 114 + sway * 0.6)},50 ${f(s * 122 + sway)},98`,
                s < 0 ? c.shine : c.line,
                5,
                { opacity: 0.4 }
              ),
            ]
          )
        ),
        top(...combed(0.8))
      );
    case "boxBraids":
      return front(
        ...([-1, 1] as const).flatMap((s) =>
          [2, 1, 0].map((n) => {
            const x0 = s * (90 + n * 10);
            const to = 128 - n * 14;
            const k = sway * (1 - n * 0.14);
            const d = `M${x0},${-76 + n * 12}C${s * (114 + n * 11)},-30 ${f(s * (106 + n * 13) + k * 0.4)},40 ${f(s * (104 + n * 15) + k)},${to}`;
            const ex = s * (104 + n * 15) + k;
            return g({}, [
              line(d, shadeOf(c), 15),
              line(d, c.fill, 10.5, { transform: "translate(-2 -1)" }),
              line(d, shade, 10, { "stroke-dasharray": "3 7", "stroke-linecap": "butt", opacity: 0.55 }),
              line(`M${f(ex - 6)},${to - 4}h12M${f(ex - 6)},${to + 7}h12`, n % 2 ? PINK : GOLD, 8, { "stroke-linecap": "butt" }),
            ]);
          })
        ),
        top(
          line(
            [-80, -52, -26, 26, 52, 80]
              .map((x) => `M${f(x * 1.14)},${f(-72 + Math.abs(x) * 0.24)}Q${f(x)},-102 ${f(x * 0.74)},-120`)
              .join(""),
            shade,
            4.5,
            { opacity: 0.6 }
          ),
          line("M-84,-84C-68,-102 -44,-111 -22,-113", c.shine, 6, { opacity: 0.5 })
        )
      );
    case "halfUp":
      return front(
        lit(
          curl([f(sway * 0.2) - 14, -136], 24) + curl([f(sway * 0.2) + 16, -140], 26) + curl([f(sway * 0.3) + 2, -156], 20),
          c,
          `${id}bun`,
          [
            line(`M${f(-22 + sway * 0.2)},-138a13,13 0 1 1 20,12M${f(8 + sway * 0.2)},-146a13,13 0 1 1 18,14`, shade, 4.5, {
              opacity: 0.5,
            }),
          ]
        ),
        ...([1, -1] as const).map((s) => lock(c, s, 118, sway, s > 0 ? 24 : 16, `${id}lock${s}`)),
        top(...combed(0.5)),
        line("M-26,-122L-34,-140M-10,-125L-14,-146M8,-126L8,-148M24,-124L30,-144", "#ff8cc6", 9),
        line("M-30,-121Q0,-131 30,-121", "#ff5fa2", 12)
      );
    case "waves":
      return front(
        top(
          line(
            [0, 1, 2, 3]
              .map(
                (k) =>
                  `M${-96 + k * 10},${-66 - k * 12}${Array.from({ length: 6 }, (_, i) => `q${f((16 - k * 1.7) * 0.5)},${i % 2 ? 7 : -7} ${f((192 - k * 20) / 6)},${f((i < 3 ? -1 : 1) * (9 - k))}`).join("")}`
              )
              .join(""),
            c.shine,
            3.6,
            { opacity: 0.45 }
          ),
          line("M-102,-30H-84M102,-30H84", c.shine, 3, { opacity: 0.3 })
        )
      );
    case "ponytail":
      return front(
        top(
          line(
            "M-96,-50C-70,-88 -10,-112 56,-102M-78,-74C-40,-100 10,-112 58,-106M-40,-88C0,-102 30,-106 58,-104M92,-54C84,-80 74,-92 62,-100",
            shade,
            3.8,
            { opacity: 0.42 }
          ),
          line("M-84,-80C-62,-104 -28,-113 4,-113", c.shine, 7, { opacity: 0.5 })
        ),
        path(curl([58, -100], 11) + curl([72, -90], 11) + curl([48, -110], 10), { fill: PINK }),
        line("M52,-106q8,2 16,10", "#ffb5d5", 4)
      );
    case "bun":
      return front(
        lit(curl([f(sway * 0.3), -146], 36), c, `${id}bun`, [
          line(`M${f(-20 + sway * 0.3)},-152a22,20 0 1 1 32,30M${f(-6 + sway * 0.3)},-148a9,8 0 1 1 10,12`, shade, 4.5, {
            opacity: 0.5,
          }),
          line(`M${f(-22 + sway * 0.3)},-160q8,-12 20,-13`, c.shine, 6, { opacity: 0.55 }),
        ]),
        top(...combed(0.5)),
        path(curl([-18, -117], 9) + curl([-6, -120], 10) + curl([8, -120], 10) + curl([20, -117], 9), { fill: PINK })
      );
    case "spaceBuns":
      return front(
        ...([-1, 1] as const).map((s) =>
          lit(curl([s * 72 + sway * 0.25, -124], 31), c, `${id}bun${s}`, [
            line(`M${f(s * 72 - 17 + sway * 0.25)},-128a18,17 0 1 1 27,25`, shade, 4.5, { opacity: 0.5 }),
            line(`M${f(s * 72 - 19 + sway * 0.25)},-136q7,-10 17,-11`, c.shine, 6, { opacity: 0.55 }),
          ])
        ),
        top(
          line(
            "M-96,-46C-92,-76 -84,-92 -72,-102M-60,-74C-64,-88 -68,-96 -72,-102M-22,-92C-44,-96 -60,-100 -70,-104M96,-46C92,-76 84,-92 72,-102M60,-74C64,-88 68,-96 72,-102M22,-92C44,-96 60,-100 70,-104",
            shade,
            3.8,
            { opacity: 0.45 }
          )
        ),
        ...([-1, 1] as const).flatMap((s) => [
          line(`M${s * 56},-104Q${s * 70},-94 ${s * 88},-98`, "#5fd0ff", 8),
          line(`M${s * 106},-44C${s * 116},-20 ${s * 113},4 ${f(s * 118 + sway * 0.3)},24`, c.fill, 9),
        ])
      );
    case "bob":
      return front(
        lock(c, 1, 60, sway * 0.5, 24, `${id}lockr`),
        lock(c, -1, 60, sway * 0.5, 16, `${id}lockl`),
        top(...combed()),
        line("M62,-88L86,-72", GOLD, 10),
        line("M66,-89L74,-84", "#fff3b8", 3.5)
      );
    case "braids":
      return front(
        ...([-1, 1] as const).map((side) => {
          const at = (i: number) => [side * 117 + sway * i * 0.16, -22 + i * 20] as const;
          return g({}, [
            lit(Array.from({ length: 7 }, (_, i) => curl(at(i), 17 - i * 0.9)).join(""), c, `${id}braid${side}`, [
              line(
                Array.from({ length: 6 }, (_, i) => {
                  const [x, y] = at(i);
                  return `M${f(x - 14)},${f(y + 2)}Q${f(x)},${f(y + 17)} ${f(x + 14)},${f(y + 4)}`;
                }).join(""),
                shade,
                4,
                { opacity: 0.7 }
              ),
            ]),
            path(
              `M${f(at(6)[0] - 9)},${f(at(6)[1] + 8)}Q${f(at(6)[0] - 13 + sway * 0.1)},${f(at(6)[1] + 24)} ${f(at(6)[0] + sway * 0.1)},${f(at(6)[1] + 34)}Q${f(at(6)[0] + 13 + sway * 0.1)},${f(at(6)[1] + 24)} ${f(at(6)[0] + 9)},${f(at(6)[1] + 8)}Z`,
              { fill: shadeOf(c) }
            ),
            line(`M${f(at(6)[0] - 8)},${f(at(6)[1] + 9)}H${f(at(6)[0] + 8)}`, PINK, 9),
          ]);
        }),
        top(...combed())
      );
    case "locs":
      return front(
        ...([-1, 1] as const).flatMap((side) =>
          [2, 1, 0].map((n) => {
            const x = side * (98 + n * 11);
            const to = 104 - n * 24;
            const drift = (k: number) => sway * k * (0.5 + n * 0.2);
            const d = `M${x},-${70 - n * 12}C${f(side * (112 + n * 11))},-30 ${f(side * (110 + n * 10) + drift(0.4))},10 ${f(side * (108 + n * 13) + drift(1))},${to}`;
            return g({}, [
              line(d, shadeOf(c), 17),
              line(d, c.fill, 12, { transform: "translate(-2 -1)" }),
              line(d, shade, 11, { "stroke-dasharray": "2.5 9", "stroke-linecap": "butt", opacity: 0.45 }),
              ...(n === 1
                ? [line(`M${f(side * (110 + n * 12) + drift(0.8) - 8)},${to - 16}h16`, GOLD, 8, { "stroke-linecap": "butt" })]
                : []),
            ]);
          })
        ),
        top(
          line(
            [-74, -44, -16, 16, 44, 74]
              .map((x) => `M${f(x * 1.2)},${f(-76 + Math.abs(x) * 0.34)}Q${f(x * 1.02)},-104 ${f(x * 0.7)},-121`)
              .join(""),
            shade,
            5,
            { opacity: 0.55 }
          ),
          line("M-84,-84C-68,-102 -44,-111 -22,-113", c.shine, 6, { opacity: 0.5 })
        )
      );
    case "longSleek":
      return front(lock(c, 1, 128, sway, 26, `${id}lockr`), lock(c, -1, 128, sway, 18, `${id}lockl`), top(...combed()));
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
