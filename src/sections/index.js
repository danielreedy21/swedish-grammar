import ordfoljd from './ordfoljd/index.js';
import substantiv from './substantiv/index.js';
import prepositioner from './prepositioner/index.js';
import verb from './verb/index.js';

// Add new grammar sections here. A section with `ready: false` is shown as "kommer snart".
// A ready section provides: id, title, en, intro, topics, items, transforms, exercises (ids), and the hooks
// answerText(item), renderDetails(item, result), retryExercise(item, ex), renderExample(example, topic).
export const SECTIONS = [
  ordfoljd,
  substantiv,
  { id: 'adjektiv', title: 'Adjektiv', en: 'Adjective agreement', ready: false },
  verb,
  { id: 'pronomen', title: 'Pronomen', en: 'Pronouns & reflexives', ready: false },
  prepositioner,
];
