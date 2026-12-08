import { el } from '../core/util.js';

// Buttons that type special letters (default å/ä/ö/é) into the focused text input – for keyboards without
// them. mousedown is cancelled so the input keeps focus and the caret position.
export const SPANISH_CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'];
export function charBar(chars = ['å', 'ä', 'ö', 'é'], label = 'Svenska tecken') {
  return el(
    'div',
    { class: 'char-bar', 'aria-label': label },
    chars.map((ch) =>
      el('button', {
        class: 'char-btn',
        type: 'button',
        tabindex: '-1',
        text: ch,
        onmousedown: (e) => e.preventDefault(),
        onclick: () => {
          const input = document.activeElement;
          if (!(input instanceof HTMLInputElement) || input.disabled) return;
          const { selectionStart: a, selectionEnd: b, value } = input;
          input.value = value.slice(0, a) + ch + value.slice(b);
          input.setSelectionRange(a + 1, a + 1);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        },
      }),
    ),
  );
}

export function textInput({ placeholder = '', onInput, className = 'type-input' } = {}) {
  return el('input', { class: className, type: 'text', placeholder, spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', oninput: onInput });
}

// "en bil" with the article coloured by gender, or just the bare word when the gender is the question.
export function nounHeading(noun, { showArticle = true } = {}) {
  return el('p', { class: 'noun-word' }, showArticle && el('span', { class: `g-${noun.g}`, text: `${noun.g} ` }), noun.sg);
}
