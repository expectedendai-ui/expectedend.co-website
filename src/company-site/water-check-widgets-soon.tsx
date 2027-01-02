import * as React from "react";

const Widgets = React.lazy(() => import("./water-check-widgets"));

/**
 * Holds the room for a widget show and fetches it just before the reader gets there: every style's drawing is a
 * separate download, so the top of the page does not wait for it.
 */
export function WidgetsSoon({ kind }: { kind: "play" | "wall" }) {
  const room = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(() => typeof window.IntersectionObserver !== "function");
  React.useEffect(() => {
    if (near || !room.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "1400px" });
    observer.observe(room.current);
    return () => observer.disconnect();
  }, [near]);
  return (
    <div ref={room} className={`wcw-room wcw-room--${kind}`}>
      <React.Suspense fallback={null}>{near && <Widgets kind={kind} />}</React.Suspense>
    </div>
  );
}
