// The candle Easter egg: it tips over, rolls into the record shelf, one record catches, and the room goes up. Escape puts everything back.
const FRAG = `precision highp float;
uniform vec2 res; uniform float t, h, lo, hi, root, boom, ember;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
float flame(vec2 p, float k, float seed){                     // 1 at the roots, breaking into tongues at the tips
  float H = h * (.5 + .85 * noise(vec2(p.x * .012 * k + seed, t * 1.1 + seed)));
  float q = (root + 14. * noise(vec2(p.x * .03, seed + t)) * min(h / 200., 1.) - p.y) / H; if (q < -.4 || q > 1.9) return 0.;
  float big = clamp(14. / sqrt(h + 10.), .44, 1.7) * k, w = min(70., (hi - lo) * .5), side = smoothstep(0., 1., clamp(min(p.x - lo, hi - p.x) / w * 1.5 - max(q, 0.) * .55, 0., 1.));
  vec2 s = vec2(p.x * .021, p.y * .0082) * big + vec2(seed, t * 2.5);
  s.x += (fbm(vec2(p.x * .009, p.y * .007) * big + vec2(seed, t * 1.5)) - .5) * 1.9 * (.25 + max(q, 0.));
  float n = fbm(s), lick = fbm(s * vec2(2.3, 1.5) + vec2(0., t * 1.2));
  return max(0., ((1. - q) * .98 + (n - .5) * 2.7 * (.28 + q)) * (.62 + .75 * lick) * side * smoothstep(-12. / H, 10. / H, q));
}
vec3 heat(float x){ x = clamp(x, .0005, 1.25); return vec3(1.55 * x, 1.2 * pow(x, 2.3), .75 * pow(x, 5.)) + vec3(.22, .03, .55) * smoothstep(.0, .14, x) * (1. - smoothstep(.12, .36, x)); }
void main(){
  vec2 p = vec2(gl_FragCoord.x / res.x * 1600., 893. - gl_FragCoord.y / res.y * 893.);
  float back = flame(p + vec2(0., 6.), .72, 4.7) * .62, front = flame(p, 1., 0.), f = max(back, front), ring = 0., flash = 0., soot = 0.;
  float grown = smoothstep(150., 700., h);
  soot = grown * smoothstep(.42, .75, fbm(p * .0042 + vec2(sin(t * .2), t * .55))) * (1. - smoothstep(200., 760., p.y)) * .75;
  if (boom >= 0.) {
    vec2 c = p - vec2(800., 610.); float d = length(c), R = 80. + 1500. * (1. - exp(-boom * 3.4));
    float m = fbm(c * .0065 - normalize(c + .01) * boom * 1.4 + fbm(c * .012 + t * .3)), m2 = fbm(c * .02 - normalize(c + .01) * boom * 2.2);
    float ball = (m * 1.9 + .42 - d / R * 1.2) * (.6 + .8 * m2) * (1. - smoothstep(.25, 2.2, boom)); f = max(f, ball);
    soot = max(soot, smoothstep(.35, .7, m) * (1. - smoothstep(R * .5, R * 1.25, d)) * smoothstep(.25, .9, boom) * (1. - smoothstep(1.4, 3.6, boom)) * .8);
    ring = exp(-pow((d - 2300. * boom) / 46., 2.)) * exp(-boom * 2.2); flash = exp(-boom * 7.);
  }
  float a = smoothstep(.02, .6, f), near = length(vec2(max(max(lo - p.x, p.x - hi), 0.), p.y - 660. + h * .3) / (90. + h * .9));
  vec3 glow = vec3(1., .42, .12) * exp(-near * near * 1.6) * (.27 + .08 * noise(vec2(t * 9., 1.))) * smoothstep(0., 60., h);   // light thrown on the room
  vec3 sparks = vec3(0.);
  for (int i = 0; i < 2; i++) {
    float z = 34. + float(i) * 26.; vec2 g = vec2(p.x + sin(p.y * .011 + t * 1.3 + float(i)) * 30., (p.y + t * (190. + float(i) * 90.)) * .55) / z, id = floor(g), o = vec2(hash(id + 3.), hash(id + 9.)) * .6 + .2;
    sparks += vec3(1., .62, .22) * step(.91, hash(id + float(i) * 7.)) * (1. - smoothstep(0., .07, length((fract(g) - o) * vec2(1.2, .55)))) * (.55 + .45 * sin(t * 8. + hash(id) * 40.));
  }
  soot *= 1. - a;
  vec3 col = min(vec3(1.), heat(f) * min(1., a * 1.6) + vec3(.05, .035, .05) * soot + glow * (1. - a) + sparks * ember + vec3(.95, .8, .75) * ring * .8 + flash);
  // alpha never below the light itself: browsers drop colour that sits on zero alpha, which left hard-edged patches
  gl_FragColor = vec4(col, max(min(1., a * .82 + soot + ring * .3 + flash), max(col.r, max(col.g, col.b))));
}`;

