// biome-ignore-all lint/suspicious/useIterableCallbackReturn: copied as it is from the app
import type { BUBBLES_CLOTHES, BubblesOutfit } from "../look";
import { clamp, DROP, f, f2, g, line, mix, type Node, path, SPARK, STAR } from "./node";
import { SPORT_ART, type Spots, sportArt } from "./sports";

/**
 * Whole outfits (2 January 2027). Each is cloth wrapped round his round body: one neckline that turns with
 * him, a light side and a shaded side like his own skin, details that slide round as he turns, and sleeves on
 * his arms. Drawn in his own numbers, so they stretch and squash with him.
 */
export type Outfit = BubblesOutfit;

export type Sleeve = {
  fill: string;
  shade: string /** How far down the arm: 0.3 is a short sleeve, 0.55 a long one. */;
  to: number;
  cuff?: string;
};
type Cloth = { fill: string; shade: string; neck?: [color: string, width: number]; sleeve?: Sleeve; lat?: number; dip?: number };
export const CLOTH: Readonly<Record<Outfit, Cloth>> = {
  hoodie: {
    fill: "#7b6cf0",
    shade: "#5b4bd0",
    neck: ["#9c90fb", 20],
    sleeve: { fill: "#7b6cf0", shade: "#5b4bd0", to: 0.55, cuff: "#9c90fb" },
  },
  jersey: {
    fill: "#e5344b",
    shade: "#b91f38",
    neck: ["#ffffff", 9],
    sleeve: { fill: "#ffffff", shade: "#d9dfe9", to: 0.34, cuff: "#e5344b" },
  },
  varsity: {
    fill: "#1f3f8f",
    shade: "#152c68",
    neck: ["#ffd23f", 11],
    sleeve: { fill: "#fff4dc", shade: "#dfc99a", to: 0.55, cuff: "#ffd23f" },
  },
  tuxedo: { fill: "#262a3a", shade: "#171a26", sleeve: { fill: "#262a3a", shade: "#171a26", to: 0.53, cuff: "#ffffff" } },
  diver: {
    fill: "#20303f",
    shade: "#131e29",
    neck: ["#18c3c9", 12],
    sleeve: { fill: "#20303f", shade: "#131e29", to: 0.55, cuff: "#18c3c9" },
  },
  astronaut: {
    fill: "#f6f8fc",
    shade: "#c6d0e0",
    neck: ["#9fb0c8", 17],
    sleeve: { fill: "#f6f8fc", shade: "#c6d0e0", to: 0.55, cuff: "#ff7a3d" },
  },
  hero: {
    fill: "#2468e5",
    shade: "#184bb0",
    neck: ["#e5293f", 15],
    sleeve: { fill: "#2468e5", shade: "#184bb0", to: 0.52, cuff: "#e5293f" },
  },
  raincoat: {
    fill: "#1fb598",
    shade: "#128770",
    neck: ["#5fdcc4", 17],
    sleeve: { fill: "#1fb598", shade: "#128770", to: 0.53, cuff: "#5fdcc4" },
  },
  hawaiian: { fill: "#19a7c9", shade: "#0f7f9c", sleeve: { fill: "#19a7c9", shade: "#0f7f9c", to: 0.36 } },
  puffer: {
    fill: "#f0475a",
    shade: "#c22a42",
    neck: ["#fff6ea", 27],
    sleeve: { fill: "#f0475a", shade: "#c22a42", to: 0.54, cuff: "#fff6ea" },
  },
  pajamas: {
    fill: "#bfe0ff",
    shade: "#8fbdea",
    neck: ["#ffffff", 9],
    sleeve: { fill: "#bfe0ff", shade: "#8fbdea", to: 0.52, cuff: "#ffffff" },
  },
  karate: { fill: "#ffffff", shade: "#cfd8e6", sleeve: { fill: "#ffffff", shade: "#cfd8e6", to: 0.46 } },
  overalls: {
    fill: "#f7f2e6",
    shade: "#d8cdb2",
    neck: ["#e5344b", 8],
    sleeve: { fill: "#f7f2e6", shade: "#d8cdb2", to: 0.34, cuff: "#e5344b" },
  },
  chef: {
    fill: "#ffffff",
    shade: "#d3dbe6",
    neck: ["#e5344b", 15],
    sleeve: { fill: "#ffffff", shade: "#d3dbe6", to: 0.52, cuff: "#e9eef5" },
  },
  football: {
    fill: "#1a86dd",
    shade: "#0f62ab",
    neck: ["#ffd23f", 10],
    sleeve: { fill: "#1a86dd", shade: "#0f62ab", to: 0.36, cuff: "#ffd23f" },
  },
  business: { fill: "#2f4a7c", shade: "#1f335a", sleeve: { fill: "#2f4a7c", shade: "#1f335a", to: 0.53, cuff: "#dcecff" } },
  businessLady: { fill: "#e07a95", shade: "#b9587a", sleeve: { fill: "#e07a95", shade: "#b9587a", to: 0.5, cuff: "#fff6ea" } },
  cowboy: {
    fill: "#3f78c4",
    shade: "#2b579a",
    neck: ["#e5293f", 19],
    sleeve: { fill: "#3f78c4", shade: "#2b579a", to: 0.53, cuff: "#8a4f1d" },
  },
  champ: { fill: "#8e2bd9", shade: "#6a18ab", sleeve: { fill: "#8e2bd9", shade: "#6a18ab", to: 0.5, cuff: "#ffd23f" } },
};

/** What an outfit needs to know of his body right now (draw.ts works it out). */
export type Frame = {
  CX: number;
  CY: number;
  RX: number;
  RY: number;
  yaw: number;
  front: boolean;
  cape: number;
  outline: string /** The shaded colour of his skin, for the soft shadow cloth throws on it. */;
  skin?: string;
  at: (lon: number, lat: number) => { x: number; y: number; kx: number; ky: number; front: boolean };
  url: (name: string) => string;
};

