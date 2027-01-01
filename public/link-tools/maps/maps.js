import { $, $$, esc, num, store, save, readFile, toBlob, svgCanvas, pdf, findPlace, here, pressed, isHex } from '../kit.js';
import { ICON, iconSvg } from '../icons.js';
import { THEMES, PARTS, SIZES, FONTS, tune, style } from './data.js';
import { DECOR, overlay } from './poster.js';

const FRESH = () => ({ lat: 25.7743, lon: -80.1837, wide: 3.2, turn: 0, home: [25.7743, -80.1837], theme: 'Biscayne', custom: {}, tune: { brightness: 0, contrast: 0, saturation: 0, hue: 0, warmth: 0, invert: false, gray: false }, size: { name: 'Print|A4', w: 21, h: 29.7, unit: 'cm' }, text: { on: true, title: 'MIAMI', sub: 'United States', font: 'Josefin', place: 'Bottom', align: 'Center', space: 18, titleSize: 105, subSize: 32, move: 0, glow: 0, rule: 'Solid', ruleSize: 8, coords: true, sep: ' / ' }, on: { cover: true, parks: true, water: true, buildings: true, air: true, rail: true, border: false, roads: true }, roadGlow: 0, pinSize: 60, pinColor: '#e8505b', markers: [], routes: [], routesOn: true, border: { kind: 'None', dash: 'Solid', pattern: 'Plain', width: .4, gap: 3 }, fadeTop: false, fadeBottom: true, fadeSize: 32, decor: { kind: 'None', many: 100, small: 50, big: 150, seed: 7 }, file: '', recent: [] });
const fill = (base, s) => Object.fromEntries(Object.entries(base).map(([k, v]) => [k, s?.[k] === undefined ? v : v && typeof v === 'object' && !Array.isArray(v) && k !== 'custom' ? fill(v, s[k]) : s[k]]));
let S = fill(FRESH(), store.get('map', {})), mine = store.get('mapThemes', {}), favs = store.get('mapFavs', []), W = 0, H = 0, map, waiting;
const themes = () => ({ ...THEMES, ...mine }), raw = () => ({ ...(themes()[S.theme] || THEMES.Biscayne), ...S.custom }), colors = () => Object.fromEntries(Object.entries(raw()).map(([k, v]) => [k, tune(v, S.tune)]));
const say = (t, k = '') => { $('#say').textContent = t; $('#say').className = 'note ' + k };
const MILE = 1609.344, ROUND = 40075016.686, zoomFor = (wide, lat, w) => Math.log2(Math.cos(lat * Math.PI / 180) * ROUND * w / (512 * wide * MILE)), wideFor = (z, lat, w) => Math.cos(lat * Math.PI / 180) * ROUND * w / (512 * 2 ** z * MILE);
let st; const remember = () => { clearTimeout(st); st = setTimeout(() => store.set('map', S), 300) };
const point = m => (lon, lat) => m.project([lon, lat]);

