import type { SkinSpec } from "../skins";

/** Tennis: the ball's felt and its two seams, or the lines of a real court in hard-court blue or clay. */
export const tennis: SkinSpec = {
  id: "tennis",
  group: "sport",
  build: "easy",
  colors: {
    bg1: "#cfe93a",
    bg2: "#cfe93a",
    ink: "#17361c",
    inkMuted: "#24492a",
    accent: "#17361c",
    track: "#17361c24",
    grain: "#ffffff40",
    seam: "#ffffffe6",
    line: "#ffffffb3",
    labelBg: "#17361c",
    labelInk: "#cfe93a",
    chipInk: "#cfe93a",
    /** On iPhone, the see-through boxes that fit the tall lines of the bundled fonts to the showroom's. */
    clear: "#00000000",
  },
  colorways: [
    { id: "ball", swatch: "#cfe93a", colors: {} },
    {
      id: "hardCourt",
      swatch: "#2a62c9",
      variant: "court",
      colors: {
        bg1: "#2a62c9",
        bg2: "#2a62c9",
        ink: "#ffffff",
        inkMuted: "#eef3ff",
        accent: "#d7f23a",
        track: "#ffffff33",
        grain: "#00000000",
        labelBg: "#ffffff",
        labelInk: "#17361c",
        chipInk: "#17361c",
      },
    },
    {
      id: "clay",
      swatch: "#c8623a",
      variant: "court",
      colors: {
        bg1: "#c8623a",
        bg2: "#c8623a",
        ink: "#ffffff",
        inkMuted: "#fff2e8",
        accent: "#fff2c9",
        track: "#ffffff33",
        grain: "#00000014",
        labelBg: "#ffffff",
        labelInk: "#17361c",
        chipInk: "#7a3418",
      },
    },
  ],
};
