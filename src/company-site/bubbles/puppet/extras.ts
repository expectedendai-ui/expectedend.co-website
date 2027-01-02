import type { BUBBLES_ADDONS } from "../look";
import { clamp, DROP, f, f2, g, line, mix, type Node, path, SPARK } from "./node";
import type { Frame } from "./outfits";

/** The newer extras (2 January 2027). */
export type NewExtra = (typeof BUBBLES_ADDONS)[number];
type Spot = { x: number; y: number };

/** Behind him: wings that beat, or a jetpack that burns. Both start inside his outline, so they grow out of his back. */
export function extraBehind(one: NewExtra, b: Frame, t: number): Node | null {
  const { CX, CY, RX, RY, yaw } = b;
  if (one === "wings") {
    const beat = Math.sin(t * 5.2) * 9;
    return g(
      { class: "bubbles__wings" },
      ([-1, 1] as const).map((s) =>
        g(
          {
            transform: `translate(${f(CX + s * RX * 0.62 - yaw * 26)} ${f(CY - RY * 0.16)}) rotate(${f(s * (-10 - beat))}) scale(${f2(s * (1 - s * yaw * 0.22))} 1)`,
          },
          [
            path(
              "M-20,26C-10,-40 40,-104 118,-104C134,-100 130,-82 118,-76C134,-74 132,-52 114,-48C126,-42 120,-22 102,-20C108,-8 96,8 80,6C64,30 20,44 -20,26Z",
              { fill: "#dce8f7" }
            ),
            path(
              "M-20,18C-8,-40 42,-98 112,-99C120,-92 108,-84 92,-78C112,-76 104,-58 84,-54C100,-48 88,-32 70,-32C80,-20 64,-8 50,-10C34,16 4,28 -20,18Z",
              { fill: "#fff" }
            ),
            line("M14,-10C34,-44 62,-66 88,-78M22,0C42,-26 62,-44 84,-54M30,6C42,-8 56,-22 70,-32", "#c3d3e8", 4),
          ]
        )
      )
    );
  }
  if (one === "jetpack") {
    return g(
      { class: "bubbles__jetpack" },
      ([-1, 1] as const).map((s) =>
        g({ transform: `translate(${f(CX + s * RX * 1.02 - yaw * 24)} ${f(CY - RY * 0.42)}) rotate(${-s * 13}) scale(1.22)` }, [
          path(`M-16,62Q${f(Math.sin(t * 23 + s) * 5)},${f(128 + Math.sin(t * 31 + s) * 15)} 16,62Z`, { fill: "#ff7a2d" }),
          path(`M-9,62Q${f(Math.sin(t * 27 + s) * 4)},${f(100 + Math.sin(t * 37 + s) * 11)} 9,62Z`, { fill: "#ffe15a" }),
          path("M-18,58L-13,40H13L18,58Q18,66 10,66H-10Q-18,66 -18,58Z", { fill: "#5d6f8c" }),
          path("M-25,-26C-25,-74 25,-74 25,-26V34Q25,46 13,46H-13Q-25,46 -25,34Z", { fill: "#e9eef6" }),
          path("M8,-60C20,-54 25,-42 25,-26V34Q25,46 13,46H4Q14,0 8,-60Z", { fill: "#bccadc" }),
          path("M-25,-26C-25,-74 25,-74 25,-26Q0,-16 -25,-26Z", { fill: "#e5344b" }),
          line("M-25,14H25", "#2468e5", 9),
        ])
      )
    );
  }
  return null;
}