function neckline(b: Frame, cloth: Cloth) {
  const lat = cloth.lat ?? -0.14;
  const l = b.at(-1.3, lat);
  const r = b.at(1.3, lat);
  const c = b.at(0, lat - (cloth.dip ?? 0.52));
  const low = b.front ? c.y : l.y - 6;
  const lx = Math.min(l.x, r.x, b.CX - b.RX * 0.95);
  const rx = Math.max(l.x, r.x, b.CX + b.RX * 0.95);
  const cx = b.front ? c.x : b.CX;
  return {
    d: `M${f(lx - 14)},${f(l.y - 6)}L${f(lx)},${f(l.y)}Q${f(cx)},${f(low * 2 - l.y)} ${f(rx)},${f(r.y)}L${f(rx + 14)},${f(r.y - 6)}`,
    lx,
    rx,
    y: l.y,
    x: cx,
    low: (low + (low * 2 - l.y)) / 2 - (low - l.y) / 2,
  };
}
const dots = (list: readonly (readonly [number, number])[], r: number) =>
  list.map(([x, y]) => `M${f(x - r)},${f(y)}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`).join("");

/** The shape the cloth is cut to, for the picture's defs. */
export function clothClip(outfit: Outfit, b: Frame, id: string): Node {
  const n = neckline(b, CLOTH[outfit]);
  return ["clipPath", { id }, [path(`${n.d}V380H${f(n.lx - 40)}Z`, {})]];
}

