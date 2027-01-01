import * as React from "react";
import { type BubblesScene, SCENE_MS } from "./bubbles/puppet/scenes";
import { Bubbles, type BubblesTrick } from "./water-check-bubbles";

/** His big moments in the app, in the order of a day: a glass, the goal, a dry spell, bedtime. */
const SHOW: readonly BubblesScene[] = ["drinkUp", "goalLeap", "driedUp", "bedtime"];
/** He is himself for a moment between two of them. */
const REST_MS = 1400;

/**
 * The big Bubbles in "Meet Bubbles". While he is on screen he plays his big moments one after another, and a tap
 * moves on to the next. With reduced motion nothing plays by itself: a tap shows the next one, held still.
 */
export function BubblesShow({ label }: { label: string }) {
  const [turn, setTurn] = React.useState<{ trick: BubblesTrick; key: number }>({ trick: "swim", key: 0 });
  const [seen, setSeen] = React.useState(false);
  const count = React.useRef(0);
  const root = React.useRef<HTMLButtonElement>(null);

  const next = React.useCallback(() => {
    const trick = SHOW[count.current % SHOW.length];
    count.current += 1;
    setTurn((current) => ({ trick, key: current.key + 1 }));
  }, []);

  React.useEffect(() => {
    if (!root.current || typeof window.IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.6 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!seen || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const playing = turn.trick !== "swim";
    const timer = window.setTimeout(
      () => (playing ? setTurn((current) => ({ trick: "swim", key: current.key + 1 })) : next()),
      playing ? SCENE_MS[turn.trick as BubblesScene] : REST_MS
    );
    return () => window.clearTimeout(timer);
  }, [seen, turn, next]);

  return (
    <button ref={root} type="button" className="wcs-bigfish" onClick={next} aria-label={label}>
      <Bubbles trick={turn.trick} trickKey={turn.key} size={260} />
    </button>
  );
}
