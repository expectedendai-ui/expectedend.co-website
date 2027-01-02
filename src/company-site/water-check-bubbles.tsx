import * as React from "react";
import type { BubblesLook } from "./bubbles/look";
import type { BubblesMood } from "./bubbles/moods";
import { type Dress, draw } from "./bubbles/puppet/draw";
import { stillPose } from "./bubbles/puppet/moves";
import { type Node, patch, toMarkup } from "./bubbles/puppet/node";
import { aim, type Body, busy, held, newBody, type PuppetTrick, step, TRICKS } from "./bubbles/puppet/pose";
import { isScene, SCENE_MOOD, SCENE_STILL } from "./bubbles/puppet/scenes";
import { join } from "./bubbles/puppet/ticker";

export type BubblesTrick = Exclude<PuppetTrick, "dart" | "balloon">;

const REDUCED = "(prefers-reduced-motion: reduce)";
const motionWanted = () => typeof window.matchMedia === "function" && !window.matchMedia(REDUCED).matches;
function onMotionChange(changed: () => void) {
  const query = typeof window.matchMedia === "function" ? window.matchMedia(REDUCED) : null;
  query?.addEventListener?.("change", changed);
  return () => query?.removeEventListener?.("change", changed);
}
/** False when the reader asked for less motion, or the browser cannot say. */
export const useMotionWanted = () => React.useSyncExternalStore(onMotionChange, motionWanted, () => false);

/**
 * Bubbles, the pufferfish who shows people around The Water Check. The very same character as in the app since
 * January 1, 2027: bubbles/puppet is a copy of src/components/tour/puppet there (change him in the app, then copy
 * the folder), so the site and the app feel like one place. Every part of him is a number on a spring. A new
 * `trickKey` replays the trick, and with reduced motion he holds his pose. Decorative: the words carry the meaning.
 */
export function Bubbles({
  trick,
  trickKey,
  size = 120,
  look = null,
  mood: face = "normal",
}: {
  trick: BubblesTrick;
  trickKey: number;
  size?: number;
  /** What he wears. Without one he comes as he is. */
  look?: BubblesLook | null;
  mood?: BubblesMood;
}) {
  // Gradient and clip ids must be unique: the page shows him more than once.
  const id = `wcb${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}-`;
  const scene = isScene(trick) ? trick : null;
  const mood: BubblesMood = scene ? SCENE_MOOD[scene] : face !== "normal" ? face : (look?.face ?? "normal");
  const moving = useMotionWanted();
  const dress = React.useMemo<Dress>(
    () => ({ id, mood, rank: null, hat: look?.hat ?? "none", size, scene, look, move: trick }),
    [id, mood, size, scene, look, trick]
  );
  // The first paint, and the whole of a still picture. All of it is drawn by us.
  const markup = React.useMemo(() => {
    const still = scene
      ? { ...held(mood), ...TRICKS[scene](SCENE_STILL[scene]) }
      : ((moving ? null : stillPose(trick, mood)) ?? held(mood));
    return { __html: toMarkup(draw(dress, still, 0)) };
  }, [dress, mood, scene, trick, moving]);

  const root = React.useRef<HTMLSpanElement>(null);
  const stage = React.useRef<HTMLSpanElement>(null);
  const body = React.useRef<Body | null>(null);
  const shown = React.useRef<Node | null>(null);
  const now = React.useRef({ dress, trick });
  React.useLayoutEffect(() => {
    now.current = { dress, trick };
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new trick, or the same one again, starts from its beginning
  React.useLayoutEffect(() => {
    if (body.current) body.current.trickT = 0;
  }, [trick, trickKey]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new face springs in from the one he had
  React.useLayoutEffect(() => {
    if (!body.current) return;
    body.current.moodT = 0;
    body.current.pop = 0;
  }, [mood]);

  const paint = React.useCallback((dt: number) => {
    const svg = stage.current?.firstElementChild;
    const him = body.current;
    if (!svg || !him) return;
    const { dress: wearing, trick: doing } = now.current;
    const target = aim(him, wearing.mood, doing);
    step(him, target, dt);
    const moveT = TRICKS[doing](him.trickT) ? him.trickT : null;
    const next = draw(
      wearing,
      { ...him.p, spin: target.spin, turn: target.turn, act: target.act, step: target.step, moveT },
      him.clock,
      him.pop
    );
    patch(svg, next, shown.current);
    shown.current = next;
  }, []);
  // React has just written a fresh still picture: move it to how he is now before it is ever seen.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the picture is rewritten by these, not read here
  React.useLayoutEffect(() => {
    shown.current = null;
    if (moving) paint(0);
  }, [markup, moving, trickKey, paint]);

  React.useEffect(() => {
    if (!moving || !root.current) return;
    body.current ??= newBody(now.current.dress.mood);
    return join(root.current, {
      beat: paint,
      lively: () => !!body.current && busy(body.current, now.current.dress.mood, now.current.trick),
    });
  }, [moving, paint]);

  const burst = trick === "cheer" ? 14 : trick === "spin" || trick === "puff" ? 8 : 0;
  return (
    <span ref={root} className={`wcb wcb--${trick}`} style={{ width: size, height: size }} aria-hidden="true">
      <span key={trickKey} className="wcb__trick">
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: numbers and shapes from bubbles/puppet, no text from anyone */}
        <span ref={stage} className="wcb__body" dangerouslySetInnerHTML={markup} />
        {(trick === "puff" || trick === "cheer") && <span className="wcb__ring" />}
        {burst > 0 && (
          <span className="wcb__burst">
            {Array.from({ length: burst }, (_, index) => (
              <i key={index} style={{ "--a": `${(360 / burst) * index}deg`, "--d": `${index * 25}ms` } as React.CSSProperties} />
            ))}
          </span>
        )}
      </span>
    </span>
  );
}