/** The outfit on his body: over his skin, under his face. */
export function outfitNode(outfit: Outfit, b: Frame): Node {
  const cloth = CLOTH[outfit];
  const n = neckline(b, cloth);
  const { at, yaw } = b;
  /** A spot on his front, as a group that slides round and narrows as he turns. */
  const on = (lon: number, lat: number, children: readonly Node[], k = 1): Node => {
    const o = at(lon, lat);
    return g(
      {
        transform: `translate(${f(o.x)} ${f(o.y)}) scale(${f2(Math.max(0.06, o.kx) * k)} ${f2(k)})`,
        opacity: o.front && o.kx > 0.08 ? 1 : 0,
      },
      children
    );
  };
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const seam = (lon: number, from: number, to: number, color: string, width: number, more = {}): Node => {
    const a = at(lon, from);
    const z = at(lon, to);
    const m = at(lon, (from + to) / 2);
    return line(`M${f(a.x)},${f(a.y)}Q${f(m.x)},${f(m.y)} ${f(z.x)},${f(z.y)}`, color, width, {
      opacity: a.front ? 1 : 0,
      ...more,
    });
  };
  const hoop = (lat: number, color: string, width: number, sag = 0.3): Node => {
    const l = at(-1.4, lat);
    const r = at(1.4, lat);
    const c = at(0, lat - sag);
    return line(`M${f(l.x - 20)},${f(l.y)}Q${f(c.x)},${f(c.y * 2 - l.y)} ${f(r.x + 20)},${f(r.y)}`, color, width);
  };
  /** A stripe straight down the cloth, sliding round as he turns. */
  const stripe = (lon: number, color: string, width: number): Node => {
    const a = at(lon, -0.5);
    return line(`M${f(a.x)},${f(b.CY + b.RY * 0.1)}V${f(b.CY + b.RY + 6)}`, color, f(width * clamp(a.kx + 0.2, 0.2, 1)), {
      opacity: a.front ? 1 : 0,
    });
  };
  const art: Node[] = [];
  const mid = -0.66;
  if (outfit === "hoodie") {
    art.push(
      on(0, -1.08, [
        path("M-40,-8Q0,-18 40,-8L52,30H-52Z", { fill: "#5142c2" }),
        line("M-40,-7L-51,18M40,-7L51,18", "#9c90fb", 4),
      ])
    );
  }
  if (outfit === "jersey") {
    art.push(stripe(-0.8, "#fff", 9), stripe(0.8, "#fff", 9));
    art.push(
      on(0, -0.9, [line("M0,-3C-12,-3 -13,-19 0,-19C13,-19 12,-3 0,-3C-15,-3 -16,17 0,17C16,17 15,-3 0,-3Z", "#fff", 8)], 0.84)
    );
  }
  if (outfit === "varsity") {
    art.push(stripe(0.02, "#ffd23f", 3.5));
    art.push(on(-0.66, -0.66, [line("M-14,-12L-8,12L0,-4L8,12L14,-12", "#ffd23f", 8)], 0.9));
    art.push(
      on(0.22, -0.86, [
        path(
          dots(
            [
              [0, 0],
              [0, 22],
            ],
            5
          ),
          { fill: "#ffd23f" }
        ),
      ]),
      hoop(-1.2, "#ffd23f", 7),
      hoop(-1.3, "#fff", 4)
    );
  }
  if (outfit === "tuxedo") {
    art.push(
      on(0, mid, [
        path("M-36,-34L0,46L36,-34Z", { fill: "#fff" }),
        path("M-36,-34L-58,-30L-50,-4L-58,2L-2,52ZM36,-34L58,-30L50,-4L58,2L2,52Z", { fill: "#3a4058" }),
        path(
          dots(
            [
              [0, 20],
              [0, 34],
            ],
            3
          ),
          { fill: "#262a3a" }
        ),
      ])
    );
  }
  if (outfit === "diver") {
    art.push(stripe(0, "#18c3c9", 5), stripe(-0.72, "#ffd23f", 12), stripe(0.72, "#ffd23f", 12));
    art.push(on(0.05, -0.72, [["rect", { x: -5, y: -3, width: 10, height: 15, rx: 4, fill: "#fff" }]]));
  }
  if (outfit === "astronaut") {
    art.push(
      on(0, -0.98, [
        ["rect", { x: -33, y: -17, width: 66, height: 34, rx: 9, fill: "#5d6f8c" }],
        path(dots([[-19, -5]], 6), { fill: "#ff5f5f" }),
        path(dots([[-2, -5]], 6), { fill: "#ffd23f" }),
        path(dots([[15, -5]], 6), { fill: "#54e08a" }),
        line("M-21,8H19", "#c9f2ff", 4),
      ])
    );
    art.push(
      on(-0.86, -0.6, [["circle", { r: 12, fill: "#2468e5" }], path(DROP, { fill: "#fff", transform: "scale(.75)" })]),
      stripe(0.8, "#ff7a3d", 8)
    );
  }
  if (outfit === "hero") {
    art.push(
      on(
        0,
        -0.9,
        [
          path("M-36,-22H36L44,-6L0,32L-44,-6Z", {
            fill: "#ffd23f",
            stroke: "#e5293f",
            "stroke-width": 6,
            "stroke-linejoin": "round",
          }),
          path(DROP, { fill: "#2468e5", transform: "translate(0 -2) scale(1.35)" }),
        ],
        0.86
      )
    );
  }
  if (outfit === "raincoat") {
    art.push(
      stripe(0, "#128770", 4),
      on(0.17, -0.8, [
        path(
          dots(
            [
              [0, 0],
              [0, 20],
              [0, 38],
            ],
            6
          ),
          { fill: "#fff" }
        ),
      ]),
      on(-0.62, -0.98, [
        path("M-20,-8H20V10Q20,18 12,18H-12Q-20,18 -20,10Z", { fill: "#128770" }),
        line("M-20,-8H20", "#5fdcc4", 7),
      ])
    );
  }
  if (outfit === "hawaiian") {
    const bloom = (lon: number, lat: number, color: string, k: number) =>
      on(
        lon,
        lat,
        [
          path(
            [0, 72, 144, 216, 288]
              .map((a) => {
                const r = (a * Math.PI) / 180;
                return dots([[Math.sin(r) * 9, -Math.cos(r) * 9]], 7.5);
              })
              .join(""),
            { fill: color }
          ),
          ["circle", { r: 5, fill: "#ffe15a" }],
        ],
        k
      );
    art.push(
      on(-0.28, -0.96, [path("M0,0Q16,-22 30,-12Q16,6 0,0Z", { fill: "#7be495" })]),
      on(0.72, -0.62, [path("M0,0Q-18,-16 -28,-4Q-12,10 0,0Z", { fill: "#7be495" })])
    );
    art.push(
      bloom(-0.92, -0.5, "#ff7fb6", 1),
      bloom(-0.42, -1, "#fff", 0.95),
      bloom(0.42, -0.92, "#ff8a3d", 1),
      bloom(0.98, -0.62, "#fff", 0.9),
      bloom(1.1, -0.32, "#ff7fb6", 0.9)
    );
    art.push(
      stripe(0, "#0f7f9c", 4),
      on(0, mid, [path("M-4,8L-44,-34L-56,-12L-26,8ZM4,8L44,-34L56,-12L26,8Z", { fill: "#54cbe4" })])
    );
  }
  if (outfit === "puffer") {
    art.push(
      hoop(-0.62, cloth.shade, 6),
      hoop(-0.92, cloth.shade, 6),
      hoop(-1.2, cloth.shade, 6),
      stripe(0, "#fff6ea", 5),
      on(0.02, -0.82, [["rect", { x: -5, y: -4, width: 10, height: 16, rx: 4, fill: "#ffd23f" }]])
    );
  }
  if (outfit === "pajamas") {
    for (const lon of [-1.25, -0.85, -0.5, -0.17, 0.17, 0.5, 0.85, 1.25]) art.push(stripe(lon, "#e6f3ff", 8));
    art.push(
      on(0, -0.84, [
        path(
          dots(
            [
              [0, 0],
              [0, 20],
            ],
            5
          ),
          { fill: "#5b8def" }
        ),
      ]),
      on(-0.62, -0.84, [path(SPARK, { fill: "#ffd23f", transform: "scale(13)" })])
    );
  }
  if (outfit === "karate") {
    art.push(
      on(0, mid, [
        path("M-46,-40L14,40L2,54L-64,-30Z", { fill: "#e6ecf5" }),
        path("M46,-40L-30,52L-10,58L64,-30Z", { fill: "#eef2f9", stroke: "#cfd8e6", "stroke-width": 3 }),
      ]),
      hoop(-1.02, "#23283a", 17),
      on(0, -1.22, [
        path("M-5,-2L-26,26L-14,32L2,4L18,32L29,25L7,-3Z", { fill: "#23283a" }),
        ["rect", { x: -11, y: -11, width: 22, height: 20, rx: 6, fill: "#343b54" }],
      ])
    );
  }
  if (outfit === "overalls") {
    for (const lat of [-0.28, -0.5]) art.push(hoop(lat, "#e5344b", 6, 0.34));
    const l = at(-0.5, -0.86);
    const r = at(0.5, -0.86);
    const side = at(1.4, -0.9);
    art.push(seam(-0.66, -0.2, -0.95, "#3566b8", 15), seam(0.66, -0.2, -0.95, "#3566b8", 15));
    art.push(
      path(
        `M${f(l.x)},${f(l.y)}Q${f((l.x + r.x) / 2)},${f(l.y + 9)} ${f(r.x)},${f(r.y)}L${f(r.x + 12)},${f(r.y + 20)}L${f(side.x + 40)},${f(side.y - 4)}V380H20V${f(side.y - 4)}L${f(l.x - 12)},${f(l.y + 20)}Z`,
        { fill: "#3f78d6", stroke: "#2a56a3", "stroke-width": 4 }
      )
    );
    art.push(
      on(-0.52, -0.86, [["circle", { r: 7, fill: "#ffd23f" }]]),
      on(0.52, -0.86, [["circle", { r: 7, fill: "#ffd23f" }]]),
      on(0, -1.14, [
        path("M-22,-10H22V8Q22,16 14,16H-14Q-22,16 -22,8Z", { fill: "#2f62b8" }),
        line("M-22,-10H22", "#ffd23f", 3, { "stroke-dasharray": "5 6" }),
      ])
    );
  }
  if (outfit === "chef") {
    art.push(
      stripe(0.42, "#d3dbe6", 4),
      on(0, -0.96, [
        path(
          dots(
            [
              [-17, -8],
              [17, -8],
              [-17, 12],
              [17, 12],
            ],
            5
          ),
          { fill: "#3a4258" }
        ),
      ]),
      on(0, mid, [path("M0,2L-16,28L-3,26L0,10L4,26L17,27Z", { fill: "#c31f36" })])
    );
  }
  if (outfit === "football") {
    // 64, for the glass a day that started it all: ounces.
    const digits = "M-9,-17C-20,-21 -31,-9 -31,5C-31,23 -9,23 -9,7C-9,-6 -27,-6 -30,6M26,20V-19L6,8H33";
    art.push(
      stripe(-0.95, "#ffd23f", 8),
      stripe(0.95, "#ffd23f", 8),
      on(0, -1, [line(digits, "#0a3f75", 15), line(digits, "#ffd23f", 8.5)], 0.66)
    );
  }
  if (outfit === "business") {
    // A blazer worn open at the neck: smart, no tie.
    art.push(
      stripe(0.02, cloth.shade, 4),
      on(0, mid, [
        path("M-38,-36L0,40L38,-36Z", { fill: "#dcecff" }),
        path("M-38,-38L-22,-46L-2,-12L-20,4ZM38,-38L22,-46L2,-12L20,4Z", {
          fill: "#fff",
          stroke: "#b9d2ee",
          "stroke-width": 3,
          "stroke-linejoin": "round",
        }),
        path("M-38,-38L-64,-32L-56,-6L-64,0L-2,52ZM38,-38L64,-32L56,-6L64,0L2,52Z", { fill: "#3e5e98" }),
      ])
    );
    art.push(
      on(0.1, -1.24, [path(dots([[0, 0]], 5.5), { fill: "#ffd23f" })]),
      on(-0.86, -0.74, [path("M-15,2L-9,-14L-2,-2L5,-15L14,2Z", { fill: "#ffb13d" }), line("M-17,3H16", "#1f335a", 5)])
    );
  }
  if (outfit === "businessLady") {
    // A fitted blazer over a silk blouse with a soft bow, a thin belt, and pearls.
    art.push(
      on(0, mid, [
        path("M-36,-36L0,42L36,-36Z", { fill: "#fff6ea" }),
        path("M-36,-38C-62,-34 -66,-14 -52,-2L-2,52ZM36,-38C62,-34 66,-14 52,-2L2,52Z", { fill: "#f094ab" }),
      ]),
      hoop(-1.14, "#6b2a45", 11, 0.16),
      on(0, -1.25, [
        ["rect", { x: -12, y: -9, width: 24, height: 18, rx: 5, fill: "none", stroke: "#ffd23f", "stroke-width": 5 }],
      ])
    );
    art.push(
      on(-0.84, -0.7, [
        path(
          [0, 72, 144, 216, 288]
            .map((a) => dots([[Math.sin((a * Math.PI) / 180) * 8, -Math.cos((a * Math.PI) / 180) * 8]], 6.5))
            .join(""),
          { fill: "#ffd23f" }
        ),
        ["circle", { r: 4.5, fill: "#fff" }],
      ])
    );
  }
  if (outfit === "cowboy") {
    art.push(
      stripe(-1.02, "#7a4620", 62),
      stripe(1.02, "#7a4620", 62),
      stripe(0, "#2b579a", 4),
      on(0, -0.86, [
        path(
          dots(
            [
              [0, 0],
              [0, 22],
            ],
            5
          ),
          { fill: "#fff" }
        ),
      ]),
      on(-0.72, -0.84, [
        path(STAR, {
          fill: "#ffd23f",
          stroke: "#c98a00",
          "stroke-width": 0.18,
          "stroke-linejoin": "round",
          transform: "scale(16)",
        }),
      ])
    );
  }
  if (outfit === "champ") {
    art.push(
      on(0, mid, [
        path("M-46,-40L10,36L0,60L-66,-28Z", { fill: "#ffd23f" }),
        path("M46,-40L-10,36L0,60L66,-28Z", { fill: "#f0b81e" }),
      ]),
      hoop(-0.98, "#3b2413", 25, 0.2),
      hoop(-0.98, "#6b431f", 4, 0.2)
    );
    art.push(
      on(0, -1.1, [
        path("M-38,-17Q0,-29 38,-17L44,0L38,17Q0,29 -38,17L-44,0Z", {
          fill: "#ffd23f",
          stroke: "#c98a00",
          "stroke-width": 4.5,
          "stroke-linejoin": "round",
        }),
        ["circle", { r: 14, fill: "#fff3b8" }],
        path(STAR, { fill: "#e99a00", transform: "scale(11)" }),
        path(
          dots(
            [
              [-29, 0],
              [29, 0],
            ],
            4.5
          ),
          { fill: "#e5344b" }
        ),
      ]),
      on(-0.86, -1.08, [["circle", { r: 11, fill: "#ffd23f", stroke: "#c98a00", "stroke-width": 3.5 }]]),
      on(0.86, -1.08, [["circle", { r: 11, fill: "#ffd23f", stroke: "#c98a00", "stroke-width": 3.5 }]])
    );
  }
  return g({ class: "bubbles__outfit", "data-outfit": outfit }, [
    g({ "clip-path": b.url("b") }, [
      // Cloth on skin: the collar throws a soft shadow up his neck, so it sits on him.
      ...(b.skin
        ? [
            line(n.d, b.skin, (cloth.neck?.[1] ?? 2) + 18, { opacity: 0.35 }),
            line(n.d, b.skin, (cloth.neck?.[1] ?? 2) + 9, { opacity: 0.45 }),
          ]
        : []),
      g({ "clip-path": b.url("cloth") }, [
        ["rect", { x: 0, y: 120, width: 400, height: 260, fill: cloth.shade }],
        path(b.outline, { fill: cloth.fill, transform: "translate(-13 -11)" }),
        ...art,
      ]),
      ...(cloth.neck ? [line(n.d, cloth.neck[0], cloth.neck[1])] : []),
      ...(outfit === "hoodie"
        ? [
            g({ opacity: b.front ? 1 : 0 }, [
              line(`M${f(n.x - 17)},${f(n.low - 4)}l-2,${f(25)}M${f(n.x + 17)},${f(n.low - 4)}l2,20`, "#fff", 5),
            ]),
          ]
        : []),
      ...(outfit === "cowboy"
        ? [
            g({ opacity: b.front ? 1 : 0 }, [
              path(
                `M${f(n.x - 44)},${f(n.low - 8)}Q${f(n.x)},${f(n.low + 6)} ${f(n.x + 44)},${f(n.low - 8)}L${f(n.x + b.cape * 0.3)},${f(n.low + 42)}Z`,
                { fill: "#e5293f", stroke: "#e5293f", "stroke-width": 6, "stroke-linejoin": "round" }
              ),
              path(
                dots(
                  [
                    [n.x - 14, n.low + 7],
                    [n.x + 14, n.low + 7],
                    [n.x, n.low + 22],
                  ],
                  3.6
                ),
                { fill: "#fff" }
              ),
            ]),
          ]
        : []),
      ...(outfit === "businessLady"
        ? [
            g(
              {
                opacity: b.front ? 1 : 0,
                transform: `translate(${f(n.x)} ${f(n.low + 2)}) scale(${f2(Math.max(0.1, Math.cos(yaw)))} 1)`,
              },
              [
                path("M-4,2L-17,36L-5,31L2,6ZM4,2L19,33L7,31L-2,6Z", { fill: "#f5e3cc" }),
                path("M0,0C-10,-18 -34,-16 -32,0C-32,14 -10,14 0,0C10,-18 34,-16 32,0C32,14 10,14 0,0Z", {
                  fill: "#fff6ea",
                  stroke: "#e8cfae",
                  "stroke-width": 3,
                }),
                ["circle", { r: 7, fill: "#f5e3cc" }],
              ]
            ),
            path(
              Array.from({ length: 15 }, (_, i) => {
                const o = at(mix(-1.35, 1.35, i / 14), -0.12 - 0.4 * Math.sin((i / 14) * Math.PI));
                return dots([[o.x, o.y]], 5.4);
              }).join(""),
              { fill: "#fffaf0", stroke: "#e3d3bb", "stroke-width": 2, opacity: b.front ? 1 : 0 }
            ),
          ]
        : []),
      ...(outfit === "tuxedo"
        ? [
            g(
              {
                opacity: b.front ? 1 : 0,
                transform: `translate(${f(n.x)} ${f(n.low + 1)}) scale(${f2(Math.max(0.1, Math.cos(yaw)))} 1)`,
              },
              [
                path("M0,0L-25,-13Q-31,0 -25,13ZM0,0L25,-13Q31,0 25,13Z", {
                  fill: "#e5293f",
                  stroke: "#e5293f",
                  "stroke-width": 4,
                  "stroke-linejoin": "round",
                }),
                ["rect", { x: -6, y: -8, width: 12, height: 16, rx: 5, fill: "#a81329" }],
              ]
            ),
          ]
        : []),
    ]),
  ]);
}

