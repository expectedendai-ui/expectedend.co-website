import type { BubblesHat } from "../look";
import { f, f2, g, HEART, type Node, SPARK, STAR } from "./node";

/**
 * His hats, flat like he is. Each is drawn with the middle of its brim at 0,0 and about 64 to each side, and
 * the whole hat sits, tilts and grows with his head (draw.ts). `turn` is how far he has turned, so a badge or a
 * peak slides round to where he is looking.
 */
const fill = (color: string, d: string, more = "") => `<path fill="${color}" d="${d}" ${more}/>`;
const stroke = (color: string, width: number, d: string, more = "") =>
  `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}" ${more}/>`;
const dot = (color: string, x: number, y: number, r: number) => `<circle fill="${color}" cx="${x}" cy="${y}" r="${r}"/>`;
const mark = (d: string, color: string, x: number, y: number, k: number) =>
  `<path fill="${color}" d="${d}" transform="translate(${x} ${y}) scale(${k})"/>`;

const petals = (color: string, x: number, y: number, k: number) =>
  [0, 72, 144, 216, 288]
    .map((a) =>
      dot(color, f(x + Math.sin((a * Math.PI) / 180) * 9 * k), f(y - Math.cos((a * Math.PI) / 180) * 9 * k), f(7.4 * k))
    )
    .join("") + dot("#ffe15a", x, y, f(4.6 * k));
const DOME = "M-64,2C-66,-46 -34,-64 0,-64C34,-64 66,-46 64,2Q0,20 -64,2Z";
/** The far side of a dome, in shadow. */
const DOME_SHADE = "M30,-57C56,-46 66,-24 64,2Q55,6 45,8C49,-18 44,-42 30,-57Z";