function painter(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true }); if (!gl) return null; // no WebGL: the rest still plays
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0, 1); }'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
  }
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(prog, n), loc = Object.fromEntries(['t', 'h', 'lo', 'hi', 'root', 'boom', 'ember'].map(n => [n, u(n)]));
  gl.uniform2f(u('res'), canvas.width, canvas.height);
  return v => { for (const n in loc) gl.uniform1f(loc[n], v[n]); gl.drawArrays(gl.TRIANGLES, 0, 3); };
}

const IGNITE = 3650, SPREAD = 5300, BREATH = 7500, BOOM = 7950, END = 9700, HIT = 690;
// [ms, x, y, tilt, size, roll, easing to the next]: tips over, thinks about it, rolls off the back of the table, over the floor, into the shelf
const PATH = [[0, 0, 0, 0, 1, 0, 'ease-in-out'], [130, 1, 0, 5, 1, 0, 'ease-in-out'], [290, -1, 0, -7, 1, 0, 'ease-in-out'], [430, 3, 0, 12, 1, 0, 'cubic-bezier(.6,0,.9,.6)'], [690, 21, 11, 94, 1, 0, 'ease-out'], [770, 21, 7, 88, 1, 0, 'ease-in'], [850, 21, 11, 91, 1, 0, 'ease-out'],
  [1150, 21, 12, 91, 1, 7, 'cubic-bezier(.5,0,.85,.7)'], [2050, 31, -42, 98, .95, -128, 'cubic-bezier(.4,0,.9,.6)'], [2230, 34, -20, 104, .92, -170, 'ease-out'], [2340, 36, -36, 96, .91, -195, 'ease-in'], [2450, 38, -26, 99, .9, -220, 'cubic-bezier(.3,.3,.6,.9)'],
  [3180, 50, -99, 97, .8, -430, 'ease-out'], [3300, 49, -94, 93, .81, -416, 'ease-in-out'], [3480, 50, -97, 92, .8, -424, 'linear']];
const EDGE = 2050, BUMP = 3180;
const curve = (x, pts) => { for (let i = 1; i < pts.length; i++) if (x < pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i], k = Math.max(0, (x - a) / (b - a)); return p + (q - p) * k * k * (3 - 2 * k); } return pts.at(-1)[1]; };
const rnd = (a, b) => a + Math.random() * (b - a);