/** What hangs behind him: the hero's cape, and a hood. */
export function outfitBehind(outfit: Outfit, b: Frame): Node | null {
  const { CX, CY, RX, RY, yaw, cape } = b;
  const w = clamp(cape, -40, 40);
  if (outfit === "hero") {
    const y = CY + RY * 0.1;
    const x = CX - yaw * 20;
    return path(
      `M${f(x - RX * 0.9)},${f(y)}C${f(x - RX * 1.25 + w * 0.4)},${f(y + 50)} ${f(x - RX * 1.3 + w)},${f(y + 84)} ${f(x - RX * 1.24 + w * 1.3)},${f(y + 118)}Q${f(x - RX * 0.7 + w * 1.2)},${f(y + 96)} ${f(x - RX * 0.4 + w * 1.2)},${f(y + 124)}Q${f(x + w * 1.2)},${f(y + 100)} ${f(x + RX * 0.4 + w * 1.2)},${f(y + 124)}Q${f(x + RX * 0.7 + w * 1.2)},${f(y + 96)} ${f(x + RX * 1.24 + w * 1.3)},${f(y + 118)}C${f(x + RX * 1.3 + w)},${f(y + 84)} ${f(x + RX * 1.25 + w * 0.4)},${f(y + 50)} ${f(x + RX * 0.9)},${f(y)}Z`,
      { class: "bubbles__cape", fill: "#d21f36", stroke: "#d21f36", "stroke-width": 8, "stroke-linejoin": "round" }
    );
  }
  return null;
}

