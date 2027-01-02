import * as React from "react";
import { useTranslation } from "react-i18next";
import { type BubblesLook, CLASSIC_LOOK } from "./bubbles/look";
import { Bubbles, type BubblesTrick } from "./water-check-bubbles";

const TAP_TRICKS: BubblesTrick[] = ["flex", "spin", "noseDance", "floss", "cheer", "karate"];
/** Bands he has a line for: he says it once, the first time the band fills the screen. */
const BAND_LINES = ["workout", "log", "scan", "widgets", "crew", "days"] as const;
/** He dresses for the band he is in, with a puff each time he changes. */
const BAND_LOOKS: Partial<Record<(typeof BAND_LINES)[number], BubblesLook>> = {
  workout: { ...CLASSIC_LOOK, outfit: "jersey", hat: "sweatband", wear: ["sneakers"] },
  log: { ...CLASSIC_LOOK, outfit: "overalls", hat: "strawHat" },
  scan: { ...CLASSIC_LOOK, outfit: "chef", hat: "chefHat", extras: { ...CLASSIC_LOOK.extras, glasses: true } },
  widgets: { ...CLASSIC_LOOK, outfit: "astronaut", wear: ["jetpack"] },
  crew: { ...CLASSIC_LOOK, outfit: "varsity", wear: ["starGlasses"] },
  days: { ...CLASSIC_LOOK, outfit: "tuxedo", hat: "tophat" },
};
type Line = (typeof BAND_LINES)[number] | "wait" | "dizzy" | "idle" | "tickle";
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * Bubbles swims along while the reader scrolls /thewatercheckpage (December 3, 2026). He leaves the hero when it
 * scrolls away, crosses the page from side to side, gets left behind by a fast scroll and paddles back, puffs up or
 * spins when the page flies, blows a trail of bubbles, and goes home when the big Bubbles further down is on screen.
 * Decorative: hidden from assistive tech, and not shown at all when the reader asked for reduced motion.
 */
