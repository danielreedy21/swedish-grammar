import { el, shuffle } from '../../core/util.js';
import { collocation } from '../../core/prep.js';

// Matching: pair four verbs/adjectives with their prepositions. Pure collocation recall without a
// sentence, which is how these pairs have to be stored in memory. Partners come from the same topic
// and all have different prepositions, so every pairing is unambiguous.
function partners(item, all) {
  const main = collocation(item);
  if (!main) return null;
  const used = new Set([main.prep, ...item.answers]);
  const stems = new Set([main.stem]);
  const out = [];
  for (const other of shuffle(all.filter((o) => o.topic === item.topic && o.id !== item.id))) {
    const c = collocation(other);
    // Distinct prepositions and distinct stems (prata med / prata om would be ambiguous).
    if (!c || used.has(c.prep) || stems.has(c.stem) || other.answers.some((a) => used.has(a))) continue;
    // Skip partners whose stem could also take one of the other prepositions (e.g. glad för/över).
    if (other.answers.length > 1) continue;
    out.push({ item: other, ...c });
    used.add(c.prep);
    stems.add(c.stem);
    if (out.length === 3) break;
  }
  return out.length === 3 ? [{ item, ...main }, ...out] : null;
}

export default {
  id: 'prep-par',
  title: 'Para ihop',
  en: 'Match the pairs',
  desc: 'Match four verbs or adjectives with their prepositions: vänta – på, rädd – för …',
  supports: (item) => !!collocation(item) && item.answers.length === 1,
  create(item, ctx) {
    const rows = partners(item, ctx.items);
    // Fallback (not enough distinct partners): a single pair still works as a quick recall card.
    const pairs = rows ?? [{ item, ...collocation(item) }];
    const preps = shuffle(pairs.map((p) => p.prep));
    const match = new Map(); // stem index -> prep index
    let selected = null;
    let locked = false;

    const stemBtns = pairs.map((p, i) =>
      el('button', { class: 'choice pair-stem', onclick: () => { if (!locked) { selected = i; render(); } } }, el('span', { text: p.stem }), el('span', { class: 'muted pair-gloss', text: p.gloss })),
    );
    const prepBtns = preps.map((p, j) =>
      el('button', {
        class: 'choice pair-prep',
        text: p,
        onclick: () => {
          if (locked || selected == null) return;
          for (const [k, v] of match) if (v === j) match.delete(k);
          match.set(selected, j);
          selected = null;
          render();
        },
      }),
    );

    function render() {
      stemBtns.forEach((b, i) => {
        b.classList.toggle('selected', selected === i);
        const tag = match.has(i) ? ` → ${preps[match.get(i)]}` : '';
        b.firstChild.textContent = pairs[i].stem + tag;
      });
      prepBtns.forEach((b, j) => b.classList.toggle('used', [...match.values()].includes(j)));
      ctx.setReady(match.size === pairs.length);
    }
    render();

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt' }, el('p', { class: 'prompt-hint muted', text: 'Klicka på ett ord och sedan på dess preposition. (Click a word, then its preposition.)' })),
      el('div', { class: 'pair-grid' }, el('div', { class: 'choice-col' }, stemBtns), el('div', { class: 'choice-col' }, prepBtns)),
    );
    return {
      root,
      check() {
        if (match.size !== pairs.length) return null;
        locked = true;
        const wrong = [];
        pairs.forEach((p, i) => {
          const chosen = preps[match.get(i)];
          const ok = chosen === p.prep;
          stemBtns[i].classList.add(ok ? 'right' : 'wrong');
          stemBtns[i].disabled = true;
          if (!ok) wrong.push(`${p.stem} ${p.prep}${p.gloss ? ` = ${p.gloss}` : ''} (inte «${chosen}»)`);
        });
        prepBtns.forEach((b) => (b.disabled = true));
        return {
          correct: wrong.length === 0,
          userText: null,
          whys: wrong.length ? wrong : pairs.map((p) => `${p.stem} ${p.prep}${p.gloss ? ` = ${p.gloss}` : ''}`),
        };
      },
    };
  },
};