/** What goes over his whole head: the astronaut's bowl. A fish in a fishbowl, in space. */
export function outfitOver(outfit: Outfit, b: Frame): Node | null {
  if (outfit !== "astronaut") return null;
  const { CX, CY, RX, RY } = b;
  const r = RX * 1.13;
  const top = CY - RY * 1.3;
  const low = CY + RY * 0.2;
  const bowl = `M${f(CX - RX * 0.98)},${f(low)}C${f(CX - r * 1.2)},${f(CY - RY * 0.5)} ${f(CX - r * 0.72)},${f(top)} ${CX},${f(top)}C${f(CX + r * 0.72)},${f(top)} ${f(CX + r * 1.2)},${f(CY - RY * 0.5)} ${f(CX + RX * 0.98)},${f(low)}`;
  return g({ class: "bubbles__helmet" }, [
    path(bowl, { fill: "#d8f3ff", "fill-opacity": 0.13, stroke: "#eaf8ff", "stroke-width": 7, "stroke-linecap": "round" }),
    line(
      `M${f(CX - r * 0.84)},${f(CY - RY * 0.52)}Q${f(CX - r * 0.7)},${f(CY - RY * 0.92)} ${f(CX - r * 0.38)},${f(CY - RY * 1.08)}M${f(CX - r * 0.89)},${f(CY - RY * 0.3)}v6`,
      "#fff",
      9,
      { opacity: 0.9 }
    ),
  ]);
}

/* ---------------------------------------------------------------------- accessories */
export type Wear = (typeof BUBBLES_CLOTHES)[number];

/** A boxing glove on his hand: it swallows the whole fin, fingers and all, and its laced cuff closes round his wrist. */
export const gloveNode = (x: number, y: number, c: number, s: number, side: 1 | -1): Node =>
  g(
    {
      class: "bubbles__glove",
      transform: `translate(${f(x)} ${f(y)}) rotate(${f((Math.atan2(s, c) * 180) / Math.PI)}) scale(1 ${side})`,
    },
    [
      path("M-10,-25C4,-37 41,-34 43,-3C45,24 17,34 -10,24Z", { fill: "#e5293f" }),
      path("M-10,24C17,34 45,24 43,-3C37,13 14,20 -10,11Z", { fill: "#b81a30" }),
      path("M-5,-21C-9,-40 15,-46 22,-31C26,-20 14,-13 2,-14Z", { fill: "#f4475b", stroke: "#b81a30", "stroke-width": 3 }),
      line("M17,4Q27,3 33,-5", "#ff9aa6", 5.5),
      path("M-33,-22Q-20,-27 -7,-26Q-2,0 -7,25Q-20,26 -33,22Q-29,0 -33,-22Z", { fill: "#fff" }),
      path("M-33,22Q-20,26 -7,25Q-5,17 -4.5,9Q-18,13 -31,9Z", { fill: "#cfd8e6" }),
      line("M-24,-10L-14,-3M-14,-10L-24,-3", "#e5293f", 3.6),
    ]
  );
