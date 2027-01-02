/**
 * The picture in a widget's top right corner (a ball, a fruit, a sticker, the sun, a snowflake), which the
 * person can take off with the button on the Widgets page (`hideCorner` in widgetAppearance.ts).
 *
 * Each style draws with up to five parts (its ::before and ::after, and the .wg__deco a and b and .wg__panel
 * elements), and which of them make up the corner picture differs from style to style, so this list names
 * them, read off every style drawn part by part. Only what sits in the top right corner is named: a sticker
 * elsewhere on the face, and the style's scenery, stay. A style not listed has no corner picture.
 *
 * The iPhone widget draws the same pictures with `CornerArt` (WaterWidgetSkins.swift), one per part here.
 */
/** A part of a style's drawing that can sit in the corner. */
type ArtPart = "before" | "after" | "a" | "b" | "panel";

export const WIDGET_CORNER_ART: Readonly<Record<string, readonly ArtPart[]>> = {
  // Designs: the logo coin, the stickers, the shapes, the moon, the seal, the crosshair.
  mybiblelens: ["a"],
  swiss: ["a"],
  y2k: ["a", "b"],
  pixel: ["a"],
  cyber: ["a"],
  surreal: ["a"],
  max: ["a"],
  wabi: ["b"],
  boho: ["a"],
  blackheart: ["before", "a", "b"],
  mosh: ["after", "a", "b"],
  slay: ["before", "after", "a"],
  coquette: ["before", "a"],
  lipgloss: ["after", "a"],
  popprincess: ["before", "a"],
  // Sea creatures, each with its sticker outline.
  turtle: ["before", "a"],
  dolphin: ["before", "a"],
  whale: ["before", "a"],
  octopus: ["before", "a"],
  jelly: ["before", "a"],
  seahorse: ["before", "a"],
  // Charge: the bolts.
  spark: ["a", "b"],
  electro: ["a"],
  // Seasons and places: the sun, the moon, the planet, the snowflake, the blossoms, the leaves.
  winter: ["b"],
  spring: ["a", "b"],
  summer: ["a"],
  autumn: ["a", "b"],
  envmtn: ["a"],
  envbeach: ["a"],
  envforest: ["a"],
  envdesert: ["a"],
  envcity: ["a"],
  cosmos: ["a", "b"],
  // Sports: the balls, the puck, the paddle, the glove, the horseshoe, the stumps, the cap, the flag and
  // its green, the racing stripes, and the stickers (shoe, dumbbell, bike, mat, Pilates ring, kettlebell).
  hoops: ["a"],
  gridiron: ["a", "b"],
  pitch: ["b"],
  track: ["a"],
  volley: ["a", "b"],
  hockey: ["b"],
  pickle: ["a"],
  cricket: ["b"],
  derby: ["a"],
  silks: ["a", "b"],
  boxing: ["a", "b"],
  golf: ["after", "a", "b"],
  race: ["a", "b"],
  run: ["before", "a"],
  xc: ["before", "a"],
  gym: ["before", "a"],
  yoga: ["before", "a"],
  pilates: ["before", "a"],
  wod: ["before", "a"],
  cycle: ["before", "a"],
  // Fruit: the fruit in the corner and its leaf.
  strawberry: ["a"],
  banana: ["a"],
  orange: ["a"],
  lemon: ["a"],
  mango: ["a", "b"],
  pineapple: ["a"],
  blueberry: ["a"],
  grape: ["a", "b"],
  apple: ["a", "b"],
  peach: ["a", "b"],
  kiwi: ["a", "b"],
};

/**
 * The styles whose corner picture is so wide that the small Foods face has no room left for its longer title
 * ("FROM FOOD") and amount, with the room their title row keeps for it (the style's own .wg__meta margin).
 * On that one face the picture is drawn smaller, toward its corner, and keeps FOODS_CORNER instead. The iPhone
 * and Android widgets do the same (SkinRegistry in WaterWidgetSkins.swift and SkinLook.kt).
 */
export const WIDE_CORNERS: Readonly<Record<string, number>> = {
  turtle: 54,
  dolphin: 52,
  whale: 54,
  octopus: 52,
  jelly: 54,
  seahorse: 56,
  run: 68,
  gym: 68,
  yoga: 68,
  pilates: 64,
  wod: 68,
  cycle: 56,
  coquette: 50,
  slay: 54,
  lipgloss: 50,
  popprincess: 50,
  blackheart: 50,
  mosh: 50,
};
export const FOODS_CORNER = 28;

/** How much smaller the corner picture is drawn on this face, or null where it keeps its size. */
export function smallerCorner(skin: string, size: string, layout: string): number | null {
  const room = WIDE_CORNERS[skin];
  return room && size === "small" && layout === "foods" ? FOODS_CORNER / room : null;
}

/** Whether `skin` has a corner picture to take off. */
export function hasCornerArt(skin: string): boolean {
  return (WIDGET_CORNER_ART[skin]?.length ?? 0) > 0;
}

/** The parts of `skin` that make up its corner picture, as the face's data-corner-off value. */
export function cornerArtFor(skin: string): string {
  return (WIDGET_CORNER_ART[skin] ?? []).join(" ");
}
