import type { BubblesMood } from "./moods";

/**
 * Every look Bubbles has in the app: the part of src/lib/bubblesLook.ts there that the drawing needs (copied
 * January 2, 2027, with the whole closet). Saving and unlocking stay in the app.
 */

/** Sixteen colours, each a full set of his shades. Sunny is his own yellow, exactly as drawn before. */
export const BUBBLES_COLORS = [
  "sunny",
  "coral",
  "peach",
  "lime",
  "mint",
  "sky",
  "lilac",
  "rose",
  "berry",
  "snow",
  "midnight",
  "navy",
  "cherry",
  "forest",
  "grape",
  "steel",
] as const;
export type BubblesColor = (typeof BUBBLES_COLORS)[number];

/** The two crowns come last: the king's crown and the princess crown (a tiara). */
export const BUBBLES_HATS = [
  "none",
  "cap",
  "snapback",
  "beanie",
  "sweatband",
  "party",
  "bucket",
  "cowboy",
  "tophat",
  "viking",
  "halo",
  "pirate",
  "wizard",
  "visor",
  "chefHat",
  "gradCap",
  "propeller",
  "flowerCrown",
  "bunnyEars",
  "santa",
  "strawHat",
  "snorkel",
  "king",
  "princess",
] as const;
export type BubblesHat = (typeof BUBBLES_HATS)[number];

/** The faces he can rest in: the friendly ones, which keep his own shape and spikes. */
export const BUBBLES_RESTING_FACES = [
  "normal",
  "happy",
  "wink",
  "love",
  "cool",
  "proud",
  "cheeky",
  "sleepy",
  "smirk",
  "giga",
  "laughing",
  "pleading",
  "starstruck",
  "firedUp",
  "chill",
  "silly",
] as const satisfies readonly BubblesMood[];
export type BubblesRestingFace = (typeof BUBBLES_RESTING_FACES)[number];

/** His spikes, and the hairstyles that take the place of his top ones (the picker calls this tab Hair). */
export const BUBBLES_SPIKES = [
  "normal",
  "rockstar",
  "soft",
  "punk",
  "pompadour",
  "mohawk",
  "frostedTips",
  "libertySpikes",
  "fauxHawk",
  "curlyTop",
  "highTop",
  "afro",
  "ponytail",
  "bun",
  "bob",
  "braids",
  "longSleek",
  "locs",
  "waves",
  "spaceBuns",
  "edgar",
  "durag",
  "bigCurls",
  "sleekPony",
  "blowout",
  "boxBraids",
  "halfUp",
] as const;
export type BubblesSpikes = (typeof BUBBLES_SPIKES)[number];

/** The real hairstyles (drawn as hair, not as his spikes): these take a hair colour. */
export const BUBBLES_HAIRSTYLES = [
  "pompadour",
  "curlyTop",
  "highTop",
  "afro",
  "ponytail",
  "bun",
  "bob",
  "braids",
  "longSleek",
  "locs",
  "waves",
  "spaceBuns",
  "edgar",
  "durag",
  "bigCurls",
  "sleekPony",
  "blowout",
  "boxBraids",
  "halfUp",
] as const satisfies readonly BubblesSpikes[];

/** Hair colours: four natural ones, then four for fun. */
export const BUBBLES_HAIR_COLORS = ["brown", "black", "blond", "ginger", "silver", "pink", "blue", "purple"] as const;
export type BubblesHairColor = (typeof BUBBLES_HAIR_COLORS)[number];

/** Each hair colour as drawn: the hair itself, its outline and its shine. */
export const BUBBLES_HAIR_SHADES: Record<BubblesHairColor, { fill: string; line: string; shine: string }> = {
  brown: { fill: "#5a3216", line: "#2e1808", shine: "#96633a" },
  black: { fill: "#2a2320", line: "#0c0907", shine: "#6a5f57" },
  blond: { fill: "#e9b949", line: "#7a4f0c", shine: "#fff1c2" },
  ginger: { fill: "#c8561e", line: "#6a2508", shine: "#f4a066" },
  silver: { fill: "#dfe4ee", line: "#7d869a", shine: "#ffffff" },
  pink: { fill: "#ff7fb8", line: "#a3266a", shine: "#ffd6ea" },
  blue: { fill: "#4aa3ff", line: "#1a4f99", shine: "#c4e4ff" },
  purple: { fill: "#9b6bff", line: "#4a2a9c", shine: "#e0d2ff" },
};

