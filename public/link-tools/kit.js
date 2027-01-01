export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const num = n => String(+(+n).toFixed(3));
export const store = { get(k, d) { try { return JSON.parse(localStorage[k]) ?? d } catch { return d } }, set(k, v) { try { localStorage[k] = JSON.stringify(v) } catch { /* private window or full: the tool still works, it just forgets */ } } };
export const save = (blob, name) => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000) };
export const readFile = (f, as = 'readAsDataURL') => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('That file could not be read.')); r[as](f) });
export const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('That picture could not be opened.')); i.src = src });
export const isHex = c => /^#[0-9a-f]{6}$/i.test(c);
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)) };
export const light = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b };
export const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) };
export const toBlob = (c, type, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('This device could not make a picture that big. Try a smaller size.')), type, q));
export async function svgCanvas(svg, w, h, under) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try { const i = await loadImage(url), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d'); if (under) x.drawImage(under, 0, 0, w, h); x.drawImage(i, 0, 0, w, h); return c } finally { URL.revokeObjectURL(url) }
}
// A one-page PDF. `body` is PDF drawing commands; `jpg` is an optional full-page picture.
export function pdf(wPt, hPt, body, jpg) {
  const enc = new TextEncoder(), parts = [], at = []; let n = 0;
  const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); n += b.length };
  const obj = (i, ...d) => { at[i] = n; put(`${i} 0 obj\n`); d.forEach(put); put('\nendobj\n') };
  put('%PDF-1.4\n');
  if (jpg) body = `q ${num(wPt)} 0 0 ${num(hPt)} 0 0 cm /P Do Q`;
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${num(wPt)} ${num(hPt)}]/Contents 4 0 R/Resources<<${jpg ? '/XObject<</P 5 0 R>>' : ''}>>>>`);
  obj(4, `<</Length ${body.length}>>stream\n${body}\nendstream`);
  if (jpg) obj(5, `<</Type/XObject/Subtype/Image/Width ${jpg.w}/Height ${jpg.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.bytes.length}>>stream\n`, jpg.bytes, '\nendstream');
  const x = n; put(`xref\n0 ${at.length}\n0000000000 65535 f \n` + at.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
// City search. OpenStreetMap's rules: only on a button press, never while typing, at most one a second, remember answers.
let last = 0;
export async function findPlace(q) {
  q = q.trim(); if (!q) throw new Error('Type a city or place first.');
  const key = q.toLowerCase(), known = store.get('places', {}); if (known[key]) return known[key];
  const wait = last + 1100 - Date.now(); last = Date.now() + Math.max(0, wait); if (wait > 0) await new Promise(r => setTimeout(r, wait));
  let r; try { const lang = navigator.language || 'en', local = /^(localhost|127\.)/.test(location.hostname); // online, our own helper keeps answers so the free search is asked less (functions/link-tools/places.js on the website)
    r = await fetch(local ? 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q, format: 'jsonv2', limit: 5, addressdetails: 1, 'accept-language': lang }) : '/link-tools/places?' + new URLSearchParams({ q, lang })) } catch { throw new Error('The map search did not answer. Check your internet and try again.') }
  if (!r.ok) throw new Error('The map search is busy. Try again in a minute.');
  const out = (await r.json()).map(p => ({ lat: +p.lat, lon: +p.lon, name: p.name || p.display_name.split(',')[0], country: p.address?.country || '', full: p.display_name }));
  if (!out.length) throw new Error('No place by that name. Check the spelling or add the country.');
  store.set('places', Object.fromEntries([...Object.entries(known).slice(-60), [key, out]])); return out;
}
export const here = () => new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lon: p.coords.longitude }), () => no(new Error('Your location is off or was not allowed. You can type a city instead.')), { timeout: 12000 }) : no(new Error('This browser cannot share a location.')));
export const pressed = (box, v) => $$('[data-v]', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
