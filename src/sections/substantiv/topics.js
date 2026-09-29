// Theory for each noun topic. `examples` are lists of nouns (by singular) shown as paradigm tables.

export const TOPICS = [
  {
    id: 'genus',
    title: 'En eller ett?',
    en: 'Gender',
    tip: 'Lär dig varje substantiv tillsammans med en/ett – och titta efter ändelser som avslöjar genus.',
    theory: `
      <p>Every Swedish noun is either an <strong>en-word</strong> (utrum) or an <strong>ett-word</strong> (neutrum).
      About three out of four nouns are en-words, but there's no reliable rule for most words, so the best habit is
      to <strong>always learn a noun together with its article</strong>: not <em>bil</em>, but <em>en bil</em>.</p>
      <p>Some endings do give it away:</p>
      <p><strong>en:</strong> <em>-ing/-ning</em> (en tidning), <em>-het</em> (en möjlighet), <em>-tion</em> (en station),
      <em>-ist, -ism</em> (en turist), <em>-are</em> (en lärare), <em>-nad, -dom</em> (en månad, en sjukdom), and most
      words on <em>-a</em> (en flicka) – except <em>ett öga, ett öra, ett hjärta</em>.</p>
      <p><strong>ett:</strong> <em>-um</em> (ett museum), <em>-ande/-ende</em> for things (ett meddelande, ett leende),
      <em>-eri</em> (ett bageri).</p>
      <p><strong>Compounds</strong> take the gender of their <strong>last part</strong>:
      <em>ett hus → ett sjukhus</em>, <em>en boll → en fotboll</em>.</p>
      <p>Gender matters because it decides the definite ending (<em>bilen / huset</em>), the plural group, and the
      form of adjectives and pronouns.</p>`,
    examples: [['bil', 'hus', 'tidning', 'museum', 'sjukhus']],
  },
  {
    id: 'bestamd',
    title: 'Bestämd form',
    en: 'Definite singular',
    tip: 'En-ord får -en (-n efter vokal), ett-ord får -et (-t efter vokal).',
    theory: `
      <p>Swedish puts "the" <strong>at the end</strong> of the noun:</p>
      <p><strong>en-words: -en</strong> (en bil → bilen), just <strong>-n</strong> after a vowel (en flicka → flickan,
      en sko → skon).</p>
      <p><strong>ett-words: -et</strong> (ett hus → huset), just <strong>-t</strong> after a vowel (ett äpple → äpplet).</p>
      <p>Watch out for:</p>
      <p>• Words ending in unstressed <em>-el, -er, -en</em>: en-words just add <em>-n</em> (en fågel → fågeln,
      en syster → systern), while ett-words drop the <em>e</em> (ett fönster → fönstret).</p>
      <p>• Short vowel + one consonant: the consonant doubles (ett rum → rummet, en vän → vännen).</p>
      <p>• <em>-um</em> words drop the <em>-um</em>: ett museum → museet.</p>`,
    examples: [['bil', 'flicka', 'hus', 'äpple', 'fågel', 'fönster', 'rum']],
  },
  {
    id: 'plural',
    title: 'Plural',
    en: 'The five plural groups',
    tip: 'Genus + hur ordet slutar avgör oftast pluralgruppen.',
    theory: `
      <p>Swedish nouns fall into <strong>five plural groups</strong>. The article and the ending of the word usually
      tell you which one:</p>
      <p><strong>1. -or</strong> – en-words ending in <em>-a</em>: en flicka → flickor</p>
      <p><strong>2. -ar</strong> – most other one-syllable en-words, and en-words on unstressed <em>-e, -el, -en, -er</em>:
      en bil → bilar, en pojke → pojkar, en fågel → fåglar</p>
      <p><strong>3. -er / -r</strong> – loanwords and words stressed on the last syllable, <em>-het, -tion, -ist</em>:
      en telefon → telefoner; words ending in a stressed vowel just add <em>-r</em>: en sko → skor. A few ett-words:
      ett museum → museer</p>
      <p><strong>4. -n</strong> – ett-words ending in a vowel: ett äpple → äpplen</p>
      <p><strong>5. no ending</strong> – ett-words ending in a consonant: ett hus → hus; and en-words for people on
      <em>-are, -er, -ande</em>: en lärare → lärare</p>
      <p>Groups 2 and 3 overlap the most – when a one-syllable en-word isn't obvious, learn its plural with it.</p>`,
    examples: [['flicka', 'bil', 'telefon', 'äpple', 'hus', 'lärare']],
  },
  {
    id: 'bestamdpl',
    title: 'Bestämd plural',
    en: 'Definite plural',
    tip: 'Plural på -r → -na, plural på -n → -a, ingen pluraländelse → -en.',
    theory: `
      <p>The definite plural ("the cars") is built from the <strong>indefinite plural</strong>, so get the plural
      right first:</p>
      <p><strong>-na</strong> after a plural ending in <em>-r</em> (groups 1–3): bilar → bilarna, flickor → flickorna</p>
      <p><strong>-a</strong> after a plural ending in <em>-n</em> (group 4): äpplen → äpplena</p>
      <p><strong>-en</strong> for ett-words with no plural ending (group 5): hus → husen, barn → barnen</p>
      <p>En-words on <em>-are</em> drop the <em>e</em>: lärare → lärarna. On <em>-er</em>, just add <em>-na</em>:
      musiker → musikerna.</p>`,
    examples: [['bil', 'flicka', 'äpple', 'hus', 'lärare']],
  },
  {
    id: 'oregelbundna',
    title: 'Oregelbundna',
    en: 'Irregular nouns',
    tip: 'Oregelbundna former måste läras in utantill – öva dem ofta.',
    theory: `
      <p>A small group of very common nouns change their <strong>vowel</strong> in the plural (umlaut), and some are
      irregular in other ways. They have to be memorised, but there aren't many:</p>
      <p><strong>o → ö:</strong> en bok → böcker, en fot → fötter, en son → söner, en bonde → bönder, en bror → bröder</p>
      <p><strong>a → ä:</strong> en hand → händer, en stad → städer, ett land → länder, en natt → nätter,
      en tand → tänder, en strand → stränder, en man → män</p>
      <p><strong>Other:</strong> en mus → möss, en gås → gäss, ett öga → ögon, ett öra → öron, en dotter → döttrar</p>
      <p>Compounds inherit the irregularity: en skolbok → skolböcker.</p>`,
    examples: [['bok', 'hand', 'man', 'öga', 'mus']],
  },
];
