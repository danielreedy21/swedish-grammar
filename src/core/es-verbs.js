// Spanish verb model: conjugation engine, rule notes and answer diagnosis.
// Each verb is written once with only what is irregular about it; every form is derived. The tests in
// tests/es-verbs.test.js compare the derived forms against hand-written tables of the tricky verbs.

export const TENSES = ['presente', 'indefinido', 'imperfecto', 'perfecto', 'futuro', 'condicional', 'subjuntivo'];

export const TENSE_INFO = {
  presente: { name: 'Presente', en: 'present' },
  indefinido: { name: 'Pretérito indefinido', en: 'preterite – completed past' },
  imperfecto: { name: 'Pretérito imperfecto', en: 'imperfect – ongoing or habitual past' },
  perfecto: { name: 'Pretérito perfecto', en: 'present perfect – he hablado' },
  futuro: { name: 'Futuro simple', en: 'future' },
  condicional: { name: 'Condicional', en: 'conditional – would …' },
  subjuntivo: { name: 'Presente de subjuntivo', en: 'present subjunctive' },
};

export const PERSONS = ['yo', 'tú', 'él/ella/usted', 'nosotros', 'vosotros', 'ellos/ellas/ustedes'];
// What the prompt may show for each person (one is picked at random).
export const PRONOUN_CHOICES = [['yo'], ['tú'], ['él', 'ella', 'usted'], ['nosotros', 'nosotras'], ['vosotros', 'vosotras'], ['ellos', 'ellas', 'ustedes']];
const PRONOUN_WORDS = new Set(['yo', 'tú', 'tu', 'él', 'el', 'ella', 'usted', 'ud', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas', 'ustedes', 'uds']);

const BOOT = [0, 1, 2, 5]; // persons where the stem is stressed (stem changes happen here)
const HABER_PRES = ['he', 'has', 'ha', 'hemos', 'habéis', 'han'];

const ENDINGS = {
  presente: { ar: ['o', 'as', 'a', 'amos', 'áis', 'an'], er: ['o', 'es', 'e', 'emos', 'éis', 'en'], ir: ['o', 'es', 'e', 'imos', 'ís', 'en'] },
  indefinido: { ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'], er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'] },
  vowelStem: ['í', 'íste', 'yó', 'ímos', 'ísteis', 'yeron'], // leer, creer, caer, oír
  strong: ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'], // tuve, pude, hice …
  imperfecto: { ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'], er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'] },
  futuro: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
  condicional: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  subjuntivo: { ar: ['e', 'es', 'e', 'emos', 'éis', 'en'], er: ['a', 'as', 'a', 'amos', 'áis', 'an'] },
};

const ACCENTS = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' };
export const stripAccents = (s) => s.replace(/[áéíóúü]/g, (c) => ACCENTS[c]);

// E('pensar', 'think', { st: 'ie' }). Options (all optional):
//   st     stem change in the stressed stem: 'ie' (e → ie), 'ue' (o/u → ue), 'i' (e → i)
//   yo     irregular yo form of the present (tengo); its stem is also the subjunctive stem
//   subj   subjunctive stem when it isn't the yo stem (saber → sep)
//   pret   strong preterite stem (tuv); pret3 = irregular él form (hizo)
//   fut    irregular future/conditional stem (tendr)
//   pp     irregular participle (hecho)
//   forms  whole tenses that are simply irregular: { presente: [6 forms], … }
//   persons  which persons are practised (default all six); noPerfecto: leave out of the perfect topic
export function E(inf, en, opts = {}) {
  const cls = stripAccents(inf.slice(-2)); // oír → ir
  return { inf, en, cls, stem: inf.slice(0, -2), ...opts };
}

function changeStem(stem, st) {
  if (st === 'ue') {
    let i = stem.lastIndexOf('o');
    if (i < 0) i = stem.lastIndexOf('u'); // jugar
    return stem.slice(0, i) + 'ue' + stem.slice(i + 1);
  }
  const i = stem.lastIndexOf('e');
  return stem.slice(0, i) + st + stem.slice(i + 1);
}

