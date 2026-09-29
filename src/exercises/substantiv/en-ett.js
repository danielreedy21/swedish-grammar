import { el } from '../../core/util.js';
import { genderRule } from '../../core/nouns.js';
import { nounHeading } from '../shared.js';

// Fast gender retrieval. Gender is mostly memorised, so short, frequent, spaced recall is what works.
export default {
  id: 'en-ett',
  title: 'Sortera en/ett',
  en: 'Gender sort',
  desc: 'Decide en or ett as quickly as you can. Quick recall builds the article into memory.',
  supports: (item) => item.forms.includes('art'),
  create(item, ctx) {
    const n = item.noun;
    const answer = (g, btn) => {
      if (enBtn.disabled) return;
      enBtn.disabled = ettBtn.disabled = true;
      const correct = g === n.g;
      btn.classList.add(correct ? 'right' : 'wrong');
      (n.g === 'en' ? enBtn : ettBtn).classList.add('right');
      ctx.submit({ correct, userText: correct ? null : `${g} ${n.sg}`, whys: genderRule(n) });
    };
    const enBtn = el('button', { class: 'choice big', onclick: () => answer('en', enBtn) }, el('span', { text: 'en' }), el('kbd', { text: 'E' }));
    const ettBtn = el('button', { class: 'choice big', onclick: () => answer('ett', ettBtn) }, el('span', { text: 'ett' }), el('kbd', { text: 'T' }));

    const onKey = (e) => {
      if (e.key === 'e' || e.key === 'E') answer('en', enBtn);
      if (e.key === 't' || e.key === 'T') answer('ett', ettBtn);
    };
    document.addEventListener('keydown', onKey);

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt center' }, nounHeading(n, { showArticle: false }), el('p', { class: 'prompt-en muted', text: n.en })),
      el('div', { class: 'choice-row' }, enBtn, ettBtn),
    );
    return { root, destroy: () => document.removeEventListener('keydown', onKey) };
  },
};
