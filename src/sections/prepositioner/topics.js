// Theory for each preposition topic. `examples` are small tables ({ head, rows }).

export const TOPICS = [
  {
    id: 'tid',
    title: 'Tidsuttryck',
    en: 'Time expressions',
    tip: 'i fredags = förra, på fredag = kommande, på fredagar = varje. Om = in (framåt), för … sedan = ago.',
    theory: `
      <p>Time expressions are where English and Swedish differ most. The same word – <em>Friday, summer,
      Christmas</em> – takes a different preposition and form depending on whether you mean the <strong>last</strong>
      one, the <strong>coming</strong> one, or <strong>every</strong> one:</p>
      <p><strong>Last:</strong> <em>i</em> + -s/-as form: i fredags, i somras, i julas<br>
      <strong>Coming / this:</strong> <em>på</em> + weekday, <em>i</em> + season/holiday: på fredag, i sommar, i jul<br>
      <strong>Every / in general:</strong> <em>på</em> + plural or definite form: på fredagar, på sommaren</p>
      <p>How long, when, how quickly:</p>
      <p><strong>om</strong> en vecka = in a week (from now) · <strong>för</strong> en vecka <strong>sedan</strong> = a week ago ·
      <strong>i</strong> en vecka = for a week (duration) · <strong>på</strong> en vecka = in/within a week (how long it took) ·
      inte <strong>på</strong> länge = not for a long time</p>
      <p>Watch out: <em>i morse</em> = this morning (past), but <em>i morgon</em> = tomorrow.</p>
      <p>The English "for" is almost never <em>för</em> in time expressions: <em>i två år</em>, <em>på länge</em>.</p>`,
    examples: [
      {
        head: ['Förra', 'Kommande / nu', 'Varje / generellt'],
        rows: [
          ['i fredags', 'på fredag', 'på fredagar'],
          ['i somras', 'i sommar', 'på sommaren'],
          ['i vintras', 'i vinter', 'på vintern'],
          ['i julas', 'i jul', 'på julen'],
          ['i morse (this morning)', 'i kväll (tonight)', 'på morgonen'],
        ],
      },
      {
        head: ['Svenska', 'English'],
        rows: [
          ['om en vecka', 'in a week (from now)'],
          ['för en vecka sedan', 'a week ago'],
          ['i en vecka', 'for a week'],
          ['på en vecka', 'in a week (it took a week)'],
          ['inte på länge', 'not for a long time'],
          ['sedan 2019', 'since 2019'],
        ],
      },
    ],
  },
  {
    id: 'plats',
    title: 'I, på eller vid?',
    en: 'Place',
    tip: 'i = inuti/länder/städer, på = yta/öar/arbetsplatser/aktiviteter, vid = nära.',
    theory: `
      <p><strong>i</strong> – inside something with walls or borders: <em>i köket, i lådan, i bilen</em>, and
      countries, cities and regions: <em>i Sverige, i Malmö, i Skåne</em>.</p>
      <p><strong>på</strong> – on a surface: <em>på bordet, på väggen</em>; islands: <em>på Gotland, på Island</em>;
      and workplaces, institutions and activities: <em>på jobbet, på banken, på sjukhuset, på bio, på fest,
      på restaurang</em>. This is where English "at" and "in" lead you astray.</p>
      <p><strong>vid</strong> – near, by, at the edge of: <em>vid havet, vid bordet</em> (sitting at the table).</p>
      <p>Some are simply fixed: <em>på landet</em> (in the countryside), <em>på toaletten</em>, <em>i tidningen</em>.</p>`,
    examples: [
      {
        head: ['i', 'på', 'vid'],
        rows: [
          ['i köket', 'på bordet', 'vid bordet'],
          ['i Sverige', 'på Gotland', 'vid havet'],
          ['i parken', 'på jobbet', 'vid stationen'],
          ['i tidningen', 'på bio', 'vid fönstret'],
        ],
      },
    ],
  },
  {
    id: 'riktning',
    title: 'Vart eller var?',
    en: 'Direction vs location',
    tip: 'Rörelse: till, hem, ut, in. Plats: hos, hemma, ute, inne.',
    theory: `
      <p>Swedish separates <strong>movement</strong> (vart? – where to?) from <strong>location</strong> (var? – where?):</p>
      <p><strong>till</strong> = to a place: <em>Jag åker till Stockholm.</em> –
      <strong>hos</strong> = at someone's place: <em>Jag bor hos mina föräldrar, vi äter hos Anna.</em>
      (English "with my parents" is <em>hos</em>, not <em>med</em>.)</p>
      <p><strong>hem / hemma</strong>: <em>Jag går hem</em> (movement) – <em>Jag är hemma</em> (location).
      The same with <strong>ut/ute</strong> and <strong>in/inne</strong>: <em>Gå ut!</em> – <em>Barnen leker ute.</em></p>
      <p><strong>från</strong> = from: <em>Hon kommer från Chile</em> (not <em>av</em>).</p>
      <p>Transport: <em>med buss, med tåg, med bil</em> – but <em>till fots</em> (on foot).</p>`,
    examples: [
      {
        head: ['Rörelse (vart?)', 'Plats (var?)'],
        rows: [
          ['Jag åker till Anna.', 'Jag är hos Anna.'],
          ['Jag går hem.', 'Jag är hemma.'],
          ['Barnen går ut.', 'Barnen är ute.'],
          ['Kom in!', 'Vi stannar inne.'],
        ],
      },
    ],
  },
  {
    id: 'verb',
    title: 'Verb + preposition',
    en: 'Verbs with fixed prepositions',
    tip: 'Lär dig verbet och prepositionen tillsammans – översätt inte från engelskan.',
    theory: `
      <p>Many verbs take a fixed preposition, and it is almost never the one English uses. Translating word for word
      gives the classic mistakes: <em>✗ lyssna till</em>, <em>✗ tänka om</em>, <em>✗ vänta för</em>.</p>
      <p>Treat them as vocabulary: learn <em>vänta på</em>, not just <em>vänta</em>.</p>
      <p>The biggest group takes <strong>på</strong>: tänka på, vänta på, lyssna på, titta på, tro på, lita på,
      svara på, bero på, klaga på. Then <strong>om</strong>: prata om, drömma om, be om, handla om, tycka om,
      ta hand om. And <strong>efter</strong> for searching and longing: leta efter, längta efter.</p>`,
    examples: [
      {
        head: ['Svenska', 'English', 'Inte'],
        rows: [
          ['tänka på', 'think about', 'tänka om'],
          ['vänta på', 'wait for', 'vänta för'],
          ['lyssna på', 'listen to', 'lyssna till'],
          ['tro på', 'believe in', 'tro i'],
          ['leta efter', 'look for', 'leta för'],
          ['prata med', 'talk to', 'prata till'],
        ],
      },
    ],
  },
  {
    id: 'adjektiv',
    title: 'Adjektiv + preposition',
    en: 'Adjectives with fixed prepositions',
    tip: 'intresserad av, rädd för, trött på, stolt över, kär i – lär dig paren utantill.',
    theory: `
      <p>Adjectives take fixed prepositions too, and English "of", "in" and "with" are rarely <em>av</em>, <em>i</em>
      and <em>med</em>:</p>
      <p><em>intresserad <strong>av</strong></em> (interested in) · <em>rädd <strong>för</strong></em> (afraid of) ·
      <em>trött <strong>på</strong></em> (tired of) · <em>stolt <strong>över</strong></em> (proud of) ·
      <em>arg <strong>på</strong></em> (angry with) · <em>kär <strong>i</strong></em> (in love with) ·
      <em>bra <strong>på</strong></em> (good at) · <em>gift <strong>med</strong></em> (married to) ·
      <em>van <strong>vid</strong></em> (used to)</p>`,
    examples: [
      {
        head: ['Svenska', 'English', 'Inte'],
        rows: [
          ['intresserad av', 'interested in', 'intresserad i'],
          ['rädd för', 'afraid of', 'rädd av'],
          ['stolt över', 'proud of', 'stolt av'],
          ['arg på', 'angry with', 'arg med'],
          ['kär i', 'in love with', 'kär med'],
          ['gift med', 'married to', 'gift till'],
        ],
      },
    ],
  },
];
