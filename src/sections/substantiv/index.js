import { isIrregular, paradigmText, registerLexicon } from '../../core/nouns.js';
import { renderParadigm } from '../../core/paradigm.js';
import { TOPICS } from './topics.js';
import { NOUNS } from './nouns.js';

// Each topic practises particular forms of each noun. An item is one (topic, noun) pair, so
// progress is tracked separately for e.g. the gender and the plural of the same word.
const TOPIC_FORMS = {
  genus: ['art'],
  bestamd: ['def'],
  plural: ['pl'],
  bestamdpl: ['defPl'],
  oregelbundna: ['pl', 'defPl'],
};

const inTopic = {
  genus: () => true,
  bestamd: () => true,
  plural: (n) => !isIrregular(n),
  bestamdpl: () => true,
  oregelbundna: (n) => isIrregular(n),
};

registerLexicon(NOUNS);
const bySg = new Map(NOUNS.map((n) => [n.sg, n]));

const items = TOPICS.flatMap((t) =>
  NOUNS.filter(inTopic[t.id]).map((noun) => ({ id: `sub-${t.id}-${noun.sg}`, topic: t.id, noun, forms: TOPIC_FORMS[t.id], en: noun.en })),
);

export default {
  id: 'substantiv',
  title: 'Substantiv',
  en: 'Nouns',
  ready: true,
  intro:
    'Every Swedish noun has a gender (en or ett) and four forms: en bil – bilen – bilar – bilarna. Gender and the ending of the word decide most of the rest, so the feedback always shows the whole paradigm and the rule behind the form you practised.',
  topics: TOPICS,
  items,
  transforms: [],
  exercises: ['en-ett', 'bojning', 'valj-form', 'lucktext', 'grupp', 'blandat'],

  answerText: (item) => paradigmText(item.noun),
  renderDetails: (item) => renderParadigm([item.noun], { highlight: item.forms }),
  retryExercise: () => 'bojning',
  renderExample: (words) => renderParadigm(words.map((w) => bySg.get(w))),
};
