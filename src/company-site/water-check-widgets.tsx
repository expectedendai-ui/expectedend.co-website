import * as React from "react";
import { useTranslation } from "react-i18next";
import { Bubbles, useMotionWanted } from "./water-check-bubbles";
import { type FaceText, formatWater, hourMarks, ML_PER_OZ, sampleFaceNumbers, sampleTime } from "./widgets/face-model";
import type { WidgetShape } from "./widgets/kinds";
import { SKIN_FONTS_HREF, skinPayload, skinSpec } from "./widgets/skins";
import { type FaceSize, WidgetFace } from "./widgets/widget-face";

/** The day on the widgets: the same 81 oz goal as the rest of the page. */
const GOAL_OZ = 81;
const POURS = { glass: 8, bottle: 16.9 } as const;
const SPORTS = ["run", "hoops", "pitch", "gym", "swim", "gridiron"] as const;
type Sport = (typeof SPORTS)[number];

type Tile = readonly [skin: string, shape: WidgetShape, full: number];
const WALL: readonly (readonly Tile[])[] = [
  [
    ["turtle", "ring", 0.64],
    ["slay", "ring", 0.88],
    ["hoops", "ring", 0.51],
    ["cosmos", "ring", 0.72],
    ["watermelon", "ring", 0.4],
    ["pixel", "battery", 0.75],
    ["hockey", "ring", 0.93],
    ["winter", "glass", 0.58],
    ["pride", "wave", 0.66],
    ["volley", "ring", 0.47],
    ["y2k", "ring", 0.81],
    ["banana", "ring", 0.35],
  ],
  [
    ["dolphin", "ring", 0.77],
    ["synth", "ring", 0.62],
    ["diamond", "ring", 0.45],
    ["coquette", "ring", 0.9],
    ["envbeach", "wave", 0.55],
    ["strawberry", "ring", 0.7],
    ["golf", "ring", 0.38],
    ["jelly", "ring", 0.84],
    ["autumn", "ring", 0.5],
    ["memphis", "bar", 0.68],
    ["cycle", "ring", 0.59],
    ["aurora", "ring", 0.96],
  ],
  [
    ["octopus", "ring", 0.52],
    ["boxing", "ring", 0.86],
    ["groovy", "ring", 0.6],
    ["envmtn", "ring", 0.43],
    ["pineapple", "ring", 0.74],
    ["tennis", "ring", 0.91],
    ["spring", "glass", 0.65],
    ["gridiron", "ring", 0.49],
    ["summer", "ring", 0.8],
  ],
];

function useFaces() {
  const { t, i18n } = useTranslation("water");
  const locale = i18n.resolvedLanguage ?? i18n.language;
  return React.useMemo(() => {
    const unit = locale.startsWith("en") ? ("oz" as const) : ("ml" as const);
    // Whole numbers where people count in milliliters, like the app shows them.
    const goalMl = unit === "oz" ? GOAL_OZ * ML_PER_OZ : 2400;
    const goal = formatWater(goalMl, unit, locale);
    const text: FaceText = {
      title: t("landing.widgets.face.title"),
      ofGoal: t("landing.widgets.face.ofGoal", { goal }),
      ofGoalToday: t("landing.widgets.face.ofGoalToday", { goal }),
      ofYourGoal: t("landing.widgets.face.ofYourGoal"),
      glass: t("landing.widgets.face.glass"),
      bottle: t("landing.widgets.face.bottle"),
      time: sampleTime(locale),
      hourMarks: hourMarks(locale),
      // The website shows only the Progress layout, which never says these.
      ...{
        drinks: "",
        food: "",
        fromFood: "",
        pace: "",
        paceStatus: "",
        mood: "",
        byTheHour: "",
        sources: "",
        charge: "",
        sodiumToday: "",
        electrolytes: "",
      },
    };
    return {
      text,
      goalMl,
      numbers: (full: number) => sampleFaceNumbers(goalMl, unit, locale, { watermelon: "", soup: "" }, full),
      label: (skin: string, full: number) =>
        `${t(`landing.widgets.names.${skin}`)}. ${t("landing.widgets.face.label", { current: formatWater(goalMl * full, unit, locale), goal })}`,
      name: (skin: string) => t(`landing.widgets.names.${skin}`),
      reached: t("landing.widgets.face.goalReached"),
    };
  }, [locale, t]);
}
type Faces = ReturnType<typeof useFaces>;