export function candle({ $, spines, covers, still, audio, stop }) {
  let run = 0, on = false, fx = [], timers = [], raf, draw, mix;
  const move = (el, frames, o) => { const a = el.animate(frames, { fill: 'forwards', ...o }); fx.push(a); return a; };
  const at = (ms, f) => timers.push(setTimeout(f, ms));

  /* sounds, all generated */
  function sound(kind, { f = 200, to = f, gain = .3, dur = .3, when = 0, attack = .005 } = {}) {
    const ac = audio(), t = ac.currentTime + when, g = ac.createGain(); let src, out;
    if (kind === 'noise') {
      const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      src = ac.createBufferSource(); src.buffer = b; out = ac.createBiquadFilter(); out.type = 'lowpass'; out.frequency.setValueAtTime(f, t); out.frequency.exponentialRampToValueAtTime(to, t + dur); src.connect(out);
    } else { src = out = ac.createOscillator(); src.type = kind; src.frequency.setValueAtTime(f, t); src.frequency.exponentialRampToValueAtTime(to, t + dur); }
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    out.connect(g).connect(mix); src.start(t); src.stop(t + dur);
  }
  const knock = (when, gain = .25, f = 210) => { sound('sine', { f, to: f * .5, gain, dur: .12, when }); sound('noise', { f: 1400, to: 300, gain: gain * .5, dur: .06, when }); };
  function score() {
    const ac = audio(); mix = ac.createDynamicsCompressor(); mix.connect(ac.destination);
    [.14, .3].forEach(w => knock(w, .06, 420)); knock(.69, .3); knock(.85, .1, 260); knock(2.23, .34, 140); knock(2.45, .14, 160);
    for (let w = 1.2, i = 0; w < 3.1; w += .17 - i * .006, i++) if (w < 2 || w > 2.5) knock(w, .035 + i * .004, 150 + i % 2 * 30);           // the roll, a lump of wax each turn
    knock(BUMP / 1e3, .5, 95);
    sound('noise', { f: 900, to: 3200, gain: .12, dur: 1.5, when: IGNITE / 1e3, attack: .3 });                          // one record catches
    sound('noise', { f: 300, to: 2600, gain: .3, dur: 1, when: SPREAD / 1e3 - .15, attack: .5 });                             // it catches
    sound('noise', { f: 260, to: 1500, gain: .5, dur: 2.4, when: SPREAD / 1e3, attack: 2.1 });                       // it grows
    for (let i = 0; i < 70; i++) sound('noise', { f: rnd(2500, 7000), to: 900, gain: rnd(.05, .22), dur: rnd(.015, .05), when: IGNITE / 1e3 + 3.8 * Math.sqrt(Math.random()) });
    const b = BOOM / 1e3; sound('sine', { f: 60, to: 420, gain: .16, dur: .42, when: BREATH / 1e3, attack: .38 });         // the breath in
    sound('sine', { f: 130, to: 24, gain: .9, dur: 1.9, when: b }); sound('noise', { f: 5200, to: 60, gain: .8, dur: 3.2, when: b });
    [0, .16, .3, .41, .49].forEach((w, i) => sound('triangle', { f: 1900 - i * 90, to: 1500, gain: .05, dur: .12, when: b + 2.5 + w })); // one last thing landing
  }

  function burnDown() { // the look of the room afterwards
    move($('room'), { filter: 'brightness(.34) saturate(.55) contrast(1.15)' }, { duration: 500 });
    for (const id of ['wall', 'wall2', 'shelf', 'rec', 'tumble']) move($(id), { opacity: 0 }, { duration: id === 'shelf' || id === 'rec' ? 900 : 120 });
  }
  function ruin() { $('ruin').hidden = false; $('again').focus({ preventScroll: true }); }

  function light() {
    if (on) return; on = true; run++; stop(); $('view').inert = true; $('tip').classList.remove('on');
    if (still.matches) { burnDown(); ruin(); return; }
    score();
    const T = PATH.at(-1)[0], frames = f => PATH.map(p => ({ offset: p[0] / T, ...f(p), easing: p[6] }));
    move($('candle'), frames(([, x, y, r, s]) => ({ transform: `translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)` })), { duration: T });
    move($('drips'), frames(([, , , , , roll]) => ({ backgroundPositionX: `${roll}px` })), { duration: T });      // the wax turning over
    move($('cast'), frames(([ms, x, y, r, s]) => ({ transform: `translate(${x}px,${y}px) scale(${s * (r > 60 ? 1.7 : 1)},${s})`, opacity: ms > EDGE - 1 && ms < 2450 ? 0 : 1 })), { duration: T });
    move($('flame'), frames(([, , , r]) => ({ transform: `rotate(${-r}deg)` })), { duration: T });              // a flame always points up
    at(EDGE, () => $('tumble').classList.add('behind'));
    const first = spines.filter(b => !b.hidden).reduce((a, b) => Math.abs(b.offsetLeft + 9 - HIT) < Math.abs(a.offsetLeft + 9 - HIT) ? b : a), away = b => Math.abs(b.offsetLeft - first.offsetLeft);
    const cx = first.offsetLeft + 9;
    at(BUMP, () => spines.forEach(b => move(b, [{}, { transform: `translateY(${-15 * Math.exp(-away(b) / 130) - 1}px) rotate(${rnd(-3, 3)}deg)` }, {}], { duration: 340, delay: away(b) * .35, easing: 'ease-out', fill: 'none' })));
    at(IGNITE, () => {
      $('fire').hidden = false; draw ??= painter($('fire'));
      move(first, [0, 4, -5, 5, -4, 6, -6, 5, 0].map(d => ({ transform: `translateY(${-Math.abs(d)}px) rotate(${d}deg)` })), { duration: SPREAD - IGNITE - 300, delay: 300, fill: 'none' });   // it notices
      spines.forEach(b => move(b, { filter: 'brightness(.1) saturate(.3)' }, { duration: 900, delay: b === first ? 500 : SPREAD - IGNITE + 100 + away(b) * 2.6 }));
      covers.forEach(c => move(c, { filter: 'brightness(.12) sepia(1)', transform: `translateY(${rnd(6, 30)}px) rotate(${rnd(-16, 16)}deg)` }, { duration: 700, delay: SPREAD - IGNITE + rnd(1000, 1500) }));
      move($('view'), Array.from({ length: 16 }, (_, i) => ({ transform: `translate(${rnd(-1, 1) * i * .4}px,${rnd(-1, 1) * i * .4}px)` })), { duration: BREATH - SPREAD, delay: SPREAD - IGNITE, fill: 'none' });
    });
    at(BOOM, () => {
      move($('view'), Array.from({ length: 30 }, (_, i) => { const k = 34 * Math.exp(-i / 8); return { transform: `translate(${rnd(-k, k)}px,${rnd(-k, k)}px) rotate(${rnd(-k, k) * .05}deg) scale(${1 + k / 500})` }; }), { duration: 1500, fill: 'none' });
      burnDown(); fling();
      move($('bible'), [{}, { transform: 'translateY(-26px) scale(1.12)' }, { transform: 'translateY(-14px) scale(1.08)' }], { duration: 2600, easing: 'cubic-bezier(.1,.8,.2,1)' });
    });
    at(END, ruin);
    const t0 = performance.now(), me = run;
    const loop = now => {
      if (me !== run) return; raf = requestAnimationFrame(loop); const ms = now - t0; if (ms < IGNITE || !draw) return;
      const reach = curve(ms, [[IGNITE, 9], [IGNITE + 500, 22], [SPREAD, 34], [SPREAD + 1500, 760], [BREATH - 200, 1100], [BREATH + 200, 1100], [BOOM, 120], [BOOM + 1, 1100]]);
      const mid = curve(ms, [[SPREAD, cx], [BREATH, 800]]);
      const h = curve(ms, [[IGNITE, 12], [IGNITE + 500, 95], [IGNITE + 1100, 170], [SPREAD, 190], [SPREAD + 1300, 420], [BREATH, 1150], [BOOM - 100, 40], [BOOM, 40], [BOOM + 1200, 190]]);
      draw({ t: ms / 1e3, h, lo: mid - reach, hi: mid + reach, root: curve(ms, [[IGNITE, 692], [IGNITE + 600, 670], [SPREAD, 670], [SPREAD + 900, 694]]), boom: ms < BOOM ? -1 : (ms - BOOM) / 1e3, ember: curve(ms, [[SPREAD, 0], [SPREAD + 1500, 1]]) });
    };
    raf = requestAnimationFrame(loop);
  }

  function fling() { // records burst out, then hang in the air
    const fly = (el, x, y, size) => {
      const a = Math.atan2(y - 760, x - 800) + rnd(-.35, .35), d = rnd(420, 1150), spin = rnd(-540, 540), tilt = `rotate3d(${rnd(-1, 1)},${rnd(-1, 1)},.3,`;
      move(el, [{ opacity: 1, transform: `perspective(900px) translate(0,0) ${tilt}0deg) scale(${size})` },
        { opacity: 1, offset: .72, transform: `perspective(900px) translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) ${tilt}${spin * .9}deg) scale(${size * rnd(1.3, 2.6)})` },
        { opacity: 0, transform: `perspective(900px) translate(${Math.cos(a) * d * 1.06}px,${Math.sin(a) * d + 150}px) ${tilt}${spin * 1.1}deg) scale(${size * 1.6})` }],
        { duration: rnd(3200, 5200), easing: 'cubic-bezier(.06,.82,.2,1)' });
    };
    for (let i = 0; i < 30; i++) {
      const el = document.createElement(i % 5 < 2 ? 'img' : 'i'), x = rnd(430, 1220), y = rnd(560, 700); if (el.src !== undefined) { el.src = covers[i % covers.length].firstChild.src; el.alt = ''; }
      el.style.cssText = `left:${x - 60}px;top:${y - 60}px;--label:hsl(${i * 47 % 360} 70% 55%)`; $('debris').append(el); fly(el, x, y, rnd(.6, 1.25));
    }
  }

  function reset() {
    if (!on) return; on = false; run++; cancelAnimationFrame(raf); timers.forEach(clearTimeout); fx.forEach(a => a.cancel()); timers = []; fx = [];
    if (mix) { mix.disconnect(); mix = null; }
    $('debris').replaceChildren(); $('tumble').classList.remove('behind'); $('fire').hidden = $('ruin').hidden = true; $('view').inert = false; $('candle').focus({ preventScroll: true });
  }
  $('candle').onclick = light; $('again').onclick = reset;
  addEventListener('keydown', e => { if (on && e.key === 'Escape') { e.stopImmediatePropagation(); reset(); } }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden && $('ruin').hidden) reset(); });
}