type HatArt = { back?: string; art: string; front?: string; slide?: number; top?: string };
const HATS: Partial<Record<BubblesHat, HatArt>> = {
  chefHat: {
    art:
      fill("#fff", "M-46,0L-50,-34C-86,-40 -80,-86 -44,-82C-34,-108 34,-108 44,-82C80,-86 86,-40 50,-34L46,0Q0,16 -46,0Z") +
      fill("#d9e1ec", "M44,-82C80,-86 86,-40 50,-34L46,0L24,7L28,-38C46,-46 50,-64 44,-82Z") +
      stroke("#c8d2e0", 4, "M-20,-36L-18,-58M6,-34V-60") +
      fill("#eef2f8", "M-50,-16Q0,2 50,-16L50,4Q0,22 -50,4Z"),
  },
  gradCap: {
    art:
      fill("#232a44", "M-50,4L-52,-26H52L50,4Q0,22 -50,4Z") +
      fill("#343e63", "M0,-64L92,-34L0,-6L-92,-34Z") +
      fill("#232a44", "M-92,-34L0,-6L92,-34V-28L0,1L-92,-28Z") +
      dot("#ffd23f", 0, -36, 5.5),
    top:
      stroke("#ffd23f", 5, "M0,-36L62,-24V6") +
      fill("#ffd23f", "M54,2H70L73,26H51Z") +
      stroke("#d99a00", 2.5, "M58,10V24M66,10V24"),
  },
  propeller: {
    art: `${fill("#2f7bf0", DOME) + fill("#ffd23f", "M-22,-58C-34,-40 -38,-18 -36,10Q-18,15 0,15V-64Q-12,-64 -22,-58Z") + fill("#e5344b", "M0,-64V15Q20,15 38,9C38,-18 34,-42 22,-58Q12,-64 0,-64Z") + stroke("#1f2a44", 5, "M0,-64V-78")}<g class="bubbles__propeller">${fill("#54e08a", "M0,-80C-14,-96 -50,-94 -52,-84C-50,-74 -14,-72 0,-80Z")}${fill("#ff7fb6", "M0,-80C14,-96 50,-94 52,-84C50,-74 14,-72 0,-80Z")}</g>${dot("#ffd23f", 0, -80, 7)}`,
    front: fill("#1b55b8", "M-58,1Q0,-16 50,2Q62,16 46,18Q0,4 -66,24Q-84,24 -80,14Q-74,5 -58,1Z"),
    slide: 30,
  },
  flowerCrown: {
    art:
      stroke("#3fa75f", 9, "M-66,-8Q0,20 66,-8") +
      fill(
        "#6fd08a",
        "M-62,-4Q-74,-24 -86,-18Q-82,2 -62,-4ZM62,-4Q74,-24 86,-18Q82,2 62,-4ZM-20,8Q-26,26 -38,24Q-38,8 -20,8ZM22,8Q28,26 40,23Q38,7 22,8Z"
      ) +
      petals("#ff7fb6", -56, -8, 1.15) +
      petals("#fff", -30, 4, 1.2) +
      petals("#c58bff", 30, 4, 1.2) +
      petals("#ffb13d", 56, -8, 1.15) +
      petals("#ff5f7c", 0, 6, 1.5),
  },
  bunnyEars: {
    top:
      fill("#fff", "M-40,-4C-66,-44 -62,-112 -38,-114C-16,-112 -16,-44 -16,-4Z") +
      fill("#ffb3d4", "M-36,-14C-52,-48 -50,-98 -38,-100C-26,-96 -26,-44 -26,-14Z") +
      fill(
        "#fff",
        "M16,-4C16,-44 24,-82 44,-98C52,-104 64,-92 78,-70C88,-54 76,-46 66,-54C58,-60 54,-62 50,-54C44,-38 42,-20 40,-4Z"
      ) +
      fill("#ffb3d4", "M26,-14C28,-44 34,-70 46,-82C42,-60 38,-36 34,-14Z"),
    art: stroke("#ff8fc0", 11, "M-66,2Q0,18 66,2"),
  },
  santa: {
    top:
      fill("#e5293f", "M-62,0C-64,-44 -34,-68 2,-72Q54,-78 86,-38Q96,-22 94,-4Q76,-34 48,-32Q62,-16 62,0Z") +
      fill("#b81a30", "M30,-68C56,-44 66,-22 62,0H44C46,-28 42,-50 30,-68Z") +
      dot("#fff", 95, 6, 16),
    art: fill("#fff", "M-70,-11Q0,8 70,-11Q78,-9 77,4L76,12Q74,20 66,20Q0,35 -66,20Q-74,20 -76,12L-77,4Q-78,-9 -70,-11Z"),
  },
  strawHat: {
    art:
      fill("#f2cf7c", "M-48,4C-52,-40 -34,-58 0,-58C34,-58 52,-40 48,4Z") +
      fill("#d9ad50", "M28,-52C50,-40 52,-20 48,4H30C36,-18 36,-38 28,-52Z") +
      fill("#e5344b", "M-49,-16Q0,0 49,-16L48,3Q0,18 -48,3Z") +
      fill("#f7dc98", "M-48,0Q0,14 48,0Q92,0 102,12Q98,28 60,26Q0,10 -60,26Q-98,28 -102,12Q-92,0 -48,0Z") +
      stroke("#d9ad50", 3, "M-88,13Q-60,8 -46,10M88,13Q60,8 46,10M-30,-40Q0,-30 24,-42"),
  },
  snorkel: {
    top: stroke("#ff8a3d", 13, "M78,40Q92,20 88,-14V-66") + stroke("#fff", 13, "M88,-58V-68"),
    art: stroke("#1f2a44", 13, "M-74,8Q0,26 74,8"),
    front:
      fill("#1f2a44", "M-54,-36Q0,-50 54,-36Q66,-8 50,14Q32,26 14,12Q0,2 -14,12Q-32,26 -50,14Q-66,-8 -54,-36Z") +
      fill("#7fe3f5", "M-44,-28Q0,-39 44,-28Q52,-8 42,6Q30,14 16,3Q0,-7 -16,3Q-30,14 -42,6Q-52,-8 -44,-28Z") +
      stroke("#fff", 6, "M-34,-18L-26,-4M-22,-22L-18,-15"),
    slide: 20,
  },
  cap: {
    art: fill("#2f7bf0", DOME) + fill("#1f5fc8", DOME_SHADE) + dot("#ffd54a", 0, -64, 6.5),
    front: fill("#1b55b8", "M-58,1Q0,-16 50,2Q62,16 46,18Q0,4 -66,24Q-84,24 -80,14Q-74,5 -58,1Z"),
    slide: 30,
  },
  snapback: {
    art:
      fill("#2f66d8", "M44,-10Q74,-26 104,-12Q110,0 98,6Q72,8 46,14Z") +
      fill("#ff6b35", DOME) +
      fill("#d94e1c", DOME_SHADE) +
      dot("#3d7df0", 0, -64, 6.5),
    front: `${fill("#00000038", "M-22,6Q-20,-22 0,-22Q20,-22 22,6Q0,12 -22,6Z")}${stroke("#3d7df0", 7, "M-24,6Q0,13 24,6")}${dot("#fff", -9, 9, 1.9)}${dot("#fff", 0, 10, 1.9)}${dot("#fff", 9, 9, 1.9)}`,
    slide: 34,
  },
  beanie: {
    top: `${dot("#fff", 0, -74, 18)}${fill("#dfe8f2", "M9,-58A18,18 0 0 0 16,-82A18,18 0 0 1 9,-58Z")}`,
    art:
      fill("#ff5f6d", "M-66,0C-68,-52 -34,-70 0,-70C34,-70 68,-52 66,0Z") +
      fill("#dd3f52", "M30,-63C56,-53 67,-32 66,0H46C50,-28 44,-50 30,-63Z") +
      fill("#fff4f2", "M-70,-9Q0,10 70,-9Q77,-8 76,4L75,11Q74,18 66,18Q0,33 -66,18Q-74,18 -75,11L-76,4Q-77,-8 -70,-9Z") +
      stroke("#f0c6ca", 4.5, "M-46,2V16M-23,6V20M0,7V21M23,6V20M46,2V16"),
  },
  sweatband: {
    art:
      fill("#ff4b4b", "M-68,-12Q0,10 68,-12Q74,-10 73,2L71,10Q0,34 -71,10L-73,2Q-74,-10 -68,-12Z") +
      fill("#fff", "M-73,-1Q0,21 73,-1L72,6Q0,28 -72,6Z"),
  },
  party: {
    art:
      fill("#ff5fa2", "M-36,4L0,-76L38,4Q0,20 -36,4Z") +
      fill("#e0407f", "M0,-76L38,4Q28,9 16,11Z") +
      stroke("#ffe08a", 8, "M-15,-38Q0,-32 14,-42M-25,-15Q0,-6 26,-20") +
      dot("#8fe2ff", 0, -76, 11) +
      dot("#c9f2ff", -3, -79, 4),
  },
  bucket: {
    art:
      fill("#3fb8a0", "M-52,0L-42,-46Q-38,-56 -24,-57Q0,-62 24,-57Q38,-56 42,-46L52,0Z") +
      fill("#2f9a85", "M24,-57Q38,-56 42,-46L52,0H34Z") +
      fill("#eafaf6", "M-50,-10Q0,6 50,-10L52,2Q0,18 -52,2Z") +
      fill("#35a892", "M-54,-3Q0,15 54,-3Q82,6 88,22Q88,31 76,27Q0,3 -76,27Q-88,31 -88,22Q-82,6 -54,-3Z") +
      stroke("#bff0e4", 2.6, "M-72,18Q0,-2 72,18", 'stroke-dasharray="7 7"'),
  },
  cowboy: {
    art:
      fill("#b5773a", "M-44,4C-48,-44 -40,-66 -20,-62Q-6,-60 0,-50Q6,-60 20,-62C40,-66 48,-44 44,4Z") +
      fill("#96602a", "M20,-62C40,-66 48,-44 44,4H24C30,-20 30,-44 20,-62Z") +
      fill("#5a3416", "M-45,-14Q0,0 45,-14L45,2Q0,16 -45,2Z") +
      fill(
        "#c98a4a",
        "M-46,-1Q0,12 46,-1Q74,-6 92,-24Q104,-28 101,-14Q84,24 0,24Q-84,24 -101,-14Q-104,-28 -92,-24Q-74,-6 -46,-1Z"
      ),
    front: mark(STAR, "#ffd54a", 0, -5, 8),
    slide: 26,
  },
  tophat: {
    art:
      fill("#2c3040", "M-44,4L-50,-82Q0,-94 50,-82L44,4Z") +
      fill("#1f2230", "M26,-87Q40,-86 50,-82L44,4H22Z") +
      fill("#434960", "M-50,-82Q0,-94 50,-82Q0,-70 -50,-82Z") +
      fill("#e11d48", "M-46,-18Q0,-4 46,-18L44,4Q0,18 -44,4Z") +
      fill("#3a3f54", "M-46,-2Q0,13 46,-2Q84,0 86,10Q84,22 60,20Q0,6 -60,20Q-84,22 -86,10Q-84,0 -46,-2Z"),
  },
  viking: {
    art:
      fill("#fff4d6", "M-54,-8Q-92,-16 -98,-66Q-76,-40 -42,-34Z") +
      fill("#fff4d6", "M54,-8Q92,-16 98,-66Q76,-40 42,-34Z") +
      stroke("#dcc48c", 4, "M-88,-40Q-80,-34 -72,-36M88,-40Q80,-34 72,-36") +
      fill("#b9c5d1", DOME) +
      fill("#97a5b4", DOME_SHADE) +
      fill("#e0a83c", "M-68,-10Q0,10 68,-10Q73,-8 72,4L71,9Q0,32 -71,9L-72,4Q-73,-8 -68,-10Z"),
    front:
      fill("#e0a83c", "M-8,-63H8L9,20H-9Z") + dot("#fff6d6", 0, 10, 4.4) + dot("#fff6d6", -28, 7, 4) + dot("#fff6d6", 28, 7, 4),
    slide: 22,
  },
  halo: {
    art: `<ellipse cx="0" cy="-44" rx="58" ry="14" fill="none" stroke="#fff6c9" stroke-width="20" opacity=".3"/><ellipse cx="0" cy="-44" rx="58" ry="14" fill="none" stroke="#ffdf66" stroke-width="10"/>${stroke("#fffbe6", 3.5, "M-48,-50Q-28,-59 2,-59")}`,
  },
  pirate: {
    art:
      fill("#2a2d3b", "M-64,4C-66,-44 -34,-60 0,-60C34,-60 66,-44 64,4Z") +
      fill("#e0a83c", "M-84,20Q-92,-30 -54,-32Q-34,-66 0,-68Q34,-66 54,-32Q92,-30 84,20Q40,-4 0,-4Q-40,-4 -84,20Z") +
      fill("#1d2030", "M-78,13Q-84,-22 -50,-25Q-30,-59 0,-60Q30,-59 50,-25Q84,-22 78,13Q40,-4 0,-4Q-40,-4 -78,13Z"),
    front:
      stroke("#f4f1e8", 6, "M-20,-14L20,-32M-20,-32L20,-14") +
      fill("#f4f1e8", "M-13,-34Q-13,-48 0,-48Q13,-48 13,-34Q13,-28 8,-26V-20H-8V-26Q-13,-28 -13,-34Z") +
      dot("#1d2030", -5.5, -34, 3.6) +
      dot("#1d2030", 5.5, -34, 3.6),
    slide: 24,
  },
  wizard: {
    art:
      fill("#6f4fe0", "M-46,2Q-24,-34 -14,-72Q-6,-100 22,-106Q50,-110 66,-90Q46,-94 38,-82Q28,-66 30,-40Q36,-16 48,2Z") +
      fill("#5536bd", "M66,-90Q46,-94 38,-82Q28,-66 30,-40Q36,-16 48,2H26Q12,-40 22,-72Q34,-98 66,-90Z") +
      fill("#ffd23f", "M-46,-12Q0,4 46,-12L48,4Q0,18 -48,4Z") +
      fill("#4a2dbf", "M-48,0Q0,15 48,0Q84,4 88,16Q86,27 66,24Q0,8 -66,24Q-86,27 -88,16Q-84,4 -48,0Z") +
      mark(STAR, "#ffe27a", -12, -40, 10) +
      mark(STAR, "#ffe27a", 12, -70, 7) +
      mark(STAR, "#fff3b8", 24, -24, 5),
  },
  visor: {
    art: fill("#fff", "M-68,-12Q0,10 68,-12Q73,-10 72,2L71,8Q0,31 -71,8L-72,2Q-73,-10 -68,-12Z"),
    front:
      fill("#0d9488", "M-56,-4Q0,-20 50,-2Q66,16 48,20Q0,4 -66,28Q-86,28 -82,16Q-74,2 -56,-4Z") +
      fill("#2dd4bf", "M-56,-4Q0,-20 50,-2Q58,7 56,13Q0,-6 -80,20Q-80,6 -56,-4Z"),
    slide: 30,
  },
  king: {
    art: `<g class="bubbles__crown">${fill("#d42a48", "M-50,-6Q-54,-62 0,-64Q54,-62 50,-6Z")}${stroke("#ffc93a", 11, "M-48,-12Q-52,-60 0,-62Q52,-60 48,-12M0,-62V-10")}${fill("#ffc93a", "M-56,-26L-44,-10L-28,-34L-14,-8L0,-38L14,-8L28,-34L44,-10L56,-26L54,6Q0,26 -54,6Z", 'stroke="#ffc93a" stroke-width="5" stroke-linejoin="round"')}${fill("#e99a00", "M-56,0Q0,20 56,0L55,10Q0,31 -55,10Z")}${dot("#ffe58a", 0, -66, 9)}${stroke("#ffc93a", 6.5, "M0,-94V-76M-8,-87H8")}</g>`,
    front: dot("#ff4774", 0, -4, 7.5) + dot("#35c6f2", -27, -8, 5.5) + dot("#35c6f2", 27, -8, 5.5),
    slide: 18,
  },
  princess: {
    art: `<g class="bubbles__tiara">${fill("#ffe27a", "M-52,0Q-40,-14 -34,-40Q-22,-18 -12,-22Q-4,-38 0,-66Q4,-38 12,-22Q22,-18 34,-40Q40,-14 52,0Q0,20 -52,0Z", 'stroke="#ffe27a" stroke-width="5" stroke-linejoin="round"')}${stroke("#e9a92c", 8, "M-58,2Q0,26 58,2")}${dot("#fff", -34, -42, 6)}${dot("#fff", 0, -68, 6.5)}${dot("#fff", 34, -42, 6)}</g>`,
    front:
      mark(HEART, "#ff5fa2", 0, -18, 11) +
      dot("#8fe2ff", -25, -4, 4.4) +
      dot("#8fe2ff", 25, -4, 4.4) +
      mark(SPARK, "#fff", 46, -50, 10),
    slide: 16,
  },
};

