// Theory for each word-order topic. `examples` are clause specs rendered as scheme tables.

export const TOPICS = [
  {
    id: 'v2',
    title: 'Rak ordföljd',
    en: 'Straight word order & V2',
    tip: 'Det finita verbet står alltid på plats 2 i en huvudsats.',
    theory: `
      <p>In a Swedish main clause (<em>huvudsats</em>) the <strong>finite verb</strong> – the verb that carries tense
      (<em>är, har, ska, kan, läser, läste</em>) – is <strong>always element number two</strong>. This is the V2 rule.</p>
      <p>In straight word order (<em>rak ordföljd</em>) the subject fills position 1. Non-finite verbs (infinitive
      <em>läsa</em>, supine <em>läst</em>) come later, followed by objects and then adverbials.</p>
      <p>End adverbials usually go <strong>manner – place – time</strong> (<em>sätt – plats – tid</em>):
      <em>Jag läser tidningen på tåget på morgonen.</em></p>`,
    examples: [
      { c: ['M: F=jag | v=läser | O=tidningen | A=på tåget+på morgonen'] },
      { c: ['M: F=vi | v=ska | V=köpa | O=en ny bil'] },
    ],
  },
  {
    id: 'inversion',
    title: 'Omvänd ordföljd',
    en: 'Inversion after a fronted element',
    tip: 'Något annat än subjektet först → verb, sedan subjekt.',
    theory: `
      <p>Only <strong>one</strong> element may stand before the finite verb. If you start with anything other than
      the subject – a time (<em>igår, nästa år</em>), a place (<em>i Stockholm</em>), an object (<em>den filmen</em>)
      or a linking adverb (<em>därför, sedan, nu, tyvärr</em>) – the verb <strong>still</strong> comes second and the
      subject moves to <strong>after the verb</strong>.</p>
      <p class="bad">✗ Igår jag gick på bio.</p>
      <p class="good">✓ Igår gick jag på bio.</p>
      <p>Swedes front things all the time, so this is one of the most important patterns to automate.</p>`,
    examples: [
      { c: ['M: F=igår | v=gick | s=jag | A=på bio'] },
      { c: ['M: F=den filmen | v=har | s=jag | a=redan | V=sett'] },
    ],
  },
  {
    id: 'satsadverbial',
    title: 'Satsadverbial',
    en: 'Placement of inte, aldrig, alltid …',
    tip: 'Huvudsats: satsadverbialet står efter det finita verbet (och efter subjektet vid inversion).',
    theory: `
      <p>Sentence adverbs modify the whole clause: <em>inte, aldrig, alltid, ofta, sällan, redan, nog, gärna,
      också, bara, kanske, tyvärr, verkligen</em>.</p>
      <p>In a <strong>main clause</strong> they come <strong>right after the finite verb</strong> – or right after the
      subject when the subject follows the verb (inversion). With an auxiliary they sit between the auxiliary and the
      main verb.</p>
      <p>Swedish has no "do": <span class="bad">✗ Jag gör inte äta kött</span> → <span class="good">✓ Jag äter inte kött.</span></p>`,
    examples: [
      { c: ['M: F=jag | v=äter | a=inte | O=kött'] },
      { c: ['M: F=vi | v=har | a=alltid | V=bott | A=här'] },
      { c: ['M: F=idag | v=jobbar | s=jag | a=inte'] },
    ],
  },
  {
    id: 'fragor',
    title: 'Frågor',
    en: 'Questions',
    tip: 'Ja/nej-fråga: verbet först. Frågeordsfråga: frågeord + verb + subjekt.',
    theory: `
      <p><strong>Yes/no questions</strong> start with the finite verb; position 1 is empty:
      <em>Talar du svenska?</em></p>
      <p><strong>Question-word questions</strong> put the question word in position 1, then the verb, then the subject:
      <em>Var bor du?</em> – V2 again.</p>
      <p>If the question word <em>is</em> the subject (<em>vem, vad</em>), there's no separate subject:
      <em>Vem bor här?</em></p>`,
    examples: [
      { c: ['M: v=talar | s=du | O=svenska'], p: '?' },
      { c: ['M: F=varför | v=kom | s=du | a=inte'], p: '?' },
    ],
  },
  {
    id: 'bisatser',
    title: 'Bisatser (BIFF)',
    en: 'Subordinate clauses',
    tip: 'BIFF – i bisatser står satsadverbialet före det finita verbet.',
    theory: `
      <p>Subordinate clauses (<em>bisatser</em>) start with a subordinator – <em>att, eftersom, när, om, som, fast,
      trots att, innan, medan, därför att, så att, tills</em> – and <strong>do not follow V2</strong>.</p>
      <p>The order is: <strong>subordinator – subject – sentence adverb – finite verb – rest</strong>.
      Teachers remember it as <strong>BIFF</strong>: <em>“I Bisatser står Inte Före det Finita verbet.”</em></p>
      <p class="bad">✗ Jag tror att han är inte hemma.</p>
      <p class="good">✓ Jag tror att han inte är hemma.</p>
      <p>Note: <em>och, men, eller, för, så</em> are coordinating – what follows is a main clause with normal order.</p>`,
    examples: [{ c: ['M: F=jag | v=tror', 'S: k=att | s=han | a=inte | v=är | A=hemma'] }],
  },
  {
    id: 'framforstalld',
    title: 'Bisats först',
    en: 'Fronted subordinate clause',
    tip: 'En bisats först räknas som fundament → finit verb direkt efter kommat.',
    theory: `
      <p>When a subordinate clause comes first, the <strong>whole clause</strong> counts as position 1 of the main
      clause. So the main clause continues with the <strong>finite verb</strong>, then the subject.</p>
      <p class="bad">✗ När jag kom hem, barnen sov redan.</p>
      <p class="good">✓ När jag kom hem, sov barnen redan.</p>
      <p>Tip: after the comma, the verb comes immediately – “comma, verb”.</p>`,
    examples: [{ c: ['S: k=när | s=jag | v=kom | A=hem', 'M: v=sov | s=barnen | a=redan'] }],
  },
  {
    id: 'indirekta',
    title: 'Indirekta frågor',
    en: 'Indirect questions',
    tip: 'En indirekt fråga är en bisats: ingen inversion, BIFF gäller.',
    theory: `
      <p>A question embedded in a sentence (<em>Jag undrar…, Vet du…, Hon frågade…</em>) is a subordinate clause.
      The question word works as the subordinator, and the order is <strong>subject before verb</strong>.</p>
      <p class="bad">✗ Jag undrar var bor han.</p>
      <p class="good">✓ Jag undrar var han bor.</p>
      <p>Yes/no questions become <strong><em>om</em></strong> (“whether”): <em>Hon frågade om jag skulle komma.</em></p>
      <p>If the question word is the subject, add <strong><em>som</em></strong>: <em>Jag undrar vem som bor här.</em></p>`,
    examples: [
      { c: ['M: F=jag | v=undrar', 'S: k=var | s=han | v=bor'] },
      { c: ['M: F=jag | v=vet | a=inte', 'S: k=varför | s=hon | a=inte | v=ringde'] },
    ],
  },
  {
    id: 'objekt',
    title: 'Pronomen & objekt',
    en: 'Object pronouns (object shift)',
    tip: 'Obetonat pronomen + bara ett verb → pronomenet före inte.',
    theory: `
      <p>An <strong>unstressed object pronoun</strong> (<em>mig, dig, honom, henne, den, det, oss, er, dem</em>) jumps
      in front of the sentence adverb – but only when the clause has <strong>just one verb</strong>:</p>
      <p class="good">✓ Jag känner honom inte.</p>
      <p>Nouns don't move: <em>Jag känner inte Anna.</em> And with an auxiliary there's no shift:
      <em>Vi har inte sett henne.</em></p>
      <p>(When the pronoun is stressed for contrast, <em>Jag känner inte HONOM</em> is possible – the exercises assume
      normal, unstressed speech.)</p>`,
    examples: [
      { c: ['M: F=jag | v=känner | o=honom | a=inte'] },
      { c: ['M: F=jag | v=känner | a=inte | O=Anna'] },
      { c: ['M: F=vi | v=har | a=inte | V=sett | O=henne'] },
    ],
  },
];
