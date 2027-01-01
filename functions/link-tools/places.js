// Place search for Map Maker and QR Maker. OpenStreetMap's free search asks sites to keep answers and go easy on it:
// https://operations.osmfoundation.org/policies/nominatim/
// shortcut: answers are kept but there is no site-wide limit of one search a second. Add one, or a paid search, if these tools get busy.
const KEEP = 60 * 60 * 24 * 30;
const reply = (body, status, seconds = 0) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': seconds ? `public, max-age=${seconds}` : 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' },
  });

export async function onRequestGet({ request, waitUntil }) {
  if (request.headers.get('Sec-Fetch-Site') !== 'same-origin') return reply({ error: 'Only for this website.' }, 403);
  const asked = new URL(request.url).searchParams;
  const q = (asked.get('q') || '').trim().replace(/\s+/g, ' ').toLowerCase();
  const lang = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(asked.get('lang') || '') ? asked.get('lang') : 'en';
  if (!q || q.length > 200) return reply({ error: 'Type a city or place.' }, 400);

  const key = new Request(`https://expectedend.co/link-tools/places?${new URLSearchParams({ q, lang })}`);
  const kept = await caches.default.match(key);
  if (kept) return kept;

  const found = await fetch(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q, format: 'jsonv2', limit: '5', addressdetails: '1', 'accept-language': lang })}`, {
    headers: { 'User-Agent': 'ExpectedEnd-MapMaker/1.0 (+https://expectedend.co/link-tools/maps/)', Referer: 'https://expectedend.co/link-tools/maps/' },
  }).catch(() => null);
  if (!found?.ok) return reply({ error: 'The map search is busy.' }, 503);
  const places = (await found.json()).map(({ lat, lon, name, display_name, address }) => ({ lat, lon, name, display_name, address: { country: address?.country } }));
  const answer = reply(places, 200, KEEP);
  waitUntil(caches.default.put(key, answer.clone()));
  return answer;
}
