import { el } from '../../core/util.js';
import { explain, isCorrectPrep } from '../../core/prep.js';
import { charBar, textInput } from '../shared.js';
import { gapSentence } from './shared.js';

// Gap-fill: produce the preposition (or whole time expression) from memory, cued by the English.
export default {
  id: 'prep-lucka',
  title: 'Lucktext',
  en: 'Fill the gap',
  desc: 'Type the missing preposition or time expression. Recall from memory – the strongest drill.',
  supports: (item) => !!item.answers,
  create(item, ctx) {
    const input = textInput({ className: 'cloze-input short', onInput: () => ctx.setReady(input.value.trim().length > 0) });
    ctx.setReady(false);
    setTimeout(() => input.focus(), 0);

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt' }, el('p', { class: 'prompt-en', text: item.en })),
      gapSentence(item, input),
      charBar(),
    );
    return {
      root,
      check() {
        const text = input.value.trim();
        if (!text) return null;
        input.disabled = true;
        const correct = isCorrectPrep(item, text);
        input.classList.add(correct ? 'right' : 'wrong');
        return { correct, userText: text, whys: explain(item, text) };
      },
    };
  },
};
