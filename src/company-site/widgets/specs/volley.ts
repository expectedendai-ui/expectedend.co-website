import type { SkinSpec } from "../skins";

/** Volleyball: the ball in the air above the net, indoors, on the beach or under the lights. */
export const volley: SkinSpec = {
  id: "volley",
  group: "sport",
  build: "art",
  colors: {
    bg1: "#2468cc",
    bg2: "#174a99",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#ffd23f",
    track: "#ffffff40",
    net: "#ffffffd9",
    chipFill: "#ffffff",
    chipInk: "#174a99",
    sandInk: "#6b3a12",
    ballWhite: "#ffffff",
    ballYellow: "#ffd23f",
    ballBlue: "#1f5fbf",
    ballLine: "#14306b",
    ballShadow: "#00000040",
    textShadow: "#00000059",
  },
  colorways: [
    { id: "indoor", swatch: "#2468cc", colors: {} },
    // Royal blue court, deep navy, white lines and a silver ring and ball.
    {
      id: "royal",
      swatch: "#003da5",
      colors: {
        bg1: "#003da5",
        bg2: "#003057",
        accent: "#d9d9db",
        track: "#ffffff2b",
        net: "#ffffffe6",
        chipInk: "#003057",
        ballYellow: "#c4c7ce",
        ballBlue: "#003da5",
        ballLine: "#003057",
      },
    },
    {
      id: "beach",
      swatch: "#f3d9a4",
      variant: "beach",
      colors: {
        bg1: "#35b6f2",
        bg2: "#f3d9a4",
        accent: "#a8240f",
        track: "#12304a26",
        net: "#ffffffe6",
        chipInk: "#b5651d",
        ink: "#12304a",
        inkMuted: "#12304a",
        textShadow: "#00000000",
      },
    },
    {
      id: "night",
      swatch: "#14213d",
      colors: { bg1: "#14213d", bg2: "#0b1426", accent: "#fca311", track: "#ffffff2b", net: "#ffffffb3", chipInk: "#14213d" },
    },
  ],
};
