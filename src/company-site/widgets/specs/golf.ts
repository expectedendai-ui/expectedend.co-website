import type { SkinSpec } from "../skins";

/** Golf: a mown fairway up to a striped putting green, with the hole and its flag in the corner. */
export const golf: SkinSpec = {
  id: "golf",
  group: "sport",
  build: "font",
  colors: {
    bg1: "#5fb85a",
    bg2: "#55ad51",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#ffffff",
    track: "#ffffff47",
    dimple: "#00000014",
    green1: "#9be08a",
    green2: "#8fd67e",
    fringe: "#4a9a44",
    hole: "#1e4d2b",
    pole: "#ffffff",
    flag: "#e63946",
    chip: "#ffffff",
    chipInk: "#1e4d2b",
    textShadow: "#0f3d1a80",
  },
  colorways: [
    {
      id: "fairway",
      swatch: "#2f7d3a",
      colors: {
        bg1: "#2f7d3a",
        bg2: "#2a7234",
        fringe: "#3f9346",
      },
    },
    {
      id: "bunker",
      swatch: "#ead9a8",
      colors: {
        bg1: "#ead9a8",
        bg2: "#e3d09a",
        ink: "#3a4a22",
        inkMuted: "#3a4a22",
        accent: "#2e7d32",
        track: "#3a4a2224",
        fringe: "#5fb85a",
        hole: "#8a7a4a",
        pole: "#3a4a22",
        textShadow: "#0f3d1a00",
      },
    },
    {
      id: "ball",
      swatch: "#fbfbf8",
      variant: "ball",
      colors: {
        bg1: "#fbfbf8",
        bg2: "#fbfbf8",
        ink: "#1e4d2b",
        inkMuted: "#1e4d2b",
        accent: "#2e7d32",
        track: "#1e4d2b1f",
        fringe: "#5fb85a",
        pole: "#1e4d2b",
        textShadow: "#0f3d1a00",
      },
    },
  ],
};
