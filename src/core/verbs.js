// Verb model for the Verb section.
//
// Every verb is stored once with its group and principal parts. From that we derive the imperative,
// rule explanations, plausible wrong forms (other groups' patterns applied to the verb) and the vowel
// pattern of strong verbs.

export const VERB_FORMS = ['inf', 'pres', 'pret', 'sup', 'imp'];

export const VERB_FORM_INFO = {
  inf: { name: 'Infinitiv', en: 'to …' },
  pres: { name: 'Presens', en: 'present' },
  pret: { name: 'Preteritum', en: 'past' },
  sup: { name: 'Supinum', en: 'har + …' },
  imp: { name: 'Imperativ', en: 'command' },
};

export const VERB_GROUP_INFO = {
  1: { label: '1 (-ar)', example: 'tala – talar – talade – talat' },
  '2a': { label: '2a (-er, -de)', example: 'stänga – stänger – stängde – stängt' },
  '2b': { label: '2b (-er, -te)', example: 'köpa – köper – köpte – köpt' },
  3: { label: '3 (kort verb)', example: 'bo – bor – bodde – bott' },
  4: { label: '4 (starkt/oregelb.)', example: 'skriva – skriver – skrev – skrivit' },
};
export const VERB_GROUPS = ['1', '2a', '2b', '3', '4'];

const VOWELS = 'aeiouyåäö';
const alts = (s) => s.split('/').map((x) => x.trim());

// V('2b', 'köpa köper köpte köpt', 'buy', { imp, noImp, notWrong })
export function V(group, forms, en, extra = {}) {
  const [inf, pres, pret, sup] = forms.trim().split(/\s+/);
  if (!sup) throw new Error(`Verb needs four forms: ${forms}`);
  if (!VERB_GROUPS.includes(String(group))) throw new Error(`Bad group ${group} for ${inf}`);
  const verb = { group: String(group), inf, pres, pret, sup, en, ...extra };
  verb.imp ??= deriveImperative(verb);
  return verb;
}

// Group 1 and 3: imperative = infinitive (tala!, bo!). Others drop the final -a (köp!, skriv!), except
// two-letter verbs (ta!, ha!); a final -mm is written -m (glöm!, kom!).
function deriveImperative({ group, inf }) {
  if (group === '1' || group === '3') return inf;
  if (!inf.endsWith('a') || inf.length <= 2) return inf;
  return inf.slice(0, -1).replace(/mm$/, 'm');
}

export const verbCanonical = (verb, form) => alts(verb[form])[0];
export const verbAccepted = (verb, form) => alts(verb[form]);
const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');
export const isCorrectVerbForm = (verb, form, answer) => verbAccepted(verb, form).some((a) => norm(a) === norm(answer));

export function verbParadigmText(verb) {
  return ['inf', 'pres', 'pret', 'sup'].map((f) => verbCanonical(verb, f)).join(' – ');
}

// ---------------------------------------------------------------------------
// Explanations

// First vowel (or 'ju' for bjuda) of each form: skriva/skrev/skrivit → i – e – i.
function firstVowel(word) {
  const m = word.match(/ju|[aeiouyåäö]/);
  return m ? m[0] : '';
}
const STRONG_PATTERNS = {
  'i-e-i': 'skriva, bita, bli',
  'i-a-u': 'dricka, sitta, springa, vinna, försvinna',
  'y-ö-u': 'flyga, frysa',
  'ju-ö-u': 'bjuda',
  'u-ö-u': 'sjunga',
  'ä-a-u': 'bära, stjäla',
  'a-o-a': 'ta, slå',
  'å-ä-å': 'gråta, låta',
  'å-ö-å': 'hålla',
  'a-ö-a': 'falla',
};

export function strongPattern(verb) {
  const p = [verb.inf, verbCanonical(verb, 'pret'), verbCanonical(verb, 'sup')].map(firstVowel).join('-');
  return STRONG_PATTERNS[p] ? { pattern: p.replace(/-/g, ' – '), like: STRONG_PATTERNS[p] } : null;
}

export function verbGroupRule(verb) {
  const here = `Här: ${verbParadigmText(verb)}.`;
  switch (verb.group) {
    case '1':
      return [`Grupp 1 (-ar): presens -ar, preteritum -ade, supinum -at. ${here}`];
    case '2a':
      return [`Grupp 2a: presens -er, preteritum -de, supinum -t. Stammen slutar på ett tonande ljud (g, l, m, n, r, v …). ${here}`];
    case '2b':
      return [`Grupp 2b: presens -er, preteritum -te, supinum -t. Stammen slutar på ett tonlöst ljud (k, p, s, t, x). ${here}`];
    case '3':
      return [`Grupp 3 (korta verb): infinitiv utan -a, presens -r, preteritum -dde, supinum -tt. ${here}`];
    default: {
      const out = [`Grupp 4 (starka och oregelbundna verb): vokalen ändras ofta i preteritum, och supinum slutar ofta på -it. Lär dig formerna utantill. ${here}`];
      const sp = strongPattern(verb);
      if (sp) out.push(`Vokalmönster ${sp.pattern} – som ${sp.like}.`);
      return out;
    }
  }
}

