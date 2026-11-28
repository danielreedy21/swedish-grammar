// Preposition model for the Prepositioner section.
//
// An item is a sentence with one gap, written 'Jag tänker ofta [på] dig.' ('[på/över]' lists accepted
// alternatives, the first is canonical). Each item lists its wrong options explicitly (`w`) – random
// prepositions are too often *also* correct Swedish with another meaning – and may name an English
// "trap": the word-for-word translation learners reach for (`t` + the English word `te`).

// P('Jag tänker ofta [på] dig.', 'I often think about you.', { w, t, te, c, r, wn })
//   w  wrong options (vetted: wrong in this sentence with this meaning)
//   t  the English-interference option (also a wrong option), te = the English word behind it
//   c  collocation + gloss for verb/adjective items, e.g. 'tänka på = think about'
//   r  key of a shared rule text in the section's RULES (the section attaches it as `rule`)
//   wn notes for specific wrong options, e.g. { i: 'i en vecka = for a week' }
export function P(s, en, extra = {}) {
  const m = s.match(/^(.*)\[([^\]]+)\](.*)$/);
  if (!m) throw new Error(`Item needs one [gap]: ${s}`);
  const answers = m[2].split('/').map((a) => a.trim());
  const wrong = [...new Set([...(extra.t ? [extra.t] : []), ...(extra.w ?? [])])];
  return { ...extra, s, en, before: m[1], after: m[3], answers, wrong };
}

export const normPrep = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');
export const isCorrectPrep = (item, answer) => item.answers.some((a) => normPrep(a) === normPrep(answer));
export const canonicalPrep = (item) => item.answers[0];

// Sentence with the gap filled; capitalised if the gap starts the sentence.
export function filled(item, answer = canonicalPrep(item)) {
  const text = item.before + answer + item.after;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// The collocation part before '=' ("tänka på"), used by the matching exercise.
export function collocation(item) {
  if (!item.c) return null;
  const phrase = item.c.split('=')[0].trim();
  const prep = canonicalPrep(item);
  if (!phrase.endsWith(' ' + prep)) return null;
  return { stem: phrase.slice(0, -prep.length).trim(), prep, gloss: item.c.split('=')[1]?.trim() ?? '' };
}

export function explain(item, answer) {
  const out = [];
  if (answer != null && !isCorrectPrep(item, answer)) {
    const a = normPrep(answer);
    if (item.t && a === normPrep(item.t)) {
      out.push(`Engelskans «${item.te}» lockar till «${item.t}» – men på svenska heter det «${canonicalPrep(item)}» här.`);
    }
    if (item.wn?.[a]) out.push(item.wn[a]);
    if (!out.length) out.push(`«${answer.trim()}» passar inte här – det heter «${canonicalPrep(item)}».`);
  }
  if (item.c) out.push(item.c);
  if (item.rule) out.push(item.rule);
  if (item.answers.length > 1) out.push(`Både ${item.answers.map((x) => `«${x}»`).join(' och ')} går bra här.`);
  return out;
}
