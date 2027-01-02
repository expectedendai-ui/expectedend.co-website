import * as React from "react";
import { useTranslation } from "react-i18next";
import { type BubblesLook, CLASSIC_LOOK } from "./bubbles/look";
import { moveSeconds } from "./bubbles/puppet/moves";
import { WATER_CHECK_APP_STORE_URL } from "./content";
import { BubblesAcross } from "./water-check-across";
import { Bubbles, type BubblesTrick, useMotionWanted } from "./water-check-bubbles";
import { createSea } from "./water-check-sea";
import { BubblesShow } from "./water-check-show";
import { WaterSeam } from "./water-check-waves";

const wearing = (look: Partial<BubblesLook>): BubblesLook => ({ ...CLASSIC_LOOK, ...look });

/** What he does on the way down, from the surface to the floor. An `across` takes the whole stage; the last is his bed. */
const ACTS = [
  { id: "surf", trick: "surf", look: wearing({ outfit: "hawaiian", wear: ["starGlasses"] }) },
  { id: "roundup", across: "roundup", look: wearing({ outfit: "cowboy", hat: "cowboy" }) },
  { id: "raceCar", trick: "raceCar", look: wearing({ outfit: "champ", hat: "snapback", face: "cool" }) },
  { id: "djSet", trick: "djSet", look: wearing({ outfit: "hoodie", wear: ["goldChains"] }) },
  { id: "prideRave", trick: "prideRave", look: wearing({ outfit: "overalls", hat: "flowerCrown" }) },
  { id: "zombies", across: "zombies", look: wearing({ outfit: "hero" }) },
  { id: null, trick: "bedtime", look: wearing({ outfit: "pajamas" }) },
] as const;
/** A tap makes him show off something else for a moment. */
const TAPS: readonly BubblesTrick[] = ["flex", "noseDance", "watchFlex", "makeItRain", "cheer"];
/** How deep the floor is, in meters: about as far down as a pufferfish has any business going. */
const FLOOR_M = 1000;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * "Meet Bubbles" is a dive (January 2, 2027). The stage stays put while the reader scrolls, and the scroll takes
 * them from the sunny surface to the sea floor. He swims down out of one act and into the next dressed for it,
 * the name of what he is doing stands behind him, and at the bottom he is asleep beside the App Store button.
 * With reduced motion it is the quiet band it was before: him, held still, and a tap for the next picture.
 */
export function WaterDive() {
  const { t } = useTranslation("water");
  const moving = useMotionWanted() && typeof window.IntersectionObserver === "function";
  if (moving) return <Dive />;
  return (
    <section className="wcs-band wcs-band--aqua" id="bubbles">
      <div className="wrap">
        <h2>{t("landing.bubbles.title")}</h2>
        <p>{t("landing.bubbles.p1")}</p>
        <BubblesShow label={t("landing.hero.bubblesLabel")} />
      </div>
    </section>
  );
}

