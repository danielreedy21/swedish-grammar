// Noun model for the Substantiv section.
//
// Every noun is stored once with its gender and four forms. From that we derive the plural group,
// rule explanations for each form, plausible wrong forms (the overgeneralisations learners make)
// and English glosses for cloze prompts.

export const FORMS = ['art', 'def', 'pl', 'defPl'];

export const FORM_INFO = {
  art: { name: 'Obestämd form singular', short: 'en/ett + ord', en: 'a …' },
  def: { name: 'Bestämd form singular', short: 'bestämd sg', en: 'the …' },
  pl: { name: 'Obestämd form plural', short: 'plural', en: '… (plural)' },
  defPl: { name: 'Bestämd form plural', short: 'bestämd pl', en: 'the … (plural)' },
};

export const GROUP_INFO = {
  1: { label: '-or', example: 'en flicka → flickor' },
  2: { label: '-ar', example: 'en bil → bilar' },
  3: { label: '-er / -r', example: 'en telefon → telefoner' },
  4: { label: '-n', example: 'ett äpple → äpplen' },
  5: { label: 'ingen ändelse', example: 'ett hus → hus' },
};

const VOWELS = 'aeiouyåäöé';
const isVowel = (ch) => VOWELS.includes(ch);
const endsInVowel = (s) => isVowel(s.at(-1));

// Forms may list accepted alternatives with '/', e.g. "knäet/knät". The first one is canonical.
const alts = (s) => s.split('/').map((x) => x.trim());

// N('en', 'bil bilen bilar bilarna', 'car') – optional extras: { head, irr, note }.
// English: 'foot/feet' gives an explicit plural; otherwise a simple English plural is derived.
export function N(g, forms, en, extra = {}) {
  const [sg, def, pl, defPl] = forms.trim().split(/\s+/);
  if (!defPl) throw new Error(`Noun needs four forms: ${forms}`);
  if (g !== 'en' && g !== 'ett') throw new Error(`Bad gender "${g}" for ${sg}`);
  const [enSg, enPl] = en.split('/');
  return { g, sg, def, pl, defPl, en: enSg, enPl: enPl ?? englishPlural(enSg), ...extra };
}

function englishPlural(w) {
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies';
  if (/(s|sh|ch|x|z)$/.test(w)) return w + 'es';
  return w + 's';
}

export const canonical = (noun, form) => (form === 'art' ? `${noun.g} ${noun.sg}` : alts(noun[form])[0]);
export const accepted = (noun, form) => (form === 'art' ? [`${noun.g} ${noun.sg}`] : alts(noun[form]));

export const normAnswer = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');
export const isCorrectForm = (noun, form, answer) => accepted(noun, form).some((a) => normAnswer(a) === normAnswer(answer));

export function paradigmText(noun) {
  return `${noun.g} ${noun.sg} – ${canonical(noun, 'def')} – ${canonical(noun, 'pl')} – ${canonical(noun, 'defPl')}`;
}

export function englishFor(noun, form) {
  const article = /^[aeiou]/.test(noun.en) ? 'an' : 'a';
  return { art: `${article} ${noun.en}`, def: `the ${noun.en}`, pl: noun.enPl, defPl: `the ${noun.enPl}` }[form];
}

// Plural group derived from the forms. Irregular nouns (umlaut, ögon, män …) are flagged `irr` in the data.
export function pluralGroup(noun) {
  const { sg } = noun;
  const pl = canonical(noun, 'pl');
  if (pl === sg) return 5;
  if (pl === sg + 'n') return 4;
  if (pl === sg + 'r') return 3;
  if (pl.endsWith('or')) return 1;
  if (pl.endsWith('ar')) return 2;
  if (pl.endsWith('er')) return 3;
  return null;
}

export const isIrregular = (noun) => !!noun.irr || pluralGroup(noun) == null;

// ---------------------------------------------------------------------------
// Rule explanations (Swedish, with the noun itself as the example)