/** On his skin or round his neck: under his eyes and mouth. */
export function extraOn(one: NewExtra, b: Frame, eyes: readonly (Spot & { w: number; shown: boolean })[]): Node | null {
  // Shadow on his lids, in two tones, under his eyes so it frames them.
  if (one === "glam")
    return g(
      { class: "bubbles__shadow" },
      eyes.flatMap((e, i): Node[] => [
        [
          "ellipse",
          { cx: f(e.x + (i ? 4 : -4)), cy: f(e.y - 7), rx: f(e.w + 2), ry: 45, fill: "#ff8cc6", opacity: e.shown ? 0.85 : 0 },
        ],
        [
          "ellipse",
          {
            cx: f(e.x + (i ? 5 : -5)),
            cy: f(e.y - 4),
            rx: f(Math.max(1, e.w - 2)),
            ry: 43,
            fill: "#a23dc9",
            opacity: e.shown ? 0.8 : 0,
          },
        ],
      ])
    );
  // Gel patches under his eyes: the getting ready kind.
  if (one === "eyePatches")
    return g(
      { class: "bubbles__patches", "clip-path": b.url("b") },
      eyes.map((e, i) =>
        g(
          {
            transform: `translate(${f(e.x + (i ? 1 : -1) * e.w * 0.3)} ${f(e.y + 37)}) scale(${f2((i ? 1 : -1) * Math.max(0.1, e.w / 46))} 1)`,
            opacity: e.shown ? 1 : 0,
          },
          [
            path("M-34,3C-16,18 14,12 34,-16C44,-14 46,0 36,12C20,32 -16,32 -32,16C-38,10 -38,4 -34,3Z", { fill: "#57d6c3" }),
            path("M-28,12C-10,26 18,22 36,-4", { fill: "none", stroke: "#c9fff4", "stroke-width": 5, "stroke-linecap": "round" }),
          ]
        )
      )
    );
  if (one === "eyeBlack")
    return g(
      { class: "bubbles__eyeblack", "clip-path": b.url("b") },
      eyes.map((e, i) =>
        line(
          `M${f(e.x + (i ? 1 : -1) * e.w * 0.3 - e.w * 0.32)},${f(e.y + 47 + (i ? 0 : 2))}L${f(e.x + (i ? 1 : -1) * e.w * 0.3 + e.w * 0.32)},${f(e.y + 47 + (i ? 2 : 0))}`,
          "#1d2230",
          13,
          { "stroke-linecap": "butt", opacity: e.shown ? 1 : 0 }
        )
      )
    );
  if (one === "whistle") {
    const l = b.at(-1.52, -0.22);
    const r = b.at(1.52, -0.22);
    const c = b.at(0.1, -0.9);
    const x = c.x + b.cape * 0.35;
    const cord = `M${f(l.x - 20)},${f(l.y - 8)}L${f(l.x)},${f(l.y)}Q${f(b.at(-0.7, -0.6).x)},${f(c.y - 22)} ${f(x)},${f(c.y)}Q${f(b.at(0.8, -0.6).x)},${f(c.y - 22)} ${f(r.x)},${f(r.y)}L${f(r.x + 20)},${f(r.y - 8)}`;
    return g({ class: "bubbles__whistle", opacity: b.front ? 1 : 0 }, [
      g({ "clip-path": b.url("b") }, [line(cord, "#23304a", 7), line(cord, "#ffd23f", 7, { "stroke-dasharray": "1 14" })]),
      g({ transform: `translate(${f(x)} ${f(c.y + 6)}) rotate(${f(b.cape * 0.5)})` }, [
        ["circle", { cy: 0, r: 6, fill: "none", stroke: "#8fa2b4", "stroke-width": 4 }],
        path("M-16,8H34V22H12A16,16 0 1 1 -16,8Z", {
          fill: "#ff4f4f",
          stroke: "#ff4f4f",
          "stroke-width": 4,
          "stroke-linejoin": "round",
        }),
        ["circle", { cx: -3, cy: 21, r: 7, fill: "#a81329" }],
        line("M6,11H28", "#ffb0b0", 4),
      ]),
    ]);
  }
  return null;
}

