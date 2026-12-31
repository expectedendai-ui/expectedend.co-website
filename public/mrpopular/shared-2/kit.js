// What every Mr. Popular game shares: the menus, times of day, crew colors, controls, score card and sound.
import * as T from 'three';
export const $ = s => document.querySelector(s), root = document.documentElement;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), rnd = (a, b) => a + Math.random() * (b - a);
export const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
export const floor = () => Math.min(devicePixelRatio || 1, touch ? 1 : 1.25), sharp = area => Math.max(floor(), Math.min(devicePixelRatio || 1, 2, Math.sqrt(area / (innerWidth * innerHeight))));
export function steady(W, draw) { // keeps the picture sharp: a slow device loses the glow, then the corner shade, and only then some sharpness, never below floor()
  const extras = W.U ? [['glow', 'beam'], ['ao']] : [], gl = W.R.getContext(), px = new Uint8Array(4); let slow = 0;
  const cost = () => { const t = []; for (let i = 0; i < 3; i++) { const a = performance.now(); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[1]; };
  return dt => { slow = dt > .024 ? slow + 1 : slow > 0 ? Math.max(0, slow - .4) : slow; if (slow > 30) { slow = 0; if (cost() < 14) slow = -600; /* the browser is slow, not the game */ else if (extras.length) for (const k of extras.shift()) W.U[k].value = 0; else if (W.R.getPixelRatio() > floor()) W.quality(Math.max(floor(), W.R.getPixelRatio() * .85)); } };
}
export const keep = { get(k) { try { return localStorage.getItem('mrpopular-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('mrpopular-' + k, v); } catch { /* private window: nothing is remembered */ } } };

// crew sets: suit, ride
export const SETS = { Sunshine: ['#ffb01a', '#ffb01a'], Ember: ['#ff3d1c', '#ff8a1f'], Lagoon: ['#1fc9b4', '#1fc9b4'], Bubblegum: ['#ff5fa8', '#ffd1e6'], Grape: ['#8a3ffc', '#c9a2ff'], Lime: ['#9be32b', '#2f8f3a'], Cherry: ['#d3122f', '#fff1e6'], Midnight: ['#2a3bd6', '#16205c'], Peach: ['#ff9a76', '#ffe0b8'], Snowcap: ['#f4f7ff', '#58b7ff'], Royal: ['#5a1fb0', '#f4c22b'], Coral: ['#ff6f61', '#12a7a0'] };
export const TIMES = {
  day: { name: 'Day', top: '#1f6fd0', mid: '#69b4ee', low: '#b9dcf4', fog: '#a3cbea', sun: [-.55, .62, -.55], sunC: '#fff0d2', sunI: 2.7, sky: '#a9cfff', gnd: '#8fa3b8', hemi: .6, stars: 0, cloud: '#ffffff', shade: '#a9c6e4' },
  sunrise: { name: 'Glowing sunrise', top: '#3b4aa0', mid: '#f07f7c', low: '#ffd27a', fog: '#f8b48a', sun: [-.34, .2, -.92], sunC: '#ffa45c', sunI: 3.4, sky: '#ffc7b8', gnd: '#8a5f8c', hemi: .75, stars: .12, cloud: '#ffd9a8', shade: '#c45f86' },
  night: { name: 'Purple night', top: '#0d0733', mid: '#43208f', low: '#b14fc4', fog: '#5a2d92', sun: [.36, .42, -.83], sunC: '#c3b2ff', sunI: 2.1, sky: '#8f74ff', gnd: '#4a2c80', hemi: 1.1, stars: 1, cloud: '#8c55cf', shade: '#2c1467' },
};

export function menus({ play, back, time, crew, again }) {
  const saved = keep.get('time') in TIMES ? keep.get('time') : 'day', who = keep.get('crew') in SETS ? keep.get('crew') : 'Sunshine';
  $('#time').innerHTML = Object.entries(TIMES).map(([k, t]) => `<button data-time="${k}" aria-pressed="${k === saved}">${t.name}</button>`).join('');
  $('#crew').innerHTML = Object.entries(SETS).map(([k, c]) => `<button data-set="${k}" aria-pressed="${k === who}">${k} <i style="--c:${c[0]};--d:${c[1]}"></i></button>`).join('');
  const panel = id => { for (const p of document.querySelectorAll('.panel')) { const on = p.id === id && !p.classList.contains('on'); p.classList.toggle('on', on); p.inert = !on; $(`[aria-controls=${p.id}]`).setAttribute('aria-expanded', on); } };
  for (const b of document.querySelectorAll('[aria-controls]')) b.onclick = () => panel(b.getAttribute('aria-controls'));
  const pick = (g, b) => { for (const q of document.querySelectorAll(g + ' button')) q.setAttribute('aria-pressed', q === b); };
  for (const b of document.querySelectorAll('#time button')) b.onclick = () => { pick('#time', b); keep.set('time', b.dataset.time); time(b.dataset.time); };
  for (const b of document.querySelectorAll('#crew button')) b.onclick = () => { pick('#crew', b); keep.set('crew', b.dataset.set); crew(SETS[b.dataset.set]); };
  $('#play').onclick = play; $('#back').onclick = back;
  crew(SETS[who]); time(saved, true);
  return { panel, pick };
}

const heart = '<svg viewBox="0 0 24 22" width=".95em" aria-label="hearts" style="vertical-align:-.1em"><path fill="#ff5f8f" d="M12 21S1 14 1 7a6 6 0 0 1 11-3.3A6 6 0 0 1 23 7c0 7-11 14-11 14z"/></svg>';
// the whole page around a game's canvas
export function shell(id, { keys, drag, label }) {
  document.body.insertAdjacentHTML('afterbegin', `<canvas id="sea" tabindex="-1" aria-label="${label}"></canvas>
<div id="ui"><header id="nav"><div class="mark">Mr. Popular</div><nav aria-label="Main"><ul class="links"><li><a href="../">Games</a></li><li><button aria-controls="time" aria-expanded="false">Time</button></li><li><button aria-controls="crew" aria-expanded="false">Crew</button></li></ul></nav></header>
<main id="title"><button id="play">Play <svg viewBox="0 0 22 26" fill="currentColor" aria-hidden="true"><path d="M0 1.2v23.6c0 .9 1 1.5 1.8 1L21.3 14a1.2 1.2 0 0 0 0-2L1.8.2C1-.3 0 .3 0 1.2z"/></svg></button></main>
<div class="panel" id="time" role="group" aria-label="Time of day" inert></div><div class="panel" id="crew" role="group" aria-label="Crew colors" inert></div></div>
<button id="back" inert><svg viewBox="0 0 12 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2 3 9l7 7"/></svg>Back</button>
<div id="hud"><span id="s1"></span><span id="s2"></span><button id="mute" aria-label="Mute sound" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="on" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/><path class="off" d="m17 9 5 6m0-6-5 6"/></svg></button></div>
<div id="pop" aria-live="polite"></div>
<div id="end" role="dialog" aria-label="Score" inert><div><p id="e1"></p><strong id="e2"></strong><p id="e3"></p><button id="again">Go again</button><button class="plain" id="done">Back</button></div></div>
<button id="redo" aria-label="Start over"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5L4 9M4 4v5h5"/></svg></button>
<div id="hint">${[...keys, [['R'], 'Start over']].map(([k, t]) => `<span class="keys">${k.map(c => `<kbd>${c}</kbd>`).join('')} ${t}</span>`).join('')}<span class="drag">${drag}</span></div>`);
  if (touch) root.classList.add('touch');
  const G = { playing: false, over: false, inp: { l: 0, r: 0, u: 0, d: 0, jump: 0, press: 0, dx: 0, dy: 0, held: null }, onStart() { }, onMenu() { }, onTime() { }, onCrew() { }, sound: sound() };
  const inp = G.inp, canvas = G.canvas = $('#sea'), clear = () => Object.assign(inp, { l: 0, r: 0, u: 0, d: 0, jump: 0, press: 0, dx: 0, dy: 0, held: null }), card = on => { $('#end').classList.toggle('on', on); $('#end').inert = !on; };
  G.start = () => { G.playing = true; G.over = false; clear(); card(false); m.panel(null); root.classList.add('playing'); $('#ui').inert = true; $('#back').inert = false; $('#hint').classList.add('on'); clearTimeout(G.h); G.h = setTimeout(() => $('#hint').classList.remove('on'), 6500); G.sound.on(); canvas.focus({ preventScroll: true }); G.onStart(); if (G.last) G.pop(G.last); G.last = ''; };
  G.menu = () => { G.playing = G.over = false; card(false); root.classList.remove('playing'); $('#ui').inert = false; $('#back').inert = true; $('#hint').classList.remove('on'); G.sound.wind(0); $('#play').focus({ preventScroll: true }); G.onMenu(); };
  G.end = (line, score, unit) => { if (G.over) return; G.over = true; clear(); G.sound.wind(0); const best = +keep.get('best-' + id) || 0, fresh = score > best; if (fresh) keep.set('best-' + id, score); $('#e1').textContent = line; $('#e2').textContent = `${score.toLocaleString()} ${unit}`; $('#e3').textContent = fresh ? 'That’s your new best!' : `Your best is ${best.toLocaleString()}`; G.last = `${fresh ? 'New best' : 'Last run'}: ${score.toLocaleString()}`; clearTimeout(G.e); G.e = setTimeout(() => { if (G.over) { card(true); $('#again').focus({ preventScroll: true }); } }, 350); };
  // forgiving hops: a press counts up to .15 s before landing (S.want) or after rolling off an edge (S.tAir). Ask once per physics step
  G.hop = (S, live, rest, dt) => { S.want = inp.press ? .15 : Math.max(0, (S.want || 0) - dt); inp.press = 0; if (!live || G.over || !(S.air ? S.want && !S.hopped && S.tAir < .15 : S.want || inp.jump && S.land > rest)) return false; S.want = inp.jump = 0; return true; };
  G.pop = t => { const p = $('#pop'); p.textContent = t; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); };
  G.hud = (a, h) => { if (G.a !== a) $('#s1').textContent = G.a = a; if (G.b !== h) { G.b = h; $('#s2').innerHTML = `${heart} ${h}`; } };
  $('#end').onclick = G.start; $('#done').onclick = e => { e.stopPropagation(); G.menu(); }; $('#redo').onclick = G.start; // a tap anywhere on the card rides again
  $('#mute').onclick = e => { const b = e.currentTarget, off = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', off); G.sound.mute(off); canvas.focus({ preventScroll: true }); };
  const m = menus({ play: G.start, back: G.menu, time: (k, now) => { G.time = k; G.now = now; G.onTime(k, now); }, crew: c => { G.set = c; G.onCrew(c); } });
  const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'jump' };
  addEventListener('keydown', e => { if (G.playing && !e.repeat && !e.metaKey && !e.ctrlKey && (e.code === 'KeyR' || e.code === 'Space' && $('#end').classList.contains('on') && e.target !== $('#done'))) { e.preventDefault(); return G.start(); } if (e.code === 'Escape') return G.playing ? G.menu() : m.panel(null); if (!G.playing || G.over || !KEY[e.code] || e.target.closest?.('button')) return; e.preventDefault(); inp[KEY[e.code]] = 1; if (e.code === 'Space' && !e.repeat) inp.press = 1; });
  addEventListener('keyup', e => { if (KEY[e.code]) inp[KEY[e.code]] = 0; }); addEventListener('blur', clear);
  let x0 = 0, y0 = 0; // the first finger steers, any other finger is the jump button
  canvas.addEventListener('pointerdown', e => { if (!G.playing) return m.panel(null); if (G.over) return; if (inp.held !== null) { inp.jump = inp.press = 1; return; } inp.held = e.pointerId; inp.tap = performance.now(); x0 = e.clientX; y0 = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (inp.held !== e.pointerId) return; const k = Math.min(100, innerWidth * .2); inp.dx = clamp((e.clientX - x0) / k, -1, 1); inp.dy = clamp((e.clientY - y0) / k, -1, 1); });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (inp.held !== e.pointerId) { inp.jump = 0; return; } if (performance.now() - inp.tap < 220 && Math.hypot(inp.dx, inp.dy) < .2) { inp.jump = inp.press = 1; setTimeout(() => inp.jump = 0, 90); } inp.held = null; inp.dx = inp.dy = 0; });
  G.steer = () => clamp(inp.r - inp.l + inp.dx, -1, 1); G.push = () => clamp(inp.u - inp.d - inp.dy, -1, 1); // right, up
  return G;
}

function sound() { // wind and little bells, made in the browser
  let c, out, wg, wf, quiet = false;
  return {
    on() { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); out = c.createGain(); out.gain.value = quiet ? 0 : .5; out.connect(c.destination); const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); for (let i = 0, v = 0; i < d.length; i++) { v = v * .96 + (Math.random() * 2 - 1) * .1; d[i] = v; } const s = c.createBufferSource(); s.buffer = b; s.loop = true; wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.Q.value = .6; wg = c.createGain(); wg.gain.value = 0; s.connect(wf).connect(wg).connect(out); s.start(); } c.resume(); },
    wind(v) { if (c) { wg.gain.setTargetAtTime(v * .5, c.currentTime, .15); wf.frequency.setTargetAtTime(260 + v * 1100, c.currentTime, .15); } },
    note(f, { len = .5, vol = .2, type = 'triangle', at = 0, to = f } = {}) { if (!c || quiet) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); },
    mute(q) { quiet = q; if (c) out.gain.setTargetAtTime(q ? 0 : .5, c.currentTime, .05); }, clock: () => c ? c.currentTime : 0,
  };
}
export const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];

