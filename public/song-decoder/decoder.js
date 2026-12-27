// Song Decoder: reads pasted lyrics in the browser. No AI, nothing is sent anywhere.
// shortcut: it counts words, so it misses sarcasm, story and slang it doesn't know; upgrade when an AI sits behind it.
const words = s => s.split(' ');
export const THEMES = [
  { id: 'faith', name: 'Faith and praise', good: true, words: words('god jesus lord christ holy hallelujah amen pray prayer prayed praying praise worship heaven bless blessed blessing blessings grace mercy faith gospel spirit savior scripture') },
  { id: 'hope', name: 'Hope and courage', good: true, words: words('hope hopeful rise rising overcome overcame strong stronger strength brave courage believe believing free freedom heal healed healing healer grow growing light victory restore restored') },
  { id: 'peace', name: 'Peace and joy', good: true, words: words('peace peaceful calm rest joy joyful smile smiling laugh laughing thankful grateful thanks beautiful gentle kind kindness') },
  { id: 'love', name: 'Care and forgiveness', good: true, words: words('forgive forgiven forgiveness faithful promise honor respect protect together family patient trust truth') },
  { id: 'pride', name: 'Bragging', words: words('haters hater flex flexing flexin boss famous king') },
  { id: 'money', name: 'Money and status', words: words('money cash bands racks bag rich millions million dollar dollars diamonds diamond gucci louis prada chanel rolex ice drip designer') },
  { id: 'using', name: 'Talking down to people', mask: true, words: words('bitch bitches hoe hoes thot thots slut whore trick tricks') },
  { id: 'lust', name: 'Bodies as a game', words: words('sexy naked strip stripper twerk freak freaky booty ass sex') },
  { id: 'revenge', name: 'Violence and revenge', words: words('kill killing killed murder gun guns glock shoot shooting shot shots bullet bullets blood revenge hate hated enemy enemies opps opp destroy') },
  { id: 'despair', name: 'Hopelessness', words: words('worthless hopeless broken alone lonely empty numb die dying dead death cry crying pain hurt hurts hurting useless failure suicide misery miserable') },
  { id: 'escape', name: 'Getting numb', words: words('drunk wasted faded stoned weed blunt lean codeine percs perc xans xan pills pill molly cocaine henny liquor vodka tequila whiskey') },
  { id: 'fear', name: 'Fear and worry', words: words('afraid scared fear fears paranoid anxious anxiety panic nightmare nightmares demon demons') },
];
const LOOKUP = new Map(THEMES.flatMap(t => t.words.map(w => [w, t])));
const NOT = new Set(words("not no never dont doesnt didnt wont cant aint isnt without nothing"));

const clean = s => s.toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();

export function decode(lyrics) {
  const lines = lyrics.split(/\r?\n/).map(s => s.trim())
    .filter(s => s && !/^[[(](intro|verse|chorus|hook|bridge|outro|pre|post|refrain|interlude|repeat)\b.*[\])]$/i.test(s));
  const counts = new Map(), found = new Map();
  let good = 0, heavy = 0, total = 0;
  for (const raw of lines) {
    const key = clean(raw);
    if (!key) continue;
    const c = counts.get(key) || { text: raw, n: 0 };
    c.n++; counts.set(key, c);
    const toks = key.split(' ');
    total += toks.length;
    toks.forEach((w, i) => {
      const t = LOOKUP.get(w);
      // "never afraid" is not fear: a no-word just before it cancels the hit
      if (!t || NOT.has(toks[i - 1]) || NOT.has(toks[i - 2])) return;
      t.good ? good++ : heavy++;
      const f = found.get(t.id) || { theme: t, n: 0, words: new Set() };
      f.n++; f.words.add(t.mask ? w[0] + '\u2022'.repeat(w.length - 1) : w); found.set(t.id, f);
    });
  }
  const sung = [...counts.values()].reduce((a, c) => a + c.n, 0);
  const repeat = sung ? 1 - counts.size / sung : 0;
  const hits = good + heavy;
  const enough = total >= 20 && hits >= 3;
  // Repeating turns up whatever the words already say, good or heavy.
  const lean = hits ? (heavy - good) / hits : 0;
  const score = enough ? Math.min(10, Math.max(1, Math.round(5.5 + lean * Math.min(1, hits / 8) * (3 + 1.5 * repeat)))) : null;
  return {
    enough, score, repeat, total, good, heavy,
    verdict: !enough ? 'unsure' : score <= 4 ? 'heals' : score <= 7 ? 'mixed' : 'trance',
    mantras: [...counts.values()].filter(c => c.n > 1).sort((a, b) => b.n - a.n).slice(0, 3),
    themes: [...found.values()].sort((a, b) => b.n - a.n).map(f => ({ name: f.theme.name, good: !!f.theme.good, n: f.n, words: [...f.words].slice(0, 6) })),
  };
}