/** A fill that pours to where it is going. `pour(from)` starts again from there, or from wherever it is. */
function useFill(to: number, moving: boolean) {
  const [full, setFull] = React.useState(to);
  const now = React.useRef(to);
  const frame = React.useRef(0);
  const pour = React.useCallback(
    (target: number, from = now.current) => {
      cancelAnimationFrame(frame.current);
      if (!moving) {
        now.current = target;
        setFull(target);
        return;
      }
      let start = 0;
      const step = (time: number) => {
        start ||= time;
        const k = Math.max(0, Math.min(1, (time - start) / 1000));
        now.current = from + (target - from) * (1 - (1 - k) ** 3);
        setFull(now.current);
        if (k < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [moving]
  );
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return [full, pour] as const;
}

/** Leans whatever it is on toward the pointer. Written straight to the element: nothing here redraws. */
const lean = {
  onPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
    const y = Math.max(0, Math.min(1, (event.clientY - box.top) / box.height));
    const { style } = event.currentTarget;
    style.setProperty("--ry", `${((x - 0.5) * 26).toFixed(1)}deg`);
    style.setProperty("--rx", `${((0.5 - y) * 26).toFixed(1)}deg`);
    style.setProperty("--gx", `${(x * 100).toFixed(0)}%`);
    style.setProperty("--gy", `${(y * 100).toFixed(0)}%`);
  },
  onPointerLeave(event: React.PointerEvent<HTMLElement>) {
    for (const name of ["--rx", "--ry"]) event.currentTarget.style.removeProperty(name);
  },
};

function Face({
  faces,
  skin,
  colorway,
  shape,
  full,
  size,
  onLog,
}: {
  faces: Faces;
  skin: string;
  colorway: number;
  shape: WidgetShape;
  full: number;
  size: FaceSize;
  onLog?: (kind: "glass" | "bottle") => void;
}) {
  const id = `wcw${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const look = skinPayload(skin, colorway);
  if (!look) return null;
  return (
    <WidgetFace
      id={id}
      skin={skin}
      colorway={look.colorway}
      variant={look.variant}
      colors={look.colors}
      layout="progress"
      shape={shape}
      size={size}
      text={faces.text}
      numbers={faces.numbers(full)}
      label={faces.label(skin, full)}
      onLog={onLog}
    />
  );
}

/** One small widget that pops when pointed at. What a press does is up to whoever shows it. */
const Small = React.memo(function Small({
  faces,
  tile: [skin, shape, rest],
  twin = false,
  pressed,
  onPress,
  moving,
}: {
  faces: Faces;
  tile: Tile;
  twin?: boolean;
  pressed?: boolean;
  onPress?: () => void;
  moving: boolean;
}) {
  const [full, pour] = useFill(rest, moving);
  const [colorway, setColorway] = React.useState(0);
  const colors = skinSpec(skin)?.colorways.length ?? 1;
  return (
    <button
      type="button"
      className="wcw-tile"
      data-skin={skin}
      aria-hidden={twin || undefined}
      tabIndex={twin ? -1 : undefined}
      aria-pressed={pressed}
      {...lean}
      onPointerEnter={(event) => event.pointerType === "mouse" && pour(rest, 0)}
      onClick={() => {
        if (onPress) onPress();
        else setColorway((current) => (current + 1) % colors);
        pour(rest, 0);
      }}
    >
      <span className="wcw-pop">
        <Face faces={faces} skin={skin} colorway={colorway} shape={shape} full={full} size="small" />
        <i className="wcw-shine" />
      </span>
      <span className="wcw-name" aria-hidden="true">
        {faces.name(skin)}
      </span>
    </button>
  );
});

/** A widget that works: Glass and Bottle pour into it, and a sport picked beside it is what it wears. */
function WidgetPlay() {
  const faces = useFaces();
  const moving = useMotionWanted();
  const START = 0.51;
  const [sport, setSport] = React.useState<Sport>("run");
  const [full, pour] = useFill(START, moving);
  const goal = React.useRef(START);
  const [drops, setDrops] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const log = (kind: "glass" | "bottle") => {
    // A full day starts over, so there is always something to pour into.
    const from = goal.current >= 1 ? 0 : goal.current;
    goal.current = Math.min(1, from + POURS[kind] / GOAL_OZ);
    setDone(goal.current >= 1);
    setDrops((count) => count + 1);
    pour(goal.current, from);
  };
  const wear = (next: Sport) => {
    setSport(next);
    pour(goal.current, 0);
  };
  return (
    <div className="wcw-play">
      <div className="wcw-big" {...lean}>
        <div className="wcw-pop" key={sport}>
          <Face faces={faces} skin={sport} colorway={0} shape="ring" full={full} size="medium" onLog={log} />
          <i className="wcw-shine" />
        </div>
        {drops > 0 && (
          <span key={drops} className="wcw-drops" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
              <i key={n} style={{ "--n": n } as React.CSSProperties} />
            ))}
          </span>
        )}
        <span className="wcw-fish" data-on={done} aria-hidden="true">
          <Bubbles trick={done ? "cheer" : "swim"} trickKey={done ? drops : 0} size={96} />
        </span>
        <output className="wcw-done" data-on={done}>
          {done ? faces.reached : ""}
        </output>
      </div>
      <div className="wcw-around">
        {SPORTS.map((skin, index) => (
          <Small
            key={skin}
            faces={faces}
            tile={[skin, "ring", 0.45 + ((index * 7) % 10) / 20]}
            pressed={skin === sport}
            onPress={() => wear(skin)}
            moving={moving}
          />
        ))}
      </div>
    </div>
  );
}

/** The wall: rows of real widgets drifting past each other. A row waits while someone is on it. */
function WidgetWall() {
  const faces = useFaces();
  const moving = useMotionWanted();
  const wall = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    if (!wall.current || typeof window.IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting));
    observer.observe(wall.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={wall} className="wcw-wall" data-on={on && moving} data-still={!moving}>
      {WALL.map((row, index) => (
        <div key={row[0][0]} className="wcw-row">
          <div
            className="wcw-belt"
            style={{ "--many": row.length, "--way": index % 2 ? "reverse" : "normal" } as React.CSSProperties}
          >
            {row.map((tile) => (
              <Small key={tile[0]} faces={faces} tile={tile} moving={moving} />
            ))}
            {moving && row.map((tile) => <Small key={`twin-${tile[0]}`} faces={faces} tile={tile} twin moving={moving} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function WaterWidgets({ kind }: { kind: "play" | "wall" }) {
  // The styles' own fonts: one list, and each font is fetched only when a widget on screen uses it.
  React.useEffect(() => {
    if (document.querySelector("link[data-widget-fonts]")) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = SKIN_FONTS_HREF;
    link.dataset.widgetFonts = "true";
    document.head.appendChild(link);
  }, []);
  return kind === "play" ? <WidgetPlay /> : <WidgetWall />;
}
