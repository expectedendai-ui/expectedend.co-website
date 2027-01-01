import * as React from "react";
import { createAtom, RING_SQUASH, RINGS, ringTilt, stepAtom } from "./logo-atom-motion";

// Same order as the strip (scripts/atom-logos.html). The first one is the centre.
const LOGOS = [
  { name: "Expected End", color: "242, 200, 110" },
  { name: "MyBibleLens", color: "255, 190, 90" },
  { name: "The Water Check", color: "90, 170, 255" },
  { name: "Song Decoder", color: "170, 110, 255" },
  { name: "Link Saver", color: "110, 150, 255" },
  { name: "File Decoder", color: "124, 245, 196" },
  { name: "Mr. Popular", color: "255, 120, 70" },
  { name: "QR Maker", color: "255, 180, 50" },
  { name: "Sanctuary Stickers", color: "255, 205, 90" },
  { name: "Map Maker", color: "70, 210, 190" },
  { name: "Sanctuary Stickers", color: "255, 225, 150" },
  { name: "Signature Maker", color: "255, 130, 110" },
  { name: "Hidden Art World", color: "255, 220, 110" },
  { name: "Scripture Canvas", color: "240, 190, 110" },
] as const;
const STRIP = "/brand/atom-logos.webp";
const CELL = 192;
const TRAIL = 26;

type Spark = { x: number; y: number; vx: number; vy: number; life: number; span: number; color: string };
type Wave = { x: number; y: number; age: number; power: number; color: string };
type Tag = { logo: number; age: number };

/** Where the atom sits: beside the words on wide screens, above them on phones. */
const atomPlace = (width: number, height: number) =>
  width < 640
    ? { cx: width * 0.5, cy: height * 0.3, radius: Math.min(width * 0.42, height * 0.24) }
    : { cx: Math.max(width - 0.7 * height, width * 0.61), cy: height * 0.43, radius: Math.min(height * 0.4, width * 0.285) };

