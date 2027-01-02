import type { SkinSpec } from "../skins";

/** Beach: sun, sea and warm sand, with the sun (or the moon) in the corner. */
export const envbeach: SkinSpec = {
  id: "envbeach",
  group: "place",
  build: "art",
  colors: {
    // The sky: bg1 at the top, bg2 at the bottom.
    bg1: "#1f9ff0",
    bg2: "#9fe0ff",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#ff6b4a",
    track: "#ffffff4d",
    /** The band of sea behind the sand. */
    sea: "#0f86c8",
    /** The sand along the bottom. */
    sand: "#f0d49a",
    /** Text that sits on the sand, and the + buttons' labels. */
    sandInk: "#6b4a1c",
    /** The sun or moon in the corner, and its halo. */
    orb: "#ffd93b",
    /** The soft shadow under the text in the sky. */
    shade: "#00000073",
    chipFill: "#ffffffe6",
    chipBorder: "#ffffff",
    /** Nothing: the fill of the invisible boxes the iPhone face uses only to fit Manrope's tall lines. */
    clear: "#00000000",
  },
  colorways: [
    {
      id: "day",
      swatch: "#1f9ff0",
      colors: {
        ink: "#06223f",
        inkMuted: "#06223f",
        accent: "#a8240f",
        track: "#06223f26",
        shade: "#00000000",
      },
    },
    {
      id: "sunset",
      swatch: "#ff6f61",
      colors: {
        bg1: "#ff6f61",
        bg2: "#ffc38a",
        sea: "#b0476e",
        sand: "#f3d2a0",
        accent: "#7a1230",
        orb: "#fff3b0",
        ink: "#3f0f1c",
        inkMuted: "#3f0f1c",
        track: "#3f0f1c26",
        shade: "#00000000",
      },
    },
    {
      id: "night",
      swatch: "#0c1d44",
      colors: {
        bg1: "#0c1d44",
        bg2: "#2a4d86",
        sea: "#123a6b",
        sand: "#c9b98a",
        sandInk: "#3a2f14",
        accent: "#ffd98a",
        orb: "#eef3ff",
      },
    },
  ],
};
