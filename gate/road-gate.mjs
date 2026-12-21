// Road to $1M door gate (gold edition of the Headquarters door gate).
//
// Runs on the server as Cloudflare Pages Functions middleware for /road-to-1m/
// only; the rest of expectedend.co is untouched. The page is not served until
// the visitor taps the right door in each of five rounds. The secret code lives
// only in the Pages secret ROAD_DOOR_CODE and the session cookie is signed with
// the Pages secret ROAD_SESSION_SECRET. If either one is missing, the page stays
// locked (fails closed). Lockouts use the KV binding ROAD_GATE_KV when present.

export const SESSION_COOKIE = 'ee_road_door';
export const SESSION_DAYS = 30;
export const ROUNDS = 5;
export const MAX_DOORS = 10;

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;
const SOFT_LOCK_MS = 15 * MINUTE_MS;
const HARD_LOCK_MS = DAY_MS;
const SOFT_LOCK_EVERY = 5;
const HARD_LOCK_AFTER = 20;
const NO_KV_DELAY_MS = 2000;
const KV_DELAY_MS = 600;
const MIN_SECRET_LENGTH = 32;

// Everything under this prefix is locked. Nothing under it is open.
export const BASE_PATH = '/road-to-1m/';
export const DOOR_PATH = '/road-to-1m/__door';
export const LEAVE_PATH = '/road-to-1m/__leave';
export const OPEN_PATHS = new Set();
const LOGO_PATH = '/brand/mybiblelens.png';

const encoder = new TextEncoder();

export function isOpenPath(pathname) {
  return OPEN_PATHS.has(pathname);
}

// ROAD_DOOR_CODE is five digits, each 1 to 8. Spaces, dashes and commas are allowed
// as separators so "3-1-4-1-5" and "31415" both work.
export function normalizeCode(raw) {
  const digits = String(raw ?? '').replace(/[\s,\-]/g, '');
  return new RegExp(`^[1-8]{${ROUNDS}}$`).test(digits) ? digits : null;
}

// A visitor attempt: five door positions, each 1 to MAX_DOORS (a round can show
// up to 10 doors, so 9 and 10 are legal taps; they just can never be right).
export function parseAttempt(raw) {
  const parts = String(raw ?? '').split(/[\s,\-]+/).filter(Boolean);
  if (parts.length !== ROUNDS) return null;
  const numbers = [];
  for (const part of parts) {
    if (!/^\d{1,2}$/.test(part)) return null;
    const value = Number(part);
    if (value < 1 || value > MAX_DOORS) return null;
    numbers.push(value);
  }
  return numbers;
}

export function gateConfig(env = {}) {
  const code = normalizeCode(env.ROAD_DOOR_CODE);
  const secret = typeof env.ROAD_SESSION_SECRET === 'string' ? env.ROAD_SESSION_SECRET : '';
  const kv = env.ROAD_GATE_KV && typeof env.ROAD_GATE_KV.get === 'function' ? env.ROAD_GATE_KV : null;
  return { ready: Boolean(code) && secret.length >= MIN_SECRET_LENGTH, code, secret, kv };
}

function toBase64Url(bytes) {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sha256(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
}

// Constant-time comparison of two strings: hash both to a fixed length, then
// compare every byte without an early exit.
export async function safeEqual(a, b) {
  const [left, right] = await Promise.all([sha256(String(a)), sha256(String(b))]);
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) diff |= left[index] ^ right[index];
  return diff === 0;
}