/** A watch round his wrist: the strap goes all the way round and bends with it. */
export const watchNode = (x: number, y: number, c: number, s: number): Node =>
  g({ class: "bubbles__watch", transform: `translate(${f(x)} ${f(y)}) rotate(${f((Math.atan2(s, c) * 180) / Math.PI)})` }, [
    path("M-8,-22Q0,-24.5 8,-22Q13,0 8,22Q0,24.5 -8,22Q-3,0 -8,-22Z", { fill: "#23304a" }),
    path("M-8,22Q0,24.5 8,22Q10.5,15 10.8,8L-5,8Q-5.6,15 -8,22Z", { fill: "#121a2b" }),
    ["circle", { cx: 3, r: 14, fill: "#ffd23f" }],
    ["circle", { cx: 3, r: 10, fill: "#fff" }],
    line("M3,-6V0L8,2.5", "#23304a", 2.8),
  ]);
const SHOE: readonly Node[] = [
  path("M-17,-12H8Q12,-4 26,-1Q38,3 37,13H-20Q-23,0 -17,-12Z", { fill: "#2468e5" }),
  path("M-21,10H38Q41,23 31,23H-15Q-23,23 -21,10Z", { fill: "#fff" }),
  path("M24,-2Q38,3 37,11H22Q20,4 24,-2Z", { fill: "#dfe9fb" }),
  line("M2,-9L9,-4M-4,-4L4,2", "#fff", 4),
];
/** Sneakers peeping out from under him. */
export function sneakersNode(b: Frame, lift: number): Node {
  const y = b.CY + b.RY - 1;
  const turn = clamp(b.yaw, -0.6, 0.6);
  const shoe = (x: number, dy: number, s: 1 | -1) => g({ transform: `translate(${f(x)} ${f(y + dy)}) scale(${s} 1)` }, SHOE);
  return g({ class: "bubbles__sneakers" }, [
    shoe(b.CX - 38 + turn * 30, -Math.max(0, lift), turn < 0.25 ? -1 : 1),
    shoe(b.CX + 38 + turn * 30, -Math.max(0, -lift), turn < -0.55 ? -1 : 1),
  ]);
}
/** A gold one, iced: for showing off two at once. */
export const goldWatchNode = (x: number, y: number, c: number, s: number, k: number): Node =>
  g(
    {
      class: "bubbles__watch",
      transform: `translate(${f(x)} ${f(y)}) rotate(${f((Math.atan2(s, c) * 180) / Math.PI)}) scale(${f2(k)})`,
    },
    [
      path("M-9,-22Q0,-25 9,-22Q14,0 9,22Q0,25 -9,22Q-4,0 -9,-22Z", { fill: "#ffc62e", stroke: "#b97c00", "stroke-width": 2.5 }),
      line("M-6,-15H10M-5,15H10", "#b97c00", 2.5),
      ["circle", { cx: 3, r: 16, fill: "#fff6cf", stroke: "#b97c00", "stroke-width": 3 }],
      path(
        dots(
          [0, 45, 90, 135, 180, 225, 270, 315].map(
            (a) => [3 + Math.cos((a * Math.PI) / 180) * 13, Math.sin((a * Math.PI) / 180) * 13] as const
          ),
          2.6
        ),
        { fill: "#8fe2ff" }
      ),
      ["circle", { cx: 3, r: 9.5, fill: "#14532d" }],
      line("M3,-6V0L8,2.5", "#fff", 2.6),
    ]
  );