function Dive() {
  const { t, i18n } = useTranslation("water");
  const track = React.useRef<HTMLElement>(null);
  const sea = React.useRef<HTMLCanvasElement>(null);
  const him = React.useRef<HTMLDivElement>(null);
  const gauge = React.useRef<HTMLSpanElement>(null);
  const [act, setAct] = React.useState(0);
  const [near, setNear] = React.useState(false);
  const [turn, setTurn] = React.useState(0);
  const [tap, setTap] = React.useState<BubblesTrick | null>(null);
  const taps = React.useRef(0);
  const [size, setSize] = React.useState(280);
  const language = i18n.language;

  React.useEffect(() => {
    const section = track.current;
    const canvas = sea.current;
    const fish = him.current;
    const depth = gauge.current;
    if (!section || !canvas || !fish || !depth) return;
    // Feet where people count in feet.
    const feet = language.startsWith("en");
    const metric = new Intl.NumberFormat(language, {
      style: "unit",
      unit: feet ? "foot" : "meter",
      unitDisplay: "short",
      maximumFractionDigits: 0,
    });
    const water = createSea(canvas);
    let frame = 0;
    let last = 0;
    let p = 0;
    let shownAct = -1;
    let shownDepth = -1;
    let wide = 0;
    let tall = 0;
    const measure = () => {
      wide = canvas.clientWidth;
      tall = canvas.clientHeight;
      water.resize(wide, tall);
      setSize(Math.round(clamp(Math.min(wide * 0.5, tall * 0.38), 150, 360)));
    };
    measure();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.max(0.001, Math.min(0.05, last ? (now - last) / 1000 : 0.016)); // two frames can share one instant
      last = now;
      const box = section.getBoundingClientRect();
      const want = clamp(-box.top / Math.max(1, box.height - tall), 0, 1);
      const was = p;
      // A touch of give, so a mouse wheel's steps come out as a glide.
      p += (want - p) * (1 - Math.exp(-dt * 9));
      if (Math.abs(want - p) < 0.0002) p = want;
      const at = Math.min(ACTS.length - 1, Math.floor(p * ACTS.length));
      const u = p * ACTS.length - at;
      if (at !== shownAct) {
        if (shownAct >= 0) water.burst(wide / 2, tall * 0.61);
        shownAct = at;
        setTap(null);
        setTurn(0);
        setAct(at);
      }
      // In from above, out below: he is always the one leading the way down.
      const into = at === 0 ? 0 : clamp(1 - u / 0.2, 0, 1);
      const out = at === ACTS.length - 1 ? 0 : clamp((u - 0.84) / 0.16, 0, 1);
      const y = (out * out * out - into * into * into) * tall * 0.85;
      const calm = at === ACTS.length - 1 ? 0 : 1;
      const x = Math.sin(now / 1900) * wide * 0.025 * calm;
      const lean = clamp((p - was) / dt, -0.25, 0.25) * -46 * calm;
      fish.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + Math.sin(now / 1100) * 7 * calm).toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
      section.dataset.start = p < 0.045 ? "true" : "false";
      if (Math.abs(p - was) > 0.0009) water.trail(wide / 2 + x, tall * 0.61 + y, size / 3);
      water.draw(now / 1000, dt, p);
      const deep = Math.round(p * FLOOR_M * (feet ? 3.28084 : 1));
      if (deep !== shownDepth) {
        shownDepth = deep;
        depth.textContent = metric.format(deep);
        (depth.parentElement as HTMLElement).style.setProperty("--down", p.toFixed(4));
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        if (entry.isIntersecting) frame = requestAnimationFrame(tick);
      },
      { rootMargin: "80px" }
    );
    observer.observe(section);
    const resized = new ResizeObserver(measure);
    resized.observe(canvas);
    const point = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      water.point(event.clientX - box.left, event.clientY - box.top);
    };
    section.addEventListener("pointermove", point, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resized.disconnect();
      section.removeEventListener("pointermove", point);
    };
  }, [language, size]);

  const now = ACTS[act];
  const trick: BubblesTrick = tap ?? ("trick" in now ? now.trick : "swim");
  // A move that is over starts again while he is on stage. His bedtime plays once and he stays asleep.
  // biome-ignore lint/correctness/useExhaustiveDependencies: each turn sets the next one going
  React.useEffect(() => {
    if (!near || (trick === "bedtime" && !tap)) return;
    const timer = window.setTimeout(() => (tap ? setTap(null) : setTurn((count) => count + 1)), moveSeconds(trick) * 1000 + 500);
    return () => window.clearTimeout(timer);
  }, [near, trick, turn, tap]);

  const across = "across" in now && !tap ? now.across : null;
  const word = now.id ? t(`landing.dive.${now.id}`) : null;
  return (
    <section ref={track} className="wcs-dive" id="bubbles" data-start="true" data-act={now.id ?? "floor"}>
      <div className="wcs-dive-stage">
        <canvas ref={sea} className="wcs-dive-sea" />
        {word && (
          <p
            key={now.id}
            className="wcs-dive-word"
            aria-hidden="true"
            style={{ "--long": Math.max(...word.split(" ").map((part) => [...part].length)) } as React.CSSProperties}
          >
            {word.split(" ").map((part, i) => (
              <span key={`${part}${i}`}>
                <b style={{ animationDelay: `${i * 90}ms` }}>{part}</b>
              </span>
            ))}
          </p>
        )}
        {near && across && (
          <BubblesAcross
            key={`${across}${turn}`}
            kind={across}
            look={now.look}
            from={across === "roundup" ? 1.5 : 0}
            onDone={() => setTurn((count) => count + 1)}
          />
        )}
        <div ref={him} className="wcs-dive-him" hidden={!!across}>
          <button
            type="button"
            aria-label={t("landing.hero.bubblesLabel")}
            onClick={() => {
              setTap(TAPS[taps.current % TAPS.length]);
              taps.current += 1;
            }}
          >
            <Bubbles trick={trick} trickKey={turn} size={size} look={now.look} />
          </button>
        </div>
        <div className="wcs-dive-hello">
          <h2>{t("landing.bubbles.title")}</h2>
          <p>{t("landing.bubbles.p1")}</p>
        </div>
        <a
          className="wcs-store wcs-store-live wcs-dive-get"
          data-on={now.id === null}
          tabIndex={now.id === null ? 0 : -1}
          href={WATER_CHECK_APP_STORE_URL}
          target="_blank"
          rel="noreferrer"
        >
          <span>
            <small>{t("landing.hero.appStoreLead")}</small>
            <strong>{t("landing.hero.appStore")}</strong>
          </span>
        </a>
        <WaterSeam into="paper" />
        <div className="wcs-dive-gauge" aria-hidden="true">
          <i />
          <span ref={gauge} />
        </div>
      </div>
    </section>
  );
}
