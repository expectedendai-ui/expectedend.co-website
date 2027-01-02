import type { SkinSpec } from "../skins";

/** Memphis: playful 80s shapes, a dot grid, a dashed squiggle, a triangle and a little hoop. */
export const memphis: SkinSpec = {
  id: "memphis",
  group: "design",
  build: "font",
  colors: {
    bg1: "#fdf3e1",
    bg2: "#fdf3e1",
    ink: "#1a1a1a",
    inkMuted: "#1a1a1a",
    accent: "#ff5c8a",
    track: "#1a1a1a1f",
    // The dashed strip low on the left.
    stripe: "#19c2b0",
    // The triangle, and the + buttons with it.
    pop: "#ffd23f",
    // The little hoop under the dots.
    hoop: "#7a4dff",
    // The words on the + buttons, dark on every colourway because the buttons always are bright.
    chipInk: "#1a1a1a",
  },
  colorways: [
    { id: "cream", swatch: "#ff5c8a", colors: {} },
    {
      id: "mint",
      swatch: "#c9f3e6",
      colors: { bg1: "#c9f3e6", bg2: "#c9f3e6", accent: "#7a4dff", stripe: "#ff5c8a", hoop: "#19a0c2" },
    },
    {
      id: "black",
      swatch: "#18181b",
      colors: {
        bg1: "#18181b",
        bg2: "#18181b",
        ink: "#ffffff",
        inkMuted: "#ffffff",
        accent: "#ffd23f",
        track: "#ffffff2e",
        pop: "#ff5c8a",
      },
    },
  ],
};
