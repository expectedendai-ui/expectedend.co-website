import type * as React from "react";
import type { BodyShape } from "./body-outline";
import { cornerArtFor, smallerCorner } from "./corner";
import type { FaceNumbers, FaceText } from "./face-model";
import { BATTERY_FILL, BATTERY_PATH, BODY_FILL, BOLT_PATH, bodyFigurePath } from "./figures";
import { meterApplies, type WidgetLayout, type WidgetMeter, type WidgetShape } from "./kinds";
import { type SkinColors, skinCssVars } from "./skins";
import "./face.css";
import "./css/index.css";

export type FaceSize = "small" | "medium" | "large";

/** The ring's circumference at radius 40 in its 100-unit box. */
const RING = 2 * Math.PI * 40;
const GLASS = "M12 6H68L60 86Q59.5 92 53 92H27Q20.5 92 20 86Z";
const DROPLET = "M40 6C52 24 68 40 68 60A28 28 0 0 1 12 60C12 40 28 24 40 6Z";

/**
 * A figure the count-up animates. `kind` says how to print it on the way up: a percentage, or a plain
 * number with `decimals` places, both in the person's own locale.
 */
function Counted({
  value,
  kind,
  decimals = 0,
  children,
}: {
  value: number;
  kind: "percent" | "number";
  decimals?: number;
  children: React.ReactNode;
}) {
  // On the website the number itself is redrawn as it pours, so the node stays: a new one under the pointer
  // would read as the pointer arriving again.
  return (
    <span data-n={value} data-kind={kind} data-d={decimals}>
      {children}
    </span>
  );
}

function Bar({ fraction, tick, second = false }: { fraction: number; tick?: number; second?: boolean }) {
  const style = {
    "--p": `${Math.min(Math.max(fraction, 0), 1) * 100}%`,
    ...(tick === undefined ? {} : { "--tick": `${tick * 100}%` }),
  } as React.CSSProperties;
  return (
    <div className={`wg__bar${second ? " wg__bar--2" : ""}${tick === undefined ? "" : " wg__bar--tick"}`} style={style}>
      <i />
      {tick !== undefined && <b />}
    </div>
  );
}

function Top({ label, meta }: { label: string; meta?: string }) {
  return (
    <div className="wg__top">
      <span className="wg__label">{label}</span>
      {meta && <span className="wg__meta">{meta}</span>}
    </div>
  );
}

/**
 * One widget face, drawn the way the iPhone widget draws it (WaterFaceView in WaterWidgetViews.swift):
 * the same parts in the same places for every style, with the style's look coming entirely from CSS
 * and its colours from widgetSkins.ts.
 *
 * Purely presentational: every word arrives translated and every number arrives formatted, so this
 * renders the same on the server, in a test and on the page.
 */

