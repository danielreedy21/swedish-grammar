import { el } from '../../core/util.js';

// The item's sentence with `gapNode` in the gap. Capitalises the first word when the gap isn't at the
// start (the gap node handles its own text). `item.h` (e.g. the base verb) is shown right after the gap.
export function gapSentence(item, gapNode) {
  const before = item.before ? item.before.charAt(0).toUpperCase() + item.before.slice(1) : '';
  return el('p', { class: 'prep-line' }, before, gapNode, item.h && el('span', { class: 'gap-hint', text: `(${item.h})` }), item.after);
}