/** In front of his face: goggles, a gum bubble, and a friend. */
export function extraOver(
  one: NewExtra,
  b: Frame,
  t: number,
  eyes: readonly (Spot & { w: number; shown: boolean })[],
  mouth: Spot
): Node | null {
  const { CX, CY, RX, RY } = b;
  // Lashes at the outer corner of each eye, and a little shine on his cheeks.
  if (one === "glam")
    return g({ class: "bubbles__lashes" }, [
      line(
        eyes
          .map((e, i) => {
            const s = i ? 1 : -1;
            const w = e.w - 5;
            return e.shown
              ? [
                  [-62, 0.5],
                  [-42, 0.82],
                  [-24, 1],
                ]
                  .map(([a, k]) => {
                    const c = Math.cos((a * Math.PI) / 180);
                    const n = Math.sin((a * Math.PI) / 180);
                    const x = e.x + s * c * w;
                    const y = e.y + n * 43;
                    return `M${f(x)},${f(y)}q${f(s * 7)},-1 ${f(s * (12 + k * 5))},${f(-9 - k * 4)}`;
                  })
                  .join("")
              : "";
          })
          .join(""),
        "#2c1730",
        6.5
      ),
      ...eyes.map((e, i) =>
        path(SPARK, {
          fill: "#fff",
          transform: `translate(${f(e.x + (i ? 1 : -1) * e.w * 0.95)} ${f(e.y + 36)}) scale(${f(6 + 3 * Math.sin(t * 3 + i * 2))})`,
          opacity: e.shown ? 0.95 : 0,
        })
      ),
    ]);
  // Big rollers over the top of his head.
  if (one === "rollers")
    return g(
      { class: "bubbles__rollers" },
      [-52, -26, 0, 26, 52].map((a, i) => {
        const q = ((a - 90) * Math.PI) / 180;
        const x = CX + Math.cos(q) * (RX + 7) - Math.sin(b.yaw) * 10;
        const y = CY + Math.sin(q) * (RY + 7);
        return g({ transform: `translate(${f(x)} ${f(y)}) rotate(${a})` }, [
          ["rect", { x: -25, y: -17, width: 50, height: 34, rx: 13, fill: i % 2 ? "#8fd0ff" : "#ff8cc6" }],
          ["rect", { x: -25, y: 2, width: 50, height: 15, rx: 7, fill: i % 2 ? "#5fa9e6" : "#e85fa6" }],
          line("M-14,-7v0M-2,-7v0M10,-7v0M-8,3v0M4,3v0M16,3v0", "#fff", 5, { opacity: 0.85 }),
          line("M-29,-10V10M29,-10V10", i % 2 ? "#3f86c4" : "#c43f86", 6),
        ]);
      })
    );
  if (one === "swimGoggles") {
    const room = Math.max(8, (eyes[1].x - eyes[0].x) / 2 - 3);
    const [L, R] = eyes.map((e) => ({ ...e, w: Math.min(e.w, room + 4) }));
    const seen = L.shown && R.shown ? 1 : 0;
    const l = b.at(-1.55, 0.42);
    const r = b.at(1.55, 0.42);
    const lens = (e: Spot & { w: number }) =>
      `M${f(e.x - e.w)},${f(e.y)}C${f(e.x - e.w)},${f(e.y - 50)} ${f(e.x + e.w)},${f(e.y - 50)} ${f(e.x + e.w)},${f(e.y)}C${f(e.x + e.w)},${f(e.y + 48)} ${f(e.x - e.w)},${f(e.y + 48)} ${f(e.x - e.w)},${f(e.y)}Z`;
    return g({ class: "bubbles__goggles", opacity: seen }, [
      g({ "clip-path": b.url("b") }, [
        line(
          `M${f(l.x - 20)},${f(l.y)}L${f(L.x - L.w + 4)},${f(L.y)}M${f(R.x + R.w - 4)},${f(R.y)}L${f(r.x + 20)},${f(r.y)}`,
          "#16324f",
          17
        ),
        line(
          `M${f(l.x - 20)},${f(l.y - 3)}L${f(L.x - L.w + 4)},${f(L.y - 3)}M${f(R.x + R.w - 4)},${f(R.y - 3)}L${f(r.x + 20)},${f(r.y - 3)}`,
          "#2f6ea8",
          5
        ),
      ]),
      line(`M${f(L.x + L.w - 2)},${f(L.y)}H${f(R.x - R.w + 2)}`, "#16324f", 11),
      ...[L, R].map((e) => path(lens(e), { fill: "#5fe0ff", "fill-opacity": 0.3, stroke: "#16324f", "stroke-width": 9 })),
      line([L, R].map((e) => `M${f(e.x - e.w * 0.6)},${f(e.y - 14)}q5,-15 18,-20`).join(""), "#fff", 7, { opacity: 0.9 }),
    ]);
  }
  if (one === "bubbleGum") {
    // Grows, wobbles, pops, and he starts again.
    const k = t ? (t % 4.6) / 4.6 : 0.62;
    const big = k < 0.72 ? 60 * Math.sin((clamp(k / 0.72, 0, 1) * Math.PI) / 2) : 0;
    const pop = clamp((k - 0.72) / 0.1, 0, 1);
    const on = k < 0.72 ? 1 : 0;
    const wob = Math.sin(t * 7) * 0.03;
    return g({ class: "bubbles__gum", opacity: b.front ? 1 : 0, transform: `translate(${f(mouth.x)} ${f(mouth.y + 4)})` }, [
      g({ opacity: on, transform: `translate(0 ${f(big * 0.72)}) scale(${f2(1 + wob)} ${f2(1 - wob)})` }, [
        ["circle", { r: f(big), fill: "#ff8cc6", "fill-opacity": 0.93 }],
        path(`M0,${f(-big)}A${f(big)},${f(big)} 0 0 1 0,${f(big)}A${f(big * 1.5)},${f(big * 1.5)} 0 0 0 0,${f(-big)}Z`, {
          fill: "#e85fa6",
          opacity: 0.45,
        }),
        line(
          `M${f(-big * 0.55)},${f(-big * 0.3)}q${f(big * 0.1)},${f(-big * 0.3)} ${f(big * 0.34)},${f(-big * 0.38)}`,
          "#fff",
          f(Math.max(1, big * 0.14))
        ),
      ]),
      line(
        [0, 60, 120, 180, 240, 300]
          .map((a) => {
            const q = (a * Math.PI) / 180;
            const i = 26 + pop * 26;
            return `M${f(Math.cos(q) * i)},${f(28 + Math.sin(q) * i)}L${f(Math.cos(q) * (i + 14))},${f(28 + Math.sin(q) * (i + 14))}`;
          })
          .join(""),
        "#ff8cc6",
        8,
        { opacity: pop > 0 && pop < 1 ? 1 : 0 }
      ),
    ]);
  }
  if (one === "shrimpPal") {
    // A tiny friend who keeps pace beside his head, looks where he looks and waves.
    const bob = Math.sin(t * 2.3);
    const x = CX + RX * 1.16 + Math.sin(t * 1.3) * 7;
    const y = CY - RY * 0.86 + bob * 9;
    return g({ class: "bubbles__pal", transform: `translate(${f(x)} ${f(y)}) rotate(${f(bob * 7)}) scale(1.22)` }, [
      line(`M-13,-21Q-30,-40 -44,${f(-34 + bob * 4)}M-9,-23Q-16,-46 -32,${f(-50 - bob * 4)}`, "#ff8a70", 3.4),
      path("M-26,-10C-26,-32 14,-34 24,-8C32,14 16,34 -4,32L-6,24C6,22 10,12 4,5C-6,12 -26,8 -26,-10Z", { fill: "#ff8a70" }),
      line("M4,-25Q8,-12 2,-2M17,-17Q16,-6 8,2M24,0Q18,8 10,8M20,16Q12,18 8,14", "#e0604a", 3.6),
      path("M-4,32C-14,30 -22,36 -24,44C-14,46 -4,44 0,36Z", { fill: "#ffb199" }),
      line(`M-10,8l-4,9M-3,9l-2,9M-24,-2L${f(-38)},${f(-2 - Math.sin(t * 9) * 8)}`, "#e0604a", 4),
      ["circle", { cx: -14, cy: -13, r: 6.4, fill: "#fff" }],
      ["circle", { cx: f(-15.5 + clamp(b.yaw, -0.5, 0.5) * 2), cy: -12.5, r: 3.6, fill: "#2c1730" }],
      line("M-21,-2Q-16,3 -11,-1", "#8f2f2a", 2.8),
      path(SPARK, { fill: "#fff3a8", transform: `translate(34 -26) scale(${f2(6 + Math.sin(t * 4) * 3)})` }),
    ]);
  }
  return null;
}

