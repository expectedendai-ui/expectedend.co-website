import { $, $$, esc, store, readFile, loadImage, pressed } from '../kit.js';
import { LINKS, FONTS, LAYOUTS, href, image, signature } from './build.js';
const ICONS = new URL('icons/', location.href).href, LOCAL = /^(localhost|127\.)/.test(location.hostname);
const FRESH = () => ({ name: '', creds: '', pronouns: '', title: '', dept: '', company: '', links: [{ kind: 'email', value: '' }, { kind: 'phone', value: '' }, { kind: 'website', value: '' }], photo: '', photoW: 84, shape: 'Round', logo: '', logoW: 110, layout: 'Side by side', color: '#1f4e79', font: 'Arial', size: 14, look: 'Icons and words', buttons: [{}, {}], banner: '', bannerUrl: '', bannerAlt: '', note: '', utm: false });
const SAMPLE = { ...FRESH(), name: 'Jordan Rivers', title: 'Store Manager', company: 'Rivers Coffee', links: [{ kind: 'email', value: 'jordan@example.com' }, { kind: 'phone', value: '+1 (305) 555-0100' }, { kind: 'website', value: 'example.com' }, { kind: 'instagram', value: 'instagram.com/example' }] };
let D = { ...FRESH(), ...store.get('signature', {}) };
const empty = () => !D.name && !D.company && !D.title && !D.links.some(l => l.value), look = () => ['layout', 'color', 'font', 'size', 'look', 'shape', 'photo', 'photoW', 'logo', 'logoW', 'buttons', 'banner', 'bannerUrl', 'bannerAlt', 'note', 'utm'];
const mark = (u, what) => { const h = href('website', u); if (!h || !D.utm) return u; const x = new URL(h); x.searchParams.set('utm_source', 'email'); x.searchParams.set('utm_medium', 'signature'); x.searchParams.set('utm_campaign', what); return x.href };
const build = () => { const d = empty() ? { ...SAMPLE, ...Object.fromEntries(look().map(k => [k, D[k]])) } : D; return signature({ ...d, buttons: d.buttons.map(b => ({ ...b, url: mark(b.url, 'button') })), bannerUrl: mark(d.bannerUrl, 'banner') }, ICONS) };
function paint() {
  const h = build(), w = []; $('#sig').innerHTML = h; store.set('signature', D);
  if (empty()) w.push('This is a sample person. Type your name to make it yours.');
  for (const l of D.links) if (l.value && !href(l.kind, l.value)) w.push(`Check the ${LINKS[l.kind][0]} line. It doesn't look finished, so it's left out.`);
  for (const k of ['photo', 'logo', 'banner']) if (D[k] && !image(D[k])) w.push(`The ${k} address has to start with https.`);
  if ([D.photo, D.logo].some(p => p.startsWith('data:'))) w.push("A picture you picked from your computer may not show up in Gmail or Outlook. Put it online and paste its address, or add it with Gmail's own picture button."); else if (h.length > 10000) w.push('This is longer than Gmail allows (10,000 characters). Take out a few links.');
  if (LOCAL && D.look !== 'Words only') w.push('You are looking at the preview on this computer. The little icons will only show in sent emails once this page is on the website.');
  $('#warn').textContent = w.join(' ');
}
function links() {
  $('#links').innerHTML = D.links.map((l, i) => `<div class="link"><div class="row"><b>${LINKS[l.kind][0]}</b><button class="soft mini" data-up1="${i}" aria-label="Move ${LINKS[l.kind][0]} up" ${i ? '' : 'disabled'}>Up</button><button class="soft mini" data-x="${i}" aria-label="Remove ${LINKS[l.kind][0]}">Remove</button></div><div class="two"><input data-l="${i}.value" value="${esc(l.value)}" placeholder="${LINKS[l.kind][1]}" aria-label="${LINKS[l.kind][0]}"><input data-l="${i}.text" value="${esc(l.text || '')}" placeholder="Show it as..." aria-label="Words to show for ${LINKS[l.kind][0]}"></div></div>`).join('');
}
function all() { $$('[data-k]').forEach(i => i.value = (D[i.dataset.k] || '').toString().startsWith('data:') ? '' : D[i.dataset.k]); $$('[data-b]').forEach(i => { const [n, k] = i.dataset.b.split('.'); i.value = D.buttons[n][k] || '' }); $('#utm').checked = D.utm; pressed($('#layout'), D.layout); links(); paint() }
$('#add').innerHTML = Object.entries(LINKS).map(([k, [n]]) => `<button class="chip" data-add="${k}">${n}</button>`).join(''); $('#layout').innerHTML = LAYOUTS.map(l => `<button class="chip" data-v="${l}">${l}</button>`).join(''); $('#font').innerHTML = Object.keys(FONTS).map(f => `<option>${f}</option>`).join('');
const OURS = { MyBibleLens: 'https://mybiblelens.us/apple-touch-icon.png', 'Expected End': 'https://expectedend.co/apple-touch-icon.png' };
$('#ours').innerHTML = Object.keys(OURS).map(k => `<button class="chip" data-our="${k}">${k}</button>`).join('');
document.addEventListener('input', e => { const s = e.target.dataset, v = e.target.value; if (s.k) D[s.k] = v; else if (s.l) { const [i, k] = s.l.split('.'); D.links[i][k] = v } else if (s.b) { const [i, k] = s.b.split('.'); D.buttons[i][k] = v } else if (e.target.id === 'utm') D.utm = e.target.checked; else return; paint() });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (s.add) { D.links.push({ kind: s.add, value: '' }); links(); $(`[data-l="${D.links.length - 1}.value"]`).focus() } else if (s.x) { D.links.splice(s.x, 1); links() } else if (s.up1) { const i = +s.up1; D.links.splice(i - 1, 0, D.links.splice(i, 1)[0]); links() } else if (s.v) { D.layout = s.v; pressed($('#layout'), s.v) } else if (s.our) { D.logo = OURS[s.our]; $('[data-k=logo]').value = D.logo } else if (s.note) { D.note = s.note; $('[data-k=note]').value = s.note } else if (b.id === 'nopics') { D.photo = D.logo = ''; $$('[data-up],[data-k=photo],[data-k=logo]').forEach(i => i.value = '') } else return; paint();
});
$$('[data-up]').forEach(i => i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const img = await loadImage(await readFile(f)), big = 280, k = Math.min(1, big / Math.max(img.naturalWidth, img.naturalHeight)), sq = i.dataset.up === 'photo', m = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas'); if (sq) { c.width = c.height = Math.min(big, m); c.getContext('2d').drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, c.width, c.height) } else { c.width = img.naturalWidth * k; c.height = img.naturalHeight * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height) } D[i.dataset.up] = c.toDataURL(sq ? 'image/jpeg' : 'image/png', .85); $(`[data-k=${i.dataset.up}]`).value = ''; paint() } catch (x) { $('#say').textContent = x.message } });
const copy = async (html, asCode) => {
  const plain = asCode ? html : $('#sig').innerText;
  try { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([plain], { type: 'text/plain' }), ...(asCode ? {} : { 'text/html': new Blob([html], { type: 'text/html' }) }) })]) }
  catch { const r = document.createRange(), g = getSelection(), t = document.createElement('div'); asCode ? t.textContent = html : t.innerHTML = html; document.body.append(t); r.selectNodeContents(t); g.removeAllRanges(); g.addRange(r); const ok = document.execCommand('copy'); g.removeAllRanges(); t.remove(); if (!ok) throw new Error('Your browser blocked copying. Select the signature with your mouse and copy it.') }
};
for (const [id, code] of [['copy', false], ['html', true]]) $('#' + id).onclick = async () => { const s = $('#say'); if (empty()) { s.className = 'note wait'; return s.textContent = 'Add your own details first, so you don\'t send the sample.' } try { await copy(build(), code); s.className = 'note ok'; s.textContent = code ? 'Code copied.' : 'Copied. Now paste it in your email app. The steps for each one are below.' } catch (x) { s.className = 'note bad'; s.textContent = x.message } };
$('#night').onclick = () => { const on = $('#mail').classList.toggle('night'); $('#night').textContent = on ? 'See it in light mode' : 'See it in dark mode' };
let sure; $('#clear').onclick = e => { if (!sure) { sure = setTimeout(() => { sure = 0; e.target.textContent = 'Start over' }, 4000); return e.target.textContent = 'Press again to erase' } clearTimeout(sure); sure = 0; e.target.textContent = 'Start over'; D = FRESH(); all() };
all();