export function WidgetFace({
  skin,
  colorway,
  variant,
  colors,
  layout,
  shape,
  meter = "water",
  bodyShape = "neutral",
  hideCorner = false,
  size,
  text,
  numbers,
  id,
  label,
  onLog,
}: {
  skin: string;
  colorway: number;
  variant?: string;
  colors: SkinColors | Record<string, string>;
  layout: WidgetLayout;
  shape: WidgetShape;
  /** What the progress fills with. Charge only changes the Progress and Numbers layouts. */
  meter?: WidgetMeter;
  /** The outline the Body shape fills. */
  bodyShape?: BodyShape;
  /** Leaves off the picture in the top right corner (widgetCorner.ts), and gives the title row its room back. */
  hideCorner?: boolean;
  size: FaceSize;
  text: FaceText;
  numbers: FaceNumbers;
  /** Unique per face on the page, for the SVG clip paths. */
  id: string;
  /** What a screen reader hears for the whole face. */
  label: string;
  /** Makes Glass and Bottle real buttons, the way they are on the Home Screen. Only on the website. */
  onLog?: (kind: "glass" | "bottle") => void;
}) {
  const n = numbers;
  const percent = (
    <Counted value={n.fraction} kind="percent">
      {n.percent}
    </Counted>
  );
  // On the Charge meter the figure, its percentage, the title and the line under it are today's charge;
  // the side column on medium and large keeps the water, so a medium face shows both.
  const charged = meter === "charge" && meterApplies(layout);
  const fill = charged ? n.charge.fraction : n.fraction;
  const fillPercent = charged ? (
    <Counted value={n.charge.fraction} kind="percent">
      {n.charge.percent}
    </Counted>
  ) : (
    percent
  );
  const fillPercentText = charged ? n.charge.percent : n.percent;
  const title = charged ? text.charge : text.title;
  const sodium = (className = "") => (
    <span className={`wg__amount ${className}`}>
      <Counted value={n.charge.sodiumValue} kind="number">
        {n.charge.sodium}
      </Counted>
      <small>mg</small>
    </span>
  );
  const amount = (className = "") => (
    <span className={`wg__amount ${className}`}>
      <Counted value={n.totalValue} kind="number" decimals={n.decimals}>
        {n.total.figure}
      </Counted>
      {n.total.unit && <small>{n.total.unit}</small>}
    </span>
  );
  const hours = (
    <>
      <div className="wg__hours">
        {n.hours.map((level, hour) => (
          <i key={hour} className={level > 0 ? undefined : "e"} style={{ height: `${level > 0 ? level * 100 : 8}%` }} />
        ))}
      </div>
      <div className="wg__axis">
        {text.hourMarks.map((mark) => (
          <span key={mark}>{mark}</span>
        ))}
      </div>
    </>
  );
  const split = (
    <div className="wg__rows">
      <div className="wg__row">
        <span>{text.drinks}</span>
        <b>{n.drinks}</b>
      </div>
      <Bar fraction={n.drinkFraction} />
      <div className="wg__row">
        <span>{text.food}</span>
        <b>{n.food}</b>
      </div>
      <Bar fraction={n.foodFraction} second />
    </div>
  );

  let core: React.ReactNode;
  if (layout === "numbers") {
    core = (
      <>
        <Top label={title} meta={fillPercentText} />
        <div className="wg__big">
          <span className="wg__amount wg__amount--xl">
            {charged ? (
              <Counted value={n.charge.sodiumValue} kind="number">
                {n.charge.sodium}
              </Counted>
            ) : (
              <Counted value={n.totalValue} kind="number" decimals={n.decimals}>
                {n.total.figure}
              </Counted>
            )}
          </span>
          <span className="wg__sub">{charged ? text.sodiumToday : text.ofGoal}</span>
        </div>
        <Bar fraction={fill} />
      </>
    );
  } else if (layout === "hours") {
    core = (
      <>
        <Top label={text.title} meta={n.totalText} />
        {hours}
      </>
    );
  } else if (layout === "split") {
    core = (
      <>
        <Top label={text.title} meta={n.totalText} />
        {split}
      </>
    );
  } else if (layout === "pace") {
    core = (
      <>
        <Top label={text.pace} meta={text.time} />
        <div className="wg__big">
          <span className="wg__amount wg__amount--xl">{percent}</span>
          <span className="wg__sub">{text.paceStatus}</span>
        </div>
        <Bar fraction={n.fraction} tick={n.expected} />
      </>
    );
  } else if (layout === "foods") {
    core = (
      <>
        <Top label={text.fromFood} meta={n.foodText} />
        <div className="wg__list">
          {n.foods.slice(0, size === "small" ? 2 : 3).map((food) => (
            <div key={food.name} className="wg__row">
              <span>
                <i className="wg__dot" />
                {food.name}
              </span>
              <b>{food.amount}</b>
            </div>
          ))}
        </div>
        <Bar fraction={n.fraction} />
      </>
    );
  } else if (layout === "buddy") {
    const mouth = n.fraction >= 1 ? "M33 69Q40 79 47 69Z" : n.fraction >= 0.45 ? "M33 70Q40 76 47 70" : "M33 71H47";
    core = (
      <>
        <Top label={text.title} meta={n.percent} />
        <div className="wg__graphic">
          <svg className="wg__buddy" viewBox="0 0 80 96" aria-hidden="true">
            <defs>
              <clipPath id={`${id}-drop`}>
                <path d={DROPLET} />
              </clipPath>
            </defs>
            <rect
              className="l"
              data-y0="88"
              x="0"
              y={(88 - 82 * Math.min(n.fraction, 1)).toFixed(1)}
              width="80"
              height="96"
              clipPath={`url(#${id}-drop)`}
            />
            <path className="o" d={DROPLET} />
            <circle className="e" cx="31" cy="60" r="3.4" />
            <circle className="e" cx="49" cy="60" r="3.4" />
            <path className={n.fraction >= 1 ? "e" : "m"} d={mouth} />
          </svg>
        </div>
        <div className="wg__bottom">
          {amount()}
          <span className="wg__sub">{text.mood}</span>
        </div>
      </>
    );
  } else {
    let graphic: React.ReactNode;
    if (shape === "electrolytes") {
      // Four bars, one per electrolyte against its Daily Value, from today's scans. Whatever the meter,
      // this shape is always about electrolytes.
      graphic = (
        <div className="wg__graphic wg__ebars">
          {n.charge.electrolytes.map((bar) => (
            <div key={bar.key} className={`wg__ebar wg__ebar--${bar.key}`}>
              <b>{bar.symbol}</b>
              <span className="wg__ebar-track">
                <i style={{ width: `${bar.fraction * 100}%` }} />
              </span>
              <small>
                <Counted value={bar.fraction} kind="percent">
                  {bar.percent}
                </Counted>
              </small>
            </div>
          ))}
        </div>
      );
    } else if (shape === "body" || shape === "battery") {
      const outline = shape === "body" ? bodyFigurePath(bodyShape) : BATTERY_PATH;
      const extent = shape === "body" ? BODY_FILL : BATTERY_FILL;
      graphic = (
        <div className="wg__graphic wg__graphic--row">
          <svg className={`wg__figure wg__figure--${shape}`} viewBox="0 0 80 96" aria-hidden="true">
            <defs>
              <clipPath id={`${id}-figure`}>
                <path d={outline} />
              </clipPath>
            </defs>
            <rect
              className="l"
              data-y0={extent.bottom}
              x="0"
              y={(extent.bottom - extent.height * Math.min(fill, 1)).toFixed(1)}
              width="80"
              height="96"
              clipPath={`url(#${id}-figure)`}
            />
            <path className="o" d={outline} />
            {shape === "battery" && <path className="b" d={BOLT_PATH} />}
          </svg>
          <span className="wg__pct wg__pct--xl">{fillPercent}</span>
        </div>
      );
    } else if (shape === "bar") {
      graphic = (
        <div className="wg__graphic wg__graphic--stack">
          <span className="wg__pct wg__pct--xl">{fillPercent}</span>
          <Bar fraction={fill} />
        </div>
      );
    } else if (shape === "wave") {
      graphic = (
        <div className="wg__graphic">
          <div className="wg__tank">
            <div className="wg__wave" style={{ height: `${fill * 100}%` }}>
              <svg viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 5Q10 0 20 5T40 5T60 5T80 5T100 5T120 5V10H0Z" />
              </svg>
            </div>
            <span className="wg__pct wg__pct--xl">{fillPercent}</span>
          </div>
        </div>
      );
    } else if (shape === "glass") {
      graphic = (
        <div className="wg__graphic wg__graphic--row">
          <svg className="wg__glass" viewBox="0 0 80 96" aria-hidden="true">
            <defs>
              <clipPath id={`${id}-glass`}>
                <path d={GLASS} />
              </clipPath>
            </defs>
            <rect
              className="l"
              data-y0="92"
              x="0"
              y={(92 - 86 * Math.min(fill, 1)).toFixed(1)}
              width="80"
              height="96"
              clipPath={`url(#${id}-glass)`}
            />
            <path className="o" d={GLASS} />
          </svg>
          <span className="wg__pct wg__pct--xl">{fillPercent}</span>
        </div>
      );
    } else {
      graphic = (
        <div className="wg__graphic">
          <div className="wg__ring">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle className="t" cx="50" cy="50" r="40" />
              <circle
                className="f"
                cx="50"
                cy="50"
                r="40"
                strokeDasharray={RING}
                strokeDashoffset={(RING * (1 - Math.min(fill, 1))).toFixed(2)}
              />
              <circle className="s" cx="50" cy="50" r="40" />
            </svg>
            <span className="wg__pct">{fillPercent}</span>
          </div>
        </div>
      );
    }
    core = (
      <>
        <Top label={shape === "electrolytes" ? text.electrolytes : title} />
        {graphic}
        <div className="wg__bottom">
          {charged ? sodium() : amount()}
          <span className="wg__sub">{charged ? text.sodiumToday : text.ofGoal}</span>
        </div>
      </>
    );
  }

  const side =
    size === "small" ? null : (
      <div className="wg__side">
        <div>
          {layout === "numbers" ? (
            <>
              <span className="wg__amount wg__amount--lg">{percent}</span>
              <div className="wg__sub">{text.ofYourGoal}</div>
            </>
          ) : (
            <>
              {amount("wg__amount--lg")}
              <div className="wg__sub">{text.ofGoalToday}</div>
            </>
          )}
        </div>
        <div className="wg__chips">
          {(["glass", "bottle"] as const).map((kind) =>
            onLog ? (
              <button key={kind} type="button" className="wg__chip" onClick={() => onLog(kind)}>
                + {text[kind]}
              </button>
            ) : (
              <span key={kind} className="wg__chip">
                + {text[kind]}
              </span>
            )
          )}
        </div>
      </div>
    );

  let body = (
    <>
      <div className="wg__core">{core}</div>
      {side}
    </>
  );
  if (size === "large") {
    body = (
      <>
        <div className="wg__rowtop">{body}</div>
        <div className="wg__more">
          {layout === "hours" ? (
            <>
              <Top label={text.sources} />
              {split}
            </>
          ) : (
            <>
              <Top label={text.byTheHour} />
              {hours}
              <div className="wg__foot">
                <span>
                  {text.drinks}
                  <b>{n.drinks}</b>
                </span>
                <span>
                  {text.food}
                  <b>{n.food}</b>
                </span>
              </div>
            </>
          )}
        </div>
      </>
    );
  }

  const cornerZoom = hideCorner ? null : smallerCorner(skin, size, layout);
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the role is always img or group, and both take a name
    <div
      className={`wg wg--${size} sk-${skin} lay-${layout} shp-${shape}${charged ? " mtr-charge" : ""}`}
      data-cw={colorway}
      data-variant={variant}
      data-corner-off={(hideCorner && cornerArtFor(skin)) || undefined}
      data-corner-small={cornerZoom ? cornerArtFor(skin) : undefined}
      style={
        { ...skinCssVars(colors as SkinColors), ...(cornerZoom ? { "--corner-zoom": cornerZoom } : {}) } as React.CSSProperties
      }
      role={onLog ? "group" : "img"}
      aria-label={label}
    >
      <span className="wg__deco a" />
      <span className="wg__deco b" />
      <div className="wg__panel" />
      <div className="wg__body" aria-hidden={onLog ? undefined : true}>
        {body}
      </div>
    </div>
  );
}
