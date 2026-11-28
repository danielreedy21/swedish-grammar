import { el, pick, shuffle } from '../../core/util.js';
import { VERB_FORM_INFO, explainVerb, verbCanonical, verbWrongForms } from '../../core/verbs.js';

// Multiple choice between the right form and other groups' patterns (*skrivde*, *köpade*, *skrevit*).
const choosable = (item) => (item.forms ?? []).filter((f) => verbWrongForms(item.verb, f).length > 0);

export default {
  id: 'verb-form',
  title: 'Vilken form?',
  en: 'Choose the form',
  desc: 'Pick the right form among typical mistakes like “skrivde” for skrev or “köpade” for köpte.',
  supports: (item) => !!item.verb && choosable(item).length > 0,
  create(item, ctx) {
    const v = item.verb;
    const form = pick(choosable(item));
    const options = shuffle([{ text: verbCanonical(v, form), correct: true }, ...shuffle(verbWrongForms(v, form)).slice(0, 3)]);

    const choose = (opt, btn) => {
      if (buttons[0].disabled) return;
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (options[i].correct) b.classList.add('right');
      });
      if (!opt.correct) btn.classList.add('wrong');
      ctx.submit({ correct: !!opt.correct, userText: opt.correct ? null : opt.text, whys: explainVerb(v, form, opt.text) });
    };
    const buttons = options.map((opt, i) => {
      const b = el('button', { class: 'choice', onclick: () => choose(opt, b) }, el('kbd', { text: String(i + 1) }), el('span', { text: form === 'imp' ? `${opt.text}!` : opt.text }));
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
        el('p', { class: 'prompt-hint' }, el('strong', { text: VERB_FORM_INFO[form].name }), ` av`),
        el('p', { class: 'noun-word', text: v.inf }),
        el('p', { class: 'prompt-en muted', text: `to ${v.en}` }),
      ),
      el('div', { class: 'choice-grid' }, buttons),
    );
    return { root, destroy: () => document.removeEventListener('keydown', onKey) };
  },
};