/** The founder page's backdrop: every project circles the Expected End mark like an atom, and they crash into each other. */
export function LogoAtom({ className }: { className: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero || typeof IntersectionObserver !== "function") return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const atom = createAtom(LOGOS.length - 1);
    const trails: { x: number; y: number }[][] = atom.electrons.map(() => []);
    const stars = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random(), size: 0.4 + Math.random() * 1.1, beat: Math.random() * 6 }));
    let sparks: Spark[] = [];
    let waves: Wave[] = [];
    let tags: Tag[] = [];
    let mouse: { x: number; y: number } | null = null;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let heat = 0;
    const strip = new Image();

    const glow = (x: number, y: number, radius: number, color: string, alpha: number) => {
      const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `rgba(${color}, ${alpha})`);
      gradient.addColorStop(0.45, `rgba(${color}, ${alpha * 0.3})`);
      gradient.addColorStop(1, `rgba(${color}, 0)`);
      context.fillStyle = gradient;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    };
    const logo = (index: number, x: number, y: number, radius: number, turn: number) => {
      context.save();
      context.translate(x, y);
      context.rotate(turn);
      context.drawImage(strip, index * CELL, 0, CELL, CELL, -radius, -radius, radius * 2, radius * 2);
      context.restore();
    };

    const draw = () => {
      const { cx, cy, radius } = atomPlace(width, height);
      const at = (x: number, y: number) => [cx + x * radius, cy + y * radius] as const;
      context.globalCompositeOperation = "source-over";
      context.globalAlpha = 1;
      context.fillStyle = "#07070c";
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";
      glow(cx, cy, radius * 2.1, "255, 106, 43", 0.2 + heat * 0.14);
      glow(cx + radius * 0.9, cy - radius * 0.7, radius * 1.5, "50, 90, 240", 0.24);
      for (const star of stars) {
        context.fillStyle = `rgba(255, 240, 220, ${0.16 + 0.2 * Math.abs(Math.sin(atom.time * 0.7 + star.beat))})`;
        context.fillRect(star.x * width, star.y * height, star.size, star.size);
      }

      // Rings: the near half is brighter than the far half.
      for (const near of [false, true]) {
        for (let ring = 0; ring < RINGS; ring += 1) {
          context.strokeStyle = ring % 2 ? `rgba(120, 160, 255, ${near ? 0.42 : 0.14})` : `rgba(255, 176, 96, ${near ? 0.48 : 0.16})`;
          context.lineWidth = near ? 1.5 : 1;
          context.beginPath();
          context.ellipse(cx, cy, radius, radius * RING_SQUASH, ringTilt(atom, ring), near ? 0 : Math.PI, near ? Math.PI : Math.PI * 2);
          context.stroke();
        }
      }
      atom.electrons.forEach((e, index) => {
        const trail = trails[index];
        for (let point = 1; point < trail.length; point += 1) {
          const [x1, y1] = at(trail[point - 1].x, trail[point - 1].y);
          const [x2, y2] = at(trail[point].x, trail[point].y);
          const part = point / trail.length;
          context.strokeStyle = `rgba(${LOGOS[e.logo].color}, ${part * part * 0.8})`;
          context.lineWidth = part * e.size * radius * 0.7;
          context.beginPath();
          context.moveTo(x1, y1);
          context.lineTo(x2, y2);
          context.stroke();
        }
      });
      // Lightning between two logos on their way to a big crash.
      if (atom.duel) {
        const a = atom.electrons[atom.duel.a];
        const b = atom.electrons[atom.duel.b];
        for (const [line, alpha] of [[4, 0.25], [1.4, 0.95]] as const) {
          context.strokeStyle = `rgba(190, 215, 255, ${alpha})`;
          context.lineWidth = line;
          context.beginPath();
          for (let part = 0; part <= 9; part += 1) {
            const jitter = part === 0 || part === 9 ? 0 : 0.06;
            const [x, y] = at(a.x + ((b.x - a.x) * part) / 9 + (Math.random() - 0.5) * jitter, a.y + ((b.y - a.y) * part) / 9 + (Math.random() - 0.5) * jitter);
            if (part) context.lineTo(x, y);
            else context.moveTo(x, y);
          }
          context.stroke();
        }
      }

      const electron = (e: (typeof atom.electrons)[number]) => {
        const [x, y] = at(e.x, e.y);
        context.globalCompositeOperation = "lighter";
        glow(x, y, e.size * radius * 2.1, LOGOS[e.logo].color, 0.16 + 0.12 * (e.z + 1) + (e.rest > 1 ? 0.4 : 0));
        context.globalCompositeOperation = "source-over";
        context.globalAlpha = 0.68 + 0.16 * (e.z + 1);
        logo(e.logo, x, y, e.size * radius, e.turn);
        context.globalAlpha = 1;
      };
      const order = [...atom.electrons].sort((a, b) => a.z - b.z);
      for (const e of order) if (e.z < 0) electron(e);
      const beat = 1 + Math.sin(atom.time * 2.2) * 0.03 + heat * 0.16;
      context.globalCompositeOperation = "lighter";
      glow(cx, cy, radius * 0.62 * beat, "255, 150, 60", 0.55);
      glow(cx, cy, radius * 0.36 * beat, "255, 225, 150", 0.5);
      context.globalCompositeOperation = "source-over";
      logo(0, cx, cy, radius * 0.19 * beat, 0);
      for (const e of order) if (e.z >= 0) electron(e);

      context.globalCompositeOperation = "lighter";
      for (const wave of waves) {
        const part = wave.age / 0.7;
        const [x, y] = at(wave.x, wave.y);
        glow(x, y, radius * 0.3 * wave.power, "255, 235, 200", 0.75 * Math.max(0, 1 - part * 2.4));
        context.strokeStyle = `rgba(${wave.color}, ${0.8 * (1 - part)})`;
        context.lineWidth = 3 * (1 - part) * wave.power;
        context.beginPath();
        context.arc(x, y, radius * (0.08 + 0.34 * wave.power * (1 - (1 - part) ** 3)), 0, Math.PI * 2);
        context.stroke();
      }
      for (const spark of sparks) {
        const [x, y] = at(spark.x, spark.y);
        const [tx, ty] = at(spark.x - spark.vx * 0.045, spark.y - spark.vy * 0.045);
        context.strokeStyle = `rgba(${spark.color}, ${spark.life / spark.span})`;
        context.lineWidth = 1.7;
        context.beginPath();
        context.moveTo(tx, ty);
        context.lineTo(x, y);
        context.stroke();
      }
      context.globalCompositeOperation = "source-over";
      context.font = `600 ${width < 640 ? 9 : 11}px "JetBrains Mono", ui-monospace, monospace`;
      context.textAlign = "center";
      context.lineJoin = "round";
      for (const tag of tags) {
        const e = atom.electrons[tag.logo - 1];
        const [x, y] = at(e.x, e.y);
        context.globalAlpha = Math.min(1, tag.age * 6, (1.8 - tag.age) * 2);
        context.lineWidth = 4;
        context.strokeStyle = "rgba(7, 7, 12, .8)";
        const name = LOGOS[tag.logo].name.toUpperCase();
        const below = y + e.size * radius + (width < 640 ? 12 : 17);
        context.strokeText(name, x, below);
        context.fillStyle = "#fff";
        context.fillText(name, x, below);
      }
      context.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      for (const crash of stepAtom(atom, dt, mouse)) {
        const color = LOGOS[crash.a].color;
        waves.push({ x: crash.x, y: crash.y, age: 0, power: crash.power, color });
        tags = [...tags.filter((tag) => tag.logo !== crash.a && tag.logo !== crash.b), { logo: crash.a, age: 0 }, { logo: crash.b, age: 0 }];
        if (crash.power > 1) heat = 1;
        for (let index = 0; index < 22 * crash.power; index += 1) {
          const direction = Math.random() * Math.PI * 2;
          const speed = (0.25 + Math.random() * 0.9) * crash.power * 0.8;
          const span = 0.4 + Math.random() * 0.6;
          sparks.push({ x: crash.x, y: crash.y, vx: Math.cos(direction) * speed, vy: Math.sin(direction) * speed, life: span, span, color: index % 3 ? LOGOS[index % 2 ? crash.a : crash.b].color : "255, 245, 220" });
        }
      }
      heat *= 1 - 2.2 * dt;
      for (const spark of sparks) {
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.vx *= 1 - 1.6 * dt;
        spark.vy *= 1 - 1.6 * dt;
        spark.life -= dt;
      }
      sparks = sparks.filter((spark) => spark.life > 0);
      for (const item of [...waves, ...tags]) item.age += dt;
      waves = waves.filter((wave) => wave.age < 0.7);
      tags = tags.filter((tag) => tag.age < 1.8);
      atom.electrons.forEach((e, index) => {
        trails[index].push({ x: e.x, y: e.y });
        if (trails[index].length > TRAIL) trails[index].shift();
      });
      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!strip.complete || !strip.naturalWidth || !width) return;
      if (reduced) draw();
      else if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const resize = () => {
      width = hero.clientWidth;
      height = hero.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      start();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      const { cx, cy, radius } = atomPlace(width, height);
      mouse = { x: (event.clientX - box.left - cx) / radius, y: (event.clientY - box.top - cy) / radius };
    };
    const onPointerLeave = () => {
      mouse = null;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    strip.addEventListener("load", start);
    strip.src = STRIP;
    resize();
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    hero.addEventListener("pointermove", onPointerMove);
    hero.addEventListener("pointerleave", onPointerLeave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      strip.removeEventListener("load", start);
      window.removeEventListener("resize", resize);
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex takes no focus, and this one is only decoration.
  return <canvas ref={canvasRef} className={className} aria-hidden="true" data-logo-atom="" />;
}