export const BUBBLES_FIN_COLORS = [
  "aqua",
  "pink",
  "mint",
  "lilac",
  "coral",
  "sunset",
  "gold",
  "ruby",
  "midnight",
  "chrome",
  "rainbow",
  "galaxy",
] as const;
export type BubblesFinColor = (typeof BUBBLES_FIN_COLORS)[number];

/** The extras that are simply on or off. */
export const BUBBLES_EXTRAS = [
  "lipstick",
  "bow",
  "glasses",
  "mustache",
  "beard",
  "chain",
  "bowtie",
  "headphones",
  "eyepatch",
  "grill",
  "scarf",
  "freckles",
  "starEarring",
] as const;
export type BubblesExtra = (typeof BUBBLES_EXTRAS)[number];

/** Clothes for his body, one at a time (2 January 2027). */
export const BUBBLES_OUTFITS = [
  "hoodie",
  "jersey",
  "varsity",
  "tuxedo",
  "diver",
  "astronaut",
  "hero",
  "raincoat",
  "hawaiian",
  "puffer",
  "pajamas",
  "karate",
  "overalls",
  "chef",
  "football",
  "champ",
  "business",
  "businessLady",
  "cowboy",
] as const;
export type BubblesOutfit = (typeof BUBBLES_OUTFITS)[number];
/** Worn over the clothes (the Clothes tab), and the newer extras (the Extras tab). Any number at once, but see BUBBLES_SPOTS. */
export const BUBBLES_CLOTHES = [
  "gloves",
  "sneakers",
  "medal",
  "starGlasses",
  "lei",
  "watch",
  "twoWatches",
  "goldChains",
  "tutu",
] as const;
export const BUBBLES_ADDONS = [
  "wings",
  "jetpack",
  "bubbleGum",
  "shrimpPal",
  "eyeBlack",
  "whistle",
  "swimGoggles",
  "glam",
  "eyePatches",
  "rollers",
] as const;
export const BUBBLES_WEAR = [...BUBBLES_CLOTHES, ...BUBBLES_ADDONS] as const;
export type BubblesWear = (typeof BUBBLES_WEAR)[number];
/** Held in his fin, one at a time. */
export const BUBBLES_GEAR = [
  "basketball",
  "football",
  "soccerBall",
  "volleyball",
  "baseballBat",
  "tennisRacket",
  "pickleballPaddle",
  "golfClub",
  "hockeyStick",
  "lacrosseStick",
  "cricketBat",
  "dumbbell",
  "raceFlag",
  "sword",
  "microphone",
  "cash",
  "remote",
  "lipstick",
  "mascara",
] as const;
export type BubblesGear = (typeof BUBBLES_GEAR)[number];
/** The paint on his car, jet, plane and board. Red when none is picked. */
export const BUBBLES_PAINTS = {
  red: "#e5293f",
  orange: "#ff7a1a",
  yellow: "#ffc91f",
  green: "#22b35c",
  teal: "#14b8c4",
  blue: "#2468e5",
  purple: "#8e2bd9",
  pink: "#ff4fa0",
  white: "#f4f6fa",
  black: "#1d2230",
} as const;
export type BubblesPaint = keyof typeof BUBBLES_PAINTS;
export const BUBBLES_PAINT_NAMES = Object.keys(BUBBLES_PAINTS) as BubblesPaint[];

export type BubblesExtras = Record<BubblesExtra, boolean> & { finColor: BubblesFinColor | null };

export type BubblesLook = {
  color: BubblesColor;
  hat: BubblesHat;
  face: BubblesRestingFace;
  spikes: BubblesSpikes;
  extras: BubblesExtras;
  /** Null or missing: the hair colour he always had. */
  hairColor?: BubblesHairColor | null;
  /** These four are missing when there is nothing on. `wear` keeps the order of BUBBLES_WEAR. */
  outfit?: BubblesOutfit | null;
  gear?: BubblesGear | null;
  wear?: readonly BubblesWear[];
  paint?: BubblesPaint | null;
};