/** Three chains at once, each going right round him, with a drop and a star. */
export function goldChainsNode(b: Frame, opacity: number): Node {
  const one = (lat: number, dip: number) => {
    const l = b.at(-1.45, lat);
    const r = b.at(1.45, lat);
    const c = b.at(0, lat - dip);
    return {
      c,
      d: `M${f(l.x - 30)},${f(l.y - 18)}L${f(l.x)},${f(l.y)}Q${f(c.x)},${f(c.y * 2 - l.y)} ${f(r.x)},${f(r.y)}L${f(r.x + 30)},${f(r.y - 18)}`,
    };
  };
  const rows = [one(-0.14, 0.42), one(-0.2, 0.56), one(-0.26, 0.74)];
  const sw = b.cape * 0.3;
  const [, two, three] = rows;
  return g({ class: "bubbles__chains", opacity: b.front ? opacity : 0 }, [
    g(
      { "clip-path": b.url("b") },
      rows.flatMap(({ d }, i) => [
        line(d, b.skin ?? "#c98a00", 14, { transform: "translate(2 4)", opacity: 0.45 }),
        line(d, "#b97c00", 11 - i),
        line(d, "#ffd23f", 7 - i * 0.6),
        line(d, "#b97c00", 2.6, { "stroke-dasharray": ".1 10" }),
      ])
    ),
    g({ transform: `translate(${f(two.c.x + sw)} ${f(two.c.y + 6)})` }, [
      path(STAR, {
        fill: "#ffe98a",
        stroke: "#b97c00",
        "stroke-width": 0.24,
        "stroke-linejoin": "round",
        transform: "scale(13)",
      }),
    ]),
    g({ transform: `translate(${f(three.c.x + sw * 1.3)} ${f(three.c.y + 6)})` }, [
      ["circle", { r: 16, fill: "#ffd23f", stroke: "#b97c00", "stroke-width": 4.5 }],
      path(DROP, { fill: "#2aa7dc", transform: "scale(.8)" }),
    ]),
  ]);
}
/** A stiff ballet skirt: the far half stands behind him, the near half in front, both frilled. */
export function tutuNode(b: Frame, near: boolean): Node {
  const y = b.CY + b.RY * 0.42;
  const rx = b.RX * 1.5;
  const ry = b.RY * 0.3;
  const tier = (k: number, drop: number, fill: string) => {
    const n = 15;
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI * (near ? 1 - i / n : 1 + i / n);
      return [b.CX + Math.cos(a) * rx * k + b.cape * 0.1, y + drop + Math.sin(a) * ry * k * 1.25] as const;
    });
    const edge = pts
      .slice(1)
      .map(([x1, y1], i) => {
        const [x0, y0] = pts[i];
        return `Q${f((x0 + x1) / 2)},${f((y0 + y1) / 2 + (near ? 17 : -13))} ${f(x1)},${f(y1)}`;
      })
      .join("");
    return path(
      `M${f(pts[0][0])},${f(pts[0][1])}${edge}${near ? `L${f(b.CX + b.RX * 0.93)},${f(y - 6)}Q${f(b.CX)},${f(y + b.RY * 0.42)} ${f(b.CX - b.RX * 0.93)},${f(y - 6)}` : ""}Z`,
      { fill, stroke: fill, "stroke-width": 4, "stroke-linejoin": "round" }
    );
  };
  if (!near) return g({ class: "bubbles__tutu-far" }, [tier(1, 2, "#f58dba"), tier(0.92, 0, "#ffb3d3")]);
  return g({ class: "bubbles__tutu" }, [
    tier(1, 8, "#f58dba"),
    tier(0.96, 1, "#ffb3d3"),
    tier(0.86, -5, "#ffd3e6"),
    line(
      `M${f(b.CX - b.RX * 0.93)},${f(y - 6)}Q${f(b.CX)},${f(y + b.RY * 0.42)} ${f(b.CX + b.RX * 0.93)},${f(y - 6)}`,
      "#ff6fae",
      9
    ),
  ]);
}
export function medalNode(b: Frame): Node {
  const l = b.at(-1.5, -0.1);
  const r = b.at(1.5, -0.1);
  const c = b.at(0, -0.94);
  const side = (e: { x: number; y: number }, out: number) =>
    `M${f(e.x + out * 24)},${f(e.y - 12)}L${f(e.x)},${f(e.y)}Q${f(mix(e.x, c.x, 0.45))},${f(mix(e.y, c.y, 0.86))} ${f(c.x)},${f(c.y - 10)}`;
  const d = side(l, -1) + side(r, 1);
  return g({ class: "bubbles__medal", opacity: b.front ? 1 : 0 }, [
    // The ribbon goes on round behind him: it is cut by his own edge, not by two loose ends.
    g({ "clip-path": b.url("b") }, [
      line(d, "#1b50b5", 18, { transform: "translate(2 3)", opacity: 0.5 }),
      line(d, "#2468e5", 15),
      line(d, "#fff", 4),
    ]),
    g({ transform: `translate(${f(c.x + b.cape * 0.3)} ${f(c.y + 4)})` }, [
      ["circle", { r: 21, fill: "#ffd23f", stroke: "#e99a00", "stroke-width": 5 }],
      path(STAR, { fill: "#fff3b8", transform: "scale(12)" }),
    ]),
  ]);
}
export function leiNode(b: Frame): Node {
  const colors = ["#ff7fb6", "#fff", "#ffb13d", "#ff5f7c", "#fff", "#c58bff", "#ffb13d"];
  return g(
    { class: "bubbles__lei", opacity: b.front ? 1 : 0 },
    Array.from({ length: 11 }, (_, i) => {
      const k = i / 10;
      const lon = mix(-1.5, 1.5, k);
      const o = b.at(lon, -0.2 - 0.78 * Math.sin(k * Math.PI));
      return g({ transform: `translate(${f(o.x + b.cape * 0.15 * Math.sin(k * Math.PI))} ${f(o.y)}) rotate(${i * 37})` }, [
        path(
          [0, 72, 144, 216, 288]
            .map((a) => {
              const r = (a * Math.PI) / 180;
              return dots([[Math.sin(r) * 7.5, -Math.cos(r) * 7.5]], 6.4);
            })
            .join(""),
          { fill: colors[i % 7] }
        ),
        ["circle", { r: 4, fill: "#ffe15a" }],
      ]);
    })
  );
}
export function starGlassesNode(eyes: readonly { x: number; y: number; w: number }[], arm: { x: number; y: number }): Node {
  const [L, R] = eyes;
  return g({ class: "bubbles__starglasses" }, [
    line(
      `M${f(R.x + R.w * 0.7)},${f(R.y - 8)}L${f(Math.max(R.x + R.w, arm.x))},${f(arm.y)}M${f(L.x + L.w * 0.6)},${f(L.y - 6)}H${f(R.x - R.w * 0.6)}`,
      "#e0247e",
      9
    ),
    ...eyes.map(
      (e): Node =>
        g({ transform: `translate(${f(e.x)} ${f(e.y + 2)}) scale(${f2(e.w * 1.02)} 46)` }, [
          path(STAR, { fill: "#ff4fa0", stroke: "#ff4fa0", "stroke-width": 0.3, "stroke-linejoin": "round" }),
          path(STAR, {
            fill: "#5b2a86",
            stroke: "#5b2a86",
            "stroke-width": 0.16,
            "stroke-linejoin": "round",
            transform: "scale(.72)",
          }),
        ])
    ),
    line(eyes.map((e) => `M${f(e.x - e.w * 0.34)},${f(e.y - 4)}l${f(e.w * 0.2)},-9`).join(""), "#fff", 6, { opacity: 0.9 }),
  ]);
}

