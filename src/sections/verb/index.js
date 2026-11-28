import { canonicalPrep, filled } from '../../core/prep.js';
import { registerVerbs, verbParadigmText } from '../../core/verbs.js';
import { renderHighlighted, renderTable } from '../../core/table.js';
import { renderVerbTable } from '../../core/verbtable.js';
import { TOPICS } from './topics.js';
import { VERBS } from './verbs.js';
import { ITEMS, RULES } from './items.js';

// Two kinds of items:
// - verb items (topics grupper, starka, imperativ): one per (topic, verb), `forms` = forms practised
// - gap items (topics tempus, infinitiv): sentences using the gap model from core/prep.js
const TOPIC_FORMS = { grupper: ['pres', 'pret', 'sup'], starka: ['pret', 'sup'], imperativ: ['imp'] };
const inTopic = {
  grupper: () => true,
  starka: (v) => v.group === '4',
  imperativ: (v) => !v.noImp,
};

registerVerbs(VERBS);

const verbItems = Object.keys(TOPIC_FORMS).flatMap((topic) =>
  VERBS.filter(inTopic[topic]).map((verb) => ({ id: `verb-${topic}-${verb.inf}`, topic, verb, forms: TOPIC_FORMS[topic], en: `to ${verb.en}` })),
);
const gapItems = Object.entries(ITEMS).flatMap(([topic, list]) =>
  list.map((it, i) => ({ ...it, id: `verb-${topic}-${i + 1}`, topic, rule: RULES[it.r] })),
);

export default {
  id: 'verb',
  title: 'Verb',
  en: 'Verbs',
  ready: true,
  intro:
    'Two things make Swedish verbs tricky: the forms (four verb groups plus the strong verbs that change their vowel) and choosing the tense (preteritum or perfekt). The form exercises show the verb’s group and its principal parts; the sentence exercises train when to use which form.',
  topics: TOPICS,
  items: [...verbItems, ...gapItems],
  transforms: [],
  exercises: ['verb-bojning', 'verb-form', 'verb-grupp', 'verb-valj', 'verb-lucka', 'verb-rattfel', 'blandat'],

  answerText: (item) => (item.verb ? verbParadigmText(item.verb) : filled(item)),
  renderDetails: (item) =>
    item.verb
      ? renderVerbTable([item.verb], { highlight: item.forms, imperative: item.topic === 'imperativ' })
      : renderHighlighted(item.before, canonicalPrep(item), item.after),
  retryExercise: (item) => (item.verb ? 'verb-bojning' : 'verb-lucka'),
  renderExample: (ex) => renderTable(ex),
};
