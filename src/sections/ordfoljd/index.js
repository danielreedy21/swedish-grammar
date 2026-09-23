import { parseItem } from '../../core/sentence.js';
import { TOPICS } from './topics.js';
import { ITEMS, TRANSFORMS } from './items.js';

const items = Object.entries(ITEMS).flatMap(([topic, list]) =>
  list.map((raw, i) => parseItem(raw, topic, `ord-${topic}-${i + 1}`)),
);
const transforms = TRANSFORMS.map((raw, i) => parseItem(raw, raw.topic, `ord-tr-${i + 1}`));

export default {
  id: 'ordfoljd',
  title: 'Ordföljd',
  en: 'Word order',
  ready: true,
  intro:
    'Swedish word order comes down to two questions: is this a main or a subordinate clause, and where does the finite verb stand relative to the sentence adverb? Every answer is shown in a satsschema (positional grid) so you can see exactly which slot each word belongs to.',
  topics: TOPICS,
  items,
  transforms,
  exercises: ['bygg', 'ratt-fel', 'valj', 'placera', 'omvandla', 'schema', 'skriv', 'blandat'],
};