/* ---------------------------------------------------------------------- what a move brings with it */
const NOTE = "M-9,10a7,5.5 -20 1 0 .1,0ZM-3,8V-18L14,-23V-15L2,-11V8Z";
const MUSIC = ["dance", "floss", "disco", "moonwalk", "dj", "headbang", "robot", "vibe"];
/** The balls, stars, notes and hearts of a move. `t` is how long it has run, null once it is over. Always the same parts, so the picture keeps its shape. */
export function moveArt(move: string, t: number | null, b: Frame, mouth: { x: number; y: number }, spots?: Spots): Node {
  const at = t ?? 0;
  const on = t === null ? 0 : 1;
  const parts: Node[] = [];
  const { CX, CY, RX, RY } = b;
  const ease = (k: number) => f2(Math.min(1, k * 6) * (1 - clamp((k - 0.65) / 0.35, 0, 1)) * on);
  if (MUSIC.includes(move))
    [
      [66, 176, 0],
      [336, 150, 0.36],
      [92, 92, 0.7],
    ].forEach(([x, y, o], i) => {
      const k = (at * 0.75 + o) % 1;
      parts.push(
        path(NOTE, {
          fill: ["#ffffff", "#ffe08a", "#8fe2ff"][i],
          transform: `translate(${f(x + Math.sin(k * 7) * 8)} ${f(y - k * 52)}) rotate(${f(Math.sin(k * 9) * 14)}) scale(${f2(1.25 * Math.min(1, k * 5))})`,
          opacity: ease(k),
        })
      );
    });
  if (move === "juggle")
    ["#ff5fa2", "#54e08a", "#8fe2ff"].forEach((color, i) => {
      const u = (at * 0.95 + i / 3) % 1;
      const over = u < 0.74;
      const k = over ? u / 0.74 : (u - 0.74) / 0.26;
      const r = CX + RX + 34;
      const l = CX - RX - 34;
      const x = over ? r + (l - r) * k : l + (r - l) * k;
      const y = over ? 206 - Math.sin(k * Math.PI) * 156 : 206 + Math.sin(k * Math.PI) * 66;
      parts.push(
        g({ transform: `translate(${f(x)} ${f(y)}) rotate(${f(at * 300)})`, opacity: on }, [
          ["circle", { r: 15, fill: color }],
          path("M-15,0A15,15 0 0 1 0,-15L0,0Z", { fill: "#fff", opacity: 0.75 }),
        ])
      );
    });
  if (move === "dizzy")
    [0, 1, 2, 3].forEach((i) => {
      const a = at * 5 + (i * Math.PI) / 2;
      parts.push(
        path(STAR, {
          fill: i % 2 ? "#fff" : "#ffe15a",
          transform: `translate(${f(CX + Math.cos(a) * 82)} ${f(CY - RY * 1.14 + Math.sin(a) * 17)}) scale(${f(11 + Math.sin(a) * 3)})`,
          opacity: on,
        })
      );
    });
  if (move === "kisses")
    [0, 1].forEach((i) => {
      const k = clamp((at - 0.55 - i * 1.4) / 0.85, 0, 1);
      parts.push(
        path("M0,.92C-1.75,-.15 -.9,-1.3 0,-.48C.9,-1.3 1.75,-.15 0,.92Z", {
          fill: "#ff5d7c",
          transform: `translate(${f(mix(mouth.x + 60, 346, k))} ${f(mix(mouth.y, 92, k) + Math.sin(k * 9) * 8)}) scale(${f(13 + k * 13)})`,
          opacity: k > 0 && k < 1 ? ease(k) : 0,
        })
      );
    });
  if (move === "sneeze")
    Array.from({ length: 7 }, (_, i) => {
      const k = clamp((at - 1.17) / 0.6, 0, 1);
      const a = ((i - 3) * 20 * Math.PI) / 180;
      parts.push(
        path(DROP, {
          fill: i % 2 ? "#8fe7ff" : "#d9f6ff",
          transform: `translate(${f(mouth.x + Math.sin(a) * k * 130)} ${f(mouth.y + 20 + Math.cos(a) * k * 78)}) rotate(${f(180 - (i - 3) * 20)}) scale(${f2(1.5 - k * 0.5)})`,
          opacity: k > 0 && k < 1 ? ease(k) : 0,
        })
      );
    });
  if (move === "hiccup")
    [0, 1, 2].forEach((i) => {
      const k = clamp((at - i * 1.02) / 0.95, 0, 1);
      parts.push([
        "circle",
        {
          cx: f(mouth.x - 40 - k * 74),
          cy: f(mouth.y - 14 - k * 130),
          r: f(7 + k * 10),
          fill: "#e8fbff",
          "fill-opacity": 0.35,
          stroke: "#fff",
          "stroke-width": 4,
          opacity: k > 0 && k < 1 ? ease(k) : 0,
        },
      ]);
    });
  if (move === "flex")
    [
      [62, 150],
      [340, 146],
      [318, 92],
    ].forEach(([x, y], i) =>
      parts.push(
        path(SPARK, {
          fill: "#fff3a8",
          transform: `translate(${x} ${y}) scale(${f(15 * Math.abs(Math.sin(at * 4 + i * 1.3)))})`,
          opacity: at > 0.4 ? on : 0,
        })
      )
    );
  if (move === "noseDance" || move === "noseSwim")
    [0, 1, 2].forEach((i) => {
      const k = (at * 0.8 + i / 3) % 1;
      parts.push([
        "circle",
        {
          cx: f(CX + [-98, 104, 74][i] + Math.sin(k * 8 + i) * 9),
          cy: f([128, 118, 92][i] - k * 104),
          r: f(5 + k * 9),
          fill: "#e8fbff",
          "fill-opacity": 0.35,
          stroke: "#fff",
          "stroke-width": 4,
          opacity: ease(k),
        },
      ]);
    });
  if (move === "clap") {
    const k = Math.abs(Math.sin(at * 9.5));
    parts.push(
      line(
        [-40, 0, 40]
          .map((a) => {
            const r = (a * Math.PI) / 180;
            return `M${f(CX + Math.sin(r) * 40)},${f(CY + 62 + Math.cos(r) * 40)}L${f(CX + Math.sin(r) * 58)},${f(CY + 62 + Math.cos(r) * 58)}`;
          })
          .join(""),
        "#fff",
        6,
        { opacity: k > 0.75 ? on : 0 }
      )
    );
  }
  if (move === "jacks")
    [0, 1].forEach((i) => {
      const k = (at * 0.9 + i * 0.5) % 1;
      parts.push(
        path(DROP, {
          fill: "#a9ecff",
          transform: `translate(${f(i ? 318 + k * 22 : 82 - k * 22)} ${f(104 + k * k * 60)}) scale(1.4)`,
          opacity: ease(k),
        })
      );
    });
  if (spots && SPORT_ART.includes(move)) parts.push(...sportArt(move, t, spots));
  return g({ class: "bubbles__movefx" }, parts);
}
/** How long he still has the floor: the moves that bring something with them. */
export const MOVES_WITH_ART = [
  ...MUSIC,
  "juggle",
  "dizzy",
  "kisses",
  "sneeze",
  "hiccup",
  "flex",
  "clap",
  "jacks",
  "noseDance",
  "noseSwim",
  ...SPORT_ART,
];
