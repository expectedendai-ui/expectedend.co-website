// The locked door. The same file runs on this Mac (server.mjs) and on Cloudflare Pages (site/functions).
// Built like the Road to 1M gate: server-side check, signed cookie, lockouts, and closed if anything is missing.
import { doorPage } from './door.mjs';

export const BASE = '/link-decoder/';
const COOKIE = 'ee_link_door', DAYS = 30, DAY = 86_400_000, MINUTE = 60_000, enc = new TextEncoder();

const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha = async text => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text)));
export async function same(a, b) { const [x, y] = await Promise.all([sha(String(a)), sha(String(b))]); let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0; }

function config(env) {
  const code = String(env.LINK_PASSCODE || '').trim(), secret = String(env.LINK_SECRET || '');
  return { ready: code.length >= 4 && secret.length >= 32, code, secret, kv: env.LINK_KV || null };
}
// the passcode is part of the key, so changing it signs everyone out
async function sign(c, expires) {
  const key = await crypto.subtle.importKey('raw', enc.encode(`${c.secret}\0link-door-v1\0${c.code}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(`link-session:${expires}`)));
}
async function session(c, now) { const expires = now + DAYS * DAY; return `v1.${expires}.${await sign(c, expires)}`; }
async function valid(c, header, now) {
  const value = String(header || '').split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1), m = /^v1\.(\d{13})\.([\w-]{43})$/.exec(value || '');
  return !!m && +m[1] > now && same(m[2], await sign(c, +m[1]));
}
const cookie = (url, value, seconds) => `${COOKIE}=${value}; Path=${BASE}; Max-Age=${seconds}; HttpOnly;${url.protocol === 'https:' ? ' Secure;' : ''} SameSite=Strict`;
const safe = extra => ({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'x-robots-tag': 'noindex, nofollow, noarchive', ...extra });
const json = (body, status = 200, extra) => new Response(JSON.stringify(body), { status, headers: safe({ 'content-type': 'application/json; charset=utf-8', ...extra }) });

// 5 misses: 15 minutes. 20 misses: a day
async function misses(kv, ip) { try { return (await kv?.get('link-door-fail:' + ip, 'json')) || { count: 0, until: 0 }; } catch { return { count: 0, until: 0 }; } }
async function missed(kv, ip, was, now) {
  const count = was.count + 1, until = count >= 20 ? now + DAY : count % 5 === 0 ? now + 15 * MINUTE : was.until;
  try { await kv?.put('link-door-fail:' + ip, JSON.stringify({ count, until }), { expirationTtl: 3 * 86_400 }); } catch { /* the wait below still applies */ }
  return until;
}

async function door(request, url, c, now, wait) {
  if (request.method !== 'POST') return json({ error: 'Use the passcode screen.' }, 405);
  const ip = request.headers.get('cf-connecting-ip') || 'local', was = await misses(c.kv, ip);
  if (was.until > now) return json({ error: 'Locked', minutes: Math.ceil((was.until - now) / MINUTE) }, 429);
  let code = ''; try { code = String((await request.json()).code || '').trim().slice(0, 100); } catch { /* an empty code is a wrong code */ }
  if (code && await same(code, c.code)) { try { await c.kv?.delete('link-door-fail:' + ip); } catch { /* nothing to clear */ } return json({ ok: true }, 200, { 'set-cookie': cookie(url, await session(c, now), DAYS * 86_400) }); }
  const until = await missed(c.kv, ip, was, now); await wait(c.kv ? 600 : 2000);
  return until > now ? json({ error: 'Locked', minutes: Math.ceil((until - now) / MINUTE) }, 429) : json({ error: 'That is not it.' }, 401);
}

// page: serves a file of the tool. engine: sends /api/... on to the engine
export async function handle(request, env, { page, engine }, { now = Date.now(), wait = ms => new Promise(r => setTimeout(r, ms)) } = {}) {
  const url = new URL(request.url), c = config(env), path = url.pathname;
  if (path === BASE.slice(0, -1)) return new Response(null, { status: 308, headers: safe({ location: BASE }) });
  if (!c.ready) return new Response('This page is not set up yet.\n', { status: 503, headers: safe({ 'content-type': 'text/plain' }) });
  const origin = request.headers.get('origin'); if (request.method !== 'GET' && origin && origin !== url.origin) return json({ error: 'Wrong site.' }, 403);
  if (path === BASE + 'door') return door(request, url, c, now, wait);
  if (path === BASE + 'leave') return new Response(null, { status: 303, headers: safe({ location: BASE + url.search, 'set-cookie': cookie(url, '', 0) }) });
  if (!(await valid(c, request.headers.get('cookie'), now))) {
    if (path !== BASE) return json({ error: 'Locked. Enter the passcode first.' }, 401);
    const nonce = b64(crypto.getRandomValues(new Uint8Array(16)));
    return new Response(doorPage(nonce, url.searchParams.get('look') === 'mybiblelens', c.code.length), { status: 401, headers: safe({ 'content-type': 'text/html; charset=utf-8', 'content-security-policy': `default-src 'none'; img-src data:; font-src 'self'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'` }) });
  }
  if (path.startsWith(BASE + 'api/')) return engine(request, '/' + path.slice(BASE.length) + url.search);
  const r = await page(request), h = new Headers(r.headers); h.set('cache-control', 'private, no-cache'); h.set('x-robots-tag', 'noindex, nofollow, noarchive'); h.set('x-content-type-options', 'nosniff'); h.set('x-frame-options', 'DENY'); h.set('referrer-policy', 'no-referrer');
  h.set('content-security-policy', "default-src 'none'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  return new Response(r.body, { status: r.status, headers: h });
}

// sends a request on to the engine with the engine's own key. Used here and on Pages
export async function toEngine(request, path, env) {
  const headers = { 'x-engine-key': env.ENGINE_KEY || '' }; for (const k of ['content-type', 'range']) if (request.headers.get(k)) headers[k] = request.headers.get(k);
  try {
    const r = await fetch(env.LINK_ENGINE_URL + path, { method: request.method, headers, body: request.method === 'GET' ? undefined : await request.text(), signal: request.signal, redirect: 'manual' });
    if (r.status >= 520 || !r.headers.get('x-link-engine')) throw Error('not the engine');
    return new Response(r.body, { status: r.status, headers: r.headers });
  } catch { return json({ error: 'The engine is asleep. Wake up your Mac and start it.', asleep: true }, 503); }
}
