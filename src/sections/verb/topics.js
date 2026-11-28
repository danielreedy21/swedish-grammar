// Theory for each verb topic. `examples` are tables ({ head, rows }).

export const TOPICS = [
  {
    id: 'grupper',
    title: 'Verbgrupper',
    en: 'The four verb groups',
    tip: 'Presensformen avslöjar gruppen: -ar → grupp 1, -er → 2 eller 4, bara -r → 3.',
    theory: `
      <p>Swedish verbs have four main forms: <strong>infinitiv</strong> (att tala), <strong>presens</strong> (talar),
      <strong>preteritum</strong> (talade) and <strong>supinum</strong> (har talat). They fall into four groups:</p>
      <p><strong>1. -ar</strong> – the largest group, all regular: tala – talar – talade – talat. New verbs go here
      (googla, mejla).</p>
      <p><strong>2. -er</strong> – preteritum -de or -te depending on the last sound of the stem:<br>
      <strong>2a</strong> voiced sound (g, l, m, n, r, v …) → <em>-de</em>: stänga – stänger – stängde – stängt<br>
      <strong>2b</strong> voiceless sound (k, p, s, t, x) → <em>-te</em>: köpa – köper – köpte – köpt</p>
      <p><strong>3. short verbs</strong> – the infinitive doesn't end in -a: bo – bor – bodde – bott.</p>
      <p><strong>4. strong and irregular</strong> – the vowel changes, supinum often ends in -it: skriva – skriver –
      skrev – skrivit. These are few but very common, so they need memorising.</p>
      <p>The present tense is the best clue: <em>-ar</em> means group 1; <em>-er</em> means group 2 or 4.</p>`,
    examples: [
      {
        head: ['Grupp', 'Infinitiv', 'Presens', 'Preteritum', 'Supinum'],
        rows: [
          ['1', 'tala', 'talar', 'talade', 'talat'],
          ['2a', 'stänga', 'stänger', 'stängde', 'stängt'],
          ['2b', 'köpa', 'köper', 'köpte', 'köpt'],
          ['3', 'bo', 'bor', 'bodde', 'bott'],
          ['4', 'skriva', 'skriver', 'skrev', 'skrivit'],
        ],
      },
    ],
  },
  {
    id: 'starka',
    title: 'Starka verb',
    en: 'Strong and irregular verbs',
    tip: 'Lär dig starka verb i familjer efter vokalmönster: skriva – skrev – skrivit, dricka – drack – druckit.',
    theory: `
      <p>Strong verbs change their <strong>vowel</strong> instead of adding -de/-te. They're easier to learn in
      families that share a vowel pattern:</p>
      <p><strong>i – e – i:</strong> skriva – skrev – skrivit, bita – bet – bitit, bli – blev – blivit<br>
      <strong>i – a – u:</strong> dricka – drack – druckit, sitta – satt – suttit, springa – sprang – sprungit, vinna – vann – vunnit<br>
      <strong>y/ju – ö – u:</strong> flyga – flög – flugit, frysa – frös – frusit, bjuda – bjöd – bjudit<br>
      <strong>ä – a – u:</strong> bära – bar – burit, stjäla – stal – stulit<br>
      <strong>a – o – a:</strong> ta – tog – tagit, slå – slog – slagit</p>
      <p>And some are simply irregular – the most common verbs of all: <em>vara – är – var – varit, ha – har – hade –
      haft, gå – går – gick – gått, göra – gör – gjorde – gjort, säga – säger – sa – sagt, veta – vet – visste – vetat,
      kunna – kan – kunde – kunnat, vilja – vill – ville – velat</em>.</p>`,
    examples: [
      {
        head: ['Mönster', 'Infinitiv', 'Preteritum', 'Supinum'],
        rows: [
          ['i – e – i', 'skriva', 'skrev', 'skrivit'],
          ['i – a – u', 'dricka', 'drack', 'druckit'],
          ['y – ö – u', 'flyga', 'flög', 'flugit'],
          ['ä – a – u', 'bära', 'bar', 'burit'],
          ['a – o – a', 'ta', 'tog', 'tagit'],
          ['oregelbundet', 'gå', 'gick', 'gått'],
        ],
      },
    ],
  },
  {
    id: 'imperativ',
    title: 'Imperativ',
    en: 'Commands',
    tip: 'Grupp 1 och 3: imperativ = infinitiv (tala!, bo!). Övriga: ta bort -a (köp!, skriv!).',
    theory: `
      <p>The imperative (command form) is built from the infinitive:</p>
      <p><strong>Group 1 and 3:</strong> same as the infinitive: <em>Tala långsamt! Titta! Bo kvar!</em></p>
      <p><strong>Group 2 and 4:</strong> drop the final <em>-a</em>: <em>köpa → Köp! stänga → Stäng! skriva → Skriv!
      komma → Kom!</em> (a word never ends in -mm in writing, so <em>glömma → Glöm!</em>)</p>
      <p>Short verbs keep their form: <em>Gå! Ta! Se!</em>, and <em>vara → Var!</em>, <em>göra → Gör!</em>,
      <em>säga → Säg!</em></p>`,
    examples: [
      {
        head: ['Infinitiv', 'Imperativ'],
        rows: [
          ['tala (1)', 'Tala!'],
          ['stänga (2a)', 'Stäng!'],
          ['köpa (2b)', 'Köp!'],
          ['bo (3)', 'Bo!'],
          ['skriva (4)', 'Skriv!'],
          ['komma (4)', 'Kom!'],
        ],
      },
    ],
  },
  {
    id: 'tempus',
    title: 'Preteritum eller perfekt?',
    en: 'Past tense vs present perfect',
    tip: 'Bestämd tidpunkt (i går, 2015, när …) → preteritum. Ingen tidpunkt, erfarenhet, pågår fortfarande → perfekt.',
    theory: `
      <p><strong>Preteritum</strong> (såg, bodde) is for something that happened at a <strong>specific time</strong>
      in the past – often with a time word: <em>i går, i lördags, förra året, 2015, för två år sedan, när jag var
      liten</em>.</p>
      <p><strong>Perfekt</strong> (har sett, har bott) is for the past <strong>without a specific time</strong>:
      experience (<em>Har du någonsin varit i Japan?</em>), something finished that matters now (<em>Jag har redan
      läst den</em>), and something that started in the past and is still going on (<em>Jag har bott här i tre år</em>).</p>
      <p>Perfekt + a specific past time is a typical mistake: <span class="bad">✗ Jag har sett filmen i går.</span>
      <span class="good">✓ Jag såg filmen i går.</span></p>
      <p>After <em>har/hade</em> comes the <strong>supinum</strong>, never the past tense:
      <span class="bad">✗ har skrev</span> <span class="good">✓ har skrivit</span>.</p>
      <p><strong>Pluskvamperfekt</strong> (hade + supinum) is for something that happened before another past event:
      <em>Jag hade somnat när du ringde.</em></p>`,
    examples: [
      {
        head: ['Preteritum', 'Perfekt'],
        rows: [
          ['Jag såg filmen i går.', 'Jag har sett filmen.'],
          ['Vi flyttade hit 2015.', 'Vi har bott här i tio år.'],
          ['Var du i Japan förra året?', 'Har du någonsin varit i Japan?'],
        ],
      },
    ],
  },
  {
    id: 'infinitiv',
    title: 'Infinitiv med eller utan att',
    en: 'Infinitive with or without att',
    tip: 'Hjälpverb (kan, vill, ska, måste, brukar …) + infinitiv utan att. Andra verb och uttryck + att.',
    theory: `
      <p><strong>Without att</strong> after modal auxiliaries: <em>kan, vill, ska, måste, får, bör, behöver, skulle
      vilja</em> – and <em>brukar, verkar, tänker</em> (= plan to): <em>Jag vill åka hem. Hon brukar dricka te.
      Hon verkar vara trött.</em></p>
      <p><strong>With att</strong> after other verbs, adjectives and prepositions: <em>Jag tycker om att läsa.
      Det är roligt att dansa. Vi är trötta på att vänta.</em></p>
      <p>Either way the verb is in the <strong>infinitive</strong> (åka), never the present (åker):
      <span class="bad">✗ Jag vill åker hem.</span></p>`,
    examples: [
      {
        head: ['Utan att', 'Med att'],
        rows: [
          ['Jag vill åka hem.', 'Jag tycker om att åka tåg.'],
          ['Du måste äta.', 'Det är viktigt att äta.'],
          ['Hon brukar läsa.', 'Hon älskar att läsa.'],
          ['Han verkar vara trött.', 'Han är trött på att vänta.'],
        ],
      },
    ],
  },
];
