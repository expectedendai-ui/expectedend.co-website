import { clamp, DROP, f, f2, g, line, mix, type Node, path, rad, SPARK } from "./node";
import type { Act, BubblesScene } from "./scenes";

/** The little round window some scenes happen in, so the night and the sand read on any of the app's themes. */
const ROOM = { x: 200, y: 204, r: 162 };
/** In the window he is drawn smaller, sitting on its floor, so the sky shows over him. */
const SMALL = 0.77;
const FLOOR = 326;
export const inRoom = (scene: BubblesScene | null | undefined) => scene === "bedtime" || scene === "driedUp";
export const ROOM_FIT = `translate(${f(ROOM.x * (1 - SMALL))} ${f(FLOOR - 312 * SMALL)}) scale(${SMALL})`;
const placed = (at: { x: number; y: number }) => ({ x: ROOM.x + (at.x - ROOM.x) * SMALL, y: FLOOR + (at.y - 312) * SMALL });
const GLASS = "M-19,-26L-14,26Q-13,30 -9,30H9Q13,30 14,26L19,-26Z";

/** Where his right fin reaches to hold something, if the scene gives him something to hold. */
export function grip(scene: BubblesScene, act: Act, mouth: { x: number; y: number }, side: number) {
  if (scene === "drinkUp") {
    const lift = act.lift ?? 0;
    const away = act.away ?? 0;
    return { x: mix(mouth.x + 82, mouth.x + 52, lift), y: mix(mouth.y + 72, mouth.y + 48, lift) + away * 40, on: away < 0.9 };
  }
  if (scene === "driedUp") return { x: side + 28, y: mix(216, 168, act.tip ?? 0), on: true };
  if (scene === "goalLeap") return { x: side + 34, y: mix(210, 128, act.cup ?? 0), on: (act.cup ?? 0) > 0.05 };
  return null;
}

/** What he holds, drawn over his body and under his fin. */
export function holding(scene: BubblesScene, act: Act, at: { x: number; y: number }, mouth: { x: number; y: number }): Node[] {
  if (scene === "drinkUp") {
    const level = act.level ?? 1;
    const K = 1.42;
    const top = 27 - 42 * level;
    const half = 14 + 4 * level;
    return [
      g(
        {
          class: "bubbles__glass",
          transform: `translate(${f(at.x)} ${f(at.y)}) scale(${K})`,
          opacity: f2(1 - clamp(act.away ?? 0, 0, 1)),
        },
        [
          line(`M5,24L-2,-34L${f((mouth.x - at.x) / K)},${f((mouth.y - at.y) / K)}`, "#ff4774", 6),
          path(level > 0.04 ? `M${f(-half)},${f(top)}H${f(half)}L12.5,27H-12.5Z` : "", { fill: "#35b6f2" }),
          path(GLASS, { fill: "#d9f6ff", "fill-opacity": 0.4, stroke: "#a8e1f5", "stroke-width": 5, "stroke-linejoin": "round" }),
        ]
      ),
    ];
  }
  if (scene === "driedUp") {
    return [
      g(
        { class: "bubbles__glass", transform: `translate(${f(at.x)} ${f(at.y)}) rotate(${f((act.tip ?? 0) * 158)}) scale(1.3)` },
        [
          path(GLASS, { fill: "#fff", "fill-opacity": 0.35, stroke: "#fff", "stroke-width": 5, "stroke-linejoin": "round" }),
          line("M-9,-14L-6,12", "#fff", 4, { opacity: 0.8 }),
        ]
      ),
    ];
  }
  if (scene === "goalLeap") {
    const k = act.cup ?? 0;
    return [
      g(
        {
          class: "bubbles__trophy",
          transform: `translate(${f(at.x)} ${f(at.y - 16 * k)}) rotate(${f(10 * k)}) scale(${f2(Math.max(0.01, 1.35 * k))})`,
          opacity: k > 0.05 ? 1 : 0,
        },
        [
          line("M-25,-26C-48,-30 -44,4 -16,4M25,-26C48,-30 44,4 16,4", "#e99a00", 7),
          path("M-28,-34H28C28,0 16,12 6,16V28H17Q20,28 20,32V38H-20V32Q-20,28 -17,28H-6V16C-16,12 -28,0 -28,-34Z", {
            fill: "#ffd23f",
          }),
          path("M12,-34H28C28,0 16,12 6,16V38H20V32Q20,28 17,28H6V14C14,2 14,-16 12,-34Z", { fill: "#f0ac1c" }),
          path(DROP, { fill: "#2aa7dc", transform: "translate(-1 -13) scale(1.05)" }),
          line("M-20,-26Q-19,-12 -14,-5", "#fff6c9", 4.5),
        ]
      ),
    ];
  }
  return [];
}

const STARS: readonly (readonly [number, number, number])[] = [
  [78, 128, 9],
  [122, 72, 11],
  [196, 56, 7],
  [338, 176, 8],
  [66, 196, 6],
];

