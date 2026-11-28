import { canonicalPrep, filled } from '../../core/prep.js';
import { renderHighlighted, renderTable } from '../../core/table.js';
import { TOPICS } from './topics.js';
import { ITEMS, RULES } from './items.js';

// Ids come from the position in each topic list: append new items at the end so stats stay attached.
const items = Object.entries(ITEMS).flatMap(([topic, list]) => list.map((it, i) => ({ ...it, id: `prep-${topic}-${i + 1}`, topic, rule: RULES[it.r] })));

export default {
  id: 'prepositioner',
  title: 'Prepositioner',
  en: 'Prepositions',
  ready: true,
  intro:
    'Swedish prepositions rarely match the English ones, so translating word for word is the main source of mistakes (lyssna till, tänka om, vänta för). Learn them as vocabulary: the verb or adjective together with its preposition, and time expressions as whole phrases. When you fall for an English "trap", the feedback tells you.',
  topics: TOPICS,
  items,
  transforms: [],
  exercises: ['valj-prep', 'prep-lucka', 'prep-rattfel', 'prep-par', 'blandat'],

  answerText: (item) => filled(item),
  // The sentence with the preposition highlighted.
  renderDetails: (item) => renderHighlighted(item.before, canonicalPrep(item), item.after),
  retryExercise: () => 'prep-lucka',
  renderExample: (ex) => renderTable(ex),
};
