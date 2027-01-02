/**
 * The sea Bubbles dives through (water-check-dive.tsx), painted on one canvas: sunbeams near the top, schools of
 * fish and a manatee further down, glowing jellyfish and sparks in the dark, and sand, kelp and coral at the
 * bottom. Where everything is depends only on the time and the depth, 0 at the surface and 1 on the floor.
 */
type Rgb = readonly [number, number, number];
/** The water at the top and the bottom of the screen, by depth. */
const WATER: readonly { at: number; top: Rgb; low: Rgb }[] = [
  { at: 0, top: [96, 222, 230], low: [24, 150, 205] },
  { at: 0.17, top: [34, 158, 214], low: [10, 96, 168] },
  { at: 0.36, top: [14, 96, 170], low: [8, 52, 118] },
  { at: 0.52, top: [22, 44, 120], low: [24, 16, 78] },
  { at: 0.7, top: [26, 18, 78], low: [8, 10, 40] },
  { at: 0.86, top: [6, 14, 42], low: [3, 20, 44] },
  { at: 1, top: [5, 22, 52], low: [10, 50, 84] },
];
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ramp = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
/** In between a and b and out again between c and d. */
const span = (x: number, a: number, b: number, c: number, d: number) => ramp(a, b, x) * (1 - ramp(c, d, x));
const pick = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const css = (c: Rgb, alpha = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;

type Bubble = { x: number; y: number; r: number; vx: number; vy: number; life: number };
const MOST = 90;

export function createSea(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  let W = 1;
  let H = 1;
  let bubbles: Bubble[] = [];
  let hand = { x: -999, y: -999 };
  let trailAt = 0;

  const resize = (wide: number, tall: number) => {
    W = Math.max(1, wide);
    H = Math.max(1, tall);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const add = (x: number, y: number, r: number, vx: number, vy: number) => {
    if (bubbles.length < MOST) bubbles.push({ x, y, r, vx, vy, life: 1 });
  };
  const burst = (x: number, y: number) => {
    for (let i = 0; i < 26; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const v = 60 + Math.random() * 260;
      add(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 3 + Math.random() * 13, Math.cos(a) * v, Math.sin(a) * v);
    }
  };
  const trail = (x: number, y: number, wide: number) => {
    const now = performance.now();
    if (now - trailAt < 45) return;
    trailAt = now;
    add(x + (Math.random() - 0.5) * wide * 2, y, 2 + Math.random() * 8, (Math.random() - 0.5) * 40, -40);
  };

  const bubbleShape = (c: CanvasRenderingContext2D, x: number, y: number, r: number, alpha: number) => {
    c.globalAlpha = alpha;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = "rgba(210,245,255,0.16)";
    c.fill();
    c.strokeStyle = "rgba(235,252,255,0.8)";
    c.lineWidth = Math.max(1, r * 0.13);
    c.stroke();
    c.beginPath();
    c.arc(x - r * 0.34, y - r * 0.36, r * 0.2, 0, Math.PI * 2);
    c.fillStyle = "#fff";
    c.fill();
  };

  const beams = (c: CanvasRenderingContext2D, t: number, on: number) => {
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 7; i += 1) {
      const x = W * (0.02 + i * 0.16) + Math.sin(t * 0.22 + i * 1.7) * W * 0.06;
      const lean = W * 0.16 + Math.sin(t * 0.17 + i) * W * 0.07;
      const wide = W * (0.035 + pick(i) * 0.06);
      const glow = c.createLinearGradient(0, 0, 0, H * 0.95);
      glow.addColorStop(0, `rgba(205,250,255,${0.3 * on * (0.6 + 0.4 * Math.sin(t * 0.6 + i * 2.1))})`);
      glow.addColorStop(1, "rgba(205,250,255,0)");
      c.fillStyle = glow;
      c.beginPath();
      c.moveTo(x - wide * 0.4, -10);
      c.lineTo(x + wide * 0.4, -10);
      c.lineTo(x + lean + wide * 1.8, H);
      c.lineTo(x + lean - wide * 1.8, H);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
  };

  /** A loose school: each follows one winding path a little behind the last. */
  const school = (c: CanvasRenderingContext2D, t: number, p: number, on: number) => {
    for (let s = 0; s < 3; s += 1) {
      const way = s % 2 ? -1 : 1;
      const big = (s === 1 ? 15 : 10) * clamp(W / 900, 0.7, 1.25);
      const home = H * (1.05 + s * 0.42) - (p - 0.06) * H * 3.4;
      c.fillStyle = ["rgba(6,58,112,0.55)", "rgba(190,240,255,0.5)", "rgba(6,40,92,0.6)"][s];
      c.globalAlpha = on;
      c.beginPath();
      for (let i = 0; i < 20; i += 1) {
        const go = (t * (0.032 + s * 0.008) + s * 0.37 - i * 0.011 + pick(i + s * 30) * 0.05) % 1;
        const k = go < 0 ? go + 1 : go;
        const x = way > 0 ? mix(-80, W + 80, k) : mix(W + 80, -80, k);
        const y = home + Math.sin(k * 9 + s) * 46 + (pick(i * 3 + s) - 0.5) * 110;
        const flick = Math.sin(t * 11 + i) * big * 0.35;
        c.moveTo(x + way * big, y);
        c.quadraticCurveTo(x, y - big * 0.62, x - way * big * 0.8, y);
        c.lineTo(x - way * big * 1.5, y - big * 0.5 + flick);
        c.lineTo(x - way * big * 1.5, y + big * 0.5 + flick);
        c.lineTo(x - way * big * 0.8, y);
        c.quadraticCurveTo(x, y + big * 0.62, x + way * big, y);
      }
      c.fill();
    }
  };

  const jellies = (c: CanvasRenderingContext2D, t: number, p: number, on: number) => {
    const shades = [
      [255, 120, 200],
      [110, 220, 255],
      [176, 130, 255],
      [255, 170, 120],
    ] as const;
    for (let i = 0; i < 8; i += 1) {
      const near = 0.45 + pick(i + 4) * 0.75;
      const r = clamp(W * 0.05, 26, 56) * near;
      const edge = i % 2 ? 0.7 + pick(i) * 0.3 : pick(i) * 0.3;
      const x = W * edge + Math.sin(t * 0.3 + i * 2) * 24;
      const fall = H * (1.1 + pick(i + 9) * 1.5) - (p - 0.44) * H * 5.2 * near;
      const beat = Math.sin(t * 1.7 + i * 1.3);
      const y = fall + beat * 9;
      if (y < -r * 5 || y > H + r * 2) continue;
      const shade = shades[i % 4];
      c.globalAlpha = on * (0.5 + near * 0.4);
      c.globalCompositeOperation = "lighter";
      const halo = c.createRadialGradient(x, y, 0, x, y, r * 3.4);
      halo.addColorStop(0, css(shade, 0.34));
      halo.addColorStop(1, css(shade, 0));
      c.fillStyle = halo;
      c.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
      c.strokeStyle = css(shade, 0.55);
      c.lineWidth = 1.6;
      c.beginPath();
      for (let a = -3; a <= 3; a += 1) {
        c.moveTo(x + a * r * 0.22, y + r * 0.15);
        for (let q = 1; q <= 7; q += 1)
          c.lineTo(
            x + a * r * 0.24 + Math.sin(t * 2.2 - q * 0.75 + a) * q * 1.7,
            y + r * 0.15 + q * r * (0.34 - Math.abs(a) * 0.03)
          );
      }
      c.stroke();
      const open = 1 + beat * 0.12;
      const bell = c.createLinearGradient(0, y - r, 0, y + r * 0.4);
      bell.addColorStop(0, css([255, 255, 255], 0.7));
      bell.addColorStop(1, css(shade, 0.35));
      c.fillStyle = bell;
      c.beginPath();
      c.moveTo(x - r * open, y + r * 0.2);
      c.bezierCurveTo(x - r * open, y - r * 1.25, x + r * open, y - r * 1.25, x + r * open, y + r * 0.2);
      for (let q = 0; q < 4; q += 1) {
        const from = x + r * open * (1 - q * 0.5);
        c.quadraticCurveTo(from - r * open * 0.25, y + r * 0.42, from - r * open * 0.5, y + r * 0.2);
      }
      c.fill();
      c.globalCompositeOperation = "source-over";
    }
  };

  /** Sparks that live in the dark. They light up and drift aside where the reader's hand goes. */
  const sparks = (c: CanvasRenderingContext2D, t: number, p: number, on: number) => {
    c.globalCompositeOperation = "lighter";
    const many = W < 640 ? 46 : 90;
    for (let i = 0; i < many; i += 1) {
      const near = 0.3 + pick(i + 200);
      let x = pick(i) * W + Math.sin(t * 0.4 + i) * 14;
      let y = (((pick(i + 50) * 1.2 * H - p * H * 6 * near + t * -5 * near) % (H * 1.2)) + H * 1.2) % (H * 1.2);
      const dx = x - hand.x;
      const dy = y - hand.y;
      const touch = clamp(1 - Math.hypot(dx, dy) / 150, 0, 1);
      x += dx * touch * 0.5;
      y += dy * touch * 0.5;
      const shine = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * (0.5 + pick(i + 7)) + i * 2)) ** 2) * on;
      c.globalAlpha = clamp(shine * 0.8 + touch * on, 0, 1);
      c.fillStyle = ["#7ff6ff", "#b79bff", "#8dffcf"][i % 3];
      c.beginPath();
      c.arc(x, y, (0.9 + near * 1.3) * (1 + touch * 1.6), 0, Math.PI * 2);
      c.fill();
      c.globalAlpha *= 0.16;
      c.beginPath();
      c.arc(x, y, (4 + near * 5) * (1 + touch), 0, Math.PI * 2);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
  };

  const floor = (c: CanvasRenderingContext2D, t: number, up: number) => {
    const base = H + (1 - up) * H * 0.55;
    c.globalAlpha = 1;
    const dune = (y: number, high: number, turn: number, fill: string) => {
      c.beginPath();
      c.moveTo(0, H + 4);
      for (let x = 0; x <= W + 20; x += 20)
        c.lineTo(x, base - y - Math.sin((x / W) * 4.2 + turn) * high - Math.sin((x / W) * 9 + turn * 2) * high * 0.3);
      c.lineTo(W + 20, H + 4);
      c.fillStyle = fill;
      c.fill();
    };
    const kelp = (x: number, tall: number, shade: string, i: number) => {
      c.strokeStyle = shade;
      c.fillStyle = shade;
      c.lineCap = "round";
      c.lineWidth = 5;
      let px = x;
      let py = base - H * 0.06;
      for (let q = 1; q <= 12; q += 1) {
        const nx = x + Math.sin(t * 0.9 + i + q * 0.42) * q * 2.5;
        const ny = base - H * 0.06 - (q / 12) * tall;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(nx, ny);
        c.stroke();
        const side = q % 2 ? 1 : -1;
        c.beginPath();
        c.ellipse(nx + side * 13, ny - 5, 15, 5, side * -0.55 + Math.sin(t + q) * 0.12, 0, Math.PI * 2);
        c.fill();
        px = nx;
        py = ny;
      }
    };
    dune(H * 0.19, H * 0.035, 0.6, "#0c3a5f");
    for (let i = 0; i < 9; i += 1) {
      const edge = i % 2 ? 1 - pick(i + 70) * 0.2 : pick(i + 70) * 0.2;
      kelp(W * edge, H * (0.24 + pick(i + 80) * 0.3), i % 3 ? "#0f6b62" : "#128a74", i);
    }
    dune(H * 0.13, H * 0.025, 2.4, "#1b5b7e");
    const coral = (x: number, high: number, shade: string) => {
      c.strokeStyle = shade;
      c.lineCap = "round";
      const limb = (bx: number, by: number, a: number, long: number, thick: number) => {
        const nx = bx + Math.sin(a) * long;
        const ny = by - Math.cos(a) * long;
        c.lineWidth = thick;
        c.beginPath();
        c.moveTo(bx, by);
        c.lineTo(nx, ny);
        c.stroke();
        if (thick < 5) return;
        limb(nx, ny, a - 0.5, long * 0.72, thick * 0.72);
        limb(nx, ny, a + 0.42, long * 0.76, thick * 0.72);
      };
      limb(x, base - H * 0.07, 0, high, high * 0.34);
    };
    const k = clamp(W / 900, 0.6, 1.1);
    coral(W * 0.13, 44 * k, "#ff7a8a");
    coral(W * 0.24, 28 * k, "#ffb257");
    coral(W * 0.86, 40 * k, "#b47bff");
    coral(W * 0.76, 25 * k, "#ff8fc2");
    dune(H * 0.055, H * 0.018, 4.4, "#e7cf9a");
    c.fillStyle = "#ff9d5c";
    c.beginPath();
    const sx = W * 0.33;
    const sy = base - H * 0.035;
    for (let i = 0; i < 10; i += 1) {
      const r = (i % 2 ? 7 : 17) * k;
      const a = (i / 10) * Math.PI * 2 - 1.3;
      c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.7);
    }
    c.fill();
  };

  const draw = (t: number, dt: number, p: number) => {
    const c = ctx;
    if (!c) return;
    let i = 0;
    while (i < WATER.length - 2 && p > WATER[i + 1].at) i += 1;
    const from = WATER[i];
    const to = WATER[i + 1];
    const k = clamp((p - from.at) / (to.at - from.at), 0, 1);
    const shade = (a: Rgb, b: Rgb): Rgb => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
    const water = c.createLinearGradient(0, 0, 0, H);
    water.addColorStop(0, css(shade(from.top, to.top)));
    water.addColorStop(1, css(shade(from.low, to.low)));
    c.globalAlpha = 1;
    c.fillStyle = water;
    c.fillRect(0, 0, W, H);

    const sun = 1 - ramp(0.1, 0.5, p);
    if (sun > 0.01) beams(c, t, sun);
    const fish = span(p, 0, 0.05, 0.5, 0.58);
    if (fish > 0.01) school(c, t, p, fish);
    const dark = span(p, 0.4, 0.55, 0.96, 1.15);
    if (dark > 0.01) sparks(c, t, p, dark);
    const glow = span(p, 0.42, 0.5, 0.86, 0.94);
    if (glow > 0.01) jellies(c, t, p, glow);

    // Bubbles always on their way up, and faster past the reader on the way down.
    for (let n = 0; n < 16; n += 1) {
      const near = 0.4 + pick(n + 300);
      const x = pick(n + 320) * W + Math.sin(t * 0.9 + n) * 12;
      const y = (((pick(n + 340) * H * 1.3 - t * 34 * near - p * H * 9 * near) % (H * 1.3)) + H * 1.3) % (H * 1.3);
      bubbleShape(c, x, y - H * 0.1, 2 + near * 6, 0.3);
    }
    const rise = ramp(0.84, 0.985, p);
    if (rise > 0) floor(c, t, rise);

    bubbles = bubbles.filter((one) => one.life > 0);
    for (const one of bubbles) {
      one.life -= dt * 0.75;
      one.vx *= 1 - dt * 2.4;
      one.vy = mix(one.vy, -120 - one.r * 5, dt * 2);
      one.x += (one.vx + Math.sin(t * 5 + one.r) * 14) * dt;
      one.y += one.vy * dt;
      bubbleShape(c, one.x, one.y, one.r, clamp(one.life * 1.6, 0, 0.9));
    }
    c.globalAlpha = 1;
  };
  const point = (x: number, y: number) => {
    hand = { x, y };
  };
  return { resize, draw, burst, trail, point };
}
