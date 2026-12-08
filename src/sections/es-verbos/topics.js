// One topic per tense. Ids are prefixed with es- because topic ids are stats keys shared by all sections.
// `examples` are tables ({ head, rows }).

const P = ['', 'yo', 'tú', 'él/ella/usted', 'nosotros', 'vosotros', 'ellos/ustedes'];
const table = (head, ...cols) => ({ head: ['', ...head], rows: P.slice(1).map((p, i) => [p, ...cols.map((c) => c.split(' ')[i])]) });

export const TOPICS = [
  {
    id: 'es-presente',
    tense: 'presente',
    title: 'Presente',
    en: 'Present tense',
    tip: 'Stem changes (e → ie, o → ue, e → i) happen everywhere except nosotros and vosotros.',
    theory: `
      <p>Drop <em>-ar / -er / -ir</em> and add the endings. The ending alone shows the person, so the pronoun is
      usually left out: <em>hablo</em> = I speak.</p>
      <p><strong>Stem-changing verbs</strong> change the vowel when the stress falls on the stem – every form except
      nosotros and vosotros ("the boot"): <em>pienso, piensas, piensa, <u>pensamos</u>, <u>pensáis</u>, piensan</em>.
      The three types: <strong>e → ie</strong> (pensar, querer, sentir), <strong>o → ue</strong> (poder, volver,
      contar; jugar has u → ue), <strong>e → i</strong> (pedir, seguir, servir – only -ir verbs).</p>
      <p><strong>Irregular yo forms:</strong> -go verbs (tengo, hago, pongo, salgo, digo, vengo, traigo, caigo, oigo),
      -zco verbs (conozco, parezco, produzco) and one-offs (soy, estoy, voy, doy, sé, veo, he).</p>
      <p><strong>usted / ustedes</strong> (formal "you") take the él / ellos form: <em>usted habla</em>.</p>`,
    examples: [
      table(['hablar', 'comer', 'vivir'], 'hablo hablas habla hablamos habláis hablan', 'como comes come comemos coméis comen', 'vivo vives vive vivimos vivís viven'),
      table(['pensar (ie)', 'poder (ue)', 'pedir (i)'], 'pienso piensas piensa pensamos pensáis piensan', 'puedo puedes puede podemos podéis pueden', 'pido pides pide pedimos pedís piden'),
    ],
  },
  {
    id: 'es-indefinido',
    tense: 'indefinido',
    title: 'Indefinido',
    en: 'Preterite – completed past',
    tip: 'Regular forms carry an accent in yo and él (hablé, habló); irregular stems (tuve, hice) have none.',
    theory: `
      <p>For completed actions in the past, usually with a finished time: <em>Ayer hablé con ella.</em> Also called
      <em>pretérito perfecto simple</em>.</p>
      <p>Regular endings: <strong>-ar</strong> -é, -aste, -ó, -amos, -asteis, -aron · <strong>-er/-ir</strong> -í,
      -iste, -ió, -imos, -isteis, -ieron. The accent matters: <em>hablo</em> (I speak) vs <em>habló</em> (he spoke).</p>
      <p><strong>Spelling changes in yo:</strong> -car → qué (busqué), -gar → gué (llegué), -zar → cé (empecé).</p>
      <p><strong>Vowel stems</strong> (leer, creer, caer, oír): i → y in él/ellos – <em>leyó, leyeron</em>.</p>
      <p><strong>-ir stem-changers</strong> change in él/ellos only: <em>sintió, pidió, siguió, murió</em>.</p>
      <p><strong>Irregular stems</strong> take -e, -iste, -o, -imos, -isteis, -ieron with no accents: tuv- (tener),
      estuv-, pud-, pus-, quis-, sup-, vin-, hic- (hizo), hub-; after j the ellos ending is -eron: <em>dijeron,
      trajeron, produjeron</em>. <strong>ser and ir share</strong> fui, fuiste, fue, fuimos, fuisteis, fueron.</p>`,
    examples: [
      table(['hablar', 'comer', 'tener', 'decir'], 'hablé hablaste habló hablamos hablasteis hablaron', 'comí comiste comió comimos comisteis comieron', 'tuve tuviste tuvo tuvimos tuvisteis tuvieron', 'dije dijiste dijo dijimos dijisteis dijeron'),
    ],
  },
  {
    id: 'es-imperfecto',
    tense: 'imperfecto',
    title: 'Imperfecto',
    en: 'Imperfect – ongoing or habitual past',
    tip: 'Only three irregular verbs: ser (era), ir (iba), ver (veía). Everything else is -aba or -ía.',
    theory: `
      <p>For the background, ongoing or repeated actions in the past: <em>Cuando era niño, vivía en Madrid.</em>
      ("used to …", "was …-ing"). The indefinido tells what happened; the imperfecto describes how things were.</p>
      <p><strong>-ar</strong> -aba, -abas, -aba, -ábamos, -abais, -aban · <strong>-er/-ir</strong> -ía, -ías, -ía,
      -íamos, -íais, -ían. Note the accent in <em>hablábamos</em> and on every -ía.</p>
      <p>The easiest tense: no stem changes, and only <strong>ser, ir and ver</strong> are irregular.</p>`,
    examples: [
      table(['hablar', 'vivir', 'ser', 'ir', 'ver'], 'hablaba hablabas hablaba hablábamos hablabais hablaban', 'vivía vivías vivía vivíamos vivíais vivían', 'era eras era éramos erais eran', 'iba ibas iba íbamos ibais iban', 'veía veías veía veíamos veíais veían'),
    ],
  },
  {
    id: 'es-perfecto',
    tense: 'perfecto',
    title: 'Perfecto',
    en: 'Present perfect – he hablado',
    tip: 'haber (he, has, ha, hemos, habéis, han) + participle; watch the irregular participles: hecho, dicho, visto, puesto, escrito, vuelto.',
    theory: `
      <p>For the past connected to now: <em>Hoy he trabajado mucho. ¿Has estado en Perú?</em> In Spain it is used for
      today and this week; in much of Latin America the indefinido is preferred.</p>
      <p>Form: <strong>haber</strong> in the present + <strong>participle</strong>. Participles: -ar → <em>-ado</em>,
      -er/-ir → <em>-ido</em>; with a vowel stem the i takes an accent (<em>leído, creído, oído, traído</em>).
      The participle never changes: <em>ella ha hablado</em>.</p>
      <p><strong>Irregular participles:</strong> hacer → hecho, decir → dicho, ver → visto, poner → puesto,
      escribir → escrito, abrir → abierto, volver → vuelto, morir → muerto, descubrir → descubierto,
      suponer → supuesto.</p>`,
    examples: [
      table(['haber', '+ hablar', '+ hacer'], 'he has ha hemos habéis han', 'hablado hablado hablado hablado hablado hablado', 'hecho hecho hecho hecho hecho hecho'),
    ],
  },
  {
    id: 'es-futuro',
    tense: 'futuro',
    title: 'Futuro',
    en: 'Future',
    tip: 'Infinitive + -é, -ás, -á, -emos, -éis, -án. Twelve verbs have a short stem: tendr-, har-, dir-, podr-, sabr-, querr-, pondr-, saldr-, vendr-, habr-…',
    theory: `
      <p>The whole <strong>infinitive is the stem</strong>, for all three groups: <em>hablaré, comeré, viviré</em>.
      Endings: -é, -ás, -á, -emos, -éis, -án (all but nosotros have an accent).</p>
      <p><strong>Irregular stems</strong> (the endings stay regular): tener → tendr-, poner → pondr-, salir → saldr-,
      venir → vendr-, poder → podr-, saber → sabr-, haber → habr-, querer → querr-, hacer → har-, decir → dir-.
      Compounds follow: mantener → mantendr-, suponer → supondr-.</p>
      <p>In speech <em>ir a + infinitive</em> (voy a hablar) is more common for plans; the futuro is also used for
      guesses: <em>Serán las ocho</em> = it must be about eight.</p>`,
    examples: [
      table(['hablar', 'tener', 'hacer', 'decir'], 'hablaré hablarás hablará hablaremos hablaréis hablarán', 'tendré tendrás tendrá tendremos tendréis tendrán', 'haré harás hará haremos haréis harán', 'diré dirás dirá diremos diréis dirán'),
    ],
  },
  {
    id: 'es-condicional',
    tense: 'condicional',
    title: 'Condicional',
    en: 'Conditional – would …',
    tip: 'Same stem as the future (hablar-, tendr-, har-) + the -ía endings of the imperfect.',
    theory: `
      <p>"Would": <em>Me gustaría un café. Yo no lo haría.</em> Also polite requests (<em>¿Podrías ayudarme?</em>).</p>
      <p>Form: the <strong>future stem</strong> + <strong>-ía, -ías, -ía, -íamos, -íais, -ían</strong>. So regular
      verbs use the infinitive (<em>hablaría, comería</em>), and the irregular future stems carry over
      (<em>tendría, haría, diría, podría, querría, saldría</em>).</p>`,
    examples: [
      table(['hablar', 'poder', 'hacer'], 'hablaría hablarías hablaría hablaríamos hablaríais hablarían', 'podría podrías podría podríamos podríais podrían', 'haría harías haría haríamos haríais harían'),
    ],
  },
  {
    id: 'es-subjuntivo',
    tense: 'subjuntivo',
    title: 'Subjuntivo',
    en: 'Present subjunctive',
    tip: 'Take the yo form of the present, drop -o, add the "opposite" vowel: tengo → tenga, hablo → hable.',
    theory: `
      <p>Used after wishes, doubts, feelings and some conjunctions: <em>Quiero que <strong>vengas</strong>.
      Espero que <strong>tengas</strong> razón. Cuando <strong>llegue</strong>, te llamo.</em></p>
      <p>Form: <strong>yo form of the present, minus -o</strong>, plus the opposite vowel: -ar verbs take
      <em>-e, -es, -e, -emos, -éis, -en</em>; -er/-ir verbs take <em>-a, -as, -a, -amos, -áis, -an</em>.
      Irregular yo forms carry over to every person: <em>tengo → tenga, tengamos; conozco → conozca</em>.</p>
      <p><strong>Stem changes</strong> follow the present (piense, pensemos); -ir stem-changers also change in
      nosotros/vosotros: <em>sintamos, pidamos, muramos</em>.</p>
      <p><strong>Spelling:</strong> busque, llegue, empiece (c → qu, g → gu, z → c before e).</p>
      <p><strong>Six irregulars:</strong> ser → sea, ir → vaya, estar → esté, dar → dé, saber → sepa, haber → haya.</p>`,
    examples: [
      table(['hablar', 'comer', 'tener', 'pedir'], 'hable hables hable hablemos habléis hablen', 'coma comas coma comamos comáis coman', 'tenga tengas tenga tengamos tengáis tengan', 'pida pidas pida pidamos pidáis pidan'),
      table(['ser', 'ir', 'estar', 'dar', 'saber'], 'sea seas sea seamos seáis sean', 'vaya vayas vaya vayamos vayáis vayan', 'esté estés esté estemos estéis estén', 'dé des dé demos deis den', 'sepa sepas sepa sepamos sepáis sepan'),
    ],
  },
];