const GENDER_RULES = [
  { re: /(ing|ning)$/, g: 'en', text: 'Ord på -ing/-ning är en-ord (en tidning, en övning).' },
  { re: /het$/, g: 'en', text: 'Ord på -het är en-ord (en möjlighet).' },
  { re: /(tion|sion)$/, g: 'en', text: 'Ord på -tion/-sion är en-ord (en station).' },
  { re: /(ism|ist)$/, g: 'en', text: 'Ord på -ism och -ist är en-ord (en turist).' },
  { re: /are$/, g: 'en', text: 'Ord på -are (ofta personer) är en-ord (en lärare).' },
  { re: /(nad|dom)$/, g: 'en', text: 'Ord på -nad och -dom är en-ord (en månad, en sjukdom).' },
  { re: /..ur$/, g: 'en', text: 'Ord på -ur är oftast en-ord (en kultur).' },
  { re: /um$/, g: 'ett', text: 'Ord på -um är ett-ord (ett museum, ett rum).' },
  { re: /(ande|ende)$/, g: 'ett', text: 'Substantiv av verb på -ande/-ende är ett-ord (ett meddelande, ett leende).' },
  { re: /eri$/, g: 'ett', text: 'Ord på -eri är ett-ord (ett bageri).' },
  { re: /a$/, g: 'en', text: 'De flesta ord på -a är en-ord (en flicka, en gata).' },
];

export function genderRule(noun) {
  const out = [];
  if (noun.head) {
    out.push(`Sammansatt ord – sista delen bestämmer: ${noun.g} ${noun.head} → ${noun.g} ${noun.sg}.`);
  } else {
    const rule = GENDER_RULES.find((r) => r.re.test(noun.sg));
    if (!rule) out.push('Ingen säker regel för det här ordet – lär dig det tillsammans med artikeln. (Ungefär 3 av 4 substantiv är en-ord.)');
    else if (rule.g === noun.g) out.push(rule.text);
    else out.push(`${rule.text} Men «${noun.g} ${noun.sg}» är ett undantag – lär dig det utantill.`);
  }
  if (noun.note) out.push(noun.note);
  return out;
}

export function groupRule(noun) {
  const { g, sg } = noun;
  const pl = canonical(noun, 'pl');
  const here = `Här: ${g} ${sg} → ${pl}.`;
  if (isIrregular(noun)) return [`Oregelbunden plural – ofta med vokalväxling (o → ö, a → ä). Lär dig formen utantill. ${here}`];
  const group = pluralGroup(noun);
  const out = [];
  if (group === 1) {
    out.push(`Grupp 1 (-or): en-ord som slutar på -a byter -a mot -or. ${here}`);
    if (!sg.endsWith('a')) out.push('Några få ord utan -a hör också hit (en ros → rosor).');
  } else if (group === 2) {
    out.push(`Grupp 2 (-ar): de flesta en-ord med en stavelse (en bil → bilar) och en-ord på obetonat -e, -el, -en, -er (en pojke → pojkar). ${here}`);
  } else if (group === 3) {
    out.push(`Grupp 3 (-er/-r): ofta lånord och ord med betoning på sista stavelsen (en telefon → telefoner), och ord på -het, -tion, -ist, -ur. Ord som slutar på betonad vokal får bara -r (en sko → skor). ${here}`);
    if (g === 'ett') out.push('Några ett-ord hör också till grupp 3 (ett museum → museer, ett kafé → kaféer).');
  } else if (group === 4) {
    out.push(`Grupp 4 (-n): ett-ord som slutar på vokal får -n. ${here}`);
  } else if (group === 5) {
    out.push(
      g === 'ett'
        ? `Grupp 5 (ingen ändelse): ett-ord som slutar på konsonant har samma form i plural. ${here}`
        : `Grupp 5 (ingen ändelse): en-ord på -are, -er och -ande som betecknar personer. ${here}`,
    );
  }
  if (group !== 1) out.push(...stemNotes(sg, pl));
  return out;
}

