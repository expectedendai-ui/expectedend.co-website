/** The motion behind the founder page's atom. Lengths are in atom radiuses, so it looks the same at any size. */
export type Electron = {
  logo: number;
  ring: number;
  angle: number;
  speed: number;
  /** How far a crash has knocked it off its ring, and how fast it is moving there. */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  turn: number;
  spin: number;
  rest: number;
  x: number;
  y: number;
  z: number;
  size: number;
};
export type Crash = { x: number; y: number; power: number; a: number; b: number };
export type Atom = { electrons: Electron[]; tilt: number; time: number; nextDuel: number; duel: { a: number; b: number; until: number } | null };

export const RINGS = 4;
export const RING_SQUASH = 0.38;
const LOGO_RADIUS = 0.115;
const SPRING = 13;
const DRAG = 2.4;

export const ringTilt = (atom: Atom, ring: number) => atom.tilt + (ring * Math.PI) / RINGS;

const place = (atom: Atom, e: Electron) => {
  const tilt = ringTilt(atom, e.ring);
  const u = Math.cos(e.angle);
  const v = Math.sin(e.angle) * RING_SQUASH;
  e.x = u * Math.cos(tilt) - v * Math.sin(tilt) + e.ox;
  e.y = u * Math.sin(tilt) + v * Math.cos(tilt) + e.oy;
  e.z = Math.sin(e.angle);
  e.size = LOGO_RADIUS * (0.86 + 0.26 * e.z);
};

/** logos: how many circle the centre (picture 0 is the centre itself). */
export function createAtom(logos: number): Atom {
  const atom: Atom = { electrons: [], tilt: 0.2, time: 0, nextDuel: 2.2, duel: null };
  for (let index = 0; index < logos; index += 1) {
    const ring = index % RINGS;
    const perRing = Math.ceil((logos - ring) / RINGS);
    atom.electrons.push({
      logo: index + 1, ring, angle: (Math.floor(index / RINGS) / perRing) * Math.PI * 2 + ring * 0.9, speed: (ring % 2 ? -1 : 1) * (0.36 + ring * 0.05),
      ox: 0, oy: 0, vx: 0, vy: 0, turn: 0, spin: 0, rest: 0, x: 0, y: 0, z: 0, size: LOGO_RADIUS,
    });
  }
  for (const e of atom.electrons) place(atom, e);
  return atom;
}

/** Moves everything on by dt seconds and returns the crashes that happened. The mouse (same units) pushes logos away. */
export function stepAtom(atom: Atom, dt: number, mouse: { x: number; y: number } | null, random: () => number = Math.random): Crash[] {
  const { electrons } = atom;
  atom.time += dt;
  atom.tilt += dt * 0.05;

  // Every few seconds two logos near each other get pulled together for a bigger crash.
  if (!atom.duel && atom.time > atom.nextDuel) {
    let best = Number.POSITIVE_INFINITY;
    const from = Math.floor(random() * electrons.length);
    electrons.forEach((other, index) => {
      const distance = Math.hypot(other.x - electrons[from].x, other.y - electrons[from].y);
      if (index !== from && distance > 0.45 && distance < best) {
        best = distance;
        atom.duel = { a: from, b: index, until: atom.time + 1.8 };
      }
    });
  }
  if (atom.duel && atom.time > atom.duel.until) {
    atom.duel = null;
    atom.nextDuel = atom.time + 2;
  }
  if (atom.duel) {
    const a = electrons[atom.duel.a];
    const b = electrons[atom.duel.b];
    const distance = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const pull = 11 * dt;
    a.vx += ((b.x - a.x) / distance) * pull;
    a.vy += ((b.y - a.y) / distance) * pull;
    b.vx -= ((b.x - a.x) / distance) * pull;
    b.vy -= ((b.y - a.y) / distance) * pull;
  }

  for (const e of electrons) {
    if (mouse) {
      const distance = Math.hypot(e.x - mouse.x, e.y - mouse.y) || 1;
      if (distance < 0.34) {
        e.vx += ((e.x - mouse.x) / distance) * 9 * dt;
        e.vy += ((e.y - mouse.y) / distance) * 9 * dt;
      }
    }
    e.angle += e.speed * dt;
    e.vx += (-SPRING * e.ox - DRAG * e.vx) * dt;
    e.vy += (-SPRING * e.oy - DRAG * e.vy) * dt;
    e.ox += e.vx * dt;
    e.oy += e.vy * dt;
    e.spin += (-3 * e.spin - 9 * Math.sin(e.turn)) * dt;
    e.turn += e.spin * dt;
    e.rest = Math.max(0, e.rest - dt);
    place(atom, e);
  }

  const crashes: Crash[] = [];
  for (let i = 0; i < electrons.length; i += 1) {
    for (let j = i + 1; j < electrons.length; j += 1) {
      const a = electrons[i];
      const b = electrons[j];
      const duel = atom.duel !== null && ((atom.duel.a === i && atom.duel.b === j) || (atom.duel.a === j && atom.duel.b === i));
      // One in front and one behind slide past each other, unless they were pulled together.
      if (!duel && (a.rest > 0 || b.rest > 0 || Math.abs(a.z - b.z) > 0.9)) continue;
      const distance = Math.hypot(b.x - a.x, b.y - a.y) || 0.001;
      if (distance > a.size + b.size) continue;
      const power = duel ? 2 : 1;
      const nx = (b.x - a.x) / distance;
      const ny = (b.y - a.y) / distance;
      const push = duel ? 1.9 : 0.85;
      a.vx = -nx * push;
      a.vy = -ny * push;
      b.vx = nx * push;
      b.vy = ny * push;
      a.spin = (random() < 0.5 ? -1 : 1) * 7 * power;
      b.spin = -a.spin;
      a.rest = 1.3;
      b.rest = 1.3;
      crashes.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, power, a: a.logo, b: b.logo });
      if (duel) {
        atom.duel = null;
        atom.nextDuel = atom.time + 4.5;
      }
    }
  }
  return crashes;
}