/** The plain golden crown of the king face. */
export const KING_FACE: HatArt = {
  art:
    fill(
      "#ffd84a",
      "M-46,-4L-54,-50L-27,-28L0,-64L27,-28L54,-50L46,-4Q0,12 -46,-4Z",
      'stroke="#ffd84a" stroke-width="6" stroke-linejoin="round"'
    ) + fill("#e99a00", "M-49,-7Q0,11 49,-7L48,6Q0,23 -48,6Z"),
  front: dot("#ff4774", 0, -13, 7.5) + dot("#35c6f2", -27, -15, 6) + dot("#35c6f2", 27, -15, 6),
  slide: 16,
};

/** Hats that cover the top of his head: his crest and the hairstyles on top tuck in under them. */
export const COVERING_HATS: readonly BubblesHat[] = [
  "chefHat",
  "gradCap",
  "propeller",
  "santa",
  "strawHat",
  "cap",
  "snapback",
  "beanie",
  "bucket",
  "cowboy",
  "tophat",
  "viking",
  "pirate",
  "wizard",
  "king",
];

/** A hat on his head. `sway` is how far its loose top (the bobble) has swung. */
export function hatNode(hat: Exclude<BubblesHat, "none"> | HatArt, turn: number, sway: number): Node {
  const { art, front, slide = 0, top } = typeof hat === "string" ? HATS[hat]! : hat;
  const name =
    typeof hat === "string"
      ? `bubbles__hat${hat === "princess" || hat === "king" ? " bubbles__hat--crown" : ""}`
      : "bubbles__crown";
  return g({ class: name }, [
    ...(top ? [g({ transform: `translate(${f(sway)} 0)` }, top)] : []),
    g({}, art),
    ...(front
      ? [g({ transform: `translate(${f(turn * slide * 1.3)} 0) scale(${f2(Math.max(0.05, Math.cos(turn)))} 1)` }, front)]
      : []),
  ]);
}