/** The football helmet: a shell that wraps his head down to his cheeks, with bars across in front of his chin. */
export function helmetNode(b: Frame, mouth: Spot): Node {
  const { CX, CY, RX, RY, yaw, front } = b;
  const T = `translate(${CX} ${CY}) scale(${f2(RX / 112)} ${f2(RY / 106)})`;
  const x = clamp(Math.sin(yaw) * 62, -36, 36);
  const shell = `M-119,34C-138,-40 -116,-130 0,-133C116,-130 138,-40 119,34C117,46 101,45 99,34C100,-8 96,-48 ${f(x + 72)},-76C${f(x + 34)},-90 ${f(x - 34)},-90 ${f(x - 72)},-76C-96,-48 -100,-8 -99,34C-101,45 -117,46 -119,34Z`;
  const bar = (lat: number, low: number) => {
    const l = b.at(-1.3, lat);
    const r = b.at(1.3, lat);
    return `M${f(l.x - 6)},${f(l.y)}C${f(mix(l.x, mouth.x, 0.3))},${f(low + 6)} ${f(mix(mouth.x, r.x, 0.7))},${f(low + 6)} ${f(r.x + 6)},${f(r.y)}`;
  };
  const bars = bar(-0.16, mouth.y + 30) + bar(-0.3, mouth.y + 47);
  return g({ class: "bubbles__football-helmet" }, [
    g({ transform: T }, [
      path(shell, { fill: "#0f6fc4" }),
      path("M40,-128C112,-112 134,-30 119,34C117,46 101,45 99,34C102,-40 92,-96 40,-128Z", { fill: "#0a5196" }),
      path(
        `M${f(x * 0.5 - 15)},-132.5Q${f(x * 0.8 - 14)},-112 ${f(x - 13)},-89H${f(x + 13)}Q${f(x * 0.8 + 14)},-112 ${f(x * 0.5 + 15)},-132.5Z`,
        { fill: "#ffd23f" }
      ),
      line("M-98,-66C-88,-92 -68,-110 -46,-119", "#8cc8ff", 8, { opacity: 0.8 }),
      path(DROP, { fill: "#fff", transform: "translate(92 -76) rotate(36) scale(1.1)" }),
    ]),
    g({ opacity: front ? 1 : 0 }, [line(bars, "#8fa2b4", 11), line(bars, "#f4f7fb", 6.5)]),
  ]);
}
