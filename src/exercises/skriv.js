import { el, shuffleChanged } from '../core/util.js';
import { diagnose, itemTokens } from '../core/sentence.js';
import { startHint } from './bygg.js';
import { charBar } from './shared.js';

// Free production: type the whole sentence. The shuffled words are shown as support, so the
// exercise tests order rather than vocabulary.
export default {
  id: 'skriv',
  title: 'Skriv meningen',
  en: 'Type the sentence',
  desc: 'Translate by typing the full sentence, with the words given as support. Hardest mode.',
  supports: () => true,
  create(item, ctx) {
    const words = shuffleChanged(itemTokens(item).map((t) => t.text));
    const input = el('input', {
      class: 'type-input',
      type: 'text',
      placeholder: 'Skriv på svenska …',
      spellcheck: 'false',
      autocomplete: 'off',
      oninput: () => ctx.setReady(input.value.trim().length > 0),
    });
    ctx.setReady(false);
    setTimeout(() => input.focus(), 0);

    const hint = startHint(item);
    const root = el(
      'div',
      { class: 'exercise' },
      el(
        'div',
        { class: 'prompt' },
        el('p', { class: 'prompt-en', text: item.en }),
        hint && el('p', { class: 'prompt-hint' }, 'Börja med ', el('strong', { text: `«${hint}»` })),
      ),
      el('div', { class: 'word-hints' }, words.map((w) => el('span', { class: 'hint-chip', text: w }))),
      input,
      charBar(),
    );
    return {
      root,
      check() {
        const text = input.value.trim();
        if (!text) return null;
        input.disabled = true;
        const d = diagnose(item, text);
        input.classList.add(d.correct ? 'right' : 'wrong');
        return { correct: d.correct, userText: text, whys: d.whys };
      },
    };
  },
};
