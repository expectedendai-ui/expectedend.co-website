/**
 * One clock for every Bubbles on screen. Each asks for a beat; this hands them out so that no frame draws more
 * than a few of him, however many there are (a full Crew reef, a tour over a page that has its own). It stops
 * dead when nobody is asking, when the app is in the background, and for anyone scrolled out of sight.
 */
export type Dancer = {
  /** Draws one beat, `dt` seconds after his last. */ beat: (
    dt: number
  ) => void /** Needs every frame now (a trick, a change of face), not every other. */;
  lively: () => boolean;
};
type Entry = Dancer & { element: Element; last: number; seen: boolean };

/** The most of him drawn in one frame. */
const PER_FRAME = 3;
const entries = new Set<Entry>();
let queue: Entry[] = [];
let frame = 0;

const watcher =
  typeof IntersectionObserver === "function"
    ? new IntersectionObserver(
        (seen) => {
          for (const { target, isIntersecting } of seen)
            for (const entry of entries)
              if (entry.element === target) {
                entry.seen = isIntersecting;
                entry.last = 0;
              }
          wake();
        },
        { rootMargin: "40px" }
      )
    : null;

function run(now: number) {
  frame = 0;
  // Oldest first, so everyone gets a turn.
  queue = queue.filter((entry) => entries.has(entry) && entry.seen);
  for (const entry of entries) if (entry.seen && !queue.includes(entry)) queue.push(entry);
  let drawn = 0;
  for (const entry of [...queue]) {
    if (drawn >= PER_FRAME) break;
    if (!entry.last) entry.last = now - 16;
    const since = now - entry.last;
    if (since < (entry.lively() ? 12 : 30)) continue;
    entry.last = now;
    drawn += 1;
    queue.splice(queue.indexOf(entry), 1);
    queue.push(entry);
    entry.beat(Math.min(since, 90) / 1000);
  }
  wake();
}
function wake() {
  if (frame || document.hidden) return;
  for (const entry of entries)
    if (entry.seen) {
      frame = requestAnimationFrame(run);
      return;
    }
}
if (typeof document !== "undefined")
  document.addEventListener("visibilitychange", () => {
    for (const entry of entries) entry.last = 0;
    wake();
  });

/** Joins the clock; the function it returns leaves it. */
export function join(element: Element, dancer: Dancer) {
  const entry: Entry = { ...dancer, element, last: 0, seen: !watcher };
  entries.add(entry);
  watcher?.observe(element);
  wake();
  return () => {
    entries.delete(entry);
    watcher?.unobserve(element);
  };
}
