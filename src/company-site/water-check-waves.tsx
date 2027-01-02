import * as React from "react";
import { useMotionWanted } from "./water-check-bubbles";

/** The seam where one color band pours into the next: three waves, drawn in the color of the band below. */
export function WaterSeam({ into }: { into: string }) {
  return (
    <svg className="wcs-seam" data-into={into} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <path className="wcs-seam-far" d={wave(2, 0, 0, 1)} />
      <path className="wcs-seam-mid" d={wave(1, 0, 0, 1)} />
      <path d={wave(0, 0, 0, 1)} />
    </svg>
  );
}

const LAYERS = [
  { rest: 62, high: 9, long: 1.5, speed: 0.55 },
  { rest: 48, high: 12, long: 1.1, speed: -0.42 },
  { rest: 33, high: 14, long: 0.8, speed: 0.3 },
] as const;
const STEPS = 24;

/** One wave across the seam. `slosh` is how hard the page was just pushed; `wide` keeps waves one size on any screen. */
function wave(layer: 0 | 1 | 2, t: number, slosh: number, wide: number) {
  const { rest, high, long, speed } = LAYERS[layer];
  const tall = high * (0.55 + Math.min(1.1, Math.abs(slosh)));
  let d = "M0,101";
  for (let i = 0; i <= STEPS; i += 1) {
    const k = i / STEPS;
    const a = k * Math.PI * 2 * long * wide;
    const y =
      rest - slosh * 16 + Math.sin(a + t * speed * 3 + layer) * tall * 0.7 + Math.sin(a * 2.3 - t * speed * 4.4) * tall * 0.3;
    d += `L${(k * 1000).toFixed(1)},${Math.max(0, Math.min(100, y)).toFixed(1)}`;
  }
  return `${d}L1000,101Z`;
}

/**
 * Everything on /thewatercheckpage that moves with the scroll, on one clock: the seams slosh when the page is
 * pushed, each phone floats up and turns to face the reader as it arrives, and words rise into place once.
 * Nothing is hidden until this runs, so without scripts or with reduced motion the page is simply there.
 */
export function useWaterMotion(page: React.RefObject<HTMLDivElement | null>) {
  const moving = useMotionWanted();
  React.useLayoutEffect(() => {
    const root = page.current;
    if (!moving || !root || typeof window.IntersectionObserver !== "function") return;
    root.dataset.motion = "on";
    const rising = [...root.querySelectorAll<HTMLElement>(".wcs-band .wrap")];
    const arrived = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) {
            (target as HTMLElement).dataset.in = "true";
            arrived.unobserve(target);
          }
      },
      { rootMargin: "0px 0px -14% 0px" }
    );
    for (const one of rising) arrived.observe(one);

    const inView = new Set<Element>();
    const near = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) inView.add(target);
          else inView.delete(target);
        if (inView.size && !frame) frame = requestAnimationFrame(tick);
      },
      { rootMargin: "60px" }
    );
    for (const one of root.querySelectorAll(".wcs-seam, .wcs-band .wcs-phone")) near.observe(one);

    let frame = 0;
    let last = 0;
    let scroll = window.scrollY;
    let slosh = 0;
    let push = 0;
    const tick = (now: number) => {
      frame = inView.size ? requestAnimationFrame(tick) : 0;
      const dt = Math.max(0.001, Math.min(0.05, last ? (now - last) / 1000 : 0.016)); // two frames can share one instant
      last = now;
      const moved = (window.scrollY - scroll) / dt / 2600;
      scroll = window.scrollY;
      // Water in a tank: pushed by the scroll, pulled back level, and a while settling.
      push += (Math.max(-1.4, Math.min(1.4, moved)) * 34 - slosh * 46 - push * 4.2) * dt;
      slosh = Math.max(-1.3, Math.min(1.3, slosh + push * dt));
      const wide = Math.max(0.55, Math.min(1.9, window.innerWidth / 800));
      const tall = window.innerHeight;
      // Read every place first, then write, so the browser lays the page out once.
      const phones = [...inView].filter((one) => one.classList.contains("wcs-phone")) as HTMLElement[];
      const tops = phones.map(
        (phone) => (phone.parentElement as HTMLElement).getBoundingClientRect().bottom - phone.offsetHeight
      );
      phones.forEach((phone, i) => {
        const k = Math.max(0, Math.min(1, (tops[i] - tall * 0.38) / (tall * 0.62)));
        const ease = k * k;
        phone.style.transform = `perspective(1100px) translate3d(0, ${(ease * 90).toFixed(1)}px, 0) rotateX(${(ease * 26).toFixed(2)}deg) rotateZ(${(ease * -4 - slosh * 1.6).toFixed(2)}deg) scale(${(1 - ease * 0.1).toFixed(3)})`;
      });
      for (const one of inView) {
        if (one.tagName !== "svg") continue;
        [2, 1, 0].forEach((layer, i) => {
          one.children[i].setAttribute("d", wave(layer as 0 | 1 | 2, now / 1000, slosh, wide));
        });
      }
    };
    return () => {
      cancelAnimationFrame(frame);
      arrived.disconnect();
      near.disconnect();
      delete root.dataset.motion;
      for (const phone of root.querySelectorAll<HTMLElement>(".wcs-phone")) phone.style.transform = "";
    };
  }, [moving, page]);
}