// sky, light and fog that melt from one time of day to the next
export function world(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.toneMapping = T.NoToneMapping; // the film pass below does the toning
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .2, 4000), C = () => new T.Color(), sunDir = new T.Vector3(0, 1, 0);
  const u = { uTop: { value: C() }, uMid: { value: C() }, uLow: { value: C() }, uFog: { value: C() }, uCloud: { value: C() }, uShade: { value: C() }, uSunC: { value: C() }, uSun: { value: sunDir }, uStars: { value: 0 }, uT: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(100, 48, 24), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: `uniform vec3 uTop,uMid,uLow,uFog,uCloud,uShade,uSunC,uSun;uniform float uStars,uT;varying vec3 d;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){return n(p)*.5+n(p*2.03+7.)*.27+n(p*4.1+3.)*.14+n(p*8.3)*.09;}
void main(){vec3 v=normalize(d);float e=max(v.y,0.);vec3 c=mix(uLow,uMid,smoothstep(0.,.24,e));c=mix(c,uTop,smoothstep(.16,.75,e));c=mix(uFog,c,smoothstep(-.01,.09,v.y));
 float s=max(dot(v,uSun),0.);c+=uSunC*(pow(s,8.)*.2+pow(s,90.)*.35);
 if(uStars>.01&&v.y>.02){vec2 g=v.xz/(1.+v.y)*170.;vec2 i=floor(g);float r=h(i);float st=step(.982,r)*smoothstep(.42,.02,length(fract(g)-.5-(vec2(h(i+3.),h(i+9.))-.5)*.4));c+=vec3(.9,.85,1.)*st*uStars*(.55+.45*sin(uT*2.+r*900.))*smoothstep(.03,.3,v.y);}
 float disc=smoothstep(.99915,.9994,s);c=mix(c,uSunC*5.,disc);
 vec2 q=v.xz/(v.y+.18)*1.25+vec2(uT*.006,0.);float k=f(q),cl=smoothstep(.5,.78,k)*smoothstep(.02,.22,v.y);c=mix(c,mix(uShade,uCloud,smoothstep(.42,.8,k-(f(q+uSun.xz*.25)-.5)*.7)),cl*.88);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}` })); sky.frustumCulled = false; sky.renderOrder = 1; scene.add(sky);
  scene.fog = new T.Fog('#fff', 60, 420);
  const sun = new T.DirectionalLight('#fff', 3), hemi = new T.HemisphereLight('#fff', '#888', 1); sun.castShadow = true; sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun, sun.target, hemi);
  const box = r => { const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 260; c.updateProjectionMatrix(); }; box(45);
  let goal = TIMES.day; const t = C(), v3 = new T.Vector3();
  const W = { R, scene, cam, sun, hemi, box, u, sunDir, night: 0,
    time(k, now) { goal = typeof k === 'string' ? TIMES[k] : k; W.repaint(); if (now) W.light(99); }, repaint() { envAt = 0; },
    light(dt) { const k = 1 - Math.exp(-dt * 1.7), to = (c, h) => c.lerp(t.set(h), k); to(u.uTop.value, goal.top); to(u.uMid.value, goal.mid); to(u.uLow.value, goal.low); to(u.uFog.value, goal.fog); to(u.uCloud.value, goal.cloud); to(u.uShade.value, goal.shade); to(u.uSunC.value, goal.sunC); sunDir.lerp(v3.set(...goal.sun).normalize(), k).normalize(); u.uStars.value += (goal.stars - u.uStars.value) * k; W.night = u.uStars.value; scene.fog.color.copy(u.uFog.value); sun.color.copy(u.uSunC.value); sun.intensity += (goal.sunI - sun.intensity) * k; hemi.intensity += (goal.hemi - hemi.intensity) * k; to(hemi.color, goal.sky); to(hemi.groundColor, goal.gnd); u.uT.value += Math.min(dt, .1); },
    follow(p) { sun.target.position.copy(p); sun.position.copy(p).addScaledVector(v3.copy(sunDir).setY(Math.max(sunDir.y, .34)).normalize(), 120); }, // a low sun still leaves readable shadows
  };
  // the sky lights everything: repainted whenever the time of day changes
  const pm = new T.PMREMGenerator(R), skyScene = new T.Scene(); let envAt = 0, env; scene.environmentIntensity = .55;
  const relight = () => { skyScene.add(sky); const old = env; env = pm.fromScene(skyScene, .02); scene.environment = env.texture; old?.dispose(); scene.add(sky); };
  // film pass: glow, sun shafts, speed blur, color grade, soft corners
  const film = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: touch ? 2 : 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const fu = { tD: { value: film.texture }, uSunP: { value: new T.Vector3() }, uSunC: u.uSunC, uBlur: { value: 0 }, uNight: u.uStars, uA: { value: 1 } }, fs = new T.Scene(), fc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fq = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: fu, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D tD;uniform vec3 uSunP,uSunC;uniform float uBlur,uNight,uA;varying vec2 v;
