import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VERBS } from '../src/sections/es-verbos/verbs.js';
import section from '../src/sections/es-verbos/index.js';
import { PERSONS, TENSES, conjugate, diagnose, normalizeAnswer, notesFor } from '../src/core/es-verbs.js';

const verb = (inf) => VERBS.find((v) => v.inf === inf);
const T = (s) => s.split(' / ');

// Written by hand, independently of the engine. Order: yo, tú, él, nosotros, vosotros, ellos.
const EXPECTED = {
  hablar: {
    presente: 'hablo / hablas / habla / hablamos / habláis / hablan',
    indefinido: 'hablé / hablaste / habló / hablamos / hablasteis / hablaron',
    imperfecto: 'hablaba / hablabas / hablaba / hablábamos / hablabais / hablaban',
    perfecto: 'he hablado / has hablado / ha hablado / hemos hablado / habéis hablado / han hablado',
    futuro: 'hablaré / hablarás / hablará / hablaremos / hablaréis / hablarán',
    condicional: 'hablaría / hablarías / hablaría / hablaríamos / hablaríais / hablarían',
    subjuntivo: 'hable / hables / hable / hablemos / habléis / hablen',
  },
  deber: {
    presente: 'debo / debes / debe / debemos / debéis / deben',
    indefinido: 'debí / debiste / debió / debimos / debisteis / debieron',
    imperfecto: 'debía / debías / debía / debíamos / debíais / debían',
    subjuntivo: 'deba / debas / deba / debamos / debáis / deban',
  },
  vivir: {
    presente: 'vivo / vives / vive / vivimos / vivís / viven',
    indefinido: 'viví / viviste / vivió / vivimos / vivisteis / vivieron',
    perfecto: 'he vivido / has vivido / ha vivido / hemos vivido / habéis vivido / han vivido',
    subjuntivo: 'viva / vivas / viva / vivamos / viváis / vivan',
  },
  ser: {
    presente: 'soy / eres / es / somos / sois / son',
    indefinido: 'fui / fuiste / fue / fuimos / fuisteis / fueron',
    imperfecto: 'era / eras / era / éramos / erais / eran',
    perfecto: 'he sido / has sido / ha sido / hemos sido / habéis sido / han sido',
    futuro: 'seré / serás / será / seremos / seréis / serán',
    subjuntivo: 'sea / seas / sea / seamos / seáis / sean',
  },
  haber: {
    presente: 'he / has / ha / hemos / habéis / han',
    indefinido: 'hube / hubiste / hubo / hubimos / hubisteis / hubieron',
    imperfecto: 'había / habías / había / habíamos / habíais / habían',
    futuro: 'habré / habrás / habrá / habremos / habréis / habrán',
    condicional: 'habría / habrías / habría / habríamos / habríais / habrían',
    subjuntivo: 'haya / hayas / haya / hayamos / hayáis / hayan',
  },
  estar: {
    presente: 'estoy / estás / está / estamos / estáis / están',
    indefinido: 'estuve / estuviste / estuvo / estuvimos / estuvisteis / estuvieron',
    imperfecto: 'estaba / estabas / estaba / estábamos / estabais / estaban',
    subjuntivo: 'esté / estés / esté / estemos / estéis / estén',
  },
  tener: {
    presente: 'tengo / tienes / tiene / tenemos / tenéis / tienen',
    indefinido: 'tuve / tuviste / tuvo / tuvimos / tuvisteis / tuvieron',
    futuro: 'tendré / tendrás / tendrá / tendremos / tendréis / tendrán',
    condicional: 'tendría / tendrías / tendría / tendríamos / tendríais / tendrían',
    subjuntivo: 'tenga / tengas / tenga / tengamos / tengáis / tengan',
  },
  hacer: {
    presente: 'hago / haces / hace / hacemos / hacéis / hacen',
    indefinido: 'hice / hiciste / hizo / hicimos / hicisteis / hicieron',
    perfecto: 'he hecho / has hecho / ha hecho / hemos hecho / habéis hecho / han hecho',
    futuro: 'haré / harás / hará / haremos / haréis / harán',
    subjuntivo: 'haga / hagas / haga / hagamos / hagáis / hagan',
  },
  poder: {
    presente: 'puedo / puedes / puede / podemos / podéis / pueden',
    indefinido: 'pude / pudiste / pudo / pudimos / pudisteis / pudieron',
    futuro: 'podré / podrás / podrá / podremos / podréis / podrán',
    subjuntivo: 'pueda / puedas / pueda / podamos / podáis / puedan',
  },
  decir: {
    presente: 'digo / dices / dice / decimos / decís / dicen',
    indefinido: 'dije / dijiste / dijo / dijimos / dijisteis / dijeron',
    imperfecto: 'decía / decías / decía / decíamos / decíais / decían',
    perfecto: 'he dicho / has dicho / ha dicho / hemos dicho / habéis dicho / han dicho',
    futuro: 'diré / dirás / dirá / diremos / diréis / dirán',
    subjuntivo: 'diga / digas / diga / digamos / digáis / digan',
  },
  ir: {
    presente: 'voy / vas / va / vamos / vais / van',
    indefinido: 'fui / fuiste / fue / fuimos / fuisteis / fueron',
    imperfecto: 'iba / ibas / iba / íbamos / ibais / iban',
    perfecto: 'he ido / has ido / ha ido / hemos ido / habéis ido / han ido',
    futuro: 'iré / irás / irá / iremos / iréis / irán',
    condicional: 'iría / irías / iría / iríamos / iríais / irían',
    subjuntivo: 'vaya / vayas / vaya / vayamos / vayáis / vayan',
  },
  ver: {
    presente: 'veo / ves / ve / vemos / veis / ven',
    indefinido: 'vi / viste / vio / vimos / visteis / vieron',
    imperfecto: 'veía / veías / veía / veíamos / veíais / veían',
    perfecto: 'he visto / has visto / ha visto / hemos visto / habéis visto / han visto',
    futuro: 'veré / verás / verá / veremos / veréis / verán',
    subjuntivo: 'vea / veas / vea / veamos / veáis / vean',
  },
  dar: {
    presente: 'doy / das / da / damos / dais / dan',
    indefinido: 'di / diste / dio / dimos / disteis / dieron',
    imperfecto: 'daba / dabas / daba / dábamos / dabais / daban',
    subjuntivo: 'dé / des / dé / demos / deis / den',
  },
  saber: {
    presente: 'sé / sabes / sabe / sabemos / sabéis / saben',
    indefinido: 'supe / supiste / supo / supimos / supisteis / supieron',
    futuro: 'sabré / sabrás / sabrá / sabremos / sabréis / sabrán',
    subjuntivo: 'sepa / sepas / sepa / sepamos / sepáis / sepan',
  },
  querer: {
    presente: 'quiero / quieres / quiere / queremos / queréis / quieren',
    indefinido: 'quise / quisiste / quiso / quisimos / quisisteis / quisieron',
    futuro: 'querré / querrás / querrá / querremos / querréis / querrán',
    subjuntivo: 'quiera / quieras / quiera / queramos / queráis / quieran',
  },
  llegar: {
    indefinido: 'llegué / llegaste / llegó / llegamos / llegasteis / llegaron',
    subjuntivo: 'llegue / llegues / llegue / lleguemos / lleguéis / lleguen',
  },
  poner: {
    presente: 'pongo / pones / pone / ponemos / ponéis / ponen',
    indefinido: 'puse / pusiste / puso / pusimos / pusisteis / pusieron',
    perfecto: 'he puesto / has puesto / ha puesto / hemos puesto / habéis puesto / han puesto',
    futuro: 'pondré / pondrás / pondrá / pondremos / pondréis / pondrán',
    subjuntivo: 'ponga / pongas / ponga / pongamos / pongáis / pongan',
  },
  parecer: {
    presente: 'parezco / pareces / parece / parecemos / parecéis / parecen',
    indefinido: 'parecí / pareciste / pareció / parecimos / parecisteis / parecieron',
    subjuntivo: 'parezca / parezcas / parezca / parezcamos / parezcáis / parezcan',
  },
  creer: {
    presente: 'creo / crees / cree / creemos / creéis / creen',
    indefinido: 'creí / creíste / creyó / creímos / creísteis / creyeron',
    perfecto: 'he creído / has creído / ha creído / hemos creído / habéis creído / han creído',
  },
  seguir: {
    presente: 'sigo / sigues / sigue / seguimos / seguís / siguen',
    indefinido: 'seguí / seguiste / siguió / seguimos / seguisteis / siguieron',
    subjuntivo: 'siga / sigas / siga / sigamos / sigáis / sigan',
  },
  encontrar: {
    presente: 'encuentro / encuentras / encuentra / encontramos / encontráis / encuentran',
    indefinido: 'encontré / encontraste / encontró / encontramos / encontrasteis / encontraron',
    subjuntivo: 'encuentre / encuentres / encuentre / encontremos / encontréis / encuentren',
  },
  venir: {
    presente: 'vengo / vienes / viene / venimos / venís / vienen',
    indefinido: 'vine / viniste / vino / vinimos / vinisteis / vinieron',
    futuro: 'vendré / vendrás / vendrá / vendremos / vendréis / vendrán',
    subjuntivo: 'venga / vengas / venga / vengamos / vengáis / vengan',
  },
  pensar: {
    presente: 'pienso / piensas / piensa / pensamos / pensáis / piensan',
    indefinido: 'pensé / pensaste / pensó / pensamos / pensasteis / pensaron',
    subjuntivo: 'piense / pienses / piense / pensemos / penséis / piensen',
  },
  salir: {
    presente: 'salgo / sales / sale / salimos / salís / salen',
    futuro: 'saldré / saldrás / saldrá / saldremos / saldréis / saldrán',
    subjuntivo: 'salga / salgas / salga / salgamos / salgáis / salgan',
  },
  volver: {
    presente: 'vuelvo / vuelves / vuelve / volvemos / volvéis / vuelven',
    perfecto: 'he vuelto / has vuelto / ha vuelto / hemos vuelto / habéis vuelto / han vuelto',
    subjuntivo: 'vuelva / vuelvas / vuelva / volvamos / volváis / vuelvan',
  },
  conocer: {
    presente: 'conozco / conoces / conoce / conocemos / conocéis / conocen',
    subjuntivo: 'conozca / conozcas / conozca / conozcamos / conozcáis / conozcan',
  },
  sentir: {
    presente: 'siento / sientes / siente / sentimos / sentís / sienten',
    indefinido: 'sentí / sentiste / sintió / sentimos / sentisteis / sintieron',
    subjuntivo: 'sienta / sientas / sienta / sintamos / sintáis / sientan',
  },
  empezar: {
    presente: 'empiezo / empiezas / empieza / empezamos / empezáis / empiezan',
    indefinido: 'empecé / empezaste / empezó / empezamos / empezasteis / empezaron',
    subjuntivo: 'empiece / empieces / empiece / empecemos / empecéis / empiecen',
  },
  buscar: {
    indefinido: 'busqué / buscaste / buscó / buscamos / buscasteis / buscaron',
    subjuntivo: 'busque / busques / busque / busquemos / busquéis / busquen',
  },
  escribir: {
    perfecto: 'he escrito / has escrito / ha escrito / hemos escrito / habéis escrito / han escrito',
  },
  producir: {
    presente: 'produzco / produces / produce / producimos / producís / producen',
    indefinido: 'produje / produjiste / produjo / produjimos / produjisteis / produjeron',
    subjuntivo: 'produzca / produzcas / produzca / produzcamos / produzcáis / produzcan',
  },
  entender: {
    presente: 'entiendo / entiendes / entiende / entendemos / entendéis / entienden',
    subjuntivo: 'entienda / entiendas / entienda / entendamos / entendáis / entiendan',
  },
  pedir: {
    presente: 'pido / pides / pide / pedimos / pedís / piden',
    indefinido: 'pedí / pediste / pidió / pedimos / pedisteis / pidieron',
    subjuntivo: 'pida / pidas / pida / pidamos / pidáis / pidan',
  },
  recordar: {
    presente: 'recuerdo / recuerdas / recuerda / recordamos / recordáis / recuerdan',
  },
  mantener: {
    presente: 'mantengo / mantienes / mantiene / mantenemos / mantenéis / mantienen',
    indefinido: 'mantuve / mantuviste / mantuvo / mantuvimos / mantuvisteis / mantuvieron',
    futuro: 'mantendré / mantendrás / mantendrá / mantendremos / mantendréis / mantendrán',
  },
  leer: {
    presente: 'leo / lees / lee / leemos / leéis / leen',
    indefinido: 'leí / leíste / leyó / leímos / leísteis / leyeron',
    imperfecto: 'leía / leías / leía / leíamos / leíais / leían',
    perfecto: 'he leído / has leído / ha leído / hemos leído / habéis leído / han leído',
  },
  caer: {
    presente: 'caigo / caes / cae / caemos / caéis / caen',
    indefinido: 'caí / caíste / cayó / caímos / caísteis / cayeron',
    subjuntivo: 'caiga / caigas / caiga / caigamos / caigáis / caigan',
  },
  crear: {
    indefinido: 'creé / creaste / creó / creamos / creasteis / crearon',
    subjuntivo: 'cree / crees / cree / creemos / creéis / creen',
  },
  abrir: {
    perfecto: 'he abierto / has abierto / ha abierto / hemos abierto / habéis abierto / han abierto',
  },
  oír: {
    presente: 'oigo / oyes / oye / oímos / oís / oyen',
    indefinido: 'oí / oíste / oyó / oímos / oísteis / oyeron',
    imperfecto: 'oía / oías / oía / oíamos / oíais / oían',
    perfecto: 'he oído / has oído / ha oído / hemos oído / habéis oído / han oído',
    futuro: 'oiré / oirás / oirá / oiremos / oiréis / oirán',
    subjuntivo: 'oiga / oigas / oiga / oigamos / oigáis / oigan',
  },
  convertir: {
    presente: 'convierto / conviertes / convierte / convertimos / convertís / convierten',
    indefinido: 'convertí / convertiste / convirtió / convertimos / convertisteis / convirtieron',
  },
  traer: {
    presente: 'traigo / traes / trae / traemos / traéis / traen',
    indefinido: 'traje / trajiste / trajo / trajimos / trajisteis / trajeron',
    perfecto: 'he traído / has traído / ha traído / hemos traído / habéis traído / han traído',
    subjuntivo: 'traiga / traigas / traiga / traigamos / traigáis / traigan',
  },
  morir: {
    presente: 'muero / mueres / muere / morimos / morís / mueren',
    indefinido: 'morí / moriste / murió / morimos / moristeis / murieron',
    perfecto: 'he muerto / has muerto / ha muerto / hemos muerto / habéis muerto / han muerto',
    subjuntivo: 'muera / mueras / muera / muramos / muráis / mueran',
  },
  realizar: {
    indefinido: 'realicé / realizaste / realizó / realizamos / realizasteis / realizaron',
    subjuntivo: 'realice / realices / realice / realicemos / realicéis / realicen',
  },
  suponer: {
    indefinido: 'supuse / supusiste / supuso / supusimos / supusisteis / supusieron',
    perfecto: 'he supuesto / has supuesto / ha supuesto / hemos supuesto / habéis supuesto / han supuesto',
  },
  dirigir: {
    presente: 'dirijo / diriges / dirige / dirigimos / dirigís / dirigen',
    subjuntivo: 'dirija / dirijas / dirija / dirijamos / dirijáis / dirijan',
  },
  jugar: {
    presente: 'juego / juegas / juega / jugamos / jugáis / juegan',
    indefinido: 'jugué / jugaste / jugó / jugamos / jugasteis / jugaron',
    subjuntivo: 'juegue / juegues / juegue / juguemos / juguéis / jueguen',
  },
  servir: {
    presente: 'sirvo / sirves / sirve / servimos / servís / sirven',
    indefinido: 'serví / serviste / sirvió / servimos / servisteis / sirvieron',
  },
  cambiar: {
    presente: 'cambio / cambias / cambia / cambiamos / cambiáis / cambian',
    subjuntivo: 'cambie / cambies / cambie / cambiemos / cambiéis / cambien',
  },
  descubrir: {
    perfecto: 'he descubierto / has descubierto / ha descubierto / hemos descubierto / habéis descubierto / han descubierto',
  },
};

