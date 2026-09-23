import { el, pick } from '../core/util.js';
import { FIELD_INFO, diagnose, itemTokens, joinTokens } from '../core/sentence.js';

// Focused drill: one key word (finite verb, sentence adverb or object pronoun) is pulled out,
// and you click the gap where it belongs.
const TARGET_FIELDS = ['a', 'v', 'o'];

function candidates(item) {
  return itemTokens(item)
    .map((t, i) => ({ ...t, index: i }))
    .filter((t) => TARGET_FIELDS.includes(t.field) && item.clauses[t.clause].parts[t.field].length === 1);
}

export default {
  id: 'placera',
  title: 'Var ska ordet stå?',
  en: 'Place the word',
  desc: 'One key word – the verb, “inte”, or a pronoun – is missing. Click where it goes.',
  supports: (item) => candidates(item).length > 0,
  create(item, ctx) {
    const toks = itemTokens(item);
    // Prefer sentence adverbs and object pronouns – they are what learners misplace most.
    const cands = candidates(item);
    const preferred = cands.filter((c) => c.field !== 'v');
    const target = pick(preferred.length && Math.random() < 0.7 ? preferred : cands);
    const rest = toks.filter((_, i) => i !== target.index);

    const choose = (gap) => {
      const built = [...rest.slice(0, gap), target, ...rest.slice(gap)];
      const text = joinTokens(item, built);
      const d = diagnose(item, text);
      line.querySelectorAll('button').forEach((b) => (b.disabled = true));
      gapBtns[gap].classList.add(d.correct ? 'right' : 'wrong');
      gapBtns[gap].textContent = target.text;
      ctx.submit({
        correct: d.correct,
        userText: d.correct ? null : text,
        whys: d.whys,
        highlight: [{ clause: target.clause, field: target.field }],
      });
    };

    const gapBtns = [];
    const line = el('div', { class: 'gap-line' });
    for (let i = 0; i <= rest.length; i++) {
      const b = el('button', { class: 'gap', title: 'Placera här', onclick: () => choose(i) }, '＋');
      gapBtns.push(b);
      line.append(b);
      // Not capitalized: a capital letter would give away whether the missing word goes first.
      if (i < rest.length) line.append(el('span', { class: 'word', text: rest[i].text }));
    }
    line.append(el('span', { class: 'punct', text: item.punct }));

    const root = el(
      'div',
      { class: 'exercise' },
      el(
        'div',
        { class: 'prompt' },
        el('p', { class: 'prompt-en', text: item.en }),
        el('p', { class: 'prompt-hint' }, 'Var ska ', el('span', { class: 'tile floating', text: target.text }), ' stå?', el('span', { class: 'muted', text: ` (${FIELD_INFO[target.field].en})` })),
      ),
      line,
    );
    return { root };
  },
};
