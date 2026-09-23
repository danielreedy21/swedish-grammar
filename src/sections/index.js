import ordfoljd from './ordfoljd/index.js';

// Add new grammar sections here. A section with `ready: false` is shown as "kommer snart".
export const SECTIONS = [
  ordfoljd,
  { id: 'substantiv', title: 'Substantiv', en: 'Nouns, gender & definite forms', ready: false },
  { id: 'adjektiv', title: 'Adjektiv', en: 'Adjective agreement', ready: false },
  { id: 'verb', title: 'Verb', en: 'Tenses & verb groups', ready: false },
  { id: 'pronomen', title: 'Pronomen', en: 'Pronouns & reflexives', ready: false },
  { id: 'prepositioner', title: 'Prepositioner', en: 'Prepositions', ready: false },
];
