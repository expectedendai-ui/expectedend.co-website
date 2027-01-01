// Email programs only understand old-style tables with the styling written on each piece, so that's what this makes.
import { esc, isHex, mix, contrast } from '../kit.js';
export const LINKS = { email: ['Email', 'you@yourcompany.com'], phone: ['Phone', '+1 (305) 555-0100'], website: ['Website', 'yourcompany.com'], linkedin: ['LinkedIn', 'linkedin.com/in/you'], x: ['X', 'x.com/you'], facebook: ['Facebook', 'facebook.com/you'], instagram: ['Instagram', 'instagram.com/you'], youtube: ['YouTube', 'youtube.com/@you'] };
export const FONTS = { Arial: 'Arial,Helvetica,sans-serif', Verdana: 'Verdana,Geneva,sans-serif', Tahoma: 'Tahoma,Geneva,sans-serif', Trebuchet: "'Trebuchet MS',Helvetica,sans-serif", Georgia: 'Georgia,serif', Times: "'Times New Roman',Times,serif", Courier: "'Courier New',Courier,monospace" };
export const LAYOUTS = ['Side by side', 'Stacked', 'Color line', 'Plain', 'Logo first', 'Centered', 'Top band', 'Wide'];
export const href = (kind, v) => { v = (v || '').trim(); if (!v) return ''; if (kind === 'email') return /^\S+@\S+\.\S+$/.test(v) ? 'mailto:' + v : ''; if (kind === 'phone') return /^[\d+().\-\s]{5,}$/.test(v) ? 'tel:' + v.replace(/[^\d+]/g, '') : ''; if (/\s/.test(v)) return ''; try { const u = new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v); return u.hostname.includes('.') ? u.href : '' } catch { return '' } };
export const image = v => /^data:image\/(png|jpeg);base64,[a-z0-9+/=]+$/i.test(v || '') ? v : /^https:\/\//i.test((v || '').trim()) ? href('website', v) : '';
const T = (rows, st = '') => `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;${st}">${rows}</table>`;
const row = (h, st = '') => h ? `<tr><td style="padding:0;${st}">${h}</td></tr>` : '';
export function signature(d, icons) {
  const c = isHex(d.color) ? d.color : '#1f4e79', ink = '#1f2933', dim = '#56616d', font = FONTS[d.font] || FONTS.Arial, z = Math.min(18, Math.max(12, +d.size || 14)), base = `font-family:${font};font-size:${z}px;line-height:1.45;color:${ink};`, mid = d.layout === 'Centered';
  const pic = (src, w, alt, st = '', link) => { const u = image(src), im = u && `<img src="${esc(u)}" width="${w}" alt="${esc(alt)}" style="display:${mid ? 'inline-block' : 'block'};border:0;width:${w}px;height:auto;${st}">`, h = link && href('website', link); return h && im ? `<a href="${esc(h)}" style="text-decoration:none">${im}</a>` : im };
  const photo = pic(d.photo, +d.photoW || 84, d.name, `border-radius:${{ Round: '50%', Soft: '10px', Square: '0' }[d.shape] || '50%'};`), site = d.links.find(l => l.kind === 'website')?.value, logo = pic(d.logo, +d.logoW || 110, d.company || 'Logo', '', site);
  const nm = d.name && `<span style="font-size:${z + 5}px;font-weight:bold;color:${d.layout === 'Top band' ? '#ffffff' : c}">${esc(d.name)}${d.creds ? `, ${esc(d.creds)}` : ''}</span>${d.pronouns ? ` <span style="font-size:${z - 1}px;color:${d.layout === 'Top band' ? '#ffffff' : dim}">(${esc(d.pronouns)})</span>` : ''}`;
  const job = [d.title, d.dept].filter(Boolean).map(esc).join(', '), co = d.company && `<b>${esc(d.company)}</b>`;
  const good = d.links.map(l => ({ ...l, u: href(l.kind, l.value) })).filter(l => l.u), short = l => esc(l.text || (l.kind === 'email' || l.kind === 'phone' ? l.value : ['website'].includes(l.kind) ? l.value.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') : LINKS[l.kind][0]));
  const ico = l => `<td style="padding:0;background-color:${c};border-radius:4px;width:22px;height:22px" bgcolor="${c}"><a href="${esc(l.u)}" style="text-decoration:none"><img src="${esc(icons + l.kind)}.png" width="22" height="22" alt="${LINKS[l.kind][0]}" style="display:block;border:0;width:22px;height:22px"></a></td>`;
  const a = l => `<a href="${esc(l.u)}" style="color:${ink};text-decoration:none">${short(l)}</a>`;
  const talk = good.filter(l => ['email', 'phone', 'website'].includes(l.kind)), social = good.filter(l => !talk.includes(l)), center = mid ? 'margin:0 auto;' : '';
  const listed = d.look === 'Words only' ? good.map(l => row(a(l))).join('') : talk.map(l => `<tr>${ico(l)}<td style="padding:0 0 0 8px;${base}">${a(l)}</td></tr><tr><td colspan="2" style="padding:0;height:5px;font-size:0;line-height:0">&nbsp;</td></tr>`).join('');
  const strip = (ls) => ls.length ? T(`<tr>${ls.map(ico).join('<td style="padding:0;width:7px;font-size:0">&nbsp;</td>')}</tr>`, center) : '';
  const contact = d.look === 'Icons only' ? strip(good) : [listed && T(listed, center + base), d.look !== 'Words only' && strip(social)].filter(Boolean).join('');
  const who = [row(d.layout === 'Top band' ? '' : nm), row(job, `color:${dim};`), row(co)].join('');
  const links = row(contact, 'padding-top:8px;'), cell = (h, st = '') => h ? `<td valign="top" style="padding:0;${st}">${h}</td>` : '', me = T(who + links, base), nameOnly = T(who, base), line = `border-left:3px solid ${c};`;
  const core = {
    'Side by side': () => T(`<tr>${cell([photo, logo].filter(Boolean).map((p, i) => i ? `<div style="height:10px;font-size:0">&nbsp;</div>${p}` : p).join(''), 'padding-right:18px;')}${cell(me, photo || logo ? `border-left:1px solid #cfd6dd;padding-left:18px;` : '')}</tr>`),
    Stacked: () => T(row(photo, 'padding-bottom:10px;') + row(me) + row(logo, 'padding-top:12px;')),
    'Color line': () => T(`<tr>${cell(photo, 'padding-right:16px;')}${cell(me + (logo ? `<div style="height:10px;font-size:0">&nbsp;</div>${logo}` : ''), line + 'padding-left:16px;')}</tr>`),
    Plain: () => T([nm, [job, co].filter(Boolean).join(' | '), good.map(a).join(' | ')].filter(Boolean).map(h => row(h)).join(''), base),
    'Logo first': () => T(row(logo, `padding-bottom:12px;border-bottom:2px solid ${c};`) + `<tr><td style="padding:12px 0 0">${T(`<tr>${cell(photo, 'padding-right:16px;')}${cell(me)}</tr>`)}</td></tr>`),
    Centered: () => T(row(photo, 'padding-bottom:10px;text-align:center;') + row(T(who + links, base + 'margin:0 auto;text-align:center;')) + row(logo, 'padding-top:12px;text-align:center;'), 'text-align:center;'),
    'Top band': () => T(row(nm || '&nbsp;', `${base}background-color:${contrast(c, '#ffffff') < 3 ? mix(c, '#000000', .45) : c};padding:10px 16px;`) + `<tr><td style="padding:12px 16px;border:1px solid #d5dbe1;border-top:0">${T(`<tr>${cell(photo, 'padding-right:16px;')}${cell(me)}${cell(logo, 'padding-left:22px;')}</tr>`)}</td></tr>`),
    Wide: () => T(`<tr>${cell(photo, 'padding-right:16px;')}${cell(nameOnly, 'padding-right:22px;')}${cell(contact, `border-left:1px solid #cfd6dd;padding-left:22px;`)}${cell(logo, 'padding-left:22px;')}</tr>`)
  }[d.layout] ?? (() => T(row(me)));
  const btn = d.buttons.map(b => ({ t: (b.text || '').trim(), u: href('website', b.url) })).filter(b => b.t && b.u).map(b => `<td style="padding:9px 16px;background-color:${c};border-radius:6px" bgcolor="${c}"><a href="${esc(b.u)}" style="font-family:${font};font-size:${z}px;font-weight:bold;color:${contrast(c, '#ffffff') < 3 ? '#111111' : '#ffffff'};text-decoration:none">${esc(b.t)}</a></td>`).join('<td style="width:8px;font-size:0">&nbsp;</td>');
  const note = (d.note || '').trim();
  return T(row(core()) + row(btn && T(`<tr>${btn}</tr>`, center), 'padding-top:14px;') + row(pic(d.banner, 420, d.bannerAlt || 'Banner', 'max-width:100%;', d.bannerUrl), 'padding-top:14px;') + row(note && esc(note).replace(/&#10;/g, '<br>').replace(/\n/g, '<br>'), `padding-top:14px;max-width:520px;font-family:${font};font-size:11px;line-height:1.4;color:#6b7680;`), base);
}