// Spelling changes between the singular and the inflected form.
function stemNotes(sg, form) {
  if (form.startsWith(sg)) {
    const rest = form.slice(sg.length);
    if (rest[0] === sg.at(-1) && !isVowel(rest[0])) return [`Kort vokal: konsonanten dubbleras (${sg} → ${form}).`];
    return [];
  }
  if (sg.endsWith('um')) return [`-um faller bort (${sg} → ${form}).`];
  if (/[ae]$/.test(sg) && form.startsWith(sg.slice(0, -1))) return [`Slutvokalen -${sg.at(-1)} faller bort (${sg} → ${form}).`];
  if (/e[lrn]$/.test(sg)) return [`Obetonat -e- faller bort (${sg} → ${form}).`];
  return [`Stavningen ändras: ${sg} → ${form}.`];
}

export function defRule(noun) {
  const { g, sg } = noun;
  const def = canonical(noun, 'def');
  const out = [];
  if (def === sg + 'en' && g === 'en') out.push(`En-ord får -en i bestämd form: ${sg} → ${def}.`);
  else if (def === sg + 'et' && g === 'ett') out.push(`Ett-ord får -et i bestämd form: ${sg} → ${def}.`);
  else if (def === sg + 'n' && g === 'en') out.push(`En-ord som slutar på vokal eller obetonat -el/-er får bara -n: ${sg} → ${def}.`);
  else if (def === sg + 't' && g === 'ett') out.push(`Ett-ord som slutar på vokal får bara -t: ${sg} → ${def}.`);
  else {
    out.push(`${g === 'en' ? 'En-ord får -en/-n' : 'Ett-ord får -et/-t'} i bestämd form.`);
  }
  out.push(...stemNotes(sg, def));
  return out;
}

export function defPlRule(noun) {
  const pl = canonical(noun, 'pl');
  const defPl = canonical(noun, 'defPl');
  if (defPl === pl + 'na') return [`Plural som slutar på -r får -na: ${pl} → ${defPl}.`];
  if (defPl === pl + 'a' && pl.endsWith('n')) return [`Plural på -n (grupp 4) får -a: ${pl} → ${defPl}.`];
  if (defPl === pl + 'en' && noun.g === 'ett' && pl === noun.sg) return [`Ett-ord utan pluraländelse får -en: ${pl} → ${defPl}.`];
  if (defPl === pl + 'en') return [`Plural som inte slutar på -r får -en: ${pl} → ${defPl}.`];
  if (pl.endsWith('are') && defPl === pl.slice(0, -1) + 'na') return [`En-ord på -are tappar -e och får -na: ${pl} → ${defPl}.`];
  return [`Oregelbunden form – lär dig den utantill: ${pl} → ${defPl}.`];
}

export function ruleFor(noun, form) {
  return { art: genderRule, def: defRule, pl: groupRule, defPl: defPlRule }[form](noun);
}

// ---------------------------------------------------------------------------
// Plausible wrong forms (overgeneralisations), each with a description of what the learner did.

// Every real form in the section's word list, mapped to the nouns it belongs to. A generated "wrong"
// form that is really a different word (bror as a plural of bro) would be misleading, so those are
// dropped. Other forms of the same noun are kept (husen for "the house") – explain() names them.
const realForms = new Map();
export function registerLexicon(nouns) {
  for (const n of nouns)
    for (const f of FORMS)
      for (const a of accepted(n, f)) {
        const w = normAnswer(a.replace(/^(en|ett) /, ''));
        if (!realForms.has(w)) realForms.set(w, new Set());
        realForms.get(w).add(n.sg);
      }
}

// Rejects candidates with a doubled vowel the singular doesn't have (*skoor*, *biir*) – nobody writes those.
function newDoubleVowel(sg, candidate) {
  for (let i = 1; i < candidate.length; i++) {
    const pair = candidate.slice(i - 1, i + 1);
    if (isVowel(pair[0]) && pair[0] === pair[1] && !sg.includes(pair)) return true;
  }
  return false;
}