/** Classic Bubbles: yellow, no hat, his own face and spikes, nothing extra. Drawn exactly as he always was. */
const NO_EXTRAS = Object.freeze(Object.fromEntries(BUBBLES_EXTRAS.map((extra) => [extra, false]))) as Record<
  BubblesExtra,
  boolean
>;
export const CLASSIC_LOOK: BubblesLook = Object.freeze({
  color: "sunny",
  hat: "none",
  face: "normal",
  spikes: "normal",
  extras: Object.freeze({ ...NO_EXTRAS, finColor: null }),
}) as BubblesLook;

/** One colour's shades: body light to edge, spikes, belly, brows and the soft shadow at his base; `ink` is a pale mouth line for a dark body. */
export type BubblesShades = {
  hi: string;
  main: string;
  mid: string;
  edge: string;
  s1: string;
  s2: string;
  b1: string;
  b2: string;
  brow: string;
  ao: string;
  ink?: string;
};

export const BUBBLES_SHADES: Record<BubblesColor, BubblesShades> = {
  sunny: {
    hi: "#fff4c4",
    main: "#ffd84f",
    mid: "#f9b128",
    edge: "#d9821a",
    s1: "#f6b33a",
    s2: "#d57d12",
    b1: "#fff8e1",
    b2: "#ffe59a",
    brow: "#8a4b0e",
    ao: "#8a3a00",
  },
  coral: {
    hi: "#ffe4da",
    main: "#ff9b80",
    mid: "#ff7060",
    edge: "#d64a3c",
    s1: "#ff8a6c",
    s2: "#c9402f",
    b1: "#fff3ee",
    b2: "#ffd2c4",
    brow: "#8a261b",
    ao: "#7a1a10",
  },
  peach: {
    hi: "#fff2e4",
    main: "#ffc896",
    mid: "#ffa660",
    edge: "#dd7a2a",
    s1: "#ffb070",
    s2: "#c8691f",
    b1: "#fff8f0",
    b2: "#ffe1c4",
    brow: "#7e3c0c",
    ao: "#7a3300",
  },
  lime: {
    hi: "#fbffe2",
    main: "#ddf27a",
    mid: "#b8dc3c",
    edge: "#86ab18",
    s1: "#c6e34c",
    s2: "#7a9c12",
    b1: "#fdffef",
    b2: "#eef8b8",
    brow: "#4d5f0c",
    ao: "#3e5200",
  },
  mint: {
    hi: "#eafff5",
    main: "#93f0c4",
    mid: "#55d6a0",
    edge: "#22a676",
    s1: "#6fe0b0",
    s2: "#1d9468",
    b1: "#f3fff9",
    b2: "#cdf7e2",
    brow: "#145e43",
    ao: "#0b4a30",
  },
  sky: {
    hi: "#effaff",
    main: "#a6e3ff",
    mid: "#66c6f2",
    edge: "#2b8fd0",
    s1: "#7fd0f6",
    s2: "#2380bf",
    b1: "#f6fcff",
    b2: "#d4f0ff",
    brow: "#13467a",
    ao: "#0b3360",
  },
  lilac: {
    hi: "#f7efff",
    main: "#d6b9ff",
    mid: "#ad88f5",
    edge: "#7d5ad6",
    s1: "#c0a0fb",
    s2: "#6c4bc4",
    b1: "#fbf7ff",
    b2: "#e9dcff",
    brow: "#3f2a7a",
    ao: "#2e1b66",
  },
  rose: {
    hi: "#ffeef5",
    main: "#ffb6d3",
    mid: "#ff86b4",
    edge: "#d9538d",
    s1: "#ff9cc2",
    s2: "#c4477d",
    b1: "#fff7fa",
    b2: "#ffdbe9",
    brow: "#7a1f4a",
    ao: "#661036",
  },
  berry: {
    hi: "#ffe8ee",
    main: "#ff94ad",
    mid: "#ea5579",
    edge: "#b72a52",
    s1: "#f2738f",
    s2: "#a3224a",
    b1: "#fff3f6",
    b2: "#ffd0dc",
    brow: "#6e1230",
    ao: "#5a0a24",
  },
  // Snow is the palest, so his edge and spikes are a darker grey-blue: he still stands out on the Light theme's white.
  snow: {
    hi: "#ffffff",
    main: "#eef3f9",
    mid: "#cbd7e4",
    edge: "#8ea3bb",
    s1: "#dbe4ee",
    s2: "#7a91ab",
    b1: "#ffffff",
    b2: "#eef3f8",
    brow: "#3a4a5e",
    ao: "#2b3b52",
  },
  // Six bold, dark ones (12 December 2026). Each keeps a lighter edge and spikes than its body, so he stands
  // out on the dark Water theme, and pale brows, so his face still reads. `ink` is his mouth on a dark body.
  midnight: {
    hi: "#858da1",
    main: "#3c4151",
    mid: "#23262f",
    edge: "#5d6579",
    s1: "#7b8499",
    s2: "#4a5165",
    b1: "#a9b0c2",
    b2: "#737b90",
    brow: "#e8ecf5",
    ao: "#05060a",
    ink: "#f3f5fa",
  },
  navy: {
    hi: "#8fb0ee",
    main: "#2f55b0",
    mid: "#1c3884",
    edge: "#4f74cc",
    s1: "#6a90e6",
    s2: "#3558b4",
    b1: "#c7d8fb",
    b2: "#8eabea",
    brow: "#eaf1ff",
    ao: "#060f33",
    ink: "#f2f6ff",
  },
  cherry: {
    hi: "#ffb3ae",
    main: "#ee2b33",
    mid: "#c9141f",
    edge: "#8f0914",
    s1: "#f2434a",
    s2: "#990c17",
    b1: "#ffe9e6",
    b2: "#ffb9b3",
    brow: "#4f0309",
    ao: "#4a0006",
  },
  forest: {
    hi: "#9fdc9c",
    main: "#2f8f4a",
    mid: "#1c6b37",
    edge: "#3f9d58",
    s1: "#55b86c",
    s2: "#23743d",
    b1: "#d6f5d2",
    b2: "#9bdc9c",
    brow: "#effbe9",
    ao: "#04260f",
    ink: "#f3fff0",
  },
  grape: {
    hi: "#c9a4f5",
    main: "#7a3fc4",
    mid: "#59259c",
    edge: "#8a56d0",
    s1: "#a274e6",
    s2: "#6a36b4",
    b1: "#ead9ff",
    b2: "#c3a1f2",
    brow: "#f6edff",
    ao: "#1c0640",
    ink: "#faf4ff",
  },
  steel: {
    hi: "#e3e8ee",
    main: "#9aa5b1",
    mid: "#747f8c",
    edge: "#4f5a67",
    s1: "#8d98a5",
    s2: "#48525e",
    b1: "#f1f4f7",
    b2: "#cfd6dd",
    brow: "#1f2730",
    ao: "#161c24",
  },
};

/**
 * The tail and fins in a colour of their own: the stops of their gradient, light to dark (rainbow and galaxy
 * run through more than two). Without one they match his spikes. Six more came on 15 December 2026, and
 * three of the purchase ones.
 */
export const BUBBLES_FIN_SHADES: Record<BubblesFinColor, readonly string[]> = {
  aqua: ["#8fe2ff", "#1a7fb8"],
  pink: ["#ffb3d4", "#d94f8a"],
  mint: ["#b4f5d2", "#1f9e63"],
  lilac: ["#ddcbff", "#7a52d9"],
  coral: ["#ffbfa8", "#e5533a"],
  sunset: ["#ffd27a", "#ff8a3d", "#e8455e"],
  gold: ["#ffe07a", "#d99a00"],
  ruby: ["#ff8a99", "#b3112e"],
  midnight: ["#7d8cff", "#1c2475"],
  chrome: ["#ffffff", "#c3cad8", "#6f7a90"],
  rainbow: ["#ff5c5c", "#ffa63d", "#ffe14d", "#4fd67a", "#4aa3ff", "#9b6bff"],
  galaxy: ["#ff8ae2", "#7b5cff", "#1d1450"],
};
