import { el, shuffle } from '../../core/util.js';
import { canonicalPrep, explain } from '../../core/prep.js';
import { gapSentence } from './shared.js';

// Multiple choice: the right preposition against the English trap and other vetted wrong options.
export default {
  id: 'valj-prep',
  title: 'Välj preposition',
  en: 'Choose the preposition',
  desc: 'Pick the preposition that fits. The English word-for-word choice is always among the options.',
  supports: (item) => !!item.answers && item.wrong.length > 0,
  create(item, ctx) {
    const wrong = item.t ? [item.t, ...shuffle(item.wrong.filter((w) => w !== item.t)).slice(0, 2)] : shuffle(item.wrong).slice(0, 3);
    const options = shuffle([{ text: canonicalPrep(item), correct: true }, ...wrong.map((text) => ({ text }))]);
    const gap = el('span', { class: 'prep-gap', text: '___' });

    const choose = (opt, btn) => {
      if (buttons[0].disabled) return;
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (options[i].correct) b.classList.add('right');
      });
      if (!opt.correct) btn.classList.add('wrong');
      gap.textContent = opt.text;
      gap.classList.add(opt.correct ? 'right' : 'wrong');
      ctx.submit({ correct: !!opt.correct, userText: opt.correct ? null : opt.text, whys: explain(item, opt.text) });
    };
    const buttons = options.map((opt, i) => {
      const b = el('button', { class: 'choice', onclick: () => choose(opt, b) }, el('kbd', { text: String(i + 1) }), el('span', { text: opt.text }));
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
      el('div', { class: 'prompt' }, gapSentence(item, gap), el('p', { class: 'prompt-en muted', text: item.en })),
      el('div', { class: 'choice-grid' }, buttons),
    );
    return { root, destroy: () => document.removeEventListener('keydown', onKey) };
  },
};
