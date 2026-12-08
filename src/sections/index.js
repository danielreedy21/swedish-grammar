import ordfoljd from './ordfoljd/index.js';
import substantiv from './substantiv/index.js';
import prepositioner from './prepositioner/index.js';
import verb from './verb/index.js';
import esVerbos from './es-verbos/index.js';

// Practice languages, each with its own sections. The sidebar switches between them.
// A section with `ready: false` is shown as "kommer snart".
// A ready section provides: id, title, en, intro, topics, items, transforms, exercises (ids), and the hooks
// answerText(item), renderDetails(item, result), retryExercise(item, ex), renderExample(example, topic).
// Optional: options (home-page settings) + filterItems(items, options) to apply them.
export const LANGUAGES = [
  {
    id: 'sv',
    name: 'Svenska',
    title: 'Svensk grammatik',
    subtitle: 'Övningar i svensk grammatik',
    sections: [
      ordfoljd,
      substantiv,
      { id: 'adjektiv', title: 'Adjektiv', en: 'Adjective agreement', ready: false },
      verb,
      { id: 'pronomen', title: 'Pronomen', en: 'Pronouns & reflexives', ready: false },
      prepositioner,
    ],
  },
  {
    id: 'es',
    name: 'Español',
    title: 'Gramática española',
    subtitle: 'Ejercicios de español',
    sections: [esVerbos],
  },
];

for (const lang of LANGUAGES) for (const s of lang.sections) s.lang = lang.id;

export const SECTIONS = LANGUAGES.flatMap((l) => l.sections);
export const languageOf = (section) => LANGUAGES.find((l) => l.id === section.lang);
