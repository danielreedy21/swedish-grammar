// Sentence model based on the Swedish positional scheme (satsschema).
//
// Every exercise item is stored as one or more clauses, each clause as a map
// from scheme field -> list of tiles. From that single source we can build the
// correct sentence, the tiles for building exercises, the scheme table shown as
// feedback, and the typical learner errors (missing inversion, V2 in
// subordinate clauses, ...) used for judgement and multiple-choice exercises.

// Main clause: F v s o a V O A   (o = unstressed pronoun object that has shifted)
export const MAIN_FIELDS = ['F', 'v', 's', 'o', 'a', 'V', 'O', 'A'];
// Subordinate clause: k s a v V O A   (BIFF: adverb before finite verb)
export const SUB_FIELDS = ['k', 's', 'a', 'v', 'V', 'O', 'A'];

export const FIELD_INFO = {
  F: { name: 'Fundament', en: 'first position' },
  v: { name: 'Finit verb', en: 'finite verb' },
  s: { name: 'Subjekt', en: 'subject' },
  o: { name: 'Pronomenobjekt', en: 'shifted pronoun' },
  a: { name: 'Satsadverbial', en: 'sentence adverb' },
  V: { name: 'Infinit verb', en: 'non-finite verb' },
  O: { name: 'Objekt/predikativ', en: 'object / complement' },
  A: { name: 'Adverbial', en: 'manner, place, time' },
  k: { name: 'Bisatsinledare', en: 'subordinator' },
};

export function defaultOrder(clause) {
  return clause.type === 'main' ? MAIN_FIELDS : SUB_FIELDS;
}

// "M: F=igår | v=läste | s=jag | a=inte | O=boken"  ('+' splits a field into several tiles)
export function parseClause(src) {
  const m = src.match(/^\s*([MS])\s*:\s*(.*)$/);
  if (!m) throw new Error(`Bad clause: ${src}`);
  const type = m[1] === 'M' ? 'main' : 'sub';
  const allowed = type === 'main' ? MAIN_FIELDS : SUB_FIELDS;
  const parts = {};
  for (const seg of m[2].split('|')) {
    const s = seg.trim();
    if (!s) continue;
    const eq = s.indexOf('=');
    if (eq < 0) throw new Error(`Bad segment "${s}" in: ${src}`);
    const key = s.slice(0, eq).trim();
    if (!allowed.includes(key)) throw new Error(`Field "${key}" not allowed in ${type} clause: ${src}`);
    parts[key] = s.slice(eq + 1).split('+').map((t) => t.trim()).filter(Boolean);
  }
  return { type, parts };
}

export function parseItem(raw, topic, id) {
  return {
    ...raw,
    id,
    topic,
    punct: raw.p ?? '.',
    clauses: raw.c.map(parseClause),
    alt: raw.alt ?? [],
  };
}

export const has = (clause, field) => (clause.parts[field]?.length ?? 0) > 0;

// A main clause whose fundament is a preceding subordinate clause.
export const precededBySub = (item, ci) =>
  ci > 0 && item.clauses[ci].type === 'main' && item.clauses[ci - 1].type === 'sub' && !has(item.clauses[ci], 'F');

export function clauseTokens(clause, ci, order = defaultOrder(clause)) {
  const out = [];
  for (const field of order) for (const text of clause.parts[field] ?? []) out.push({ text, clause: ci, field });
  return out;
}

export function itemTokens(item, orders = []) {
  return item.clauses.flatMap((c, ci) => clauseTokens(c, ci, orders[ci]));
}

export const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Joins token texts into a sentence; `clauseOf[i]` tells which clause token i belongs to.
export function joinTokens(item, toks) {
  let s = '';
  toks.forEach((t, i) => {
    if (i > 0) {
      const prev = toks[i - 1];
      const comma = prev.clause !== t.clause && item.clauses[prev.clause].type === 'sub' && item.clauses[t.clause].type === 'main';
      s += comma ? ', ' : ' ';
    }
    s += t.text;
  });
  return capitalize(s) + item.punct;
}

export function sentenceText(item, orders = []) {
  return joinTokens(item, itemTokens(item, orders));
}

export const norm = (s) => s.toLowerCase().replace(/[.,?!]/g, ' ').replace(/\s+/g, ' ').trim();

export function correctForms(item) {
  return [sentenceText(item), ...item.alt];
}

// ---------------------------------------------------------------------------
// Typical learner errors. Each mutation reorders one clause.

const main = (c) => c.type === 'main';
const sub = (c) => c.type === 'sub';

