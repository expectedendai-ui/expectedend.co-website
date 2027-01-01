import { mix, hex, rgb } from '../kit.js';
// name: paper, green areas, parks, water, buildings, big roads, small roads, words
const T = {
  'Night Shift': '#14181f #1a2028 #1d2a2a #0b2a3a #1f2732 #f4c35a #6f6a55 #f6e7c1', 'Front Porch': '#f4ead8 #e9e0c6 #cfd8b2 #9dbfc4 #e6d6bd #8c3b2a #c79c7c #5a2a1e', 'Biscayne': '#fdf1e7 #f6e4d3 #bfe0cf #3fb6bf #f6d9c9 #e8505b #f2a48f #1c4a57', 'Blueprint': '#143a6b #194273 #1b4a7c #0d2a52 #1d4a80 #f2f7ff #7fa6d6 #ffffff',
  'Ink & Paper': '#fbfaf6 #f1f0ea #e6e6de #c9cdd1 #ecebe4 #111111 #8d8d8a #111111', 'Chalkboard': '#25332d #2b3a33 #33473d #1a2622 #31423a #f7f5ea #9fb0a5 #f7f5ea', 'Old Atlas': '#eadbb8 #dccfa4 #c5c592 #a9bfb0 #ddcaa0 #6b3f1d #a98657 #46290f', 'Clay': '#c4694a #b96043 #a9684a #4b2a25 #b55d41 #ffe9d2 #e5a684 #fff3e4',
  'Pine': '#173027 #1d3a2f #24493a #0c1d1b #1f3d32 #e5c07b #7f8f6c #f0e6cc', 'Lemonade': '#ffe98a #ffe276 #cfe08a #6cc5d9 #ffdc63 #d6385e #f08a6a #7a1f3d', 'Grape Soda': '#2b1640 #331b4b #3a2a55 #150a24 #3a2053 #ff8bd1 #9a62b8 #ffe3f5', 'Snow Day': '#f5f8fb #eaf1f5 #dbe9e4 #a9c9de #e4ebf1 #2b4a66 #93abc0 #1d364d',
  'Rooftops': '#3a2b2a #443230 #4b4433 #1f2c38 #53393a #ff9a5c #a8665a #ffe2c8', 'Sea Glass': '#d9ece4 #cbe4da #b2d8c5 #4d9c98 #c9e0d8 #14504f #6ba59d #0f3c3c', 'Coal & Ember': '#101010 #171515 #1e1a17 #241411 #1f1b1a #ff5a1f #7a4630 #ffd9c4', 'Cotton': '#fbe9ec #f7dfe4 #dfe6d2 #b9cfe6 #f3d5db #a33b61 #d99bb0 #6e2340',
  'Gold Leaf': '#1a1712 #221e17 #28261a #0e0d0b #2a241a #d4af37 #86723a #f3dfa0', 'Sunday Blue': '#e9eef7 #dde6f2 #cfe0d6 #5b86c4 #d6e0ef #1d3f8a #8ea8d3 #142c61', 'Desert Road': '#efc98e #e7bd7f #c9bd7d #5b9aa0 #e2b577 #7c2f18 #b87548 #571f10', 'Mint Tin': '#0f4c45 #125750 #1a6656 #07302d #166058 #ffdfc2 #6fa796 #fff0e0'
};
export const PARTS = [['land', 'Paper'], ['cover', 'Woods and fields'], ['parks', 'Parks'], ['water', 'Water'], ['streams', 'Rivers and streams'], ['buildings', 'Buildings'], ['air', 'Airports'], ['rail', 'Train lines'], ['border', 'Borders'], ['r1', 'Highways'], ['r2', 'Main roads'], ['r3', 'Medium roads'], ['r4', 'Small streets'], ['r5', 'Paths'], ['text', 'Words and frame']];
export const THEMES = Object.fromEntries(Object.entries(T).map(([n, s]) => { const [land, cover, parks, water, buildings, r1, r4, text] = s.split(' '); return [n, { land, cover, parks, water, streams: water, buildings, air: mix(land, r4, .3), rail: mix(land, r4, .75), border: mix(land, text, .55), r1, r2: mix(r1, r4, .35), r3: mix(r1, r4, .7), r4, r5: mix(r4, land, .45), text }] }));
// name: width, height, unit
export const SIZES = {
  Print: { A3: [29.7, 42, 'cm'], A4: [21, 29.7, 'cm'], A5: [14.8, 21, 'cm'], 'US Letter': [21.59, 27.94, 'cm'], '20 x 30 in poster': [50.8, 76.2, 'cm'], '18 x 24 in poster': [45.72, 60.96, 'cm'], '8 x 10 in frame': [20.32, 25.4, 'cm'] },
  'Social media': { 'Instagram square': [1080, 1080], 'Instagram post': [1080, 1350], 'Story, Reel or TikTok': [1080, 1920], 'LinkedIn post': [1200, 627], 'LinkedIn cover': [1584, 396], 'Pinterest pin': [1000, 1500], 'Reddit post': [1200, 675], 'Reddit banner': [1920, 256], 'X header': [1500, 500], 'YouTube thumbnail': [1280, 720] },
  Wallpaper: { 'Desktop HD': [1920, 1080], 'Desktop 4K': [3840, 2160], 'Wide desktop': [3440, 1440], 'iPhone Pro': [1179, 2556], 'iPhone Pro Max': [1290, 2796], 'Galaxy Ultra': [1440, 3120], 'iPad 11 inch': [1668, 2388], 'iPad 13 inch': [2048, 2732], 'E-ink reader': [480, 800] },
  Web: { 'Website banner': [1440, 600], 'Blog picture': [1200, 630], 'Dashboard card': [1200, 900] }
};
export const FONTS = { 'Space Grotesk': ['space-grotesk', 700], Playfair: ['playfair-display', 700], Bebas: ['bebas-neue', 400], Cinzel: ['cinzel', 600], Fraunces: ['fraunces', 700], Josefin: ['josefin-sans', 600], Oswald: ['oswald', 600], Typewriter: ['special-elite', 400], 'Great Vibes': ['great-vibes', 400], Pacifico: ['pacifico', 400], Lobster: ['lobster', 400], Monoton: ['monoton', 400], Orbitron: ['orbitron', 700], Righteous: ['righteous', 400] };
// Changes every color at once: brightness, contrast, saturation, hue, warmth, invert, gray.
export function tune(c, a) {
  let v = rgb(c); if (a.invert) v = v.map(x => 255 - x);
  const h = a.hue * Math.PI / 180, C = Math.cos(h), S = Math.sin(h), [r, g, b] = v;
  if (a.hue) v = [r * (.213 + C * .787 - S * .213) + g * (.715 - C * .715 - S * .715) + b * (.072 - C * .072 + S * .928), r * (.213 - C * .213 + S * .143) + g * (.715 + C * .285 + S * .14) + b * (.072 - C * .072 - S * .283), r * (.213 - C * .213 - S * .787) + g * (.715 - C * .715 + S * .715) + b * (.072 + C * .928 + S * .072)];
  const l = .299 * v[0] + .587 * v[1] + .114 * v[2], s = a.gray ? 0 : 1 + a.saturation / 100;
  return hex(v.map((x, i) => ((l + (x - l) * s) - 128) * (1 + a.contrast / 100) + 128 + a.brightness * 1.28 + [1, .15, -1][i] * a.warmth * .6));
}
const road = (id, color, classes, w, extra = {}) => ({ id, type: 'line', source: 'm', 'source-layer': 'transportation', filter: ['all', ['match', ['get', 'class'], classes, true, false], ['!=', ['geometry-type'], 'Polygon']], layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'visible' }, paint: { 'line-color': color, 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], ...w.flat()], ...extra } });
const ROADS = [['r5', ['path', 'track', 'pedestrian', 'footway'], [[12, .2], [15, .7], [18, 3]]], ['r4', ['minor', 'service', 'street', 'residential'], [[10, .15], [13, .7], [16, 3.5], [18, 11]]], ['r3', ['tertiary'], [[9, .2], [13, 1.3], [16, 5], [18, 15]]], ['r2', ['primary', 'secondary'], [[7, .3], [11, 1.1], [14, 3], [18, 22]]], ['r1', ['motorway', 'trunk'], [[5, .5], [9, 1.4], [13, 3.6], [18, 30]]]];
export function style(c, on, glow) {
  const vis = k => ({ visibility: on[k] === false ? 'none' : 'visible' }), fill = (id, layer, key, k, filter) => ({ id, type: 'fill', source: 'm', 'source-layer': layer, ...(filter && { filter }), layout: vis(k), paint: { 'fill-color': c[key], 'fill-antialias': true } });
  return { version: 8, sources: { m: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } }, layers: [
    { id: 'land', type: 'background', paint: { 'background-color': c.land } },
    fill('cover', 'landcover', 'cover', 'cover', ['match', ['get', 'class'], ['wood', 'grass', 'farmland', 'wetland', 'sand'], true, false]), fill('parks', 'park', 'parks', 'parks'), fill('parks2', 'landuse', 'parks', 'parks', ['match', ['get', 'class'], ['park', 'cemetery', 'pitch', 'garden'], true, false]), fill('parks3', 'landcover', 'parks', 'parks', ['match', ['get', 'subclass'], ['park', 'garden', 'golf_course', 'recreation_ground'], true, false]),
    fill('water', 'water', 'water', 'water', ['!=', ['get', 'brunnel'], 'tunnel']), { id: 'seams', type: 'line', source: 'm', 'source-layer': 'water', filter: ['!=', ['get', 'brunnel'], 'tunnel'], layout: vis('water'), paint: { 'line-color': c.water, 'line-width': .8 } }, { id: 'streams', type: 'line', source: 'm', 'source-layer': 'waterway', layout: { ...vis('water'), 'line-cap': 'round' }, paint: { 'line-color': c.streams, 'line-width': ['interpolate', ['exponential', 1.4], ['zoom'], 8, .4, 14, 2, 18, 8] } },
    fill('air', 'aeroway', 'air', 'air', ['==', ['geometry-type'], 'Polygon']), { id: 'air2', type: 'line', source: 'm', 'source-layer': 'aeroway', filter: ['==', ['geometry-type'], 'LineString'], layout: vis('air'), paint: { 'line-color': c.air, 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 10, .6, 14, 7, 18, 60] } },
    fill('buildings', 'building', 'buildings', 'buildings'),
    { id: 'border', type: 'line', source: 'm', 'source-layer': 'boundary', filter: ['all', ['<=', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]], layout: vis('border'), paint: { 'line-color': c.border, 'line-width': 1.2, 'line-dasharray': [4, 3] } },
    { ...road('rail', c.rail, ['rail', 'transit'], [[9, .3], [13, 1], [18, 4]], { 'line-dasharray': [4, 2] }), layout: vis('rail') },
    ...(glow ? ROADS.slice(3).map(([id, cl, w]) => road('glow-' + id, c[id], cl, w.map(([z, v]) => [z, v * 3 + 2]), { 'line-blur': 7, 'line-opacity': .1 + glow / 130 })) : []).map(l => ({ ...l, layout: { ...l.layout, ...vis('roads') } })),
    ...ROADS.map(([id, cl, w]) => { const r = road(id, c[id], cl, w); return { ...r, layout: { ...r.layout, ...vis('roads') } } })
  ] };
}
