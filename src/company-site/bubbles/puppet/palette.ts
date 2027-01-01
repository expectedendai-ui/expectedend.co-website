import {
  BUBBLES_FIN_SHADES,
  BUBBLES_HAIR_SHADES,
  BUBBLES_SHADES,
  type BubblesColor,
  type BubblesFinColor,
  type BubblesHairColor,
} from "../look";

/** His flat colours, made from the shades each saved colour already has (lib/bubblesLook.ts). */
export type Palette = {
  body: string;
  shade: string;
  belly: string;
  bellyShade: string;
  fin: string;
  finDark: string;
  tail: string;
  tailDark: string;
  ink: string;
  brow: string;
  cheek: string;
  mouth: string;
  tongue: string;
  eye: string;
};

const parts = (hex: string) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
export function blend(a: string, b: string, t: number) {
  const x = parts(a);
  const y = parts(b);
  return `#${x
    .map((v, i) =>
      Math.round(v + (y[i] - v) * t)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

/** His own yellow, with fins the orange of a lifebuoy. */
const SUNNY: Palette = {
  body: "#ffc62e",
  shade: "#f5a013",
  belly: "#fff3d1",
  bellyShade: "#f7dca0",
  fin: "#ff8126",
  finDark: "#dd5f12",
  tail: "#f0690f",
  tailDark: "#c9500a",
  ink: "#4a1f12",
  brow: "#8a4312",
  cheek: "#ff8d74",
  mouth: "#7a1c2b",
  tongue: "#ff6f83",
  eye: "#2c1730",
};

export function paletteFor(color: BubblesColor, wilting: boolean): Palette {
  let palette = SUNNY;
  if (color !== "sunny") {
    const s = BUBBLES_SHADES[color];
    const dark = !!s.ink;
    palette = {
      body: blend(s.main, s.mid, dark ? 0.25 : 0.3),
      shade: dark ? blend(s.mid, s.ao, 0.1) : blend(s.mid, s.edge, 0.35),
      belly: dark ? s.b2 : s.b1,
      bellyShade: dark ? blend(s.b2, s.mid, 0.3) : s.b2,
      // The light colours have deeper fins, the dark ones lighter fins, so he stands out from the water either way.
      fin: dark ? s.s1 : blend(s.edge, s.s1, 0.25),
      finDark: s.s2,
      tail: dark ? blend(s.s1, s.s2, 0.35) : blend(s.edge, s.s2, 0.5),
      tailDark: dark ? s.mid : blend(s.s2, s.ao, 0.3),
      ink: s.ink ?? "#4a1f12",
      brow: s.brow,
      cheek: "#ff8d8d",
      mouth: "#7a1c2b",
      tongue: "#ff6f83",
      eye: "#2c1730",
    };
  }
  if (!wilting) return palette;
  // Wilting in the Crew reef: the brightness goes out of him.
  const pale = (hex: string, t: number) => blend(hex, "#c9c3bd", t);
  return {
    ...palette,
    body: pale(palette.body, 0.5),
    shade: pale(palette.shade, 0.5),
    belly: pale(palette.belly, 0.3),
    bellyShade: pale(palette.bellyShade, 0.3),
    fin: pale(palette.fin, 0.5),
    finDark: pale(palette.finDark, 0.4),
    tail: pale(palette.tail, 0.5),
    tailDark: pale(palette.tailDark, 0.4),
    cheek: pale(palette.cheek, 0.5),
  };
}

/** Fins in a colour of their own: the stops of a gradient, light to dark. */
export const finStops = (color: BubblesFinColor) => BUBBLES_FIN_SHADES[color];

export type HairShade = { fill: string; line: string; shine: string };
/**
 * The colour of his hair, mustache and beard: the one picked in Dress up, or else the one he always had. On his
 * head that is brown, or golden blond on a dark body; for the mustache and beard, brown, or silver on a dark body.
 */
export function hairFor(picked: BubblesHairColor | null | undefined, color: BubblesColor, onHead: boolean): HairShade {
  if (picked) return BUBBLES_HAIR_SHADES[picked];
  return BUBBLES_HAIR_SHADES[BUBBLES_SHADES[color].ink ? (onHead ? "blond" : "silver") : "brown"];
}
