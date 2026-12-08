import { PERSONS, TENSES, formOf, personsOf } from '../../core/es-verbs.js';
import { renderTable } from '../../core/table.js';
import { renderConjugationTable } from '../../core/es-table.js';
import { TOPICS } from './topics.js';
import { VERBS } from './verbs.js';

// One item per (tense, verb, person), so a weak form (e.g. tuvieron) is tracked on its own.
const topicOf = (tense) => `es-${tense}`;
const items = TENSES.flatMap((tense) =>
  VERBS.filter((v) => !(tense === 'perfecto' && v.noPerfecto)).flatMap((verb) =>
    personsOf(verb).map((person) => ({ id: `es-${tense}-${verb.inf}-${person}`, topic: topicOf(tense), verb, tense, person, en: `to ${verb.en}` })),
  ),
);

export default {
  id: 'es-verbos',
  title: 'Verbos',
  en: 'Verb conjugation',
  ready: true,
  intro:
    'The 100 most common Spanish verbs in seven tenses. You get a tense, a subject and a verb – type the form. Accents count: hablo (I speak) and habló (he spoke) are different words. The subject pronoun is optional in your answer.',
  topics: TOPICS,
  items,
  transforms: [],
  exercises: ['es-conjugar'],
  // Shown on the home page and passed to filterItems with the session config.
  options: [
    { id: 'vosotros', type: 'toggle', label: 'Incluir vosotros', title: 'vosotros is used in Spain; Latin America uses ustedes instead', default: true },
    { id: 'top', type: 'select', label: 'Verbos:', default: 100, values: [[25, 'Top 25'], [50, 'Top 50'], [100, 'Top 100']] },
  ],
  filterItems: (list, opts) => list.filter((it) => (opts.vosotros !== false || it.person !== 4) && it.verb.rank <= (opts.top ?? 100)),

  answerText: (item) => `${PERSONS[item.person]} ${formOf(item.verb, item.tense, item.person)}`,
  renderDetails: (item) => renderConjugationTable(item.verb, item.tense, item.person),
  retryExercise: () => 'es-conjugar',
  renderExample: (ex) => renderTable(ex),
};