vec3 aces(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float gr(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=v-vec2(.5,.52);float r2=dot(c,c);vec3 col=texture2D(tD,v).rgb;
 if(uBlur>.01){float j=gr(gl_FragCoord.xy);vec3 b=col;float am=uBlur*smoothstep(.03,.4,r2)*.075;for(int i=1;i<9;i++)b+=textureLod(tD,v-c*am*(float(i)-j),0.).rgb;col=b/9.;}
 vec3 g=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;vec2 o=vec2(cos(a)/uA,sin(a));g+=max(textureLod(tD,v+o*.012,3.).rgb-.8,0.)*.6+max(textureLod(tD,v+o*.04,4.6).rgb-.8,0.)*.4;}col+=min(g/8.,vec3(3.))*.42;
 if(uSunP.z>0.){vec2 d=(uSunP.xy-v)/14.;vec3 s=vec3(0.);float w=1.;vec2 p=v+d*gr(gl_FragCoord.xy);for(int i=0;i<13;i++){s+=min(max(textureLod(tD,p,2.).rgb-.95,0.),1.5)*w;w*=.93;p+=d;}col+=s/13.*uSunC*uSunP.z*.5;}
 col=aces(col);float L=dot(col,vec3(.3,.59,.11));col=mix(vec3(L),col,1.14);col+=mix(vec3(-.012,.0,.024),vec3(.03,.008,-.02),smoothstep(.15,.85,L))*(1.-uNight);col=mix(col,col*col*(3.-2.*col),.3);col*=1.-.5*smoothstep(.16,.62,r2);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(gr(gl_FragCoord.xy+v)-.5)/160.;}` })); fq.frustumCulled = false; fs.add(fq); W.blur = 0;
  W.sky = () => { if (performance.now() > envAt) { envAt = performance.now() + (Math.abs(u.uStars.value - goal.stars) + sunDir.distanceTo(v3.set(...goal.sun).normalize()) > .02 ? 260 : 1e9); relight(); } };
  const sp = new T.Vector3(), shoot = () => {
    W.sky();
    sp.copy(sunDir).multiplyScalar(500).add(cam.position).project(cam); const front = sunDir.dot(cam.getWorldDirection(v3)); fu.uSunP.value.set(sp.x * .5 + .5, sp.y * .5 + .5, front > 0 ? ss(1.5, .9, Math.max(Math.abs(sp.x), Math.abs(sp.y))) * (W.night > .5 ? .5 : 1) : 0); fu.uBlur.value = reduced ? 0 : W.blur;
    R.setRenderTarget(film); R.render(scene, cam); R.setRenderTarget(null); R.render(fs, fc);
  };
  let ratio = sharp(3e6);
  W.quality = r => { ratio = r; size(); }; W.draw = shoot; W.relight = relight;
  const size = () => { R.setPixelRatio(ratio); R.setSize(innerWidth, innerHeight, false); film.setSize(Math.round(innerWidth * ratio), Math.round(innerHeight * ratio)); fu.uA.value = cam.aspect = innerWidth / innerHeight; W.portrait = cam.aspect < .9; cam.fov = W.portrait ? 74 : 60; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  W.run = step => { let last = 0; const ease = steady(W, () => W.draw()); const f = now => { requestAnimationFrame(f); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; W.light(dt); step(dt); W.draw(); ease(dt); }; W.light(99); step(1 / 60); W.draw(); root.classList.add('ready'); requestAnimationFrame(t => { last = t; f(t); }); };
  return W;
}

// puffs: snow, sand, sparkles, confetti
export function puffs(scene, max = 1500) {
  const g = new T.BufferGeometry(), P = new Float32Array(max * 3).fill(-9999), K = new Float32Array(max * 3), D = new Float32Array(max * 2), a = [new T.BufferAttribute(P, 3), new T.BufferAttribute(K, 3), new T.BufferAttribute(D, 2)]; ['position', 'c', 'd'].forEach((n, i) => { a[i].setUsage(T.DynamicDrawUsage); g.setAttribute(n, a[i]); });
  const u = { uS: { value: 1 }, uL: { value: new T.Color('#fff') } }, m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'attribute vec3 c;attribute vec2 d;varying vec4 v;uniform float uS;uniform vec3 uL;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=vec4(c*uL,d.y);gl_Position=projectionMatrix*p;gl_PointSize=min(d.x*uS/-p.z,160.);}', fragmentShader: 'varying vec4 v;void main(){float r=length(gl_PointCoord-.5)*2.;float a=v.a*(1.-smoothstep(.35,1.,r));if(a<.01)discard;gl_FragColor=vec4(v.rgb,a);\n#include <colorspace_fragment>\n}' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; scene.add(o); const L = Array.from({ length: max }, () => ({ l: 0 })), col = new T.Color(); let n = 0;
  return { u, add(p, v, size, life, color, grav = 6, a = .8) { const q = L[n = (n + 1) % max]; col.set(color); Object.assign(q, { x: p.x, y: p.y, z: p.z, vx: v[0], vy: v[1], vz: v[2], s: size, l: life, L: life, g: grav, a }); K.set([col.r, col.g, col.b], n * 3); },
    step(dt) { u.uS.value = innerHeight * Math.min(devicePixelRatio, 2) * .9; for (let i = 0; i < max; i++) { const q = L[i]; if (q.l <= 0) { D[i * 2 + 1] = 0; continue; } q.l -= dt; const k = Math.exp(-dt * 1.2); q.vx *= k; q.vz *= k; q.vy = q.vy * k - q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; P[i * 3] = q.x; P[i * 3 + 1] = q.y; P[i * 3 + 2] = q.z; const t = clamp(q.l / q.L); D[i * 2] = q.s * (1.6 - .8 * t); D[i * 2 + 1] = q.a * Math.min(1, t * 1.6); } a.forEach(b => b.needsUpdate = true); } };
}
export function heartGeo(s = .5) { const h = new T.Shape(); h.moveTo(0, -1); h.bezierCurveTo(-.4, -.6, -1.15, -.15, -1.15, .4); h.bezierCurveTo(-1.15, 1.05, -.3, 1.2, 0, .55); h.bezierCurveTo(.3, 1.2, 1.15, 1.05, 1.15, .4); h.bezierCurveTo(1.15, -.15, .4, -.6, 0, -1); const g = new T.ExtrudeGeometry(h, { depth: .28, bevelEnabled: true, bevelSize: .14, bevelThickness: .14, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -.14); g.scale(s, s, s); return g; }
export const glow = (color, e = .35) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: e, roughness: .35 });

export function shade(scene, max) { // soft dark patches where things meet the ground
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const p = new T.PlaneGeometry(2, 2); p.rotateX(-Math.PI / 2); const m = new T.MeshBasicMaterial({ color: '#1b1450', alphaMap: new T.CanvasTexture(c), transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); m.alphaMap.colorSpace = T.NoColorSpace; return [p, m, max];
}
