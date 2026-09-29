import { el, pick } from '../../core/util.js';
import { FORM_INFO, englishFor, explain, isCorrectForm } from '../../core/nouns.js';
import { charBar, textInput } from '../shared.js';

// Gap-fill in a short sentence: the form has to be produced in context, cued by the English meaning.
// Templates are deliberately neutral so they work with any concrete noun.
const TEMPLATES = {
  art: ['Det här är ___.', 'Jag ser ___.', 'Här finns ___.'],
  def: ['Var är ___?', 'Jag tittar på ___.', 'Har du sett ___?'],
  pl: ['Här är tre ___.', 'Jag ser många ___.', 'Det finns två ___ här.'],
  defPl: ['Var är ___?', 'Jag tittar på ___.', 'Har du sett ___?'],
};

export default {
  id: 'lucktext',
  title: 'Lucktext',
  en: 'Fill the gap',
  desc: 'Write the right form in a sentence, cued by the English. Practises the forms in context.',
  supports: () => true,
  create(item, ctx) {
    const n = item.noun;
    const form = pick(item.forms);
    const [before, after] = pick(TEMPLATES[form]).split('___');
    const input = textInput({
      className: 'cloze-input',
      placeholder: form === 'art' ? 'en/ett + ord' : '',
      onInput: () => ctx.setReady(input.value.trim().length > 0),
    });
    ctx.setReady(false);
    setTimeout(() => input.focus(), 0);

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt' }, el('p', { class: 'prompt-hint' }, el('strong', { text: n.sg }), ` → ${englishFor(n, form)}`, el('span', { class: 'muted', text: ` (${FORM_INFO[form].name.toLowerCase()})` }))),
      el('p', { class: 'cloze' }, before, input, after),
      charBar(),
    );
    return {
      root,
      check() {
        const text = input.value.trim();
        if (!text) return null;
        input.disabled = true;
        const correct = isCorrectForm(n, form, text);
        input.classList.add(correct ? 'right' : 'wrong');
        return { correct, userText: text, whys: explain(n, form, text) };
      },
    };
  },
};
