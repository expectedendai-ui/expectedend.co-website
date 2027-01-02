import type { SkinSpec } from "../skins";

/** Baseball: a ball's hand-stitched seams down both edges (or a pinstripe jersey) and a jersey script title. */
export const diamond: SkinSpec = {
  id: "diamond",
  group: "sport",
  build: "font",
  colors: {
    bg1: "#f7f1e3",
    bg2: "#f7f1e3",
    ink: "#1a2a4a",
    inkMuted: "#2c3d60",
    accent: "#c8102e",
    track: "#1a2a4a1f",
    // The stitches; the curve under them is the same colour at 35%.
    seam: "#c8102e",
    // The jersey's pinstripes. The showroom painted them 13% navy over a see-through gap, so they showed
    // its dark page through; this is the solid navy they looked like.
    pin: "#09192d",
    labelInk: "#c8102e",
    chipInk: "#ffffff",
    // No colour: the unpainted boxes the iPhone face uses to nudge text into place.
    clear: "#00000000",
  },
  colorways: [
    { id: "ball", swatch: "#f7f1e3", colors: {} },
    {
      id: "pinstripe",
      swatch: "#ffffff",
      variant: "pinstripe",
      colors: { bg1: "#ffffff", bg2: "#ffffff", accent: "#1a2a4a", labelInk: "#1a2a4a" },
    },
    {
      id: "navy",
      swatch: "#16264a",
      colors: {
        bg1: "#16264a",
        bg2: "#16264a",
        ink: "#ffffff",
        inkMuted: "#e6ebf5",
        accent: "#ff5a6e",
        track: "#ffffff2b",
        // The showroom's red seam through `brightness(1.6) saturate(0.6)`, worked out once.
        seam: "#b82f4b",
        labelInk: "#ffffff",
      },
    },
  ],
};
