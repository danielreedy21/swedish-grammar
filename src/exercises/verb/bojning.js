import { el } from '../../core/util.js';
import { VERB_FORM_INFO, explainVerb, isCorrectVerbForm, verbCanonical, verbRuleFor } from '../../core/verbs.js';
import { charBar, textInput } from '../shared.js';

// Form grid: type the verb's forms. The imperative topic shows infinitive + present as the starting point.
const LAYOUT = {
  grupper: { cols: ['inf', 'pres', 'pret', 'sup'], asked: ['pres', 'pret', 'sup'] },
  starka: { cols: ['inf', 'pres', 'pret', 'sup'], asked: ['pret', 'sup'] },
  imperativ: { cols: ['inf', 'pres', 'imp'], asked: ['imp'] },
};

export default {
  id: 'verb-bojning',
  title: 'Böj verbet',
  en: 'Conjugate the verb',
  desc: 'Type the missing forms: tala – talar – talade – talat. The main production drill.',
  supports: (item) => !!item.verb,
  create(item, ctx) {
    const v = item.verb;
    const { cols, asked } = LAYOUT[item.topic];
    const inputs = {};
    const ready = () => ctx.setReady(asked.every((f) => inputs[f].value.trim()));
    const tds = {};
    const row = cols.map((f) => {
      let content;
      if (asked.includes(f)) content = inputs[f] = textInput({ className: 'grid-input', placeholder: '…', onInput: ready });
      else content = el('span', { class: 'given', text: verbCanonical(v, f) });
      return (tds[f] = el('td', {}, content));
    });
    ready();
    setTimeout(() => inputs[asked[0]].focus(), 0);

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt' }, el('p', { class: 'prompt-en', text: `to ${v.en}` })),
      el('div', { class: 'scheme-scroll' }, el('table', { class: 'paradigm grid' }, el('thead', {}, el('tr', {}, cols.map((f) => el('th', { text: VERB_FORM_INFO[f].name })))), el('tbody', {}, el('tr', {}, row)))),
      charBar(),
    );
    return {
      root,
      check() {
        if (!asked.every((f) => inputs[f].value.trim())) return null;
        const answers = Object.fromEntries(asked.map((f) => [f, inputs[f].value.trim()]));
        const wrong = asked.filter((f) => !isCorrectVerbForm(v, f, answers[f]));
        for (const f of asked) {
          tds[f].classList.add(wrong.includes(f) ? 'wrong' : 'right');
          inputs[f].disabled = true;
        }
        // The group rule is shared by pret and sup, so show it once.
        const whys = [...new Set(wrong.length ? wrong.flatMap((f) => explainVerb(v, f, answers[f])) : asked.flatMap((f) => verbRuleFor(v, f)))];
        return { correct: wrong.length === 0, userText: wrong.length ? asked.map((f) => answers[f]).join(' – ') : null, whys };
      },
    };
  },
};