// -ir stem-changing verbs raise the vowel where the ending is stressed and has no i: sintió, durmamos.
function raise(stem, st) {
  if (st === 'ue') {
    const i = stem.lastIndexOf('o');
    return stem.slice(0, i) + 'u' + stem.slice(i + 1);
  }
  const i = stem.lastIndexOf('e');
  return stem.slice(0, i) + 'i' + stem.slice(i + 1);
}

// Spelling changes that keep the sound of the stem's last consonant before the ending.
function join(v, stem, ending) {
  const e0 = stripAccents(ending[0]);
  if (v.cls === 'ar' && e0 === 'e') {
    if (stem.endsWith('c')) return stem.slice(0, -1) + 'qu' + ending; // busqué
    if (stem.endsWith('g')) return stem + 'u' + ending; // llegué
    if (stem.endsWith('z')) return stem.slice(0, -1) + 'c' + ending; // empecé
  }
  if (v.cls !== 'ar' && (e0 === 'a' || e0 === 'o')) {
    if (stem.endsWith('gu')) return stem.slice(0, -1) + ending; // sigo
    if (stem.endsWith('g')) return stem.slice(0, -1) + 'j' + ending; // dirijo
    if (/[aeiou]c$/.test(stem)) return stem.slice(0, -1) + 'zc' + ending; // conozco
  }
  return stem + ending;
}

const endingClass = (v) => (v.cls === 'ar' ? 'ar' : 'er');
const vowelStem = (v) => v.cls !== 'ar' && /[aeo]$/.test(v.stem);
const yoStem = (v) => v.subj ?? (v.yo?.endsWith('o') ? v.yo.slice(0, -1) : null);

export function participle(v) {
  if (v.pp) return v.pp;
  if (v.cls === 'ar') return v.stem + 'ado';
  return v.stem + (vowelStem(v) ? 'ído' : 'ido');
}

const BUILD = {
  presente(v) {
    return ENDINGS.presente[v.cls].map((e, p) => {
      if (p === 0 && v.yo) return v.yo;
      return join(v, v.st && BOOT.includes(p) ? changeStem(v.stem, v.st) : v.stem, e);
    });
  },
  indefinido(v) {
    if (v.pret) {
      return ENDINGS.strong.map((e, p) => {
        if (p === 2 && v.pret3) return v.pret3;
        return v.pret + (p === 5 && v.pret.endsWith('j') ? 'eron' : e);
      });
    }
    if (vowelStem(v)) return ENDINGS.vowelStem.map((e) => v.stem + e);
    return ENDINGS.indefinido[endingClass(v)].map((e, p) => {
      const raised = v.cls === 'ir' && v.st && (p === 2 || p === 5);
      return join(v, raised ? raise(v.stem, v.st) : v.stem, e);
    });
  },
  imperfecto: (v) => ENDINGS.imperfecto[endingClass(v)].map((e) => v.stem + e),
  futuro: (v) => ENDINGS.futuro.map((e) => (v.fut ?? stripAccents(v.inf)) + e),
  condicional: (v) => ENDINGS.condicional.map((e) => (v.fut ?? stripAccents(v.inf)) + e),
  perfecto: (v) => HABER_PRES.map((h) => `${h} ${participle(v)}`),
  subjuntivo(v) {
    const ys = yoStem(v);
    return ENDINGS.subjuntivo[endingClass(v)].map((e, p) => {
      if (ys) return ys + e; // tenga, tengamos: the yo stem is used in every person
      let stem = v.stem;
      if (v.st && BOOT.includes(p)) stem = changeStem(stem, v.st);
      else if (v.st && v.cls === 'ir') stem = raise(stem, v.st);
      return join(v, stem, e);
    });
  },
};

export function conjugate(v, tense) {
  return v.forms?.[tense] ?? BUILD[tense](v);
}

export const formOf = (v, tense, person) => conjugate(v, tense)[person];
export const personsOf = (v) => v.persons ?? [0, 1, 2, 3, 4, 5];

// ---------- Rule notes (English, with the verb's own forms as examples) ----------

const list = (forms) => forms.join(', ');

