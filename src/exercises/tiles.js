import { el, shuffleChanged } from '../core/util.js';
import { capitalize } from '../core/sentence.js';

// Click-to-build sentence component. Bank tiles keep their slot (shown as a ghost) when used,
// so the bank never jumps around. Backspace removes the last placed tile.
export function createTileBuilder({ tiles, punct, onChange }) {
  const pieces = shuffleChanged(tiles.map((text, id) => ({ id, text })), (p) => p.text);
  const used = new Set();
  let answer = [];
  let locked = false;

  const answerEl = el('div', { class: 'answer-line', 'aria-label': 'Din mening' });
  const bankEl = el('div', { class: 'tile-bank' });
  const root = el('div', { class: 'tile-builder' }, answerEl, bankEl);

  function place(p) {
    if (locked || used.has(p.id)) return;
    used.add(p.id);
    answer.push(p);
    render();
  }
  function unplace(p) {
    if (locked) return;
    used.delete(p.id);
    answer = answer.filter((x) => x.id !== p.id);
    render();
  }

  function render() {
    answerEl.replaceChildren(
      ...(answer.length
        ? answer.map((p, i) => el('button', { class: 'tile placed', text: i === 0 ? capitalize(p.text) : p.text, onclick: () => unplace(p), disabled: locked }))
        : [el('span', { class: 'answer-placeholder', text: 'Klicka på orden i rätt ordning …' })]),
      el('span', { class: 'punct', text: punct }),
    );
    bankEl.replaceChildren(
      ...pieces.map((p) =>
        used.has(p.id)
          ? el('span', { class: 'tile ghost', text: p.text })
          : el('button', { class: 'tile', text: p.text, onclick: () => place(p), disabled: locked }),
      ),
    );
    onChange?.();
  }

  function onKey(e) {
    if (e.key === 'Backspace' && answer.length && !locked && !(e.target instanceof HTMLInputElement)) {
      e.preventDefault();
      unplace(answer[answer.length - 1]);
    }
  }
  document.addEventListener('keydown', onKey);
  render();

  return {
    root,
    isComplete: () => answer.length === pieces.length,
    answerText: () => answer.map((p) => p.text).join(' '),
    lock(state) {
      locked = true;
      answerEl.classList.add(state);
      render();
    },
    destroy: () => document.removeEventListener('keydown', onKey),
  };
}
