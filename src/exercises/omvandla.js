import { el } from '../core/util.js';
import { buildWithTiles } from './bygg.js';

// Transformation drill: the same content in a new frame (fronting, embedding, questions).
// Seeing the before/after pair side by side is what makes the reordering rule stick.
export default {
  id: 'omvandla',
  title: 'Omvandla',
  en: 'Transform',
  desc: 'Rewrite a sentence: front an element, embed it after “Jag tror att …”, turn it into a question.',
  source: 'transforms',
  supports: () => true,
  create(item, ctx) {
    const header = el(
      'div',
      { class: 'prompt' },
      el('p', { class: 'transform-from', text: item.from }),
      el('p', { class: 'transform-task', text: item.task }),
      el('p', { class: 'prompt-en muted', text: item.en }),
    );
    return buildWithTiles(item, ctx, header);
  },
};
