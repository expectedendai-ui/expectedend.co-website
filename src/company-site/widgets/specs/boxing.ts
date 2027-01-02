import type { SkinSpec } from "../skins";

/** Boxing: a glove in the corner, fight-night type and the ropes along the bottom. */
export const boxing: SkinSpec = {
  id: "boxing",
  group: "sport",
  build: "font",
  colors: {
    bg1: "#111214",
    bg2: "#111214",
    ink: "#ffffff",
    inkMuted: "#f1f1f1",
    accent: "#e10600",
    track: "#ffffff26",
    tag: "#e10600",
    tagInk: "#ffffff",
    rope1: "#e10600",
    rope2: "#f4f4f4",
    rope3: "#1f5fbf",
    glove: "#e10600",
    gloveShade: "#b30500",
    gloveLine: "#3a0000",
    gloveShine: "#ffffff66",
    cuff: "#ffffff",
    shadow: "#00000059",
    clear: "#00000000",
  },
  colorways: [
    { id: "fightNight", swatch: "#e10600", colors: {} },
    {
      id: "canvas",
      swatch: "#f3efe6",
      colors: { bg1: "#f3efe6", bg2: "#f3efe6", ink: "#111111", inkMuted: "#222222", track: "#1111111f" },
    },
    {
      id: "titleBelt",
      swatch: "#f2c14e",
      colors: {
        bg1: "#221a07",
        bg2: "#120d03",
        ink: "#f2c14e",
        inkMuted: "#e6c36a",
        accent: "#f2c14e",
        track: "#f2c14e2e",
        tag: "#f2c14e",
        tagInk: "#120d03",
      },
    },
  ],
};