test('100 unique verbs, ranked in order', () => {
  assert.equal(VERBS.length, 100);
  assert.equal(new Set(VERBS.map((v) => v.inf)).size, 100);
  VERBS.forEach((v, i) => assert.equal(v.rank, i + 1));
});

test('hand-written tables match the engine', () => {
  for (const [inf, tenses] of Object.entries(EXPECTED)) {
    const v = verb(inf);
    assert.ok(v, inf);
    for (const [tense, forms] of Object.entries(tenses)) assert.deepEqual(conjugate(v, tense), T(forms), `${inf} ${tense}`);
  }
});

test('every form is well-formed', () => {
  for (const v of VERBS) for (const t of TENSES) {
    const forms = conjugate(v, t);
    assert.equal(forms.length, 6, `${v.inf} ${t}`);
    for (const f of forms) {
      assert.match(f, /^[a-zñáéíóúü]+( [a-zñáéíóúü]+)?$/, `${v.inf} ${t}: ${f}`);
      for (const w of f.split(' ')) assert.ok((w.match(/[áéíóú]/g) ?? []).length <= 1, `two accents: ${f}`);
      assert.ok(!/(.)\1\1/.test(f), `triple letter: ${f}`);
    }
  }
});

test('items: unique ids, every topic filled, options filter', () => {
  const ids = section.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const t of section.topics) assert.ok(section.items.filter((i) => i.topic === t.id).length >= 400, t.id);
  assert.ok(!section.items.some((i) => i.verb.inf === 'haber' && i.tense === 'perfecto'));
  assert.ok(!section.items.some((i) => i.verb.inf === 'ocurrir' && i.person === 0));
  const few = section.filterItems(section.items, { vosotros: false, top: 25 });
  assert.ok(few.length && few.every((i) => i.person !== 4 && i.verb.rank <= 25));
});