function top() { if (!map) return; const s = $('#top'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.innerHTML = overlay(S, colors(), W, H, point(map)); remember() }
let pt; const paint = () => { cancelAnimationFrame(pt); pt = requestAnimationFrame(() => { map?.setStyle(style(colors(), S.on, +S.roadGlow), { diff: true }); top() }) };
function fit() {
  const room = $('#desk').clientWidth, tall = Math.max(320, innerHeight * .66), r = S.size.w / S.size.h; W = Math.round(Math.min(room, tall * r)); H = Math.round(W / r);
  Object.assign($('#poster').style, { width: W + 'px', height: H + 'px' }); if (map) { const { lat, lon, wide, turn } = S; map.resize(); map.jumpTo({ center: [lon, lat], zoom: zoomFor(wide, lat, W), bearing: turn }); Object.assign(S, { lat, lon, wide, turn }) } /* resizing reports the old spot, so the new one is kept aside first */ info(); top();
}
const pixels = () => { const [w, h] = S.size.unit === 'cm' ? [S.size.w, S.size.h].map(v => v / 2.54 * $('#dpi').value) : [S.size.w, S.size.h], k = Math.min(1, 8192 / Math.max(w, h), Math.sqrt(40e6 / (w * h))); return { w: Math.round(w * k), h: Math.round(h * k), cut: k < 1 } };
const info = () => { const p = pixels(); $('#info').textContent = `Your poster will be ${p.w} x ${p.h} pixels${S.size.unit === 'cm' ? `, for ${+(+S.size.w).toFixed(1)} x ${+(+S.size.h).toFixed(1)} cm paper (${(S.size.w / 2.54).toFixed(1)} x ${(S.size.h / 2.54).toFixed(1)} in)` : ''}.${p.cut ? ` That is the biggest a browser can draw, about ${Math.round(p.w / (S.size.w / 2.54))} DPI at this size.` : ''}`; $('#dpi').disabled = S.size.unit !== 'cm' };
const moved = () => { const c = map.getCenter(); S.lat = c.lat; S.lon = c.lng; S.turn = map.getBearing(); S.wide = wideFor(map.getZoom(), c.lat, W); if (document.activeElement?.closest('.three')) return; where() };
const where = () => { $('#lat').value = S.lat.toFixed(5); $('#lon').value = S.lon.toFixed(5); $('#wide').value = +S.wide.toFixed(2) };

// The full-size map is drawn again on a hidden sheet, framed exactly like the one on screen.
async function sheet(ratio) {
  const box = Object.assign(document.createElement('div'), { style: `position:fixed;left:-20000px;top:0;width:${W}px;height:${H}px` }); document.body.append(box);
  const m = new maplibregl.Map({ container: box, style: style(colors(), S.on, +S.roadGlow), center: [S.lon, S.lat], zoom: zoomFor(S.wide, S.lat, W), bearing: S.turn, pixelRatio: ratio, maxCanvasSize: [8192, 8192], interactive: false, attributionControl: false, fadeDuration: 0, maxZoom: 20, canvasContextAttributes: { preserveDrawingBuffer: true } });
  const done = () => { m.remove(); box.remove() };
  try { await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('The map took too long to load. Check your internet, or try a smaller size.')), 60000); m.once('idle', () => { clearTimeout(t); ok() }) }) } catch (e) { done(); throw e } return { m, done };
}
async function face() {
  const [id, w] = FONTS[S.text.font]; const r = await fetch(fontUrl(id, w)); if (!r.ok) throw new Error('The font did not load. Check your internet and try again.');
  return `@font-face{font-family:'${S.text.font}';src:url(${await readFile(await r.blob())}) format('woff2')}`;
}
const fontUrl = (id, w) => `../fonts/${id}-${w}.woff2`;
async function loadFont() { const n = S.text.font, [id, w] = FONTS[n]; if (![...document.fonts].some(f => f.family.replace(/["']/g, '') === n)) { const f = new FontFace(n, `url(${fontUrl(id, w)})`); document.fonts.add(f); try { await f.load() } catch { document.fonts.delete(f); say('That font did not load. Check your internet.', 'bad') } top() } }
const svgTop = (f, m, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}">${overlay(S, colors(), W, H, point(m), f)}</svg>`;
async function download(kind) {
  const p = pixels(), name = ($('#fname').value.trim() || `map-${S.text.title || 'poster'}`).replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-').toLowerCase() || 'map', f = await face(), { m, done } = await sheet(kind === 'svg' ? 1 : p.w / W);
  try {
    if (kind === 'svg') return save(new Blob([layers(m, f)], { type: 'image/svg+xml' }), name + '.svg');
    const c = await svgCanvas(svgTop(f, m, p.w, p.h), p.w, p.h, m.getCanvas());
    if (kind === 'png') return save(await toBlob(c, 'image/png'), name + '.png');
    const pt = S.size.unit === 'cm' ? 72 / 2.54 : .75; save(pdf(S.size.w * pt, S.size.h * pt, '', { w: p.w, h: p.h, bytes: new Uint8Array(await (await toBlob(c, 'image/jpeg', .94)).arrayBuffer()) }), name + '.pdf');
  } finally { done() }
}
const LABEL = { cover: 'woods-and-fields', parks: 'parks', parks2: 'parks-2', parks3: 'parks-3', water: 'water', streams: 'rivers', air: 'airport', air2: 'runways', buildings: 'buildings', border: 'borders', rail: 'train-lines', r5: 'paths', r4: 'small-streets', r3: 'medium-roads', r2: 'main-roads', r1: 'highways' };
function layers(m, f) {
  const c = colors(), go = ring => 'M' + ring.map(p => { const q = m.project(p); return num(q.x) + ' ' + num(q.y) }).join('L'), unit = S.size.unit;
  const groups = m.getStyle().layers.filter(l => LABEL[l.id] && l.layout?.visibility !== 'none').map(l => {
    const hits = m.queryRenderedFeatures({ layers: [l.id] }); if (!hits.length) return '';
    const d = hits.map(({ geometry: g }) => g.type === 'Polygon' ? g.coordinates.map(r => go(r) + 'z').join('') : g.type === 'MultiPolygon' ? g.coordinates.flat().map(r => go(r) + 'z').join('') : g.type === 'LineString' ? go(g.coordinates) : g.type === 'MultiLineString' ? g.coordinates.map(go).join('') : '');
    if (l.type === 'fill') return `<g id="${LABEL[l.id]}" fill="${l.paint['fill-color']}" fill-rule="evenodd"${l.id === 'water' ? ` stroke="${l.paint['fill-color']}" stroke-width=".8"` : ''}>${d.map(x => `<path d="${x}"/>`).join('')}</g>`;
    const w = hits[0].layer.paint['line-width'], dash = l.paint['line-dasharray']; return `<g id="${LABEL[l.id]}" fill="none" stroke="${l.paint['line-color']}" stroke-width="${num(typeof w === 'number' ? w : 1)}" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash.map(x => num(x * w)).join(' ')}"` : 'stroke-linecap="round"'}>${d.map(x => `<path d="${x}"/>`).join('')}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S.size.w}${unit}" height="${S.size.h}${unit}" viewBox="0 0 ${W} ${H}"><title>${esc(S.text.title)}</title><rect id="paper" width="${W}" height="${H}" fill="${c.land}"/><g id="map">${groups}</g><g id="poster">${overlay(S, c, W, H, point(m), f)}</g></svg>`;
}

// Lists and controls
const get = p => p.split('.').reduce((o, k) => o[k], S), set = (p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((o, x) => o[x], S)[l] = v };
const thumb = c => `<svg viewBox="0 0 60 50" aria-hidden="true"><path fill="${c.land}" d="M0 0h60v50H0z"/><path fill="${c.parks}" d="M36 4h18v13H36z"/><path fill="${c.water}" d="M0 34c14-8 24 5 38-1s16-8 22-7v24H0z"/><path fill="none" stroke="${c.r4}" d="M12 0v33M24 0v35M0 9h60M0 21h60M48 0v27"/><path fill="none" stroke="${c.r1}" stroke-width="2.2" d="M0 27 60 5M33 0l5 50"/></svg>`;
function drawThemes() {
  const all = themes(), order = Object.keys(all).sort((a, b) => favs.includes(b) - favs.includes(a)), card = (n, own) => `<div class="th"><button data-theme="${esc(n)}" aria-pressed="${n === S.theme}">${thumb(all[n])}<b>${esc(n)}</b></button><button class="fav" ${own ? `data-del="${esc(n)}" aria-label="Delete ${esc(n)}"` : `data-fav="${esc(n)}" aria-label="${favs.includes(n) ? 'Remove from' : 'Add to'} favorites: ${esc(n)}"`}>${own ? 'x' : favs.includes(n) ? '★' : '☆'}</button></div>`;
  $('#saved').innerHTML = Object.keys(mine).map(n => card(n, 1)).join(''); $('#saved').hidden = !Object.keys(mine).length; $('#themes').innerHTML = order.filter(n => !(n in mine)).map(n => card(n)).join('');
  $('#parts').innerHTML = PARTS.map(([k, n]) => `<label class="f">${n}<input type="color" data-part="${k}" value="${raw()[k]}"></label>`).join('');
}
const TUNE = { brightness: [-50, 50], contrast: [-60, 60], saturation: [-100, 100], hue: [-180, 180], warmth: [-60, 60] }, NAMES = { cover: 'Woods and fields', parks: 'Parks', water: 'Water', buildings: 'Buildings', roads: 'Roads', rail: 'Train lines', air: 'Airports', border: 'Borders' };
function lists() {
  const pick = (a, cur, attr) => `<select ${attr}>${Object.keys(ICON).map(k => `<option ${k === cur ? 'selected' : ''}>${k}</option>`).join('')}</select>`;
  $('#pins').innerHTML = S.markers.map((m, i) => `<div class="item"><div class="row"><b>${m.src ? 'Your picture' : esc(m.icon)} ${i + 1}</b><button class="soft" data-rm="${i}">Remove</button></div><div class="two"><label class="f">Size<input type="range" min="15" max="200" data-m="${i}.size" value="${m.size}"></label>${m.src ? '' : `<label class="f">Color<input type="color" data-m="${i}.color" value="${m.color}"></label>`}<label class="f">Latitude<input data-m="${i}.lat" value="${m.lat.toFixed(5)}" inputmode="decimal"></label><label class="f">Longitude<input data-m="${i}.lon" value="${m.lon.toFixed(5)}" inputmode="decimal"></label></div></div>`).join('') + (S.markers.length > 1 ? '<div class="row"><button class="soft" id="same">Give them all the new size and color</button><button class="soft" id="nopins">Remove all pins</button></div>' : '');
  $('#routes').innerHTML = S.routes.map((r, i) => `<div class="item"><div class="row"><b>${esc(r.name)}</b><button class="soft" data-rhide="${i}">${r.on ? 'Hide' : 'Show'}</button><button class="soft" data-rrm="${i}">Remove</button></div><div class="two"><label class="f">Color<input type="color" data-r="${i}.color" value="${r.color}"></label><label class="f">Width<input type="range" min="2" max="40" data-r="${i}.width" value="${r.width}"></label><label class="f">See-through<input type="range" min="10" max="100" data-r="${i}.opacity" value="${r.opacity}"></label><label class="ck"><input type="checkbox" data-r="${i}.dash" ${r.dash ? 'checked' : ''}> Dashed</label><label class="ck"><input type="checkbox" data-r="${i}.ends" ${r.ends ? 'checked' : ''}> Show start and finish</label><label class="f">Start and finish size<input type="range" min="15" max="150" data-r="${i}.endSize" value="${r.endSize}"></label><label class="f">Start shape${pick(0, r.startIcon, `data-r="${i}.startIcon"`)}</label><label class="f">Start color<input type="color" data-r="${i}.startColor" value="${r.startColor}"></label><label class="f">Finish shape${pick(0, r.endIcon, `data-r="${i}.endIcon"`)}</label><label class="f">Finish color<input type="color" data-r="${i}.endColor" value="${r.endColor}"></label></div></div>`).join('') + (S.routes.length > 1 ? `<div><button class="soft" id="allroutes">${S.routesOn ? 'Hide all routes' : 'Show all routes'}</button></div>` : '');
}
function sync() {
  $$('[data-s]').forEach(i => i.type === 'checkbox' ? i.checked = get(i.dataset.s) : i.value = get(i.dataset.s)); $('#size').value = S.size.name; $('#cw').value = S.size.unit === 'cm' ? +(+S.size.w).toFixed(2) : ''; $('#ch').value = S.size.unit === 'cm' ? +(+S.size.h).toFixed(2) : '';
  pressed($('#decor'), S.decor.kind); $('#fname').value = S.file; $('#recent').innerHTML = S.recent.length ? S.recent.map((r, i) => `<button class="chip" data-recent="${i}">${esc(r.name)}</button>`).join('') + '<button class="soft" id="forget">Clear these</button>' : ''; where(); drawThemes(); lists();
}
function goTo(p) { S.home = [p.lat, p.lon]; Object.assign(S, { lat: p.lat, lon: p.lon, turn: 0, wide: 3.2 }); if (p.name) { S.text.title = p.name.toUpperCase(); S.text.sub = p.country; S.recent = [p, ...S.recent.filter(r => r.full !== p.full)].slice(0, 6) } sync(); fit() }

$('#size').innerHTML = Object.entries(SIZES).map(([g, o]) => `<optgroup label="${g}">${Object.entries(o).map(([n, [w, h, u]]) => `<option value="${g}|${n}">${n} (${u ? `${w} x ${h} cm` : `${w} x ${h}`})</option>`).join('')}</optgroup>`).join('') + '<option value="Custom">My own size</option>';
$('#fonts').innerHTML = Object.keys(FONTS).map(f => `<option>${f}</option>`).join(''); $('#decor').innerHTML = DECOR.map(d => `<button class="chip" data-v="${d}">${d}</button>`).join('');
$('#tune').innerHTML = Object.entries(TUNE).map(([k, [a, b]]) => `<label class="f">${k[0].toUpperCase() + k.slice(1)}<input type="range" data-s="tune.${k}" min="${a}" max="${b}"></label>`).join('');
$('#layers').innerHTML = Object.entries(NAMES).map(([k, n]) => `<label class="ck"><input type="checkbox" data-s="on.${k}"> ${n}</label>`).join('');
$('#icons').innerHTML = Object.keys(ICON).map(k => `<button class="shape" data-icon="${k}" title="${k}" aria-label="Add a ${k} pin">${iconSvg(k)}</button>`).join('');

document.addEventListener('input', e => {
  const i = e.target, d = i.dataset, v = i.type === 'checkbox' ? i.checked : i.type === 'range' ? +i.value : i.value;
  if (d.s) { set(d.s, v); if (d.s === 'text.font') loadFont(); return /^(tune|on|roadGlow)/.test(d.s) ? paint() : top() }
  if (d.part && isHex(v)) { S.custom[d.part] = v; return paint() }
  for (const [k, list] of [['m', S.markers], ['r', S.routes]]) if (d[k]) { const [n, f] = d[k].split('.'); if (f === 'lat' || f === 'lon') { const x = +v, max = f === 'lat' ? 85 : 180; if (v.trim() && Math.abs(x) <= max) list[n][f] = x } else list[n][f] = v; return top() }
  if (i.id === 'fname') { S.file = v; remember() } if (i.id === 'dpi') info();
});
document.addEventListener('change', e => {
  const id = e.target.id;
  if (id === 'size') { const [g, n] = e.target.value.split('|'), z = SIZES[g]?.[n]; S.size = z ? { name: e.target.value, w: z[0], h: z[1], unit: z[2] || 'px' } : { name: 'Custom', w: S.size.unit === 'cm' ? S.size.w : 21, h: S.size.unit === 'cm' ? S.size.h : 29.7, unit: 'cm' }; sync(); fit() }
  if (id === 'cw' || id === 'ch') { const w = +$('#cw').value, h = +$('#ch').value; if (w >= 3 && h >= 3 && w <= 300 && h <= 300) { S.size = { name: 'Custom', w, h, unit: 'cm' }; sync(); fit() } else if (w && h) say('Sizes go from 3 to 300 cm.', 'bad') }
  if (['lat', 'lon', 'wide'].includes(id)) { const a = +$('#lat').value, b = +$('#lon').value, w = +$('#wide').value; if (Math.abs(a) <= 85 && Math.abs(b) <= 180 && w > .05 && w < 8000) { Object.assign(S, { lat: a, lon: b, wide: w }); e.target.blur(); fit() } else { say('Check those numbers. Latitude goes to 85, longitude to 180, and the map can be up to 8,000 miles across.', 'bad'); where() } }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, id = b.id;
  if (d.theme) { S.theme = d.theme; S.custom = {}; drawThemes(); paint() }
  else if (d.fav) { favs = favs.includes(d.fav) ? favs.filter(f => f !== d.fav) : [...favs, d.fav]; store.set('mapFavs', favs); drawThemes() }
  else if (d.del) { if (b.textContent === 'x') { b.textContent = '?'; b.setAttribute('aria-label', 'Press again to delete ' + d.del); setTimeout(() => { if (b.isConnected) b.textContent = 'x' }, 3000) } else { delete mine[d.del]; store.set('mapThemes', mine); if (S.theme === d.del) S.theme = 'Biscayne'; drawThemes(); paint() } }
  else if (d.v && b.parentElement.id === 'decor') { S.decor.kind = d.v; pressed($('#decor'), d.v); top() }
  else if (d.icon) { S.markers.push({ icon: d.icon, size: +S.pinSize, color: S.pinColor, lat: S.lat, lon: S.lon }); lists(); top() }
  else if (d.rm) { S.markers.splice(d.rm, 1); lists(); top() } else if (d.rrm) { S.routes.splice(d.rrm, 1); lists(); top() } else if (d.rhide) { S.routes[d.rhide].on = !S.routes[d.rhide].on; lists(); top() }
  else if (d.recent) goTo(S.recent[d.recent]); else if (d.far) { if (d.far === 'swap') S.routes = []; if (d.far !== 'no') addRoute(waiting); waiting = null; $('#far').hidden = true; $('#gsay').textContent = '' }
  else if (id === 'forget') { S.recent = []; store.set('places', {}); sync(); remember() }
  else if (id === 'keep') { const n = $('#tname').value.trim(); if (!n) return say('Give your colors a name first.', 'bad'); if (n in themes()) return say('That name is taken. Try another one.', 'bad'); mine[n] = raw(); store.set('mapThemes', mine); S.theme = n; S.custom = {}; $('#tname').value = ''; drawThemes(); paint(); say(`Saved as ${n}.`, 'ok') }
  else if (id === 'undo') { S.custom = {}; drawThemes(); paint() } else if (id === 'untune') { S.tune = FRESH().tune; sync(); paint() }
  else if (id === 'same') { S.markers.forEach(m => Object.assign(m, { size: +S.pinSize, color: S.pinColor })); lists(); top() } else if (id === 'nopins') { if (b.textContent.startsWith('Remove')) b.textContent = 'Press again to remove them'; else { S.markers = []; lists(); top() } }
  else if (id === 'allroutes') { S.routesOn = !S.routesOn; lists(); top() } else if (id === 'shuffle') { S.decor.seed = Math.random() * 1e6 | 0; top() }
  else if (id === 'turnit') { S.size = { name: 'Custom', w: S.size.h, h: S.size.w, unit: S.size.unit }; sync(); fit() }
  else if (id === 'zin') map.zoomTo(map.getZoom() + .5); else if (id === 'zout') map.zoomTo(map.getZoom() - .5); else if (id === 'rl') map.rotateTo(S.turn - 15); else if (id === 'rr') map.rotateTo(S.turn + 15);
  else if (id === 'center') { Object.assign(S, { lat: S.home[0], lon: S.home[1], turn: 0 }); fit(); where() }
  else if (id === 'lock') { const on = $('#poster').classList.toggle('lock'); b.textContent = on ? 'Unlock map' : 'Lock map'; for (const k of ['zin', 'zout', 'rl', 'rr', 'center']) $('#' + k).disabled = on }
  else if (id === 'reset') { if (b.textContent === 'Start over') { b.textContent = 'Press again to erase'; setTimeout(() => b.textContent = 'Start over', 4000) } else { b.textContent = 'Start over'; S = FRESH(); sync(); loadFont(); paint(); fit() } }
  else if (d.dl) { const all = $$('[data-dl]'); all.forEach(x => x.disabled = true); say('Drawing it at full size. This can take a little while.'); try { await download(d.dl); say('Done. Check your downloads.', 'ok') } catch (x) { say(x.message, 'bad') } all.forEach(x => x.disabled = false) }
});
$('#go').onclick = async () => { const h = $('#hits'); h.textContent = 'Searching...'; try { const r = await findPlace($('#find').value); if (r.length === 1) { h.textContent = ''; return goTo(r[0]) } h.innerHTML = r.map((p, i) => `<button class="chip" data-i="${i}">${esc(p.full)}</button>`).join(''); $$('button', h).forEach(b => b.onclick = () => { h.textContent = ''; goTo(r[b.dataset.i]) }) } catch (x) { h.textContent = x.message } };
$('#find').onkeydown = e => { if (e.key === 'Enter') $('#go').click() };
$('#me').onclick = async () => { const h = $('#hits'); h.textContent = 'Finding you...'; try { const p = await here(); h.textContent = ''; goTo(p) } catch (x) { h.textContent = x.message } };
$('#pinpic').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type) || f.size > 2e6) return say('Pick a PNG, JPG, WebP or SVG under 2 MB.', 'bad'); S.markers.push({ src: await readFile(f), size: +S.pinSize, lat: S.lat, lon: S.lon }); e.target.value = ''; lists(); top() };

function addRoute(r) { S.routes.push({ color: '#e8505b', width: 12, opacity: 100, dash: false, ends: true, endSize: 50, startIcon: 'Circle', startColor: '#2f9e62', endIcon: 'Flag', endColor: '#d64545', on: true, ...r }); const p = r.lines.flat(), b = new maplibregl.LngLatBounds(); S.routes.forEach(x => x.lines.flat().forEach(q => b.extend(q))); lists(); if (p.length) map.fitBounds(b, { padding: Math.min(W, H) * .18, animate: false }); moved(); top() }
function readGpx(text) {
  const x = new DOMParser().parseFromString(text, 'text/xml'); if (x.querySelector('parsererror')) throw new Error('That file is damaged, so it could not be read.');
  const pts = (el, tag) => [...el.getElementsByTagName(tag)].map(p => [+p.getAttribute('lon'), +p.getAttribute('lat')]).filter(([a, b]) => Math.abs(a) <= 180 && Math.abs(b) <= 85 && (a || b)), segs = [...x.getElementsByTagName('trkseg')].map(s => pts(s, 'trkpt')), rts = [...x.getElementsByTagName('rte')].map(s => pts(s, 'rtept')), all = [...segs, ...rts].filter(l => l.length > 1);
  if (!all.length) throw new Error('There is no route in that file.'); const k = Math.ceil(all.flat().length / 4000); return { name: x.querySelector('trk > name, rte > name, metadata > name')?.textContent?.slice(0, 60) || 'My route', lines: all.map(l => k > 1 ? l.filter((_, i) => i % k === 0 || i === l.length - 1) : l) };
}
$('#gpx').onchange = async e => {
  const f = e.target.files[0], g = $('#gsay'); e.target.value = ''; if (!f) return; g.className = 'note'; g.textContent = 'Reading it...';
  try { if (!/\.gpx$/i.test(f.name)) throw new Error('Pick a file that ends in .gpx.'); if (f.size > 1e7) throw new Error('That file is over 10 MB.'); const r = readGpx(await readFile(f, 'readAsText')); if (S.routes.length && new maplibregl.LngLat(...S.routes[0].lines[0][0]).distanceTo(new maplibregl.LngLat(...r.lines[0][0])) > 200000) { waiting = r; $('#far').hidden = false; g.textContent = 'This route is far from your other ones, so the map would zoom way out.'; return } addRoute(r); g.textContent = '' } catch (x) { g.className = 'note bad'; g.textContent = x.message }
};

sync(); fit();
try {
  map = new maplibregl.Map({ container: 'map', style: style(colors(), S.on, +S.roadGlow), center: [S.lon, S.lat], zoom: zoomFor(S.wide, S.lat, W), bearing: S.turn, attributionControl: false, fadeDuration: 0, pitchWithRotate: false, touchPitch: false, maxPitch: 0, maxZoom: 20 });
  map.on('move', () => { moved(); top() }); map.on('error', e => { if (/fetch|load/i.test(e.error?.message || '')) say('Some of the map did not load. Check your internet.', 'bad') });
  let held = null; const grab = e => { const i = S.markers.findLastIndex(m => { const p = map.project([m.lon, m.lat]), r = Math.max(16, m.size * Math.min(W, H) * .0007); return Math.hypot(p.x - e.point.x, p.y - r * (m.icon === 'Pin' ? .7 : 0) - e.point.y) < r }); if (i >= 0) { e.preventDefault(); held = S.markers[i] } }, drag = e => { if (held) { held.lat = e.lngLat.lat; held.lon = e.lngLat.lng; top() } }, drop = () => { if (held) { held = null; lists() } };
  map.on('mousedown', grab); map.on('touchstart', grab); map.on('mousemove', drag); map.on('touchmove', drag); window.addEventListener('mouseup', drop); window.addEventListener('touchend', drop);
  top(); loadFont(); new ResizeObserver(() => { if (Math.abs($('#desk').clientWidth - fit.w) > 1) { fit.w = $('#desk').clientWidth; fit() } }).observe($('#desk'));
} catch { say('The map could not start. Check your internet, or try a newer browser.', 'bad') }
