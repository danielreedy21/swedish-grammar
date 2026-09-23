import { el, shuffle } from '../core/util.js';
import { errorVariants, sentenceText } from '../core/sentence.js';

// Multiple choice between the correct sentence and typical learner errors.
export default {
  id: 'valj',
  title: 'Välj rätt mening',
  en: 'Choose the correct sentence',
  desc: 'Pick the one correct version among common learner mistakes.',
  supports: (item) => errorVariants(item).length > 0,
  create(item, ctx) {
    const correctText = sentenceText(item);
    const options = shuffle([{ text: correctText, correct: true }, ...shuffle(errorVariants(item)).slice(0, 3)]);

    const choose = (opt, btn) => {
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (options[i].correct) b.classList.add('right');
      });
      if (!opt.correct) btn.classList.add('wrong');
      ctx.submit({ correct: !!opt.correct, userText: opt.correct ? null : opt.text, whys: opt.whys ?? [] });
    };

    const buttons = options.map((opt, i) => {
      const b = el('button', { class: 'choice option', onclick: () => choose(opt, b) }, el('kbd', { text: String(i + 1) }), el('span', { text: opt.text }));
      return b;
    });

    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= buttons.length && !buttons[0].disabled) choose(options[n - 1], buttons[n - 1]);
    };
    document.addEventListener('keydown', onKey);

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt' }, el('p', { class: 'prompt-en', text: item.en })),
      el('div', { class: 'choice-col' }, buttons),
    );
    return { root, destroy: () => document.removeEventListener('keydown', onKey) };
  },
};
