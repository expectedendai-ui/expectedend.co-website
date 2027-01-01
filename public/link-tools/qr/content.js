// What goes inside each kind of code. [key, label, kind, options]; a * at the end of a label means it's needed.
const web = u => /^[a-z][a-z0-9+.-]*:/i.test(u = (u || '').trim()) ? u : u && 'https://' + u;
const tel = p => (p || '').replace(/[^\d+*#,]/g, '');
const ve = s => (s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const me = s => (s || '').replace(/([\\;:,"])/g, '\\$1');
const q = o => { const s = Object.entries(o).filter(([, v]) => v).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&'); return s && '?' + s };
const when = s => (s || '').replace(/[-:]/g, '') + (s ? '00' : '');
const lines = a => a.filter(Boolean).join('\r\n');
const one = (k, l, ph) => [[k, l + '*', 'text', ph]];
const addr = [['street', 'Street'], ['zip', 'Zip code'], ['city', 'City'], ['state', 'State'], ['country', 'Country']];
export const TYPES = {
  Link: { f: one('url', 'Your link', 'yourwebsite.com'), go: v => web(v.url) },
  Text: { f: [['text', 'Your text*', 'area']], go: v => v.text },
  Email: { f: [['to', 'Email address*', 'email'], ['subject', 'Subject'], ['body', 'Message', 'area']], go: v => 'mailto:' + v.to.trim() + q({ subject: v.subject, body: v.body }) },
  Phone: { f: [['tel', 'Phone number*', 'tel']], go: v => 'tel:' + tel(v.tel) },
  SMS: { f: [['tel', 'Phone number*', 'tel'], ['body', 'Message', 'area']], go: v => `SMSTO:${tel(v.tel)}:${v.body || ''}` },
  vCard: {
    f: [['ver', 'Version', 'pick', ['3.0', '2.1']], ['first', 'First name*'], ['last', 'Last name'], ['org', 'Company'], ['title', 'Job title'], ['work', 'Work phone', 'tel'], ['home', 'Home phone', 'tel'], ['cell', 'Mobile phone', 'tel'], ['fax', 'Work fax', 'tel'], ['hfax', 'Home fax', 'tel'], ['email', 'Email', 'email'], ['url', 'Website'], ...addr],
    go: v => { const t = v.ver === '2.1' ? k => ';' + k.replace(',', ';') : k => ';TYPE=' + k; return lines(['BEGIN:VCARD', 'VERSION:' + (v.ver || '3.0'), `N:${ve(v.last)};${ve(v.first)};;;`, `FN:${ve([v.first, v.last].filter(Boolean).join(' '))}`, v.org && 'ORG:' + ve(v.org), v.title && 'TITLE:' + ve(v.title), ...[['work', 'WORK,VOICE'], ['home', 'HOME,VOICE'], ['cell', 'CELL'], ['fax', 'WORK,FAX'], ['hfax', 'HOME,FAX']].map(([k, n]) => v[k] && `TEL${t(n)}:${tel(v[k])}`), v.email && 'EMAIL:' + v.email.trim(), v.url && 'URL:' + web(v.url), (v.street || v.city || v.zip || v.state || v.country) && `ADR${t('WORK')}:;;${[v.street, v.city, v.state, v.zip, v.country].map(ve).join(';')}`, 'END:VCARD']) }
  },
  MeCard: {
    f: [['first', 'First name*'], ['last', 'Last name'], ['nick', 'Nickname'], ['p1', 'Phone 1', 'tel'], ['p2', 'Phone 2', 'tel'], ['p3', 'Phone 3', 'tel'], ['email', 'Email', 'email'], ['url', 'Website'], ['bday', 'Birthday', 'date'], ...addr, ['note', 'Notes', 'area']],
    go: v => 'MECARD:' + [`N:${[v.last, v.first].filter(Boolean).map(me).join(',')}`, v.nick && 'NICKNAME:' + me(v.nick), ...[v.p1, v.p2, v.p3].map(p => p && 'TEL:' + tel(p)), v.email && 'EMAIL:' + me(v.email), v.url && 'URL:' + me(web(v.url)), v.bday && 'BDAY:' + v.bday.replace(/-/g, ''), [v.street, v.city, v.state, v.zip, v.country].some(Boolean) && 'ADR:' + ['', '', v.street, v.city, v.state, v.zip, v.country].map(me).join(','), v.note && 'NOTE:' + me(v.note)].filter(Boolean).join(';') + ';;'
  },
  Location: { map: true, f: [['lat', 'Latitude*', 'text', '25.7617'], ['lon', 'Longitude*', 'text', '-80.1918']], bad: v => !(Math.abs(+v.lat) <= 90 && Math.abs(+v.lon) <= 180) && 'Latitude goes from -90 to 90 and longitude from -180 to 180.', go: v => `https://maps.google.com/?q=${+v.lat},${+v.lon}` },
  Facebook: { f: [['how', 'What should it do?', 'pick', ['Open my page', 'Share my link']], ['url', 'Facebook page or link to share*', 'text', 'facebook.com/yourpage']], go: v => v.how === 'Share my link' ? 'https://www.facebook.com/sharer/sharer.php' + q({ u: web(v.url) }) : web(v.url) },
  X: { f: [['how', 'What should it do?', 'pick', ['Open my profile', 'Write a post']], ['x', 'Profile link, or the words of the post*', 'area']], go: v => v.how === 'Write a post' ? 'https://twitter.com/intent/tweet' + q({ text: v.x }) : web(v.x) },
  YouTube: { f: one('url', 'Video or channel link', 'youtube.com/@yourchannel'), go: v => web(v.url) },
  WiFi: { f: [['ssid', 'Network name*'], ['enc', 'Security', 'pick', ['WPA/WPA2', 'WEP', 'No password']], ['pass', 'Password'], ['hide', 'This network is hidden', 'check']], bad: v => v.enc !== 'No password' && !v.pass && 'Add the WiFi password, or pick No password.', go: v => { const open = v.enc === 'No password'; return `WIFI:T:${open ? 'nopass' : v.enc === 'WEP' ? 'WEP' : 'WPA'};S:${me(v.ssid)};${open ? '' : `P:${me(v.pass)};`}${v.hide ? 'H:true;' : ''};` } },
  Event: { f: [['title', 'Event name*'], ['place', 'Place'], ['from', 'Starts*', 'datetime-local'], ['to', 'Ends*', 'datetime-local']], bad: v => v.to < v.from && 'The end is before the start.', go: v => lines(['BEGIN:VEVENT', 'SUMMARY:' + ve(v.title), v.place && 'LOCATION:' + ve(v.place), 'DTSTART:' + when(v.from), 'DTEND:' + when(v.to), 'END:VEVENT']) },
  Crypto: { f: [['coin', 'Coin', 'pick', ['Bitcoin', 'Bitcoin Cash', 'Ethereum', 'Litecoin', 'Dash']], ['addr', 'Wallet address*'], ['amt', 'Amount']], bad: v => v.amt && !(+v.amt > 0) && 'The amount should be a number, like 0.05.', go: v => { const c = (v.coin || 'Bitcoin').toLowerCase().replace(' ', ''), a = v.addr.trim().replace(/^[a-z]+:/i, ''); return `${c}:${a}` + (v.amt ? c === 'ethereum' ? `?value=${+v.amt}e18` : `?amount=${v.amt.trim()}` : '') } }
};
export const need = t => TYPES[t].f.filter(([, l]) => l.endsWith('*')).map(([k]) => k);
export function content(t, v) {
  const d = Object.fromEntries(TYPES[t].f.map(([k, , kind, o]) => [k, v[k] ?? (kind === 'pick' ? o[0] : '')]));
  if (need(t).some(k => !String(d[k]).trim())) return { missing: true };
  const bad = TYPES[t].bad?.(d); return bad ? { bad } : { text: TYPES[t].go(d) };
}