test('answers: pronoun, case and spacing are ignored; accents are not', () => {
  const v = verb('hablar');
  assert.equal(normalizeAnswer('  Yo   HABLO '), 'hablo');
  assert.equal(normalizeAnswer('Nosotros hemos hablado.'), 'hemos hablado');
  assert.ok(diagnose(v, 'presente', 0, 'yo hablo').correct);
  assert.ok(diagnose(v, 'perfecto', 3, 'hemos hablado').correct);
  const acc = diagnose(v, 'indefinido', 2, 'hablo');
  assert.ok(!acc.correct && /accents/.test(acc.whys[0]));
});

test('diagnose names the person, tense or regularisation mistake', () => {
  assert.match(diagnose(verb('hablar'), 'presente', 0, 'hablamos').whys[0], /nosotros form/);
  assert.match(diagnose(verb('hablar'), 'presente', 0, 'hablé').whys[0], /pretérito indefinido/);
  assert.match(diagnose(verb('tener'), 'indefinido', 2, 'tenió').whys[0], /regular form/);
  assert.match(diagnose(verb('pensar'), 'presente', 0, 'penso').whys[0], /regular form/);
  assert.match(diagnose(verb('hacer'), 'perfecto', 0, 'hecho').whys[0], /two words/);
});

test('every form has at least one rule note', () => {
  for (const v of VERBS) for (const t of TENSES) for (const p of [0, 1, 2, 3, 4, 5]) assert.ok(notesFor(v, t, p).length, `${v.inf} ${t} ${p}`);
});

// `node tests/es-verbs.test.js` also prints every verb in every tense, for proofreading.
if (process.argv[1]?.endsWith('es-verbs.test.js')) {
  for (const v of VERBS) {
    console.log(`\n${v.rank}. ${v.inf} – ${v.en}`);
    for (const t of TENSES) console.log(`  ${t.padEnd(12)} ${conjugate(v, t).map((f, p) => (v.persons && !v.persons.includes(p) ? `(${f})` : f)).join(', ')}`);
  }
  console.log(`\n${PERSONS.join(' · ')}`);
}