export function notesFor(v, tense, person) {
  const forms = conjugate(v, tense);
  const f = forms[person];
  const out = [];
  if (v.forms?.[tense]) {
    out.push(`«${v.inf}» is irregular in the ${TENSE_INFO[tense].name.toLowerCase()} – learn the whole set: ${list(forms)}.`);
    if (v.inf === 'haber' && tense === 'presente' && person === 2) out.push('As "there is/are", the form is «hay»; as an auxiliary (ha hablado) it is «ha».');
    return out;
  }
  const boot = BOOT.includes(person);
  const changeName = v.st === 'ue' ? (v.stem.includes('o') ? 'o → ue' : 'u → ue') : v.st === 'ie' ? 'e → ie' : 'e → i';
  const stemNote = () => {
    if (!v.st) return;
    if (boot) out.push(`«${v.inf}» is stem-changing (${changeName}) in every form where the stem is stressed – all except nosotros and vosotros.`);
    else out.push(`No stem change in nosotros/vosotros: the stress falls on the ending (${forms[3]}).`);
  };

  if (tense === 'presente') {
    if (person === 0 && v.yo) out.push(`Irregular yo form: «${v.yo}». The other persons follow the normal pattern${v.st ? ' (with the stem change)' : ''}.`);
    else stemNote();
    if (person === 0 && !v.yo) {
      if (/[aeiou]c$/.test(v.stem) && v.cls !== 'ar') out.push(`Verbs ending in a vowel + -cer/-cir add a z in the yo form: «${f}».`);
      else if (v.stem.endsWith('gu') && v.cls !== 'ar') out.push(`gu → g before o, to keep the hard g sound: «${f}».`);
      else if (v.stem.endsWith('g') && v.cls !== 'ar') out.push(`g → j before o, to keep the soft sound: «${f}».`);
    }
    if (!out.length) out.push(`Regular -${v.cls} endings: ${ENDINGS.presente[v.cls].map((e) => '-' + e).join(', ')}.`);
  } else if (tense === 'indefinido') {
    if (v.pret) {
      out.push(`Irregular preterite stem «${v.pret}-» with its own endings: -e, -iste, -o, -imos, -isteis, -ieron – no written accents.`);
      if (v.pret3) out.push(`The él form changes c → z to keep the sound: «${v.pret3}».`);
      if (v.pret.endsWith('j') && person === 5) out.push(`After j the ending is -eron, not -ieron: «${f}».`);
    } else if (vowelStem(v)) {
      out.push(`The stem ends in a vowel, so the i of the ending becomes y in él and ellos (${forms[2]}, ${forms[5]}), and the other endings take an accent (${forms[1]}).`);
    } else {
      if (v.cls === 'ir' && v.st && (person === 2 || person === 5)) out.push(`-ir stem-changing verbs change ${v.st === 'ue' ? 'o → u' : 'e → i'} in él and ellos: «${forms[2]}», «${forms[5]}».`);
      if (v.cls === 'ar' && person === 0 && /[cgz]$/.test(v.stem)) {
        const sp = v.stem.endsWith('c') ? 'c → qu' : v.stem.endsWith('g') ? 'g → gu' : 'z → c';
        out.push(`Spelling change ${sp} before é, to keep the sound: «${f}».`);
      }
      if (v.st && v.cls !== 'ir') out.push(`No stem change in the preterite for -${v.cls} verbs.`);
      out.push(`Regular -${v.cls} preterite: ${ENDINGS.indefinido[endingClass(v)].map((e) => '-' + e).join(', ')}.`);
    }
  } else if (tense === 'imperfecto') {
    out.push(v.cls === 'ar' ? 'Regular -ar imperfect: -aba, -abas, -aba, -ábamos, -abais, -aban.' : 'Regular -er/-ir imperfect: -ía, -ías, -ía, -íamos, -íais, -ían.');
    out.push('Only ser, ir and ver are irregular in the imperfect, so this verb follows the pattern.');
  } else if (tense === 'futuro' || tense === 'condicional') {
    const ends = tense === 'futuro' ? ENDINGS.futuro : ENDINGS.condicional;
    if (v.fut) out.push(`Irregular stem «${v.fut}-» (not «${v.inf}-»). The future and the conditional share it.`);
    else out.push(`The whole infinitive is the stem: ${stripAccents(v.inf)} + ${ends.map((e) => '-' + e).join(', ')}.`);
  } else if (tense === 'perfecto') {
    out.push(`haber in the present (${list(HABER_PRES)}) + the participle.`);
    if (v.pp) out.push(`Irregular participle: «${v.pp}».`);
    else if (vowelStem(v)) out.push(`The participle has an accent, because the stem ends in a vowel: «${participle(v)}».`);
    else out.push(`Regular participle: -${v.cls === 'ar' ? 'ado' : 'ido'} → «${participle(v)}».`);
  } else if (tense === 'subjuntivo') {
    const ys = yoStem(v);
    if (v.subj) out.push(`Irregular subjunctive stem «${v.subj}-».`);
    else if (ys) out.push(`Built on the yo form of the present: ${v.yo} → «${forms[0]}», in every person (${forms[3]}).`);
    else {
      out.push(`-ar verbs take -e endings, -er/-ir verbs take -a endings ("the opposite vowel"): «${f}».`);
      if (v.st && boot) out.push(`The stem changes as in the present (${changeName}) where the stem is stressed.`);
      if (v.st && !boot) out.push(v.cls === 'ir' ? `-ir stem-changing verbs change ${v.st === 'ue' ? 'o → u' : 'e → i'} in nosotros/vosotros: «${forms[3]}».` : `No stem change in nosotros/vosotros: «${forms[3]}».`);
      if (v.cls === 'ar' && /[cgz]$/.test(v.stem)) {
        const sp = v.stem.endsWith('c') ? 'c → qu' : v.stem.endsWith('g') ? 'g → gu' : 'z → c';
        out.push(`Spelling change ${sp} before e: «${f}».`);
      } else if (v.cls !== 'ar' && /([aeiou]c|g)$/.test(v.stem)) {
        out.push(`The same spelling as the yo form of the present: «${formOf(v, 'presente', 0)}» → «${f}».`);
      }
    }
  }
  return out;
}