function pluralCandidates(sg) {
  const base = /[ae]$/.test(sg) ? sg.slice(0, -1) : sg;
  const syncope = /[^aeiouyåäö]e[lrn]$/.test(sg) ? sg.slice(0, -2) + sg.slice(-1) : null;
  return [
    [base + 'or', 'plural på -or (grupp 1)'],
    [base + 'ar', 'plural på -ar (grupp 2)'],
    [base + 'er', 'plural på -er (grupp 3)'],
    endsInVowel(sg) && [sg + 'r', 'plural på -r (grupp 3)'],
    endsInVowel(sg) && [sg + 'n', 'plural på -n (grupp 4)'],
    [sg, 'plural utan ändelse (grupp 5)'],
    syncope && [syncope + 'ar', 'plural på -ar (grupp 2)'],
  ].filter(Boolean);
}

export function wrongForms(noun, form) {
  const { sg } = noun;
  let cands = [];
  if (form === 'art') {
    const other = noun.g === 'en' ? 'ett' : 'en';
    cands = [[`${other} ${sg}`, `${other}-ord`]];
  } else if (form === 'def') {
    cands = [
      !endsInVowel(sg) && [sg + 'en', 'ändelsen -en (en-ord)'],
      !endsInVowel(sg) && [sg + 'et', 'ändelsen -et (ett-ord)'],
      (endsInVowel(sg) || /e[lr]$/.test(sg)) && [sg + 'n', 'ändelsen -n (en-ord efter vokal)'],
      (endsInVowel(sg) || /e[lr]$/.test(sg)) && [sg + 't', 'ändelsen -t (ett-ord efter vokal)'],
    ].filter(Boolean);
  } else if (form === 'pl') {
    cands = pluralCandidates(sg);
  } else if (form === 'defPl') {
    const pl = canonical(noun, 'pl');
    cands = [
      [pl + 'na', 'ändelsen -na (för plural på -r)'],
      !pl.endsWith('r') && [pl + 'en', 'ändelsen -en (för ett-ord utan pluraländelse)'],
      pl.endsWith('n') && [pl + 'a', 'ändelsen -a (för plural på -n)'],
      ...pluralCandidates(sg)
        .filter(([p]) => p !== pl)
        .slice(0, 3)
        .map(([p, how]) => [p.endsWith('r') ? p + 'na' : p + 'en', `fel plural (${how})`]),
    ].filter(Boolean);
  }
  const ok = new Set(accepted(noun, form).map(normAnswer));
  const seen = new Set();
  return cands
    .map(([text, how]) => ({ text, how }))
    .filter(({ text }) => {
      const key = normAnswer(text);
      const bare = text.replace(/^(en|ett) /, '');
      const owners = realForms.get(normAnswer(bare));
      const realWord = form !== 'art' && owners && !owners.has(sg);
      if (ok.has(key) || seen.has(key) || newDoubleVowel(sg, bare) || realWord) return false;
      seen.add(key);
      return true;
    });
}

// Explanation list for an answer: what the learner did (if recognisable) plus the rule.
export function explain(noun, form, answer) {
  const whys = [];
  if (answer != null && !isCorrectForm(noun, form, answer)) {
    const match = wrongForms(noun, form).find((w) => normAnswer(w.text) === normAnswer(answer));
    const otherForm = FORMS.find((f) => f !== form && f !== 'art' && isCorrectForm(noun, f, answer));
    if (otherForm) whys.push(`«${answer.trim()}» är ${FORM_INFO[otherForm].name.toLowerCase()} – här söks ${FORM_INFO[form].name.toLowerCase()}.`);
    else if (match) whys.push(`«${answer.trim()}» = ${match.how}.`);
  }
  return [...whys, ...ruleFor(noun, form)];
}