/** What is behind him. */
export function behind(scene: BubblesScene, _act: Act, t: number, url: string): Node[] {
  if (scene === "bedtime") {
    return [
      g({ class: "bubbles__room" }, [
        ["circle", { cx: ROOM.x, cy: ROOM.y, r: ROOM.r + 5, fill: "#fff" }],
        ["circle", { cx: ROOM.x, cy: ROOM.y, r: ROOM.r, fill: "#22306e" }],
        g({ "clip-path": url }, [
          ["circle", { cx: 292, cy: 88, r: 62, fill: "#3a4a94" }],
          path("M296,54A35,35 0 1 0 327,105A30,30 0 0 1 296,54Z", { fill: "#ffe9a3" }),
          ...STARS.map(([x, y, k], i) =>
            path(SPARK, {
              fill: "#fff3c4",
              transform: `translate(${x} ${y}) scale(${f(k * (1 + Math.sin(t * 2.4 + i * 1.8) * 0.3))})`,
            })
          ),
          ["rect", { x: 58, y: 196, width: 284, height: 260, rx: 46, fill: "#dfe8fb" }],
          ["rect", { x: 66, y: 196, width: 268, height: 250, rx: 42, fill: "#fff" }],
        ]),
      ]),
    ];
  }
  if (scene === "driedUp") {
    const rays = Array.from({ length: 10 }, (_, i) => {
      const a = rad(i * 36 + t * 22);
      const r = 41 + Math.sin(t * 5 + i * 2) * 2;
      return `M${f(Math.cos(a) * r)},${f(Math.sin(a) * r)}L${f(Math.cos(a) * (r + 12))},${f(Math.sin(a) * (r + 12))}`;
    }).join("");
    return [
      g({ class: "bubbles__room" }, [
        ["circle", { cx: ROOM.x, cy: ROOM.y, r: ROOM.r + 5, fill: "#fff" }],
        ["circle", { cx: ROOM.x, cy: ROOM.y, r: ROOM.r, fill: "#ffb765" }],
        g({ "clip-path": url }, [
          ["circle", { cx: 112, cy: 104, r: 84, fill: "#ffca7d" }],
          g({ transform: "translate(112 104)" }, [["circle", { r: 30, fill: "#fff2b0" }], line(rays, "#fff2b0", 7)]),
          path("M20,292Q90,262 170,284T380,270V400H20Z", { fill: "#e79b4c" }),
          path("M20,314Q120,286 220,306T380,300V400H20Z", { fill: "#f3bd75" }),
          line("M84,326L108,334L100,350M108,334L134,330M286,322L270,338L290,350M270,338L246,336", "#c9823a", 5),
        ]),
      ]),
    ];
  }
  return [];
}

/** What is in front of all of him. */
export function inFront(scene: BubblesScene, act: Act, at: { x: number; y: number } | null, url: string): Node[] {
  if (scene === "bedtime") {
    const k = act.blanket ?? 0;
    const y = mix(372, 292, k);
    const top = `M30,${f(y + 10)}Q110,${f(y - 12)} 200,${f(y)}T370,${f(y + 4)}`;
    return [
      g({ class: "bubbles__blanket", "clip-path": url }, [
        path(`${top}V420H30Z`, { fill: "#5b8def" }),
        path(
          [
            [92, 54],
            [168, 74],
            [246, 52],
            [306, 76],
            [126, 92],
          ]
            .map(([x, dy]) => `M${x - 7},${f(y + dy)}a7,7 0 1 0 14,0a7,7 0 1 0 -14,0Z`)
            .join(""),
          { fill: "#9dbcfb" }
        ),
        line(top, "#dbe6ff", 27),
        line(top, "#fff", 20),
      ]),
    ];
  }
  if (scene === "driedUp" && at) {
    const k = act.drip ?? 0;
    const hand = placed(at);
    const x = hand.x + 10;
    const y = mix(hand.y + 36, 322, k);
    return [
      path(DROP, {
        class: "bubbles__lastdrop",
        fill: "#35b6f2",
        transform: `translate(${f(x)} ${f(y)}) scale(${f2(clamp((act.tip ?? 0) * 3 - 2, 0, 1))})`,
        opacity: k < 0.97 ? 1 : 0,
      }),
      ["ellipse", { cx: f(x), cy: 326, rx: 14, ry: 4, "clip-path": url, fill: "#b96f2c", opacity: k < 0.97 ? 0 : 0.8 }],
    ];
  }
  if (scene === "drinkUp") {
    const k = act.splash ?? 0;
    return [
      g(
        { class: "bubbles__splash", opacity: k > 0 && k < 1 ? f2(1 - clamp((k - 0.6) / 0.4, 0, 1)) : 0 },
        Array.from({ length: 9 }, (_, i) => {
          const a = rad(-170 + i * 20);
          const r = 128 + k * 74;
          return path(DROP, {
            fill: i % 2 ? "#35b6f2" : "#8fe7ff",
            transform: `translate(${f(200 + Math.cos(a) * r)} ${f(190 + Math.sin(a) * r + k * k * 34)}) rotate(${f((i - 4) * 20)}) scale(${f2(1.5 - k * 0.5)})`,
          });
        })
      ),
    ];
  }
  return [];
}

/** His nightcap, drawn like the hats (hats.ts). */
export const NIGHTCAP = {
  top: '<path fill="#6f7ff0" d="M-62,0C-64,-44 -34,-68 2,-72Q54,-78 86,-38Q96,-22 94,-4Q76,-34 48,-32Q62,-16 62,0Z"/><path fill="#a9b4fb" d="M-30,-60Q-16,-68 0,-71Q14,-50 14,0H-6Q-8,-40 -30,-60ZM40,-71Q62,-64 78,-48L62,-33Q54,-35 46,-33Q46,-54 40,-71Z"/><circle fill="#fff" cx="95" cy="6" r="15"/>',
  art: '<path fill="#fff" d="M-68,-9Q0,10 68,-9Q75,-8 74,4L73,11Q72,18 64,18Q0,33 -64,18Q-72,18 -73,11L-74,4Q-75,-8 -68,-9Z"/>',
};
