import { el } from '../core/util.js';
import { diagnose, itemTokens } from '../core/sentence.js';
import { createTileBuilder } from './tiles.js';

// Starting-word hint: removes the "what goes first" guess for statements, which is not what is
// being practised. Skipped for yes/no questions, where the verb coming first *is* the point.
export function startHint(item) {
  const first = itemTokens(item)[0];
  return first.field === 'v' ? null : first.text;
}

export function buildWithTiles(item, ctx, header) {
  let builder = null; // onChange fires during the builder's first render, before assignment
  builder = createTileBuilder({
    tiles: itemTokens(item).map((t) => t.text),
    punct: item.punct,
    onChange: () => ctx.setReady(builder?.isComplete() ?? false),
  });
  ctx.setReady(false);
  const root = el('div', { class: 'exercise' }, header, builder.root);
  return {
    root,
    check() {
      if (!builder.isComplete()) return null;
      const text = builder.answerText();
      const d = diagnose(item, text);
      builder.lock(d.correct ? 'right' : 'wrong');
      return { correct: d.correct, userText: text, whys: d.whys };
    },
    destroy: () => builder.destroy(),
  };
}

export default {
  id: 'bygg',
  title: 'Bygg meningen',
  en: 'Build the sentence',
  desc: 'Put the words in the right order. Active production – the core drill for word order.',
  supports: () => true,
  create(item, ctx) {
    const hint = startHint(item);
    const header = el(
      'div',
      { class: 'prompt' },
      el('p', { class: 'prompt-en', text: item.en }),
      hint && el('p', { class: 'prompt-hint' }, 'Börja med ', el('strong', { text: `«${hint}»` })),
    );
    return buildWithTiles(item, ctx, header);
  },
};
