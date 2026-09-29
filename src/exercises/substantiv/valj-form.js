import { el, pick, shuffle } from '../../core/util.js';
import { FORM_INFO, canonical, englishFor, explain, wrongForms } from '../../core/nouns.js';
import { nounHeading } from '../shared.js';

// Multiple choice between the right form and the overgeneralisations learners actually produce
// (*bokar*, *fönsteret*, *husena* …).
const choosable = (item) => item.forms.filter((f) => f !== 'art' && wrongForms(item.noun, f).length > 0);

export default {
  id: 'valj-form',
  title: 'Välj rätt form',
  en: 'Choose the form',
  desc: 'Pick the correct form among typical learner mistakes like “bokar” for böcker.',
  supports: (item) => choosable(item).length > 0,
  create(item, ctx) {
    const n = item.noun;
    const form = pick(choosable(item));
    const correct = canonical(n, form);
    const options = shuffle([{ text: correct, correct: true }, ...shuffle(wrongForms(n, form)).slice(0, 3)]);
    // For the definite plural topic the plural is the starting point, so it's shown.
    const showPlural = form === 'defPl' && item.topic === 'bestamdpl';

    const choose = (opt, btn) => {
      if (buttons[0].disabled) return;
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (options[i].correct) b.classList.add('right');
      });
      if (!opt.correct) btn.classList.add('wrong');
      ctx.submit({ correct: !!opt.correct, userText: opt.correct ? null : opt.text, whys: explain(n, form, opt.text) });
    };
    const buttons = options.map((opt, i) => {
      const b = el('button', { class: 'choice option', onclick: () => choose(opt, b) }, el('kbd', { text: String(i + 1) }), el('span', { text: opt.text }));
      return b;
    });
    const onKey = (e) => {
      const k = Number(e.key);
      if (k >= 1 && k <= buttons.length) choose(options[k - 1], buttons[k - 1]);
    };
    document.addEventListener('keydown', onKey);

    const root = el(
      'div',
      { class: 'exercise' },
      el(
        'div',
        { class: 'prompt' },
        el('p', { class: 'prompt-hint' }, el('strong', { text: FORM_INFO[form].name }), ` – ${englishFor(n, form)}`),
        nounHeading(n),
        showPlural && el('p', { class: 'muted', text: `plural: ${canonical(n, 'pl')}` }),
      ),
      el('div', { class: 'choice-col' }, buttons),
    );
    return { root, destroy: () => document.removeEventListener('keydown', onKey) };
  },
};
