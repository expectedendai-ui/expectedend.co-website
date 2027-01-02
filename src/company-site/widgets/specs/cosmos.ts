import type { SkinSpec } from "../skins";

/** Space: a starfield, a ringed planet in the corner and a glowing planet horizon along the bottom. */
export const cosmos: SkinSpec = {
  id: "cosmos",
  group: "place",
  build: "easy",
  colors: {
    // The sky: a radial glow from bg1 (high on the left) out to bg2.
    bg1: "#2a1a6b",
    bg2: "#05030f",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#b9a6ff",
    track: "#ffffff33",
    /** The bright stars, and the fainter ones between them. */
    star: "#ffffff",
    starDim: "#ffffffb3",
    /** The planet horizon along the bottom: its lit rim, the shade it falls to, and its glow. */
    horizon: "#7a5cff",
    horizonShade: "#1b1247",
    /** The small planet in the corner, the light on it, and its ring. */
    planet: "#ffb347",
    planetShine: "#ffffff",
    planetRing: "#ffffffb3",
    /** The soft shadow under every piece of text. */
    shade: "#00000080",
    chipFill: "#ffffff26",
    chipBorder: "#ffffff80",
    /** No colour: the iPhone's invisible spacing boxes that set Manrope's lines where the showroom sets them. */
    clear: "#00000000",
  },
  colorways: [
    { id: "violet", swatch: "#7a5cff", colors: {} },
    {
      id: "mars",
      swatch: "#e0662b",
      colors: {
        bg1: "#4a1a10",
        bg2: "#0a0303",
        horizon: "#e0662b",
        horizonShade: "#5a1f0c",
        planet: "#ffe1c4",
        accent: "#ffb38a",
      },
    },
    {
      id: "nebula",
      swatch: "#19c2b0",
      colors: {
        bg1: "#6a1b6e",
        bg2: "#071a33",
        horizon: "#19c2b0",
        horizonShade: "#0a3a4a",
        planet: "#ff9de2",
        accent: "#ff9de2",
      },
    },
  ],
};