function presRule(verb) {
  const pres = verbCanonical(verb, 'pres');
  if (verb.group === '1') return [`Grupp 1: presens på -ar (${verb.inf} → ${pres}).`];
  if (verb.group === '3') return [`Korta verb får bara -r i presens (${verb.inf} → ${pres}).`];
  if (/[lr]a$/.test(verb.inf) && pres === verb.inf.slice(0, -1)) return [`Stammen slutar på -r/-l: presens utan -er (${verb.inf} → ${pres}).`];
  if (pres === verb.inf.slice(0, -1) + 'er') return [`Presens på -er (${verb.inf} → ${pres}).`];
  return [`Oregelbundet presens: ${verb.inf} → ${pres}.`];
}

function impRule(verb) {
  if (verb.group === '1' || verb.group === '3') return [`Grupp 1 och 3: imperativ = infinitiv (${verb.inf}!).`];
  if (verb.imp === verb.inf) return [`Korta verb: imperativ = infinitiv (${verb.inf}!).`];
  return [`Imperativ = infinitiv utan -a (${verb.inf} → ${verb.imp}!).${/mm?a$/.test(verb.inf) && verb.imp.endsWith('m') ? ' Ett ord slutar aldrig på -mm i skrift.' : ''}`];
}

export function verbRuleFor(verb, form) {
  if (form === 'pres') return presRule(verb);
  if (form === 'imp') return impRule(verb);
  return verbGroupRule(verb);
}

// ---------------------------------------------------------------------------
// Wrong forms

const realForms = new Map(); // form text -> Set of infinitives it belongs to
export function registerVerbs(verbs) {
  for (const v of verbs)
    for (const f of VERB_FORMS)
      for (const a of verbAccepted(v, f)) {
        if (!realForms.has(a)) realForms.set(a, new Set());
        realForms.get(a).add(v.inf);
      }
}

// Rejects forms nobody would write: a vowel pair the infinitive doesn't have (*blier*, *boit*) or the
// same letter three times (*tittte*).
function implausible(inf, candidate) {
  if (/(.)\1\1/.test(candidate)) return true;
  for (let i = 1; i < candidate.length; i++) {
    const pair = candidate.slice(i - 1, i + 1);
    if (VOWELS.includes(pair[0]) && VOWELS.includes(pair[1]) && !inf.includes(pair)) return true;
  }
  return false;
}

export function verbWrongForms(verb, form) {
  const { inf } = verb;
  // Two-letter verbs (ta, ha) keep their -a: it's part of the stem, not an ending.
  const stem = inf.endsWith('a') && inf.length > 2 ? inf.slice(0, -1) : inf;
  const pretStem = verbCanonical(verb, 'pret').replace(/(de|te|dde)$/, '');
  let cands = [];
  if (form === 'pres') {
    cands = [
      [inf + 'r', 'presens på -ar/-r (som grupp 1)'],
      [stem + 'er', 'presens på -er (som grupp 2 och 4)'],
      [inf, 'infinitiv i stället för presens'],
    ];
  } else if (form === 'pret') {
    cands = [
      [inf + 'de', inf.endsWith('a') ? 'preteritum på -ade (som grupp 1)' : 'preteritum på -de'],
      [stem + 'de', 'preteritum på -de (som grupp 2a)'],
      [stem + 'te', 'preteritum på -te (som grupp 2b)'],
      !inf.endsWith('a') && [inf + 'dde', 'preteritum på -dde (som grupp 3)'],
    ];
  } else if (form === 'sup') {
    cands = [
      [inf + 't', 'supinum på -at (som grupp 1)'],
      [stem + 't', 'supinum på -t (som grupp 2)'],
      [stem + 'it', 'supinum på -it (som starka verb)'],
      verb.group === '4' && pretStem !== stem && [pretStem + 'it', 'preteritumvokalen + -it'],
      [verbCanonical(verb, 'pret'), 'preteritum i stället för supinum'],
    ];
  } else if (form === 'imp') {
    cands = [
      [inf, 'infinitiv i stället för imperativ'],
      [verbCanonical(verb, 'pres'), 'presens i stället för imperativ'],
      [stem, 'infinitiv utan -a'],
    ];
  }
  const ok = new Set(verbAccepted(verb, form).map(norm));
  const seen = new Set();
  return cands
    .filter(Boolean)
    .map(([text, how]) => ({ text, how }))
    .filter(({ text }) => {
      const key = norm(text);
      const owners = realForms.get(text);
      const otherVerb = owners && !owners.has(inf);
      const exempt = verb.notWrong?.includes(text);
      if (ok.has(key) || seen.has(key) || otherVerb || exempt || implausible(inf, text) || text.length < 2) return false;
      seen.add(key);
      return true;
    });
}

export function explainVerb(verb, form, answer) {
  const out = [];
  if (answer != null && !isCorrectVerbForm(verb, form, answer)) {
    const other = VERB_FORMS.find((f) => f !== form && isCorrectVerbForm(verb, f, answer));
    const match = verbWrongForms(verb, form).find((w) => norm(w.text) === norm(answer));
    if (other) out.push(`«${answer.trim()}» är ${VERB_FORM_INFO[other].name.toLowerCase()} – här söks ${VERB_FORM_INFO[form].name.toLowerCase()}.`);
    else if (match) out.push(`«${answer.trim()}» = ${match.how}.`);
  }
  return [...out, ...verbRuleFor(verb, form)];
}