export const MUTATIONS = [
  {
    id: 'noInversion',
    applies: (item, ci) => {
      const c = item.clauses[ci];
      return main(c) && has(c, 's') && has(c, 'v') && (has(c, 'F') || precededBySub(item, ci));
    },
    order: ['F', 's', 'v', 'o', 'a', 'V', 'O', 'A'],
    why: (item, ci) =>
      precededBySub(item, ci)
        ? 'Bisatsen står först och är fundamentet – då kommer det finita verbet direkt efter kommat och subjektet efter verbet. (The fronted clause fills position 1, so the verb comes next, then the subject.)'
        : 'Något annat än subjektet står först, så det blir omvänd ordföljd: verbet stannar på plats 2 och subjektet flyttar efter verbet. (Something other than the subject is first → verb second, subject after it.)',
  },
  {
    id: 'adverbBeforeVerbMain',
    applies: (item, ci) => {
      const c = item.clauses[ci];
      return main(c) && has(c, 'F') && has(c, 'a') && has(c, 'v') && !has(c, 's');
    },
    order: ['F', 'a', 'v', 's', 'o', 'V', 'O', 'A'],
    why: () =>
      'I en huvudsats står satsadverbialet (inte, aldrig, alltid …) efter det finita verbet. (In a main clause the sentence adverb comes after the finite verb.)',
  },
  {
    id: 'v2InSub',
    applies: (item, ci) => {
      const c = item.clauses[ci];
      return sub(c) && has(c, 'a') && has(c, 'v');
    },
    order: ['k', 's', 'v', 'a', 'V', 'O', 'A'],
    why: () =>
      'BIFF: i en bisats står satsadverbialet före det finita verbet. (In a subordinate clause the adverb goes before the finite verb: …att han inte är…)',
  },
  {
    id: 'inversionInSub',
    applies: (item, ci) => {
      const c = item.clauses[ci];
      return sub(c) && has(c, 's') && has(c, 'v');
    },
    order: ['k', 'v', 's', 'a', 'V', 'O', 'A'],
    why: () =>
      'Ingen omvänd ordföljd i bisatser – även indirekta frågor har ordningen inledare + subjekt + verb. (No inversion in subordinate clauses, including indirect questions: …var han bor.)',
  },
  {
    id: 'noObjectShift',
    applies: (item, ci) => {
      const c = item.clauses[ci];
      return main(c) && has(c, 'o') && has(c, 'a') && !has(c, 'V');
    },
    order: ['F', 'v', 's', 'a', 'o', 'V', 'O', 'A'],
    why: () =>
      'Ett obetonat pronomen som objekt flyttar fram före satsadverbialet när det bara finns ett verb (Jag känner honom inte). (An unstressed object pronoun moves in front of inte when there is only one verb.)',
  },
  {
    id: 'nounShifted',
    applies: (item, ci) => {
      const c = item.clauses[ci];
      return main(c) && has(c, 'O') && has(c, 'a') && !has(c, 'o') && !has(c, 'V');
    },
    order: ['F', 'v', 's', 'o', 'O', 'a', 'V', 'A'],
    why: () =>
      'Bara obetonade pronomen flyttar fram före satsadverbialet – substantiv och andra objekt står efter det (Jag känner inte Anna). (Only pronouns shift; nouns stay after the adverb.)',
  },
];

// All distinct wrong sentences produced by one mutation, or by two mutations in different clauses.
export function errorVariants(item) {
  const correct = new Set(correctForms(item).map(norm));
  const perClause = item.clauses.map((_, ci) => MUTATIONS.filter((m) => m.applies(item, ci)).map((m) => ({ ci, m })));
  const combos = perClause.flat().map((x) => [x]);
  for (let i = 0; i < perClause.length; i++)
    for (let j = i + 1; j < perClause.length; j++)
      for (const a of perClause[i]) for (const b of perClause[j]) combos.push([a, b]);

  const seen = new Map();
  for (const combo of combos) {
    const orders = item.clauses.map(defaultOrder);
    combo.forEach(({ ci, m }) => (orders[ci] = m.order));
    const text = sentenceText(item, orders);
    const key = norm(text);
    if (correct.has(key) || seen.has(key)) continue;
    seen.set(key, { text, whys: combo.map(({ ci, m }) => m.why(item, ci)) });
  }
  return [...seen.values()];
}

// Classifies a learner's answer: correct, a known error pattern, or unknown.
export function diagnose(item, text) {
  const key = norm(text);
  if (correctForms(item).some((s) => norm(s) === key)) return { correct: true, whys: [] };
  const v = errorVariants(item).find((x) => norm(x.text) === key);
  return { correct: false, whys: v ? v.whys : [] };
}
