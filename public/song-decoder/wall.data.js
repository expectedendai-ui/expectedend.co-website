export const ROOM = 'room.webp'; // the template's photo, repainted by room.py
// title, artist, year, spine colour, grade, first track (pictures: covers/01.webp and on, in this order)
export const ART = [
  ['Cautionary Bloom', 'Odessa Vale', 2017, '#f2d312', 'VG+', 'Moth Season'],
  ['Salt Arcade', 'The Paper Moths', 2011, '#d8ccb0', 'NM', 'Low Tide Hymn'],
  ['Mesa Hours', 'Lumen Kato', 2019, '#2c8c84', 'NM', 'Dry Lightning'],
  ['Slow Orbit', 'Wren Halloway', 2021, '#e7c2c3', 'M', 'Apogee'],
  ['Third Summer', 'Kid Meridian', 2016, '#ee4f4d', 'VG+', 'Blue Jacket'],
  ['Profile in Grey', 'Imani Rhodes', 2014, '#18181a', 'NM', 'Upturned'],
  ['Kaleido', 'Sable Arcade', 2009, '#d65f2a', 'VG', 'Diamond Eyes'],
  ['Night Swim', 'Nova Tern', 2022, '#222a6c', 'M', 'Portal'],
  ['Soft Machines', 'Halcyon Dept', 2018, '#d61f5b', 'NM', 'Bloomfilter'],
  ['Field Recordings', 'Marlo Finch', 2013, '#b6995c', 'VG+', 'Bare Tree'],
  ['Red Room', 'Ottoline', 2020, '#c5141d', 'NM', 'Eyes Closed'],
  ['Static Bloom', 'Glass Canyon', 2015, '#0d0d0f', 'VG+', 'Carrier Wave'],
].map(([title, artist, year, color, grade, track], i) => ({ title, artist, year, color, grade, track, cover: `covers/${String(i + 1).padStart(2, '0')}.webp` }));

const shade = (hex, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join('');
export const light = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return .299 * r + .587 * g + .114 * b > 150; };
export const tone = hex => shade(hex, light(hex) ? -.16 : .2);
const MOTIFS = [
  m => [110, 84, 58, 32].map(r => `<circle cx="200" cy="200" r="${r}" fill="none" stroke="${m}" stroke-width="12"/>`).join(''),
  m => `<g stroke="${m}" stroke-width="22">${[0, 1, 2, 3, 4].map(i => `<path d="M${60 + i * 56} 305L${116 + i * 56} 95"/>`).join('')}</g>`,
  m => `<circle cx="200" cy="185" r="76" fill="${m}"/><rect y="222" width="400" height="66" fill="${m}"/>`,
  m => Array.from({ length: 25 }, (_, i) => `<circle cx="${88 + i % 5 * 56}" cy="${96 + (i / 5 | 0) * 52}" r="${6 + i * 7 % 15}" fill="${m}"/>`).join(''),
  m => [60, 120, 180, 96, 200, 140, 74, 160, 50].map((h, i) => `<rect x="${52 + i * 34}" y="${200 - h / 2}" width="20" height="${h}" rx="10" fill="${m}"/>`).join(''),
];
const PLAIN = 'Harbour Lights|Tessa Quill|3d6b8e;Paper Planets|Moss & Ivory|8a9a5b;Good Static|Rue Calder|e08a2e;Lowlands|The Fennel Club|5c4a3d;Undertow|Mira Sol|1f4e5f;Golden Hour Tapes|Bo Lindqvist|d9a441;After the Parade|June Okafor|b23a48;Small Engines|Pilot Year|6c757d;Velvet Static|Anouk Vey|6a3d9a;Northern Rooms|Hollis Park|3a5a40;Saltwater Hymns|Dune Choir|7fb7be;Plain Language|Ada Brandt|e9e2d0;Long Division|Kestrel Hours|c1440e;Second Light|Yuki Marrow|f0a6ca;Night Buses|Tom Ferrant|14213d;Green Room|Sunday Static|2a9d8f;Loose Change|Petra Vale|9c6644;Halfway Houses|The Quiet Sea|577590;Tangerine Sky|Lola Beck|f3722c;Open Windows|Arlo Senn|a7c957;Minor Planets|Odd Numbers|4a4e69;Paper Tigers|Ines Roux|e63946;Slow Dissolve|Hana Whit|cdb4db;Bright Corners|Field Day|ffb703;Cold Harbour|Elias Rook|264653;Sugar Glass|Mono Lake|ff8fab;The Long Way|Cass Arden|606c38;Quiet Riot Act|Vera Lune|22223b;Tin Roof|Delta Fold|bc6c25;Swimmers|Oslo Fern|48cae4;Homecoming|Nell Travers|7f5539;Parallels|Atlas Minor|e5e5e5'
  .split(';').map((row, i) => {
    const [title, artist, hex] = row.split('|'), color = '#' + hex, ink = light(color) ? '#17181c' : '#f6f3ec', year = 1998 + i % 27;
    const t = s => s.replace('&', '&amp;');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${color}"/>${MOTIFS[i % 5](tone(color))}<g fill="${ink}" font-family="Helvetica Neue,Arial,sans-serif" font-weight="800"><text x="24" y="42" font-size="17" letter-spacing=".5">${t(artist.toUpperCase())}</text><text x="24" y="374" font-size="32" letter-spacing="-1">${t(title)}</text></g><text x="376" y="42" text-anchor="end" font-family="ui-monospace,Menlo,monospace" font-size="15" fill="${ink}">${year}</text></svg>`;
    return { title, artist, color, year, grade: ['VG+', 'NM', 'VG', 'M'][i % 4], track: 'Side A', cover: 'data:image/svg+xml,' + encodeURIComponent(svg) };
  });
// each illustrated album, then three plain ones (two after every third)
export const SHELF = []; let p = 0;
ART.forEach((a, i) => { SHELF.push(a); const n = i % 3 === 2 ? 2 : 3; SHELF.push(...PLAIN.slice(p, p += n)); });
