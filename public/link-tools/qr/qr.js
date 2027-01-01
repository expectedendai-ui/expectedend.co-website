import { $, $$, esc, save, readFile, loadImage, contrast, toBlob, svgCanvas, pdf, rgb, findPlace, here, pressed, isHex } from '../kit.js';
import { ICON, iconSvg } from '../icons.js';
import { BODY, FRAME, BALL, fillet, place, svgPath, pdfPath, epsPath } from './shapes.js';
import { TYPES, content } from './content.js';

const BASE = { fill: 'solid', c1: '#111827', c2: '#2f63e8', bg: '#ffffff', clear: false, eyes: false, each: false, f0: '#111827', f1: '#111827', f2: '#111827', b0: '#111827', b1: '#111827', b2: '#111827', clean: true, ls: 22, body: 'Square', frame: 'Square', ball: 'Square', inward: true, quiet: 4, ecc: 'A' };
const S = { ...BASE, size: 1000, px: 50, py: 50, ps: 40, crop: false, type: 'Link', v: {} };
let logo = null, photo = null, now = null, turn = 0;
const SAMPLE = 'https://expectedend.co';

function grid(text, ecc) {
  qrcode.stringToBytes = s => [...new TextEncoder().encode(s)];
  const q = qrcode(0, ecc); q.addData(text, 'Byte'); q.make(); return { n: q.getModuleCount(), dark: (x, y) => q.isDark(y, x) };
}
// Turns a grid and a design into shapes. Everything that draws (screen, files, little previews) uses this.
function shapes({ n, dark }, s, hasLogo) {
  const mid = n / 2, half = n * s.ls / 200 + .6, on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && !((x < 7 || x > n - 8) && y < 7 || x < 7 && y > n - 8) && !(hasLogo && s.clean && Math.abs(x + .5 - mid) < half && Math.abs(y + .5 - mid) < half) && dark(x, y);
  const body = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const near = (a, b) => on(x + a, y + b); if (on(x, y)) body.push(...BODY[s.body](x, y, near)); else if (s.body === 'Liquid') body.push(...fillet(x, y, near)) }
  const at = [[0, 0], [n - 7, 0], [0, n - 7]];
  return { n, body, frames: at.map(([x, y], i) => place(FRAME[s.frame], x, y, 7, s.inward && i === 1, s.inward && i === 2)), balls: at.map(([x, y], i) => place(BALL[s.ball], x + 2, y + 2, 3, s.inward && i === 1, s.inward && i === 2)) };
}
const eye = (s, i, k) => s.eyes ? s[k + (s.each ? i : 0)] : s.c1;
function draw(sh, s, pic, attrs = '') {
  const q = +s.quiet, t = sh.n + 2 * q, fade = s.fill !== 'solid', id = 'g' + Math.random().toString(36).slice(2, 7), paint = fade ? `url(#${id})` : s.c1, P = (p, f) => `<path fill="${f}" fill-rule="evenodd" d="${svgPath(p)}"/>`, L = sh.n * s.ls / 100;
  const stops = `<stop stop-color="${s.c1}"/><stop offset="1" stop-color="${s.c2}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-q} ${-q} ${t} ${t}" ${attrs}>${fade ? `<defs>${s.fill === 'linear' ? `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${sh.n}" y2="${sh.n}">${stops}</linearGradient>` : `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${sh.n / 2}" cy="${sh.n / 2}" r="${sh.n * .62}">${stops}</radialGradient>`}</defs>` : ''}${s.clear ? '' : `<rect x="${-q}" y="${-q}" width="${t}" height="${t}" fill="${s.bg}"/>`}${P(sh.body, paint)}${sh.frames.map((p, i) => P(p, s.eyes ? eye(s, i, 'f') : paint)).join('')}${sh.balls.map((p, i) => P(p, s.eyes ? eye(s, i, 'b') : paint)).join('')}${pic ? `<image href="${esc(pic)}" x="${(sh.n - L) / 2}" y="${(sh.n - L) / 2}" width="${L}" height="${L}"/>` : ''}</svg>`;
}
const pic = () => logo && (logo.icon ? 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" rx="9" fill="${S.c1}"/><path transform="translate(6 6)" fill="${contrast(S.c1, '#ffffff') > 2.5 ? '#ffffff' : '#111111'}" fill-rule="evenodd" d="${ICON[logo.icon]}"/></svg>`) : logo.src);
function full() {
  const code = draw(now.sh, S, pic()); if (!photo) return { svg: code, w: 1, h: 1 };
  const side = Math.min(photo.w, photo.h) * S.ps / 100, x = (photo.w - side) * S.px / 100, y = (photo.h - side) * S.py / 100;
  return { w: S.crop ? side : photo.w, h: S.crop ? side : photo.h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${S.crop ? `${x} ${y} ${side} ${side}` : `0 0 ${photo.w} ${photo.h}`}"><image href="${photo.src}" width="${photo.w}" height="${photo.h}"/>${code.replace('<svg ', `<svg x="${x}" y="${y}" width="${side}" height="${side}" `)}</svg>` };
}
const sized = (f, px) => { const k = px / Math.max(f.w, f.h), w = Math.round(f.w * k), h = Math.round(f.h * k); return { w, h, svg: f.svg.replace('<svg ', `<svg width="${w}" height="${h}" `) } };

async function paint() {
  const mine = ++turn, c = content(S.type, S.v[S.type] || {}), ecc = S.ecc === 'A' ? (logo || photo ? 'H' : 'Q') : S.ecc;
  const say = (t, k = '') => { $('#say').textContent = t; $('#say').className = 'note ' + k };
  try { now = { ready: !!c.text, text: c.text || SAMPLE, sh: shapes(grid(c.text || SAMPLE, ecc), S, !!logo) } } catch { now.ready = false; lock(); return say('That is too much for one code. Shorten it, or put it on a web page and use the link.', 'bad') }
  const f = full(); $('#stage').innerHTML = f.svg; $('#px').textContent = (z => `${z.w} x ${z.h}`)(sized(f, +S.size)); lock();
  $('#fmt').textContent = photo ? 'SVG and PDF include your picture. EPS has only the code.' : logo || S.fill !== 'solid' ? 'EPS leaves out the logo and uses one color.' : 'SVG, PDF and EPS stay sharp at any size.';
  if (c.bad) return say(c.bad, 'bad'); if (!c.text) return say('This one is a sample. Fill in the boxes with a star to make yours.');
  const inks = [S.c1, ...(S.fill !== 'solid' ? [S.c2] : []), ...(S.eyes ? (S.each ? [0, 1, 2] : [0]).flatMap(i => [S['f' + i], S['b' + i]]) : [])], back = S.clear ? '#ffffff' : S.bg;
  if (!S.clear || !photo) { if (inks.some(i => contrast(i, back) < 3)) return say('Some colors are too close to the background. Make the code darker or the background lighter.', 'bad') }
  const flipped = !S.clear && contrast(S.c1, '#ffffff') < contrast(S.bg, '#ffffff') ? ' The dots are lighter than the background, and some phones struggle with that.' : S.clear && !photo ? ' Put it on something light.' : S.quiet < 4 ? ' Leave some empty space around it when you print.' : '';
  if (!('BarcodeDetector' in window)) return say('Looks good.' + flipped + ' Scan it with your phone before you print.', flipped ? 'wait' : '');
  say('Testing the scan...');
  try {
    const z = sized(f, 700), test = Object.assign(document.createElement('canvas'), { width: z.w, height: z.h }), img = await svgCanvas(z.svg, z.w, z.h), x = test.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, z.w, z.h); x.drawImage(img, 0, 0);
    const hit = await new BarcodeDetector({ formats: ['qr_code'] }).detect(test); if (mine !== turn) return;
    hit.some(h => h.rawValue === now.text) ? say('It scans.' + (flipped || ' Try it with your phone too before you print.'), flipped ? 'wait' : 'ok') : say('The scan test could not read this one. Try a smaller logo, simpler dots or more contrast.', 'bad');
  } catch { if (mine === turn) say('Scan it with your phone before you print.' + flipped) }
}
let t; const later = () => { clearTimeout(t); t = setTimeout(paint, 60) }, lock = () => $$('[data-dl]').forEach(b => b.disabled = !now?.ready);

async function download(kind) {
  const name = `qr-${S.type.toLowerCase()}`, f = full();
  if (kind === 'svg') return save(new Blob([sized(f, +S.size).svg], { type: 'image/svg+xml' }), name + '.svg');
  if (kind === 'png') { const z = sized(f, +S.size); return save(await toBlob(await svgCanvas(z.svg, z.w, z.h), 'image/png'), name + '.png') }
  const q = +S.quiet, n = now.sh.n + 2 * q, W = 288, s = W / n, all = [[now.sh.body, S.c1], ...now.sh.frames.map((p, i) => [p, eye(S, i, 'f')]), ...now.sh.balls.map((p, i) => [p, eye(S, i, 'b')])].map(([p, c]) => [place(p, q, q, 0), rgb(c).map(v => +(v / 255).toFixed(3)).join(' ')]), bg = rgb(S.bg).map(v => +(v / 255).toFixed(3)).join(' ');
  if (kind === 'eps') return save(new Blob([`%!PS-Adobe-3.0 EPSF-3.0\n%%BoundingBox: 0 0 ${W} ${W}\n%%EndComments\n${S.clear ? '' : `${bg} setrgbcolor 0 0 ${W} ${W} rectfill\n`}${all.map(([p, c]) => `${c} setrgbcolor\n${epsPath(p, s, W)}`).join('\n')}\nshowpage\n%%EOF`], { type: 'application/postscript' }), name + '.eps');
  if (!photo && !logo && S.fill === 'solid') return save(pdf(W, W, `${S.clear ? '' : `${bg} rg 0 0 ${W} ${W} re f\n`}${all.map(([p, c]) => `${c} rg\n${pdfPath(p, s, W)}`).join('\n')}`), name + '.pdf');
  const z = sized(f, Math.max(2400, +S.size)), img = await svgCanvas(z.svg, z.w, z.h), c = Object.assign(document.createElement('canvas'), { width: z.w, height: z.h }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, z.w, z.h); x.drawImage(img, 0, 0);
  const k = (photo && !S.crop ? 612 : W) / Math.max(z.w, z.h); save(pdf(z.w * k, z.h * k, '', { w: z.w, h: z.h, bytes: new Uint8Array(await (await toBlob(c, 'image/jpeg', .95)).arrayBuffer()) }), name + '.pdf');
}

// The form for each kind of code
let map, dot;
function form() {
  const T = TYPES[S.type], v = S.v[S.type] ??= {};
  $('#fields').innerHTML = (T.map ? `<div class="row"><input id="find" placeholder="Address, city or place" aria-label="Address, city or place"><button class="btn" id="go">Search</button><button class="soft" id="me">Where I am</button></div><div class="hits" id="hits" role="status"></div><div id="little"></div><p class="note">Drag the pin to the exact spot. Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, <a href="https://openfreemap.org">OpenFreeMap</a>.</p>` : '') +
    `<div class="two">${T.f.map(([k, l, kind = 'text', o]) => { const a = `data-f="${k}"`, val = esc(v[k] ?? ''), L = esc(l.replace('*', '')) + (l.endsWith('*') ? ' <span aria-hidden="true">*</span>' : ''), wide = kind === 'area' || T.f.length < 3 || T.f.length % 2 && k === T.f[0][0] ? ' style="grid-column:1/-1"' : '';
      if (kind === 'check') return `<label class="ck"><input type="checkbox" ${a} ${v[k] ? 'checked' : ''}> ${L}</label>`;
      return `<label class="f"${wide}><span>${L}</span>${kind === 'area' ? `<textarea ${a}>${val}</textarea>` : kind === 'pick' ? `<select ${a}>${o.map(x => `<option ${v[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select>` : `<input ${a} type="${kind}" value="${val}" placeholder="${esc(typeof o === 'string' ? o : '')}" autocomplete="off">`}</label>` }).join('')}</div>`;
  if (T.map) little(v);
}
async function little(v) {
  const fail = m => { const h = $('#hits'); if (h) h.textContent = m };
  const set = (a, b, move) => { v.lat = (+a).toFixed(6); v.lon = (+b).toFixed(6); $$('#fields [data-f]').forEach(i => i.value = v[i.dataset.f] ?? ''); dot?.setLngLat([b, a]); if (move) map?.jumpTo({ center: [b, a], zoom: 15 }); later() };
  $('#go').onclick = async () => { const h = $('#hits'); h.textContent = 'Searching...'; try { const r = await findPlace($('#find').value); h.innerHTML = r.map((p, i) => `<button class="chip" data-i="${i}">${esc(p.full)}</button>`).join(''); $$('button', h).forEach(b => b.onclick = () => { const p = r[b.dataset.i]; set(p.lat, p.lon, 1); h.textContent = '' }) } catch (e) { fail(e.message) } };
  $('#find').onkeydown = e => { if (e.key === 'Enter') $('#go').click() };
  $('#me').onclick = async () => { try { const p = await here(); set(p.lat, p.lon, 1) } catch (e) { fail(e.message) } };
  try {
    if (!window.maplibregl) { await new Promise((ok, no) => { document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '../lib/maplibre-gl.css' }), Object.assign(document.createElement('script'), { src: '../lib/maplibre-gl.js', onload: ok, onerror: no })) }) }
    if (!$('#little')) return; map?.remove(); const at = [+v.lon || -80.1918, +v.lat || 25.7617];
    map = new maplibregl.Map({ container: 'little', style: 'https://tiles.openfreemap.org/styles/liberty', center: at, zoom: v.lat ? 14 : 9, attributionControl: false });
    dot = new maplibregl.Marker({ draggable: true, color: '#d97706' }).setLngLat(at).addTo(map); dot.on('dragend', () => { const p = dot.getLngLat(); set(p.lat, p.lng) });
  } catch { fail('The map did not load. You can still type the latitude and longitude.') }
}
// Controls
const sync = () => {
  $$('[data-k]').forEach(i => i.type === 'checkbox' ? i.checked = S[i.dataset.k] : i.value = S[i.dataset.k]); pressed($('#fill'), S.fill); pressed($('#types'), S.type);
  for (const k of ['body', 'frame', 'ball']) pressed($('#' + k), S[k]); $('#c2row').hidden = S.fill === 'solid'; $('#eyebox').hidden = !S.eyes; $('#logobox').hidden = !logo; $('#photobox').hidden = !photo; pressed($('#gallery'), logo?.icon || '');
  $('#eyecolors').innerHTML = (S.each ? ['Top left', 'Top right', 'Bottom left'] : ['']).flatMap((w, i) => [['f', 'frame'], ['b', 'center']].map(([k, n]) => `<label class="f">${w ? w + ' ' + n : 'Corner ' + n}<input type="color" data-k="${k}${i}" value="${S[k + i]}"></label>`)).join(''); later();
};
$('#types').innerHTML = Object.keys(TYPES).map(k => `<button class="chip" data-v="${k}">${k}</button>`).join('');
const tiny = (p, size) => `<svg viewBox="-.3 -.3 ${size + .6} ${size + .6}"><path fill="currentColor" fill-rule="evenodd" d="${svgPath(p)}"/></svg>`, DEMO = ['1101', '1011', '0110', '1101'], dm = (x, y) => DEMO[y]?.[x] === '1';
$('#body').innerHTML = Object.entries(BODY).map(([k, f]) => `<button class="shape" data-v="${k}" title="${k}" aria-label="${k} dots">${tiny([0, 1, 2, 3].flatMap(y => [0, 1, 2, 3].flatMap(x => dm(x, y) ? f(x, y, (a, b) => dm(x + a, y + b)) : k === 'Liquid' ? fillet(x, y, (a, b) => dm(x + a, y + b)) : [])), 4)}</button>`).join('');
$('#frame').innerHTML = Object.entries(FRAME).map(([k, p]) => `<button class="shape" data-v="${k}" title="${k}" aria-label="${k} frame">${tiny(p, 7)}</button>`).join('');
$('#ball').innerHTML = Object.entries(BALL).map(([k, p]) => `<button class="shape" data-v="${k}" title="${k}" aria-label="${k} center">${tiny(p, 3)}</button>`).join('');
$('#gallery').innerHTML = Object.keys(ICON).filter(k => !['Circle', 'Square', 'Target', 'Snowflake'].includes(k)).map(k => `<button class="shape" data-v="${k}" title="${k}" aria-label="${k} logo">${iconSvg(k)}</button>`).join('');
const two = (f, b) => ({ eyes: true, f0: f, b0: b });
const STYLES = { Classic: {}, Ink: { body: 'Rounded', frame: 'Rounded', ball: 'Rounded', c1: '#1b2a4a' }, Coffee: { body: 'Liquid', frame: 'Extra round', ball: 'Circle', c1: '#4a2c1a', bg: '#fbf3e4', ...two('#4a2c1a', '#b6551d') }, Garden: { body: 'Leaf', frame: 'Leaf', ball: 'Leaf', c1: '#1e5631', bg: '#f4f8ec', ...two('#1e5631', '#c2410c') }, Sunset: { body: 'Dots', frame: 'Circle', ball: 'Circle', fill: 'linear', c1: '#b3245c', c2: '#c2530a', bg: '#fff7f0' }, Ocean: { body: 'Bars down', frame: 'Soft', ball: 'Soft', fill: 'linear', c1: '#0b3b6f', c2: '#0f766e' }, Quilt: { body: 'Soft tiles', frame: 'Tiles', ball: 'Dots', c1: '#7c2d12', bg: '#fdf6ec', eyes: true, each: true, f0: '#1d4ed8', f1: '#b91c1c', f2: '#15803d', b0: '#b45309', b1: '#1d4ed8', b2: '#b91c1c' }, Love: { body: 'Rounded', frame: 'Extra round', ball: 'Heart', c1: '#9f1239', bg: '#fff1f3' }, Comic: { body: 'Octagon', frame: 'Cut', ball: 'Star', c1: '#111111', bg: '#ffe45c', ...two('#111111', '#c81e1e') }, Royal: { body: 'Diamond', frame: 'Shield', ball: 'Diamond', c1: '#4c1d95', bg: '#fffbeb', ...two('#4c1d95', '#92600a') } };
$('#left').onclick = e => {
  const b = e.target.closest('[data-v]'); if (!b) return; const box = b.parentElement.id, v = b.dataset.v;
  if (box === 'types') { S.type = v; form() } else if (box === 'gallery') logo = { icon: v }; else if (box === 'tpl') Object.assign(S, BASE, STYLES[v]); else if (['fill', 'body', 'frame', 'ball'].includes(box)) S[box] = v; sync();
};
document.addEventListener('input', e => { const i = e.target, v = i.type === 'checkbox' ? i.checked : i.value; if (i.dataset.f) { (S.v[S.type] ??= {})[i.dataset.f] = v; later() } else if (i.dataset.k) { if (i.type === 'color' && !isHex(v)) return; S[i.dataset.k] = v; i.type === 'checkbox' ? sync() : later() } });
$('#swap').onclick = () => { [S.c1, S.bg] = [S.bg, S.c1]; sync() }; $('#nologo').onclick = () => { logo = null; $('#logo').value = ''; sync() }; $('#nophoto').onclick = () => { photo = null; $('#photo').value = ''; sync() };
const take = async (input, max) => { const f = input.files[0]; if (!f) return; if (!/^image\/(png|jpeg|gif|webp|svg\+xml)$/.test(f.type)) throw new Error('Pick a picture file.'); if (f.size > max * 1e6) throw new Error(`That picture is over ${max} MB. Pick a smaller one.`); const src = await readFile(f), i = await loadImage(src); return { src, w: i.naturalWidth || 512, h: i.naturalHeight || 512 } };
const oops = e => { $('#say').textContent = e.message; $('#say').className = 'note bad' };
$('#logo').onchange = async e => { try { logo = await take(e.target, 5) || logo; sync() } catch (x) { oops(x) } }; $('#photo').onchange = async e => { try { photo = await take(e.target, 20) || photo; sync() } catch (x) { oops(x) } };
$$('[data-dl]').forEach(b => b.onclick = async () => { try { await download(b.dataset.dl) } catch (x) { oops(x) } });
if (!window.qrcode) oops(new Error('Part of this page did not load. Check your internet and refresh.'));
else { const g = grid(SAMPLE, 'M'); $('#tpl').innerHTML = Object.entries(STYLES).map(([k, s]) => { const x = { ...BASE, ...s }; return `<button data-v="${k}">${draw(shapes(g, x), x)}${k}</button>` }).join(''); form(); sync() }