// ---------- Checking answers ----------

// Lowercase, single spaces, and a leading subject pronoun dropped ("yo hablo" = "hablo").
export function normalizeAnswer(text) {
  const words = text.toLowerCase().replace(/[.,!?¡¿]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length > 1 && PRONOUN_WORDS.has(words[0].replace(/\.$/, ''))) words.shift();
  return words.join(' ');
}

const plain = (v) => E(v.inf, v.en);

export function diagnose(v, tense, person, text) {
  const answer = normalizeAnswer(text);
  const target = formOf(v, tense, person);
  if (answer === target) return { correct: true, whys: notesFor(v, tense, person) };
  const whys = [];
  if (stripAccents(answer) === stripAccents(target)) {
    whys.push(`Only the accents differ: «${target}», not «${answer}». Accents are part of the spelling and often change the meaning (hablo = I speak, habló = he spoke).`);
  } else {
    // The right form of another person or tense?
    const hits = [];
    for (const t of TENSES) {
      if (t === 'perfecto' && v.noPerfecto) continue;
      conjugate(v, t).forEach((f, p) => f === answer && hits.push([t, p]));
    }
    const samePerson = hits.find(([t]) => t === tense);
    const sameTense = hits.find(([, p]) => p === person);
    if (samePerson) whys.push(`«${answer}» is the ${PERSONS[samePerson[1]]} form – here the subject is ${PERSONS[person]}.`);
    else if (sameTense) whys.push(`«${answer}» is the ${TENSE_INFO[sameTense[0]].name.toLowerCase()} – here the tense is ${TENSE_INFO[tense].name.toLowerCase()}.`);
    else if (hits.length) whys.push(`«${answer}» is ${v.inf} in the ${TENSE_INFO[hits[0][0]].name.toLowerCase()}, ${PERSONS[hits[0][1]]} – here: ${TENSE_INFO[tense].name.toLowerCase()}, ${PERSONS[person]}.`);
    else if (formOf(plain(v), tense, person) === answer) whys.push(`«${answer}» would be the regular form, but «${v.inf}» doesn't follow the regular pattern here.`);
    else if (tense === 'perfecto' && !answer.includes(' ')) whys.push('The perfect has two words: haber + participle (he hablado).');
  }
  return { correct: false, whys: [...whys, ...notesFor(v, tense, person)] };
}
