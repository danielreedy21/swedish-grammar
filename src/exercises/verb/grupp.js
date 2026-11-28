import { el } from '../../core/util.js';
import { VERB_GROUPS, VERB_GROUP_INFO, verbCanonical, verbGroupRule } from '../../core/verbs.js';

// Analysis drill: which group does the verb belong to? Shown with infinitive + present, which is
// exactly the information a learner has when meeting a new verb.
export default {
  id: 'verb-grupp',
  title: 'Vilken verbgrupp?',
  en: 'Verb group',
  desc: 'Sort verbs into groups 1, 2a, 2b, 3 and 4 from the infinitive and present tense.',
  supports: (item) => !!item.verb && item.topic === 'grupper',
  create(item, ctx) {
    const v = item.verb;
    const choose = (g) => {
      if (buttons[0].disabled) return;
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (VERB_GROUPS[i] === v.group) b.classList.add('right');
      });
      if (g !== v.group) buttons[VERB_GROUPS.indexOf(g)].classList.add('wrong');
      ctx.submit({ correct: g === v.group, userText: g === v.group ? null : `grupp ${g}`, whys: verbGroupRule(v) });
    };
    const buttons = VERB_GROUPS.map((g, i) =>
      el(
        'button',
        { class: 'choice option', onclick: () => choose(g) },
        el('kbd', { text: String(i + 1) }),
        el('span', {}, el('strong', { text: VERB_GROUP_INFO[g].label }), el('span', { class: 'muted', text: `  ${VERB_GROUP_INFO[g].example}` })),
      ),
    );
    const onKey = (e) => {
      const k = Number(e.key);
      if (k >= 1 && k <= VERB_GROUPS.length) choose(VERB_GROUPS[k - 1]);
    };
    document.addEventListener('keydown', onKey);

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt' }, el('p', { class: 'noun-word', text: `${v.inf} – ${verbCanonical(v, 'pres')}` }), el('p', { class: 'prompt-en muted', text: `to ${v.en}` })),
      el('div', { class: 'choice-col' }, buttons),
    );
    return { root, destroy: () => document.removeEventListener('keydown', onKey) };
  },
};
