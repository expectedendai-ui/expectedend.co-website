/**
 * A human outline, front view, for the Wellness body and the Body widgets: female, male or neutral, drawn from
 * the right half of the body and mirrored, then smoothed into one closed curve. Plain numbers, so the same
 * shape can be drawn in the app (SVG) and on the Home Screen widget.
 *
 * The view box is 200 wide and 440 tall; the body's middle is x = 100.
 */
export type BodyShape = "female" | "male" | "neutral";
type Point = readonly [number, number];

// The right side, from the top of the head down the outside of the arm, back up its inside to the armpit,
// and down the side and leg to the inner thigh. The left side is its mirror.
const MALE: readonly Point[] = [
  [100, 6],
  [117, 10],
  [126, 26],
  [126, 46],
  [120, 63],
  [110, 73],
  [111, 86],
  [131, 93],
  [153, 101],
  [163, 117],
  [166, 142],
  [169, 172],
  [173, 202],
  [177, 230],
  [180, 254],
  [183, 270],
  [175, 281],
  [167, 271],
  [163, 252],
  [157, 226],
  [151, 196],
  [147, 166],
  [143, 138],
  [139, 160],
  [134, 196],
  [137, 228],
  [140, 258],
  [137, 300],
  [133, 330],
  [131, 370],
  [127, 408],
  [133, 424],
  [108, 428],
  [107, 408],
  [106, 368],
  [105, 322],
  [103, 276],
  [100, 262],
];
const FEMALE: readonly Point[] = [
  [100, 10],
  [115, 14],
  [123, 29],
  [123, 47],
  [118, 63],
  [109, 72],
  [109, 86],
  [126, 93],
  [144, 101],
  [153, 116],
  [156, 140],
  [159, 170],
  [163, 200],
  [167, 228],
  [170, 252],
  [173, 267],
  [166, 278],
  [158, 268],
  [154, 250],
  [148, 224],
  [143, 196],
  [139, 168],
  [136, 142],
  [134, 162],
  [127, 194],
  [137, 226],
  [144, 256],
  [139, 300],
  [132, 332],
  [129, 370],
  [125, 408],
  [130, 424],
  [107, 428],
  [106, 408],
  [105, 368],
  [104, 322],
  [102, 280],
  [100, 266],
];

// Halfway between the two, for anyone who answered Other at sign-up (or has not answered): no one gets a
// body they did not pick.
const NEUTRAL: readonly Point[] = [
  [100, 8],
  [116, 12],
  [124, 28],
  [124, 46],
  [119, 63],
  [110, 72],
  [110, 86],
  [128, 93],
  [148, 101],
  [158, 116],
  [161, 141],
  [164, 171],
  [168, 201],
  [172, 229],
  [175, 253],
  [178, 268],
  [170, 280],
  [162, 270],
  [158, 251],
  [152, 225],
  [147, 196],
  [143, 167],
  [140, 140],
  [136, 161],
  [130, 195],
  [137, 227],
  [142, 257],
  [138, 300],
  [132, 331],
  [130, 370],
  [126, 408],
  [132, 424],
  [108, 428],
  [106, 408],
  [106, 368],
  [104, 322],
  [102, 278],
  [100, 264],
];

function mirrored(half: readonly Point[]): Point[] {
  // The first and last points sit on the middle line, so the left side runs between them without repeating them.
  const left = half
    .slice(1, -1)
    .map(([x, y]) => [200 - x, y] as const)
    .reverse();
  return [...half, ...left];
}

/** A closed Catmull-Rom spline through the points, as cubic Béziers. */
function smooth(points: readonly Point[]): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n];
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < n; i += 1) {
    const [x0, y0] = at(i - 1);
    const [x1, y1] = at(i);
    const [x2, y2] = at(i + 1);
    const [x3, y3] = at(i + 2);
    const c1 = [x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6];
    const c2 = [x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${x2} ${y2}`;
  }
  return `${d}Z`;
}

export function bodyPath(shape: BodyShape): string {
  return smooth(mirrored(shape === "female" ? FEMALE : shape === "male" ? MALE : NEUTRAL));
}

/**
 * The outline comes from the sign-up answer (changeable in Details and Settings), never a separate pick:
 * female, pregnant or breastfeeding get the female outline, male the male one, and Other (or no answer yet)
 * the neutral one.
 */
export function bodyShapeFor(sex: string | null | undefined): BodyShape {
  if (sex === "female" || sex === "female-pregnant" || sex === "female-breastfeeding") return "female";
  return sex === "male" ? "male" : "neutral";
}

/** Lines along which the signal travels: the spine, and from it into the arms and legs. */
export const NERVES: readonly string[] = [
  "M100 40 L100 250",
  "M100 110 L140 128 L160 190 L174 262",
  "M100 110 L60 128 L40 190 L26 262",
  "M100 250 L118 300 L120 360 L118 420",
  "M100 250 L82 300 L80 360 L82 420",
];

/** Where the parts you can tap sit: the brain (nerves), the heart (water) and the muscles. */
export const ZONES = { brain: [100, 34], heart: [112, 132], muscles: [124, 296] } as const;