// The signing key mixes the session secret with the code, so changing the code
// signs everyone out.
async function sessionKey(config) {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(`${config.secret}\u0000road-door-v1\u0000${config.code}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
}

async function signature(config, expires) {
  const key = await sessionKey(config);
  return toBase64Url(await crypto.subtle.sign('HMAC', key, encoder.encode(`road-session:${expires}`)));
}

export async function createSessionValue(config, now = Date.now()) {
  const expires = now + SESSION_DAYS * DAY_MS;
  return `v1.${expires}.${await signature(config, expires)}`;
}

export function readCookie(header, name) {
  for (const part of String(header || '').split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return null;
}

export async function verifySessionValue(config, value, now = Date.now()) {
  if (!config.ready || typeof value !== 'string') return false;
  const match = /^v1\.(\d{13})\.([A-Za-z0-9_-]{43})$/.exec(value);
  if (!match) return false;
  const expires = Number(match[1]);
  if (!Number.isFinite(expires) || expires <= now || expires > now + (SESSION_DAYS + 1) * DAY_MS) return false;
  return safeEqual(match[2], await signature(config, expires));
}

export async function codeMatches(config, attempt) {
  if (!config.ready || !attempt) return false;
  return safeEqual(attempt.join(''), config.code);
}

function sessionCookie(value, maxAgeSeconds) {
  return `${SESSION_COOKIE}=${value}; Path=${BASE_PATH}; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=Lax`;
}

// ---- brute-force friction ----

function failureKey(ip) {
  return `road-door-fail:${ip}`;
}

export async function readFailures(kv, ip) {
  if (!kv) return { count: 0, lockedUntil: 0 };
  try {
    const record = await kv.get(failureKey(ip), 'json');
    return {
      count: Number(record?.count) || 0,
      lockedUntil: Number(record?.lockedUntil) || 0,
    };
  } catch {
    return { count: 0, lockedUntil: 0 };
  }
}

// 5 misses: 15 minute lock (and again at 10, 15). 20 or more: 24 hour lock.
export function nextFailureRecord(previous, now) {
  const count = previous.count + 1;
  let lockedUntil = previous.lockedUntil;
  if (count >= HARD_LOCK_AFTER) lockedUntil = now + HARD_LOCK_MS;
  else if (count % SOFT_LOCK_EVERY === 0) lockedUntil = now + SOFT_LOCK_MS;
  return { count, lockedUntil };
}

async function recordFailure(kv, ip, previous, now) {
  const record = nextFailureRecord(previous, now);
  if (kv) {
    try {
      await kv.put(failureKey(ip), JSON.stringify(record), { expirationTtl: 3 * 24 * 60 * 60 });
    } catch {
      // A KV hiccup must never open the gate; the delay still applies.
    }
  }
  return record;
}

async function clearFailures(kv, ip) {
  if (!kv) return;
  try { await kv.delete(failureKey(ip)); } catch { /* nothing to clear */ }
}

// ---- helpers ----

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function safeNext(raw) {
  const value = String(raw || BASE_PATH);
  if (!value.startsWith(BASE_PATH) || value.includes('..') || value.includes('\\')) return BASE_PATH;
  if (value.startsWith(DOOR_PATH) || value.startsWith(LEAVE_PATH)) return BASE_PATH;
  if (/[\u0000-\u001f]/.test(value)) return BASE_PATH;
  return value.slice(0, 512);
}

function wantsHtml(request) {
  const dest = request.headers.get('sec-fetch-dest');
  if (dest) return dest === 'document' || dest === 'iframe';
  return (request.headers.get('accept') || '').includes('text/html');
}

function sameOrigin(request, url) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === url.host; } catch { return false; }
}

function randomNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toBase64Url(bytes);
}

function baseHeaders(extra = {}) {
  return {
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'x-frame-options': 'DENY',
    'x-robots-tag': 'noindex, nofollow',
    ...extra,
  };
}

function json(body, status, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: baseHeaders({ 'content-type': 'application/json; charset=utf-8', ...extra }),
  });
}

function htmlPage(html, status, nonce) {
  return new Response(html, {
    status,
    headers: baseHeaders({
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "style-src 'unsafe-inline'",
        `script-src 'nonce-${nonce}'`,
        "connect-src 'self'",
        "form-action 'self'",
        "base-uri 'none'",
        "frame-ancestors 'none'",
      ].join('; '),
    }),
  });
}

function gateResponse(request, url, { status = 401, state = 'ready', next } = {}) {
  if (!wantsHtml(request)) {
    return new Response(state === 'setup' ? 'This page is not set up yet.\n' : 'Locked. Open the doors first.\n', {
      status: state === 'setup' ? 503 : status,
      headers: baseHeaders({ 'content-type': 'text/plain; charset=utf-8' }),
    });
  }
  const nonce = randomNonce();
  const html = renderGatePage({ state, next: next ?? safeNext(url.pathname + url.search), nonce });
  return htmlPage(html, state === 'setup' ? 503 : status, nonce);
}

// ---- the door ----

async function handleDoor(context, url, options) {
  const { request } = context;
  const now = options.now();
  const config = gateConfig(context.env);
  const asJson = request.headers.get('x-road-door') === '1';

  if (request.method !== 'POST') {
    return new Response(null, { status: 303, headers: baseHeaders({ location: BASE_PATH }) });
  }
  if (!sameOrigin(request, url)) {
    return asJson ? json({ ok: false, error: 'bad-origin' }, 403) : new Response('Forbidden\n', { status: 403, headers: baseHeaders() });
  }
  if (!config.ready) {
    return asJson ? json({ ok: false, error: 'not-set-up' }, 503) : gateResponse(request, url, { state: 'setup', next: BASE_PATH });
  }

  let form;
  try { form = await request.formData(); } catch { form = new FormData(); }
  const next = safeNext(form.get('next'));
  const attempt = parseAttempt(form.get('code'));
  if (!attempt) {
    return asJson ? json({ ok: false, error: 'bad-request' }, 400) : gateResponse(request, url, { status: 400, next });
  }

  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const failures = await readFailures(config.kv, ip);
  if (failures.lockedUntil > now) {
    const minutes = Math.ceil((failures.lockedUntil - now) / MINUTE_MS);
    return asJson
      ? json({ ok: false, locked: true, minutes }, 429, { 'retry-after': String(minutes * 60) })
      : gateResponse(request, url, { status: 429, next });
  }

  if (await codeMatches(config, attempt)) {
    await clearFailures(config.kv, ip);
    const cookie = sessionCookie(await createSessionValue(config, now), SESSION_DAYS * 24 * 60 * 60);
    return asJson
      ? json({ ok: true, next }, 200, { 'set-cookie': cookie })
      : new Response(null, { status: 303, headers: baseHeaders({ location: next, 'set-cookie': cookie }) });
  }

  const record = await recordFailure(config.kv, ip, failures, now);
  await options.sleep(config.kv ? KV_DELAY_MS : NO_KV_DELAY_MS);
  const locked = record.lockedUntil > now;
  const body = { ok: false, locked };
  if (locked) body.minutes = Math.ceil((record.lockedUntil - now) / MINUTE_MS);
  return asJson ? json(body, 401) : gateResponse(request, url, { status: 401, next });
}

export async function handleGateRequest(context, overrides = {}) {
  const options = { sleep: defaultSleep, now: () => Date.now(), ...overrides };
  const { request } = context;
  const url = new URL(request.url);

  if (!url.pathname.startsWith(BASE_PATH) && url.pathname !== BASE_PATH.slice(0, -1)) return context.next();
  if (isOpenPath(url.pathname)) return context.next();
  if (url.pathname === DOOR_PATH) return handleDoor(context, url, options);
  if (url.pathname === LEAVE_PATH) {
    return new Response(null, {
      status: 303,
      headers: baseHeaders({ location: '/denzel-rigaud', 'set-cookie': sessionCookie('', 0) }),
    });
  }

  const config = gateConfig(context.env);
  if (!config.ready) return gateResponse(request, url, { state: 'setup' });

  const cookie = readCookie(request.headers.get('cookie'), SESSION_COOKIE);
  if (!(await verifySessionValue(config, cookie, options.now()))) return gateResponse(request, url);

  const response = await context.next();
  const type = response.headers.get('content-type') || '';
  if (!type.includes('text/html')) return response;
  // Private page: never keep it in a shared cache.
  const privateResponse = new Response(response.body, response);
  privateResponse.headers.set('cache-control', 'private, no-cache');
  privateResponse.headers.set('x-robots-tag', 'noindex, nofollow, noarchive');
  return privateResponse;
}

// ---- the page ----

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export const DENIED_LINES = [
  'Nice try. Even the firewall is laughing.',
  'Intrusion logged. The intruder appears to be... a raccoon.',
  'Wrong doors. The mainframe would like a word.',
  'Access denied. Have you tried turning yourself off and on again?',
  'That sequence opened a closet full of brooms.',
  'The hamsters powering this server are unimpressed.',
  'Error 418: this door is a teapot.',
  'Plot twist: those doors lead to the snack aisle.',
  'Security has been notified. Security is a very sleepy cat.',
];

export function renderGatePage({ state = 'ready', next = '/', nonce }) {
  const setup = state === 'setup';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0a0703">
<title>Road to $1M: secure entry</title>
<style>
:root{--bg:#0a0703;--ink:#f0c850;--dim:#a87a2c;--faint:#3a2a12;--gold:#fff1c2;--red:#ff6a5c;--mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace}
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:var(--bg);color:var(--ink);font-family:var(--mono);-webkit-font-smoothing:antialiased}
body{min-height:100dvh;display:flex;flex-direction:column;overflow:hidden}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:5;background:repeating-linear-gradient(to bottom,rgba(240,200,80,.05) 0 1px,transparent 1px 3px)}
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.65))}
.bar{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--faint);font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}
.bar img{width:26px;height:26px;border-radius:6px;opacity:.9}
.bar b{color:var(--gold);font-weight:600}
.bar .spacer{flex:1}
.restart{font:inherit;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink);background:transparent;border:1px solid var(--dim);border-radius:4px;padding:7px 10px;cursor:pointer}
.restart:hover,.restart:focus-visible{border-color:var(--gold);color:var(--gold);outline:none}
main{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px 16px 22px;gap:16px;min-height:0}
.log{width:min(720px,100%);min-height:5.8em;font-size:13px;line-height:1.45;color:var(--dim);white-space:pre-wrap}
.cursor{display:inline-block;width:.6em;height:1.05em;vertical-align:-.15em;background:var(--ink);animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.status{display:flex;gap:14px;align-items:center;font-size:14px;letter-spacing:.16em}
.status .round{color:var(--gold)}
.pips{display:flex;gap:6px}
.pips i{width:10px;height:10px;border:1px solid var(--dim);border-radius:2px}
.pips i.on{background:var(--ink);border-color:var(--ink);box-shadow:0 0 8px var(--ink)}
.doors{display:grid;gap:12px;width:min(720px,100%);grid-template-columns:repeat(var(--cols,4),minmax(0,1fr))}
.door{position:relative;aspect-ratio:3/5;max-height:27vh;min-height:92px;width:100%;font:inherit;color:var(--ink);background:linear-gradient(180deg,#1d1307,#0d0904);border:1px solid var(--dim);border-radius:6px 6px 2px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:8px 4px;overflow:hidden;transition:border-color .15s,box-shadow .15s}
.door::before{content:"";position:absolute;inset:8px 8px 14px;border:1px dashed rgba(240,200,80,.24);border-radius:3px;pointer-events:none}
.door::after{content:"";position:absolute;right:12%;top:64%;width:6px;height:6px;border-radius:50%;background:var(--gold);box-shadow:0 0 6px var(--gold)}
.door .tag{font-size:clamp(12px,2.6vw,16px);letter-spacing:.06em;text-shadow:0 0 8px rgba(240,200,80,.55)}
.door .sub{font-size:10px;color:var(--dim);letter-spacing:.1em}
.door:hover,.door:focus-visible{outline:none;border-color:var(--gold);box-shadow:0 0 0 1px var(--gold),0 0 18px rgba(255,241,194,.25)}
.door.zap{animation:zap .26s steps(2) 1}
@keyframes zap{0%{transform:translate(0)}25%{transform:translate(-2px,1px);filter:hue-rotate(60deg)}50%{transform:translate(2px,-1px);filter:invert(.15)}75%{transform:translate(-1px,0)}100%{transform:translate(0)}}
.doors.busy .door{pointer-events:none}
.doors.out{animation:fadeout .18s ease-in forwards}
@keyframes fadeout{to{opacity:0;transform:translateY(4px)}}
.doors.in{animation:fadein .22s ease-out}
@keyframes fadein{from{opacity:0;transform:translateY(-4px)}}
.verdict{position:fixed;inset:0;z-index:3;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:24px;background:rgba(10,7,3,.92)}
.verdict.show{display:flex}
.verdict h1{margin:0;font-size:clamp(28px,7vw,56px);letter-spacing:.14em}
.verdict p{margin:0;max-width:34ch;color:var(--dim);font-size:15px;line-height:1.5}
.verdict.denied h1{color:var(--red);text-shadow:0 0 14px rgba(255,93,108,.6);animation:jitter .4s steps(3) 2}
.verdict.granted{background:transparent}
.verdict.granted h1{color:var(--gold);text-shadow:0 0 3px #000,0 2px 18px rgba(0,0,0,.75)}
.verdict.granted p{color:#1a1004;font-weight:700;text-shadow:0 0 10px rgba(255,251,230,.9)}
@keyframes jitter{33%{transform:translate(-3px,1px)}66%{transform:translate(3px,-1px)}}
.verdict button{font:inherit;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:var(--bg);background:var(--ink);border:0;border-radius:4px;padding:12px 18px;cursor:pointer}
.verdict button:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.blast{position:fixed;z-index:2;pointer-events:none;border-radius:6px;background:radial-gradient(circle,#fffbe6 0%,var(--gold) 35%,rgba(255,241,194,0) 70%);opacity:0;transition:transform .8s cubic-bezier(.2,.7,.2,1),opacity .5s}
.blast.go{opacity:1;transform:scale(30)}
.door.open{transform-origin:left center;transform:perspective(600px) rotateY(-75deg);transition:transform .6s cubic-bezier(.2,.7,.2,1);background:#fffbe6;border-color:var(--gold)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.setup{max-width:42ch;text-align:center;line-height:1.6;color:var(--dim)}
.setup h1{color:var(--gold);letter-spacing:.12em;font-size:20px}
@media (max-width:520px){.doors{gap:8px}.door{min-height:84px}.door .sub{display:none}.log{font-size:12px;min-height:5.2em}.bar{padding:12px 14px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<header class="bar">
  <img src="${LOGO_PATH}" alt="" width="26" height="26">
  <span><b>Road to $1M</b> secure entry</span>
  <span class="spacer"></span>
  ${setup ? '' : '<button type="button" class="restart" id="restart">Start over</button>'}
</header>
<main>
${setup ? `<section class="setup" role="status">
  <h1>THIS PAGE IS LOCKED</h1>
  <p>The owner hasn't set the door code yet, so every door stays shut. Check back soon.</p>
</section>` : `<div class="log" id="log" aria-live="polite"></div>
  <div class="status"><span class="round" id="round" aria-live="polite">ROUND 1/5</span><span class="pips" id="pips" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
  <div class="doors" id="doors" role="group" aria-label="Doors" aria-describedby="hint"></div>
  <p class="sr" id="hint">Pick one door each round. Arrow keys move between doors, Enter opens one.</p>
  <form id="doorForm" method="post" action="${DOOR_PATH}" hidden>
    <input type="hidden" name="code" id="codeField" value="">
    <input type="hidden" name="next" value="${escapeHtml(next)}">
  </form>
  <noscript><p class="setup">The doors need JavaScript to open.</p></noscript>`}
</main>
${setup ? '' : `<div class="verdict" id="verdict" role="alertdialog" aria-modal="true" aria-labelledby="verdictTitle" aria-describedby="verdictLine">
  <h1 id="verdictTitle"></h1>
  <p id="verdictLine"></p>
  <button type="button" id="again">Try again</button>
</div>
<script nonce="${nonce}">
(() => {
  const ROUNDS = ${ROUNDS};
  const LINES = ${JSON.stringify(DENIED_LINES)};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const doorsEl = $('doors'), logEl = $('log'), roundEl = $('round'), pips = [...$('pips').children];
  const verdict = $('verdict'), form = $('doorForm');
  let taps = [], busy = false, lastDoor = null, bootTimer = null;

  function rand() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
  function pick(list) { return list[Math.floor(rand() * list.length)]; }
  let lineIndex = Math.floor(rand() * LINES.length);
  const hex = () => '0x' + Math.floor(rand() * 256).toString(16).toUpperCase().padStart(2, '0');
  const port = () => ':' + pick(['22', '80', '443', '1337', '3000', '5432', '6379', '8080', '8443', '9000', '27017']);
  const glyph = () => pick(['\\u03bb', '\\u2206', '\\u03a9', '\\u00a7', '\\u2234', '\\u25b2', '\\u25c6', '\\u2318', '\\u03a3', '\\u221e', '\\u2302', '\\u03c8']);
  const node = () => '#' + Math.floor(rand() * 4096).toString(16).padStart(3, '0');
  const SUBS = ['ssh', 'tls', 'udp', 'tcp', 'rsa', 'sha', 'dns', 'ftp', 'vpn', 'api', 'tty', 'dev'];

  function labels(count) {
    const used = new Set(), out = [];
    while (out.length < count) {
      const tag = pick([hex, port, glyph, node])();
      if (used.has(tag)) continue;
      used.add(tag); out.push({ tag, sub: pick(SUBS) });
    }
    return out;
  }

  function addCursor() { const c = document.createElement('span'); c.className = 'cursor'; c.setAttribute('aria-hidden', 'true'); logEl.append(' ', c); }
  function typeLines(lines) {
    clearInterval(bootTimer);
    if (reduced) { logEl.textContent = lines.join('\\n'); addCursor(); return; }
    let line = 0, char = 0;
    logEl.textContent = '';
    bootTimer = setInterval(() => {
      if (line >= lines.length) { clearInterval(bootTimer); addCursor(); return; }
      char += 2;
      logEl.textContent = lines.slice(0, line).join('\\n') + (line ? '\\n' : '') + lines[line].slice(0, char);
      if (char >= lines[line].length) { line += 1; char = 0; }
    }, 18);
  }

  function renderRound() {
    const count = rand() < 0.5 ? 8 : 10;
    doorsEl.style.setProperty('--cols', count / 2);
    doorsEl.dataset.count = String(count);
    doorsEl.replaceChildren();
    labels(count).forEach((label, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'door';
      button.tabIndex = index === 0 ? 0 : -1;
      button.setAttribute('aria-label', 'Door ' + label.tag);
      const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = label.tag;
      const sub = document.createElement('span'); sub.className = 'sub'; sub.textContent = label.sub;
      button.append(tag, sub);
      button.addEventListener('click', () => choose(index + 1, button));
      doorsEl.append(button);
    });
    roundEl.textContent = 'ROUND ' + (taps.length + 1) + '/' + ROUNDS;
    pips.forEach((pip, i) => pip.classList.toggle('on', i < taps.length));
    doorsEl.classList.remove('out', 'busy');
    if (!reduced) { doorsEl.classList.remove('in'); void doorsEl.offsetWidth; doorsEl.classList.add('in'); }
  }

  function focusFirst() { const first = doorsEl.querySelector('.door'); if (first) first.focus(); }

  function choose(position, button) {
    if (busy) return;
    busy = true; lastDoor = button;
    taps.push(position);
    doorsEl.classList.add('busy');
    button.classList.add('zap');
    pips.forEach((pip, i) => pip.classList.toggle('on', i < taps.length));
    setTimeout(() => {
      if (taps.length < ROUNDS) {
        if (!reduced) doorsEl.classList.add('out');
        setTimeout(() => { busy = false; renderRound(); focusFirst(); }, reduced ? 0 : 180);
      } else {
        submit();
      }
    }, reduced ? 0 : 260);
  }

  async function submit() {
    roundEl.textContent = 'VERIFYING...';
    $('codeField').value = taps.join(',');
    let result;
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'x-road-door': '1' }, credentials: 'same-origin' });
      result = await response.json().catch(() => ({ ok: false }));
    } catch { result = { ok: false, offline: true }; }
    if (result.ok) granted(result.next || '/road-to-1m/');
    else denied(result);
  }

  function showVerdict(kind, title, line, buttonText) {
    verdict.className = 'verdict show ' + kind;
    $('verdictTitle').textContent = title;
    $('verdictLine').textContent = line;
    const again = $('again');
    again.hidden = !buttonText;
    if (buttonText) { again.textContent = buttonText; setTimeout(() => again.focus(), 30); }
  }

  function granted(next) {
    showVerdict('granted', 'ACCESS GRANTED', 'Welcome back. Opening the Road to $1M.', '');
    if (!reduced && lastDoor) {
      const rect = lastDoor.getBoundingClientRect();
      const blast = document.createElement('div');
      blast.className = 'blast';
      Object.assign(blast.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
      document.body.append(blast);
      lastDoor.classList.remove('zap');
      lastDoor.classList.add('open');
      requestAnimationFrame(() => requestAnimationFrame(() => blast.classList.add('go')));
    }
    setTimeout(() => location.replace(next), reduced ? 400 : 1300);
  }

  function denied(result) {
    let line;
    if (result.locked) line = 'Too many wrong tries. The doors are cooling off for about ' + (result.minutes || 15) + ' minutes.';
    else if (result.offline) line = 'No signal. Check your connection and try again.';
    else if (result.error === 'not-set-up') line = 'The owner has not set the door code yet.';
    else { line = LINES[lineIndex % LINES.length]; lineIndex += 1; }
    showVerdict('denied', 'ACCESS DENIED', line, 'Try again');
  }

  function restart() {
    taps = []; busy = false; lastDoor = null;
    verdict.className = 'verdict';
    typeLines(['> rebooting door matrix...', '> new hallway generated', '> round 1 of 5. pick a door.']);
    renderRound();
    focusFirst();
  }

  doorsEl.addEventListener('keydown', (event) => {
    const doors = [...doorsEl.querySelectorAll('.door')];
    const index = doors.indexOf(document.activeElement);
    if (index < 0) return;
    const cols = Number(doorsEl.dataset.count) / 2;
    const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols, Home: -index, End: doors.length - 1 - index };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const target = doors[Math.max(0, Math.min(doors.length - 1, index + moves[event.key]))];
    doors.forEach((door) => { door.tabIndex = door === target ? 0 : -1; });
    target.focus();
  });
  doorsEl.addEventListener('focusin', (event) => {
    if (!event.target.classList.contains('door')) return;
    doorsEl.querySelectorAll('.door').forEach((door) => { door.tabIndex = door === event.target ? 0 : -1; });
  });
  $('restart').addEventListener('click', restart);
  $('again').addEventListener('click', restart);
  form.addEventListener('submit', (event) => { event.preventDefault(); submit(); });

  renderRound();
  typeLines(['> handshake...', '> road-to-1m secure channel open', '> 5 rounds. pick the right door each round.', '> awaiting input']);
})();
</script>`}
</body>
</html>`;
}
