import { el, pick } from '../../core/util.js';
import { explain, filled } from '../../core/prep.js';

// Judgement: is the preposition in this sentence right? Wrong versions prefer the English trap,
// since that's the mistake learners need to learn to notice.
export default {
  id: 'prep-rattfel',
  title: 'Rätt eller fel?',
  en: 'Right or wrong?',
  desc: 'Decide whether the sentence uses the right preposition. Trains you to notice English-style errors.',
  supports: (item) => !!item.answers && item.wrong.length > 0,
  create(item, ctx) {
    const showWrong = Math.random() < 0.55;
    const wrongPrep = showWrong ? (item.t && Math.random() < 0.7 ? item.t : pick(item.wrong)) : null;
    const shown = filled(item, wrongPrep ?? undefined);

    const answer = (saysRight) => {
      if (rightBtn.disabled) return;
      rightBtn.disabled = wrongBtn.disabled = true;
      const correct = saysRight === !showWrong;
      (saysRight ? rightBtn : wrongBtn).classList.add(correct ? 'right' : 'wrong');
      ctx.submit({
        correct,
        note: showWrong ? `Meningen var fel: “${shown}”` : 'Meningen var rätt.',
        whys: explain(item, wrongPrep),
      });
    };
    const rightBtn = el('button', { class: 'choice big', onclick: () => answer(true) }, el('span', { text: '✓ Rätt' }), el('kbd', { text: 'R' }));
    const wrongBtn = el('button', { class: 'choice big', onclick: () => answer(false) }, el('span', { text: '✗ Fel' }), el('kbd', { text: 'F' }));
    const onKey = (e) => {
      if (e.key === 'r' || e.key === 'R') answer(true);
      if (e.key === 'f' || e.key === 'F') answer(false);
    };
    document.addEventListener('keydown', onKey);

    const root = el(
      'div',
      { class: 'exercise' },
      el('div', { class: 'prompt' }, el('p', { class: 'judge-sentence', text: shown }), el('p', { class: 'prompt-en muted', text: item.en })),
      el('div', { class: 'choice-row' }, rightBtn, wrongBtn),
    );
    return { root, destroy: () => document.removeEventListener('keydown', onKey) };
  },
};
