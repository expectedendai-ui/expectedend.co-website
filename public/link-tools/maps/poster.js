// Everything on top of the map (words, frame, pins, routes, decorations) as one SVG, so the screen and every download match.
import { esc, num, mix } from '../kit.js';
import { ICON } from '../icons.js';
export const DECOR = ['None', 'Snow', 'Snowflakes', 'Snow cap', 'Ornaments', 'String lights', 'Sparkles', 'Hearts', 'Confetti'];
const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
export const coords = (lat, lon, sep) => `${Math.abs(lat).toFixed(4)}° ${lat < 0 ? 'S' : 'N'}${sep}${Math.abs(lon).toFixed(4)}° ${lon < 0 ? 'W' : 'E'}`;
const icon = (d, x, y, s, c, tip) => `<path transform="translate(${num(x - s / 2)} ${num(y - s * (tip ? .94 : .5))}) scale(${num(s / 24)})" fill="${c}" fill-rule="evenodd" d="${d}"/>`;
const marker = (m, p, u) => { const s = m.size * u * .12; return m.src ? `<image href="${m.src}" x="${num(p.x - s / 2)}" y="${num(p.y - s / 2)}" width="${num(s)}" height="${num(s)}"/>` : icon(ICON[m.icon] || ICON.Pin, p.x, p.y, s, m.color, m.icon === 'Pin') };
function decor(d, W, H, u, c, keep) {
  if (d.kind === 'None') return ''; const r = rand(d.seed), many = d.many / 100, size = () => (d.small + r() * Math.max(0, d.big - d.small)) / 100 * u, out = [], spots = (n, f) => { for (let i = 0; i < n * many; i++) { const x = r() * W, y = r() * H, s = size(); if (!(x > keep.x && y > keep.y)) out.push(f(x, y, s)) } };
  const colors = ['#d64545', '#f0b429', '#2f9e62', '#3b82c4'], pick = () => colors[r() * 4 | 0];
  if (d.kind === 'Snow') spots(150, (x, y, s) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(s * .5)}" fill="#fff" opacity="${num(.5 + r() * .5)}"/>`);
  if (d.kind === 'Snowflakes') spots(34, (x, y, s) => icon(ICON.Snowflake, x, y, s * 5, '#ffffff'));
  if (d.kind === 'Sparkles') spots(45, (x, y, s) => { const a = s * 2, b = a * .18; return `<path fill="${c.text}" d="M${num(x)} ${num(y - a)}L${num(x + b)} ${num(y - b)} ${num(x + a)} ${num(y)} ${num(x + b)} ${num(y + b)} ${num(x)} ${num(y + a)} ${num(x - b)} ${num(y + b)} ${num(x - a)} ${num(y)} ${num(x - b)} ${num(y - b)}z"/>` });
  if (d.kind === 'Hearts') spots(36, (x, y, s) => icon(ICON.Heart, x, y, s * 4, mix(c.r1, '#e0315b', .6)));
  if (d.kind === 'Confetti') spots(120, (x, y, s) => `<rect x="${num(x)}" y="${num(y)}" width="${num(s * 1.6)}" height="${num(s * .8)}" fill="${pick()}" transform="rotate(${r() * 180 | 0} ${num(x)} ${num(y)})"/>`);
  if (d.kind === 'Snow cap') { let p = `M0 0H${num(W)}V${num(u * 3)}`; for (let x = W; x > 0;) { const w = u * (5 + r() * 7), h = u * (3 + r() * 6 * d.big / 150); p += `C${num(x - w * .1)} ${num(u * 2 + h)} ${num(x - w * .9)} ${num(u * 2 + h)} ${num(x - w)} ${num(u * 3)}`; x -= w } out.push(`<path fill="#fff" d="${p}V0z"/>`) }
  if (d.kind === 'Ornaments') { const n = Math.max(3, Math.round(W / u / 11 * many)); for (let i = 0; i < n; i++) { const x = W * (i + .5) / n, y = u * (6 + r() * 16), s = size() * 2.4; out.push(`<path stroke="${c.text}" stroke-width="${num(u * .15)}" d="M${num(x)} 0V${num(y - s)}"/><circle cx="${num(x)}" cy="${num(y)}" r="${num(s)}" fill="${pick()}"/><circle cx="${num(x - s * .35)}" cy="${num(y - s * .35)}" r="${num(s * .2)}" fill="#fff"/><rect x="${num(x - s * .25)}" y="${num(y - s * 1.2)}" width="${num(s * .5)}" height="${num(s * .3)}" fill="${c.text}"/>`) } }
  if (d.kind === 'String lights') { const n = Math.max(4, Math.round(W / u / 7 * many)), y = i => u * 3 + Math.sin(Math.PI * (i % 4) / 4) * u * 5; out.push(`<polyline fill="none" stroke="${c.text}" stroke-width="${num(u * .25)}" points="${Array.from({ length: n + 1 }, (_, i) => `${num(W * i / n)},${num(y(i))}`).join(' ')}"/>`); for (let i = 1; i < n; i++) { const s = size(); out.push(`<ellipse cx="${num(W * i / n)}" cy="${num(y(i) + s * 1.5)}" rx="${num(s)}" ry="${num(s * 1.5)}" fill="${colors[i % 4]}"/>`) } }
  return `<g id="decorations">${out.join('')}</g>`;
}
// s: all settings, c: colors, at(lon,lat) gives a point on the poster, face: @font-face css for downloads
export function overlay(s, c, W, H, at, face = '') {
  const u = Math.min(W, H) / 100, t = s.text, b = s.border, top = t.place === 'Top', font = `'${t.font}',-apple-system,Arial,sans-serif`, pad = b.kind === 'None' ? 5 * u : (b.gap + b.width * (b.kind === 'Double' ? 3.2 : 1)) * u + 3.5 * u;
  const fade = (id, y1, y2) => `<linearGradient id="${id}" x1="0" x2="0" y1="${y1}" y2="${y2}"><stop offset="0" stop-color="${c.land}"/><stop offset=".35" stop-color="${c.land}" stop-opacity=".88"/><stop offset="1" stop-color="${c.land}" stop-opacity="0"/></linearGradient>`;
  const fh = H * s.fadeSize / 100, out = [`<defs>${face ? `<style>${face}</style>` : ''}${fade('ft', 0, 1)}${fade('fb', 1, 0)}${t.glow ? `<filter id="gl" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="${num(u * t.glow / 35)}"/></filter>` : ''}<pattern id="stripes" width="${num(u * 2.4)}" height="${num(u * 2.4)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${num(u * 2.4)}" height="${num(u * 2.4)}" fill="${c.text}"/><rect width="${num(u * 1.2)}" height="${num(u * 2.4)}" fill="${c.land}"/></pattern></defs>`];
  if (s.fadeTop) out.push(`<rect width="${W}" height="${num(fh)}" fill="url(#ft)"/>`); if (s.fadeBottom) out.push(`<rect y="${num(H - fh)}" width="${W}" height="${num(fh)}" fill="url(#fb)"/>`);
  if (s.routesOn) for (const r of s.routes) if (r.on) {
    out.push(`<g fill="none" stroke="${r.color}" stroke-width="${num(r.width * u * .1)}" opacity="${num(r.opacity / 100)}" stroke-linecap="round" stroke-linejoin="round"${r.dash ? ` stroke-dasharray="${num(r.width * u * .25)} ${num(r.width * u * .25)}"` : ''}>${r.lines.map(l => `<path d="M${l.map(([x, y]) => { const p = at(x, y); return num(p.x) + ' ' + num(p.y) }).join('L')}"/>`).join('')}</g>`);
    if (r.ends) { const a = r.lines[0][0], z = r.lines.at(-1).at(-1); out.push(marker({ icon: r.startIcon, size: r.endSize, color: r.startColor }, at(...a), u), marker({ icon: r.endIcon, size: r.endSize, color: r.endColor }, at(...z), u)) }
  }
  for (const m of s.markers) out.push(marker(m, at(m.lon, m.lat), u));
  const credit = 1.35 * u, cw = credit * 23; out.push(decor(s.decor, W, H, u, c, { x: W - cw - pad - u, y: H - pad - credit * 2 }));
  if (b.kind !== 'None') {
    const g = b.gap * u, w = b.width * u, ink = b.pattern === 'Stripes' ? 'url(#stripes)' : c.text, dash = b.dash === 'Dashed' ? ` stroke-dasharray="${num(w * 4)} ${num(w * 3)}"` : b.dash === 'Dotted' ? ` stroke-dasharray="0.01 ${num(w * 2.2)}" stroke-linecap="round"` : '', r = (o, k) => `<rect x="${num(o)}" y="${num(o)}" width="${num(W - 2 * o)}" height="${num(H - 2 * o)}" fill="none" stroke="${ink}" stroke-width="${num(k)}"${dash}/>`;
    out.push(`<g id="frame">${g ? `<path fill="${c.land}" fill-rule="evenodd" d="M0 0H${W}V${H}H0zM${num(g)} ${num(g)}H${num(W - g)}V${num(H - g)}H${num(g)}z"/>` : ''}${r(g + w / 2, w)}${b.kind === 'Double' ? r(g + w * 2.6, w * .5) : ''}${b.pattern === 'Icing' ? (() => { let p = `M${num(g)} ${num(g + w)}`; const n = Math.max(6, Math.round((W - 2 * g) / u / 6)), k = (W - 2 * g) / n; for (let i = 0; i < n; i++) p += `q${num(k / 2)} ${num(u * (4 + (i * 7 % 5)))} ${num(k)} 0`; return `<path fill="${c.text}" d="${p}V${num(g)}H${num(g)}z"/>` })() : ''}</g>`);
  }
  if (t.on) {
    const big = t.titleSize * u * .1, small = t.subSize * u * .1, x = { Left: pad, Center: W / 2, Right: W - pad }[t.align], anchor = { Left: 'start', Center: 'middle', Right: 'end' }[t.align], co = t.coords ? coords(s.lat, s.lon, t.sep === 'None' ? ' ' : t.sep) : '', lines = [];
    // Long titles shrink to fit instead of running off the paper.
    const title = t.title || '', fit = Math.min(big, (W - 2 * pad) / Math.max(1, title.length * .7 + title.length * t.space / 100));
    let y = 0; if (title) { y += fit * .8; lines.push([title, fit, y, 700, t.space / 100]); y += fit * .18 }
    const rule = t.rule !== 'None' ? (y += u * 2.2, y) : 0; if (t.sub) { y += small + u * 1.2; lines.push([t.sub, small, y, 500, .12]) } if (co) { y += small * .8 + u * 1.3; lines.push([co, small * .72, y, 400, .08]) }
    const y0 = (top ? pad : H - pad - y - (b.kind === 'None' ? u : credit * 1.6)) - t.move * u * .5, tx = (l, extra = '') => `<text x="${num(x + (t.align === 'Center' ? l[1] * l[4] / 2 : 0))}" y="${num(y0 + l[2])}" font-size="${num(l[1])}" letter-spacing="${num(l[1] * l[4])}"${extra}>${esc(l[0])}</text>`;
    out.push(`<g id="words" fill="${c.text}" text-anchor="${anchor}" font-family="${font}">${t.glow && title ? tx(lines[0], ' filter="url(#gl)"') : ''}${lines.map(l => tx(l)).join('')}${rule ? (() => { const w = u * 22, a = { Left: x, Center: x - w / 2, Right: x - w }[t.align], k = t.ruleSize * u * .04; return `<path fill="none" stroke="${c.text}" stroke-width="${num(k)}"${t.rule === 'Dashed' ? ` stroke-dasharray="${num(k * 5)} ${num(k * 4)}"` : t.rule === 'Dotted' ? ` stroke-dasharray=".01 ${num(k * 3)}" stroke-linecap="round"` : ''} d="M${num(a)} ${num(y0 + rule)}h${num(w)}"/>` })() : ''}</g>`);
  }
  // OpenStreetMap's rules ask for this line on every poster, so it can't be turned off.
  const e = b.kind === 'None' ? 1.6 * u : pad - 2.6 * u; out.push(`<text id="credit" x="${num(W - e)}" y="${num(H - e)}" text-anchor="end" font-family="Arial,sans-serif" font-size="${num(credit)}" fill="${c.text}" stroke="${c.land}" stroke-width="${num(credit * .25)}" paint-order="stroke">© OpenStreetMap contributors, OpenFreeMap</text>`);
  return out.join('');
}
