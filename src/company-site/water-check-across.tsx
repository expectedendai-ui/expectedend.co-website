import * as React from "react";
import { type BubblesLook, CLASSIC_LOOK } from "./bubbles/look";
import { type Dress, draw } from "./bubbles/puppet/draw";
import { type Across, isBig, NOSE_SWIM_S } from "./bubbles/puppet/moves";
import { g, type Node, patch, toMarkup } from "./bubbles/puppet/node";
import { aim, newBody, type PuppetTrick, step, type Target } from "./bubbles/puppet/pose";
import { bigShow } from "./bubbles/puppet/shows";
import { type BallNow, ballNode, rally, type Spots } from "./bubbles/puppet/sports";

/** One crossing: where he is, what his body does, and what goes on round him, each worked out from the time. */
type Crossing = {
  T: number;
  move: PuppetTrick | "wrangle" | null;
  gear?: Dress["gear"];
  him: (t: number) => readonly [number, number];
  pose: (t: number) => Partial<Target>;
  moveT: (t: number) => number | null;
  art: (t: number, spots: Spots) => Node;
};

function crossing(kind: Across, W: number, H: number): Crossing {
  if (kind === "noseSwim") {
    const mid = H / 2 - 204;
    return {
      T: NOSE_SWIM_S,
      move: "noseSwim",
      him: (t) => {
        const k = t / NOSE_SWIM_S;
        return [W + 90 - k * (W + 650), mid + Math.sin(k * 9) * Math.min(H * 0.1, 130)];
      },
      pose: () => ({}),
      moveT: (t) => t,
      art: () => g({}),
    };
  }
  if (isBig(kind)) {
    const show = bigShow(kind, W, H);
    return { ...show, moveT: (t) => (show.own ? t + 1.2 : null) };
  }
  const game = rally(kind, W, H);
  let ball: BallNow | null = null;
  return {
    T: game.T,
    move: null,
    gear: game.gear,
    him: game.him,
    pose: (t) => game.pose(t, ball),
    moveT: () => null,
    art: (t, spots) => {
      ball = game.ball(t, spots);
      return ballNode(kind, ball);
    },
  };
}

/**
 * Bubbles goes right across whatever holds him: a sport swim, his hold nose swim, a ride or a big scene. Copied
 * from the app (src/components/tour/BubblesAcross.tsx there) on January 2, 2027. Decoration: hidden from screen
 * readers, never takes a tap, and whoever shows him checks that motion is wanted.
 */
export function BubblesAcross({
  kind,
  look = null,
  from = 0,
  onDone,
}: {
  kind: Across;
  look?: BubblesLook | null /** Seconds to skip at the start. */;
  from?: number;
  onDone: () => void;
}) {
  const id = `ba${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}-`;
  const room = React.useRef<HTMLSpanElement>(null);
  const fish = React.useRef<HTMLSpanElement>(null);
  const sea = React.useRef<SVGSVGElement>(null);
  const done = React.useRef(onDone);
  React.useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  React.useEffect(() => {
    const box = room.current;
    const him = fish.current;
    const round = sea.current;
    if (!box || !him || !round) return undefined;
    const wide = box.clientWidth;
    const tall = box.clientHeight;
    if (!wide || !tall) {
      const soon = window.setTimeout(() => done.current(), 0);
      return () => window.clearTimeout(soon);
    }
    // His size, and the room in his own units.
    const scale = Math.min(128, wide * (isBig(kind) && kind !== "zombies" ? 0.24 : 0.29), tall * 0.5) / 330;
    const W = wide / scale;
    const H = tall / scale;
    const cross = crossing(kind, W, H);
    const body = newBody("normal");
    const wearing = kind === "roundup" && !look?.outfit ? { ...(look ?? CLASSIC_LOOK), outfit: "cowboy" as const } : look;
    const dress: Dress = {
      id,
      mood: "normal",
      rank: null,
      look: wearing,
      hat: wearing?.hat ?? "none",
      size: 120,
      scene: null,
      move: cross.move,
      ...(cross.gear === undefined ? null : { gear: cross.gear }),
    };
    round.setAttribute("viewBox", `0 0 ${W} ${H}`);
    him.style.width = him.style.height = `${330 * scale}px`;
    let t = from;
    let last = 0;
    let frame = 0;
    let was: Node | null = null;
    let wasRound: Node | null = null;
    const beat = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      t += dt;
      if (t > cross.T) {
        done.current();
        return;
      }
      const target: Target = { ...aim(body, "normal", kind === "noseSwim" ? "noseSwim" : "swim"), ...cross.pose(t) };
      step(body, target, dt);
      let spots: Spots | undefined;
      const next = draw(
        dress,
        { ...body.p, spin: target.spin, turn: target.turn, step: target.step, moveT: cross.moveT(t) },
        body.clock,
        1,
        (found) => {
          spots = found;
        }
      );
      const around = spots ? cross.art(t, spots) : g({});
      const [x, y] = cross.him(t);
      if (!was || !him.firstElementChild || !round.firstElementChild) {
        him.innerHTML = toMarkup(next);
        round.innerHTML = toMarkup(around);
      } else {
        patch(him.firstElementChild, next, was);
        patch(round.firstElementChild, around, wasRound);
      }
      was = next;
      wasRound = around;
      him.style.transform = `translate(${(x + 36) * scale}px, ${(y + 42) * scale}px)`;
      frame = requestAnimationFrame(beat);
    };
    frame = requestAnimationFrame(beat);
    return () => cancelAnimationFrame(frame);
  }, [id, kind, look, from]);

  return (
    <span ref={room} className="wcs-across" data-testid="wcs-across" data-across={kind} aria-hidden="true">
      <span ref={fish} className="wcs-across__him" />
      <svg ref={sea} className="wcs-across__round" />
    </span>
  );
}
