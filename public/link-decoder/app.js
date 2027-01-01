const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]; let post = null;
const mb = b => !b ? '' : b >= 1e9 ? (b / 1e9).toFixed(2) + ' GB' : b >= 1e6 ? Math.round(b / 1e6) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const clock = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), z = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${z}` : `${m}:${z}`; };
const day = d => /^\d{8}$/.test(d) ? new Date(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6)).toLocaleDateString('en-US', { dateStyle: 'long' }) : '';
const picked = box => $(`${box} [aria-pressed=true]`)?.dataset.v, press = (box, v) => $$(`${box} button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
const say = (el, text, no) => { el.textContent = text; el.className = 'say' + (no ? ' no' : ''); };
async function ask(path, body) { let r, d; try { r = await fetch('api/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }); d = await r.json(); } catch { throw Error('The engine is not answering.'); } if (r.status === 401) location.reload(); if (!r.ok) throw Error(d.error || 'It did not work.'); return d; }

for (const box of ['#mode', '#kind', '#audio', '#cover', '#subs', '#all', '#sizes']) $(box).onclick = e => { const b = e.target.closest('button'); if (b) { press(box, b.dataset.v); show(); } };
function show() {
  $('#one').hidden = picked('#mode') !== 'one'; $('#many').hidden = !$('#one').hidden; if (!post) return; const kind = picked('#kind'); $$('[data-k]').forEach(d => d.hidden = d.dataset.k !== kind);
  const moving = kind === 'Video' || kind === 'Audio', cut = !!($('#from').value.trim() || $('#to').value.trim()); $('#cut').hidden = !moving || !post.duration; $('#sponrow').hidden = !moving || !post.sponsor; $('#spon').disabled = cut; $('#sponhint').textContent = cut ? "Off while you're taking only a piece." : 'Works when viewers have marked them on YouTube.';
  const s = post.sizes.find(x => x.res === +picked('#sizes')); $('#hint').textContent = !s ? '' : s.plays ? 'Plays on everything.' : s.res > 1080 ? 'Sharper, but a newer format. Some phones and editors may not open it.' : ''; $('#calmrow').hidden = !s || s.fps <= 30; $('#add').hidden = kind === 'Words' && !post.subs.length;
}
$('#from').oninput = $('#to').oninput = show;

$('#look').onsubmit = async e => {
  e.preventDefault(); const url = $('#url').value.trim(), b = $('#look button'); if (!url) return say($('#say'), 'Paste a link first.', true); b.disabled = true; $('#found').hidden = true; say($('#say'), 'Looking. This can take a few seconds.');
  try {
    post = await ask('look', { url }); say($('#say'), post.many > 1 ? `This link holds ${post.many} things. I take the first one.` : ''); $('#title').textContent = post.title; $('#who').textContent = [post.creator, post.site, day(post.date), post.duration && clock(post.duration)].filter(Boolean).join(', ');
    const top = post.sizes[0]; $('#best').textContent = top ? `Best: ${top.res}p${top.fps ? ` at ${top.fps} frames a second` : ''}${top.kbps ? `, ${(top.kbps / 1000).toFixed(1)} Mbps` : ''}` : ''; $('#thumb').hidden = !post.thumb; if (post.thumb) $('#thumb').src = `api/look/${post.id}/thumb`; $('#thumb').onerror = () => $('#thumb').hidden = true;
    $('#sizes').replaceChildren(...post.sizes.map(s => { const x = document.createElement('button'), m = document.createElement('span'); x.dataset.v = s.res; x.textContent = `${s.res === 2160 ? '4K' : s.res === 4320 ? '8K' : s.res + 'p'}`; m.textContent = [s.fps > 30 && `${s.fps} fps`, s.bytes && `about ${mb(s.bytes)}`].filter(Boolean).join(', '); x.append(m); return x; }));
    press('#sizes', String((post.sizes.find(s => s.res <= 1080) || post.sizes[0] || {}).res)); $('#sound').textContent = post.sound?.kbps ? `The original sound is ${post.sound.kbps} kbps. A bigger file will not sound better.` : ''; $('#cap').textContent = [post.title, [post.creator, day(post.date)].filter(Boolean).join(', '), post.caption].filter(Boolean).join('\n\n');
    $('#lang').replaceChildren(...post.subs.map(s => new Option(s.name, s.k))); $('#lang').hidden = post.subs.length < 2; $('#subrow').hidden = !post.subs.length; $('#nosubs').hidden = !!post.subs.length; $('#from').value = $('#to').value = ''; $('#to').placeholder = clock(post.duration || 0);
    const has = { Video: post.sizes.length, Audio: post.sound || post.sizes.length, Cover: post.thumb, Words: true }; $$('#kind button').forEach(x => x.hidden = !has[x.dataset.v]); press('#kind', Object.keys(has).find(k => has[k])); $('#found').hidden = false; show();
  } catch (err) { say($('#say'), err.message, true); } b.disabled = false;
};
$('#url').onpaste = () => setTimeout(() => $('#look').requestSubmit());
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#cap').textContent); $('#copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#cap')); $('#copy').textContent = 'Press Command C'; } setTimeout(() => $('#copy').textContent = 'Copy text', 1800); };
$('#add').onclick = async () => { const kind = picked('#kind'), moving = kind === 'Video' || kind === 'Audio'; try { await ask('jobs', { items: [{ url: post.url, title: post.title, kind, format: { Video: 'mp4', Audio: picked('#audio'), Cover: picked('#cover'), Words: picked('#subs') }[kind], res: kind === 'Video' ? +picked('#sizes') || null : null, calm: $('#calm').checked, lang: $('#lang').value, sponsor: moving && post.sponsor && $('#spon').checked, from: moving ? $('#from').value : '', to: moving ? $('#to').value : '' }] }); say($('#say'), ''); } catch (e) { say($('#say'), e.message, true); } };
$('#addall').onclick = async () => { const f = picked('#all'), urls = [...new Set($('#urls').value.split(/\s+/).filter(Boolean))]; if (!urls.length) return say($('#saymany'), 'Paste at least one link.', true); $('#addall').disabled = true; try { await ask('jobs', { items: urls.map(url => ({ url, kind: f === 'mp4' ? 'Video' : 'Audio', format: f, res: f === 'mp4' ? 1080 : null })) }); $('#urls').value = ''; say($('#saymany'), `${urls.length} added.`); } catch (e) { say($('#saymany'), e.message, true); } $('#addall').disabled = false; };

const cards = new Map(), act = (id, what) => ask(`jobs/${id}/${what}`).catch(e => say($('#say'), e.message, true));
function draw(list) {
  const here = new Set(list.map(j => j.id)); for (const [id, c] of cards) if (!here.has(id)) { c.el.remove(); cards.delete(id); }
  for (const j of list) {
    let c = cards.get(j.id); if (!c) { const el = document.createElement('div'); el.innerHTML = '<div class="line"><strong></strong><span class="tag"></span></div><progress max="100"></progress><div class="line"><em></em><a class="soft save" download>Save</a><button class="soft"></button></div>'; c = { el, name: el.querySelector('strong'), tag: el.querySelector('.tag'), bar: el.querySelector('progress'), note: el.querySelector('em'), save: el.querySelector('a'), btn: el.querySelector('button') }; c.save.href = `api/jobs/${j.id}/file`; c.btn.onclick = () => act(j.id, c.btn.dataset.do); cards.set(j.id, c); $('#q').prepend(el); }
    const live = j.state === 'active', canceled = j.why === 'You canceled it'; c.el.className = 'task ' + j.state; c.name.textContent = c.name.title = j.title; c.tag.textContent = { active: 'Downloading', queued: 'Waiting', done: 'Done', failed: canceled ? 'Canceled' : 'Failed' }[j.state]; c.bar.setAttribute('aria-label', j.title);
    if (live && (j.pct == null || j.step)) c.bar.removeAttribute('value'); else c.bar.value = j.pct || 0;
    c.note.textContent = j.state === 'done' ? `${j.label}, ${mb(j.size)}` : j.state === 'failed' ? [canceled ? '' : j.why, j.label].filter(Boolean).join(' ') : live ? j.step || [j.pct != null && `${Math.round(j.pct)}%${j.total ? ` of ${mb(j.total)}` : ''}`, j.speed && `${mb(j.speed)} a second`, j.eta && `${clock(j.eta)} left`].filter(Boolean).join(', ') : j.label;
    c.save.hidden = j.state !== 'done'; const [d, t] = { active: ['cancel', 'Cancel'], queued: ['cancel', 'Cancel'], done: ['remove', 'Remove'], failed: ['retry', 'Retry'] }[j.state]; c.btn.dataset.do = d; c.btn.textContent = t;
  }
  const n = s => list.filter(j => j.state === s).length; $('#none').hidden = !!list.length; $('#zip').hidden = n('done') < 2; $('#clear').hidden = !(n('done') + n('failed')); $('#engine').className = ''; $('#engine').textContent = n('active') + n('queued') ? `${n('active')} downloading${n('queued') ? `, ${n('queued')} waiting` : ''}` : 'Ready';
}
$('#info').onclick = () => $('#guide').showModal(); $('#shut').onclick = () => $('#guide').close(); $('#guide').onclick = e => { if (e.target === $('#guide')) $('#guide').close(); };
$('#clear').onclick = () => ask('clear').catch(() => {});
(function listen() { const ear = new EventSource('api/live'); ear.onmessage = e => draw(JSON.parse(e.data)); ear.onerror = () => { $('#engine').className = 'off'; $('#engine').textContent = 'The engine is asleep'; if (ear.readyState === 2) setTimeout(async () => { const r = await fetch('./').catch(() => null); if (r?.status === 401) location.reload(); else listen(); }, 5000); }; })();
show();
