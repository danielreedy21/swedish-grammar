import { el, pick } from '../../core/util.js';
import { PRONOUN_CHOICES, TENSE_INFO, diagnose } from '../../core/es-verbs.js';
import { SPANISH_CHARS, charBar, textInput } from '../shared.js';

// Spanish: given a tense, a subject and a verb, type the form. The pronoun shown varies (él / ella / usted),
// so the learner links all three to the same form.
const FORMAL = { usted: 'usted = formal "you", takes the él form', ustedes: 'ustedes = "you" (plural), takes the ellos form' };

export default {
  id: 'es-conjugar',
  title: 'Conjugar',
  en: 'Conjugate',
  desc: 'You get a tense, a subject and a verb – type the form. hablar · presente · nosotros → hablamos.',
  supports: (item) => !!item.tense,
  create(item, ctx) {
    const { verb, tense, person } = item;
    const pronoun = pick(PRONOUN_CHOICES[person]);
    const input = textInput({
      placeholder: tense === 'perfecto' ? 'haber + participio' : '',
      onInput: () => ctx.setReady(input.value.trim().length > 0),
    });
    input.setAttribute('lang', 'es');
    ctx.setReady(false);
    setTimeout(() => input.focus(), 0);

    const root = el(
      'div',
      { class: 'exercise' },
      el(
        'div',
        { class: 'prompt' },
        el('p', { class: 'es-tense' }, TENSE_INFO[tense].name, el('span', { class: 'muted', text: ` · ${TENSE_INFO[tense].en}` })),
        el('p', { class: 'prompt-hint' }, el('strong', { text: verb.inf }), ` – to ${verb.en}`),
      ),
      el('div', { class: 'es-line' }, el('span', { class: 'es-pronoun', text: pronoun }), input),
      FORMAL[pronoun] && el('p', { class: 'muted es-formal', text: FORMAL[pronoun] }),
      charBar(SPANISH_CHARS, 'Letras españolas'),
    );
    return {
      root,
      check() {
        const text = input.value.trim();
        if (!text) return null;
        input.disabled = true;
        const { correct, whys } = diagnose(verb, tense, person, text);
        input.classList.add(correct ? 'right' : 'wrong');
        return { correct, userText: text, whys };
      },
    };
  },
};
