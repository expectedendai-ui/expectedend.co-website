/**
 * What the preview face says: the same numbers and sentences the iPhone widget works out in FaceModel
 * (WaterWidgetViews.swift), for one sample day.
 *
 * A sample rather than the person's real day, so every style is compared on the same picture: just over
 * half way, mostly drunk and a little eaten, at ten past two in the afternoon. It is scaled to the
 * person's own goal and unit, so the numbers still look like theirs.
 */
export type WaterUnit = "oz" | "ml";
export const ML_PER_OZ = 29.5735;

export function formatWater(amountMl: number, unit: WaterUnit, locale: string): string {
  const amount = unit === "oz" ? Math.round((amountMl / ML_PER_OZ) * 10) / 10 : Math.round(amountMl);
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(amount)} ${unit}`;
}

export type FaceText = {
  title: string;
  ofGoal: string;
  ofGoalToday: string;
  ofYourGoal: string;
  drinks: string;
  food: string;
  fromFood: string;
  pace: string;
  paceStatus: string;
  mood: string;
  byTheHour: string;
  sources: string;
  glass: string;
  bottle: string;
  time: string;
  hourMarks: [string, string, string];
  /** The Charge meter's title and the line under its sodium figure. */
  charge: string;
  sodiumToday: string;
  /** The Electrolytes shape's title. */
  electrolytes: string;
};

export type FaceNumbers = {
  fraction: number;
  /** Where an even drinker would be by the sample time. */
  expected: number;
  percent: string;
  total: { figure: string; unit: string };
  totalText: string;
  drinks: string;
  food: string;
  foodText: string;
  drinkFraction: number;
  foodFraction: number;
  foods: { name: string; amount: string }[];
  /** Sixteen hours, 07:00 to 23:00, each as a share of the busiest. */
  hours: number[];
  /** Raw values the count-up animates toward. */
  totalValue: number;
  decimals: number;
  /** The Charge meter: today's charge as a share, printed, and the sodium behind it. */
  charge: { fraction: number; percent: string; sodium: string; sodiumValue: number; electrolytes: ElectroBar[] };
};

/** One bar of the Electrolytes shape: the chemical symbol (the same in every language) and its share. */
export type ElectroBar = {
  key: "sodium" | "potassium" | "magnesium" | "calcium";
  symbol: string;
  fraction: number;
  percent: string;
};
export const ELECTRO_SYMBOLS = { sodium: "Na", potassium: "K", magnesium: "Mg", calcium: "Ca" } as const;

/** The four bars from Daily Value percentages, each bar capped at full. */
export function electroBars(percents: Record<ElectroBar["key"], number>, locale: string): ElectroBar[] {
  const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  return (Object.keys(ELECTRO_SYMBOLS) as ElectroBar["key"][]).map((key) => ({
    key,
    symbol: ELECTRO_SYMBOLS[key],
    fraction: Math.min(Math.max(percents[key] / 100, 0), 1),
    percent: format.format(percents[key] / 100),
  }));
}

/** The sample day, as shares: 51% of the goal, three quarters of it drunk. */
const SAMPLE = { fraction: 0.505, drinkShare: 0.738, watermelonShare: 0.385 };
/** A sports drink and a coconut water by the afternoon: 62% charged, 640 mg of sodium. */
const SAMPLE_CHARGE = { fraction: 0.62, sodiumMg: 640, electrolytes: { sodium: 28, potassium: 64, magnesium: 81, calcium: 75 } };
/** Ten past two, which puts an even drinker 45% of the way through a 7 to 23 day. */
const SAMPLE_HOUR = 14 + 10 / 60;
/** Logged at 8:05, 10:20, 12:40 and 12:45, 13:30, 14:05: the same day the widget bench draws. */
const SAMPLE_HOURS = [0, 8, 0, 10.3, 0, 12.7, 7.5, 8, 0, 0, 0, 0, 0, 0, 0, 0];

function splitUnit(text: string): { figure: string; unit: string } {
  const space = text.lastIndexOf(" ");
  return space < 0 ? { figure: text, unit: "" } : { figure: text.slice(0, space), unit: text.slice(space + 1) };
}

export function sampleFaceNumbers(
  goalMl: number,
  unit: WaterUnit,
  locale: string,
  foodNames: { watermelon: string; soup: string },
  fraction = SAMPLE.fraction
): FaceNumbers {
  const goal = goalMl > 0 ? goalMl : 92 * ML_PER_OZ;
  const totalMl = goal * fraction;
  const drinkMl = totalMl * SAMPLE.drinkShare;
  const foodMl = totalMl - drinkMl;
  const watermelonMl = foodMl * SAMPLE.watermelonShare;
  const format = (ml: number) => formatWater(ml, unit, locale);
  const figure = (ml: number) => splitUnit(format(ml)).figure;
  const peak = Math.max(...SAMPLE_HOURS);
  const foods = [
    { name: foodNames.soup, ml: foodMl - watermelonMl },
    { name: foodNames.watermelon, ml: watermelonMl },
  ];
  return {
    fraction,
    expected: Math.min(Math.max((SAMPLE_HOUR - 7) / 16, 0), 1),
    percent: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(fraction),
    total: splitUnit(format(totalMl)),
    totalText: format(totalMl),
    drinks: figure(drinkMl),
    food: figure(foodMl),
    foodText: format(foodMl),
    drinkFraction: drinkMl / goal,
    foodFraction: foodMl / goal,
    foods: foods.map((food) => ({ name: food.name, amount: figure(food.ml) })),
    hours: SAMPLE_HOURS.map((level) => level / peak),
    totalValue: unit === "oz" ? Math.round((totalMl / ML_PER_OZ) * 10) / 10 : Math.round(totalMl),
    decimals: unit === "oz" ? 1 : 0,
    charge: {
      fraction: SAMPLE_CHARGE.fraction,
      percent: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(SAMPLE_CHARGE.fraction),
      sodium: new Intl.NumberFormat(locale).format(SAMPLE_CHARGE.sodiumMg),
      sodiumValue: SAMPLE_CHARGE.sodiumMg,
      electrolytes: electroBars(SAMPLE_CHARGE.electrolytes, locale),
    },
  };
}

/** The droplet's mood line, by how full it is. Same bands as the widget. */
export function moodKey(fraction: number): "goalReached" | "buddyAlmost" | "buddyHalf" | "buddyGoing" | "buddyStart" {
  if (fraction >= 1) return "goalReached";
  if (fraction >= 0.75) return "buddyAlmost";
  if (fraction >= 0.45) return "buddyHalf";
  if (fraction >= 0.2) return "buddyGoing";
  return "buddyStart";
}

/** Ahead, on pace or behind, by more than a tenth of the goal. Same rule as the widget. */
export function paceKey(fraction: number, expected: number): "paceAhead" | "paceOn" | "paceBehind" {
  const lead = fraction - expected;
  if (lead > 0.1) return "paceAhead";
  if (lead < -0.1) return "paceBehind";
  return "paceOn";
}

/** The first, middle and last hour of the bars (7, 15 and 22 o'clock) in the person's own clock. */
export function hourMarks(locale: string): [string, string, string] {
  const format = new Intl.DateTimeFormat(locale, { hour: "numeric" });
  const at = (hour: number) => format.format(new Date(2026, 8, 20, hour));
  return [at(7), at(15), at(22)];
}

export function sampleTime(locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 8, 20, 14, 10));
}
