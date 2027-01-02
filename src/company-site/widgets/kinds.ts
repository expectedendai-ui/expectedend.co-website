export type WidgetLayout = "progress" | "numbers" | "hours" | "split" | "pace" | "foods" | "buddy";
export type WidgetShape = "ring" | "wave" | "glass" | "bar" | "body" | "battery" | "electrolytes";
export type WidgetMeter = "water" | "charge";
/** The layouts the Charge meter applies to. */
export const meterApplies = (layout: WidgetLayout) => layout === "progress" || layout === "numbers";