export function WaterSwimmer() {
  const { t } = useTranslation("water");
  const [enabled, setEnabled] = React.useState(false);
  const [line, setLine] = React.useState<{ id: Line; key: number } | null>(null);
  const sayRef = React.useRef<(id: Line, force?: boolean) => void>(() => {});
  const [trick, setTrick] = React.useState<{ trick: BubblesTrick; key: number }>({ trick: "swim", key: 0 });
  const [look, setLook] = React.useState<BubblesLook | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const fishRef = React.useRef<HTMLButtonElement>(null);
  const trailRef = React.useRef<HTMLDivElement>(null);
  const tapRef = React.useRef(0);

  React.useEffect(() => {
    if (typeof window.matchMedia !== "function" || typeof window.IntersectionObserver !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setEnabled(true);
  }, []);

  React.useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const fish = fishRef.current;
    const trail = trailRef.current;
    if (!root || !fish || !trail) return;

    const homes = Array.from(
      document.querySelectorAll<HTMLElement>(
        `.waterLanding .wcs-hero-fish, .waterLanding .wcs-bigfish, .waterLanding .wcs-dive${window.innerWidth <= 860 ? ", .waterLanding .wcw-room" : ""}`
      )
    );
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
    });
    for (const home of homes) observer.observe(home);

    const bands = BAND_LINES.map((id) => ({ id, element: document.getElementById(id) }));
    const said = new Set<Line>();
    let lastSay = 0;
    let lastBandCheck = 0;
    let hideTimer = 0;
    const say = (id: Line, force = false) => {
      const now = performance.now();
      if (!force && (said.has(id) || now - lastSay < 3800)) return;
      said.add(id);
      lastSay = now;
      setLine((current) => ({ id, key: (current?.key ?? 0) + 1 }));
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setLine(null), 2600);
    };
    sayRef.current = say;

    let frame = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;
    let speed = 0; // smoothed scroll speed, px per ms (down is positive)
    let x = 0;
    let y = 0;
    let facing = -1; // the drawing looks left: -1 = left, 1 = right
    let shown = false;
    let lastTrick = 0;
    let lastBubble = 0;
    let lastMove = last;
    let idleWaved = false;
    let dressedFor: string | null = null;

    const size = () => fish.offsetWidth || 72;

    const blow = (now: number, bx: number, by: number) => {
      if (now - lastBubble < 90 || trail.childElementCount > 22) return;
      lastBubble = now;
      const bubble = document.createElement("i");
      const d = 5 + Math.random() * 9;
      bubble.style.cssText = `left:${bx}px;top:${by}px;width:${d}px;height:${d}px;--dx:${(Math.random() - 0.5) * 30}px`;
      bubble.addEventListener("animationend", () => bubble.remove(), { once: true });
      trail.appendChild(bubble);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = clamp(now - last, 1, 50);
      last = now;
      const scroll = window.scrollY;
      const raw = (scroll - lastScroll) / dt;
      lastScroll = scroll;
      speed += (raw - speed) * 0.18;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const s = size();
      const wantShown = scroll > 80 && onScreen.size === 0;
      if (wantShown !== shown) {
        shown = wantShown;
        root.dataset.on = shown ? "true" : "false";
        if (shown) {
          // Swim out from wherever the nearest home Bubbles just left the screen.
          const goingDown = speed >= 0;
          x = vw * 0.5 - s / 2;
          y = goingDown ? -s : vh + s;
        }
      }
      if (!shown) return;
      root.dataset.side = x + s / 2 > vw / 2 ? "right" : "left";

      // Side to side as the page moves: one crossing about every 700px.
      const margin = vw < 640 ? 6 : 22;
      const wave = 0.5 - 0.5 * Math.cos((scroll / 700) * Math.PI);
      const targetX = margin + (vw - s - margin * 2) * wave;
      // A fast scroll leaves him behind (the water rushes past), then he paddles back.
      const drag = clamp(speed * 130, -vh * 0.32, vh * 0.32);
      const targetY = clamp(vh * 0.6 + Math.sin(scroll / 240) * vh * 0.1 - drag, 70, vh - s - 16);

      const px = x;
      const py = y;
      x += (targetX - x) * 0.07;
      y += (targetY - y) * 0.09;
      const vx = x - px;
      const vy = y - py;
      if (Math.abs(vx) > 0.35) facing = vx > 0 ? 1 : -1;
      const tilt = clamp(vy * 3.2, -26, 26) * (facing === 1 ? 1 : -1);
      root.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      fish.style.transform = `rotate(${tilt.toFixed(1)}deg) scaleX(${facing === 1 ? -1 : 1})`;

      const moving = Math.hypot(vx, vy);
      if (moving > 1.4) {
        lastMove = now;
        idleWaved = false;
        blow(now, x + s / 2 - facing * s * 0.42, y + s * 0.5);
      }

      const fast = Math.abs(speed);
      if (now - lastTrick > 1700 && fast > 2.6) {
        lastTrick = now;
        setTrick((current) => ({ trick: fast > 5.5 ? "spin" : "puff", key: current.key + 1 }));
        said.delete(fast > 5.5 ? "dizzy" : "wait");
        say(fast > 5.5 ? "dizzy" : "wait");
      } else if (!idleWaved && now - lastMove > 2600 && now - lastTrick > 1700) {
        idleWaved = true;
        lastTrick = now;
        setTrick((current) => ({ trick: "wave", key: current.key + 1 }));
        say("idle");
      }
      // Which band fills the middle of the screen? Checked a few times a second, only when the page is calm.
      if (fast < 0.6 && now - lastBandCheck > 350) {
        lastBandCheck = now;
        for (const band of bands) {
          const box = band.element?.getBoundingClientRect();
          if (box && box.top < vh * 0.45 && box.bottom > vh * 0.55) {
            say(band.id);
            if (dressedFor !== band.id) {
              dressedFor = band.id;
              lastTrick = now;
              setLook(BAND_LOOKS[band.id] ?? null);
              setTrick((current) => ({ trick: "puff", key: current.key + 1 }));
            }
          }
        }
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hideTimer);
      observer.disconnect();
      trail.replaceChildren();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="wcs-swim-layer" aria-hidden="true">
      <div ref={trailRef} className="wcs-swim-trail" />
      <div ref={rootRef} className="wcs-swim" data-on="false">
        <button
          ref={fishRef}
          type="button"
          tabIndex={-1}
          className="wcs-swim-fish"
          onClick={() => {
            tapRef.current += 1;
            setTrick((current) => ({ trick: TAP_TRICKS[tapRef.current % TAP_TRICKS.length], key: current.key + 1 }));
            sayRef.current("tickle", true);
          }}
        >
          <Bubbles trick={trick.trick} trickKey={trick.key} size={84} look={look} />
        </button>
        {line && (
          <span key={line.key} className="wcs-swim-say">
            {t(`landing.swim.${line.id}`)}
          </span>
        )}
      </div>
    </div>
  );
}
