import { el } from '../../core/util.js';
import { GROUP_INFO, canonical, groupRule, isIrregular, pluralGroup } from '../../core/nouns.js';
import { nounHeading } from '../shared.js';

// Analysis drill: which plural group does the noun belong to? Makes the gender + ending → group
// reasoning explicit, like the satsschema does for word order.
export default {
  id: 'grupp',
  title: 'Vilken pluralgrupp?',
  en: 'Plural group',
  desc: 'Sort nouns into the five plural groups (-or, -ar, -er, -n, no ending) from gender and ending.',
  supports: (item) => item.topic === 'plural' && !isIrregular(item.noun),
  create(item, ctx) {
    const n = item.noun;
    const group = pluralGroup(n);
    const choose = (g) => {
      if (buttons[0].disabled) return;
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (i + 1 === group) b.classList.add('right');
      });
      if (g !== group) buttons[g - 1].classList.add('wrong');
      ctx.submit({
        correct: g === group,
        userText: g === group ? null : `grupp ${g} (${GROUP_INFO[g].label})`,
        whys: groupRule(n),
        note: `Plural: ${canonical(n, 'pl')}`,
      });
    };
    const buttons = [1, 2, 3, 4, 5].map((g) =>
      el(
        'button',
        { class: 'choice option', onclick: () => choose(g) },
        el('kbd', { text: String(g) }),
        el('span', {}, el('strong', { text: GROUP_INFO[g].label }), el('span', { class: 'muted', text: `  ${GROUP_INFO[g].example}` })),
      ),
    );
    const onKey = (e) => {
      const k = Number(e.key);
      if (k >= 1 && k <= 5) choose(k);
    };
    document.addEventListener('keydown', onKey);

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt' }, nounHeading(n), el('p', { class: 'prompt-en muted', text: n.en })),
      el('div', { class: 'choice-col' }, buttons),
    );
    return { root, destroy: () => document.removeEventListener('keydown', onKey) };
  },
};
