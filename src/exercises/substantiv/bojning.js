import { el } from '../../core/util.js';
import { FORM_INFO, canonical, explain, isCorrectForm, ruleFor } from '../../core/nouns.js';
import { charBar, textInput } from '../shared.js';

// Which forms are typed, per topic. Later forms that are built from an earlier one are asked together
// (plural + definite plural), and forms that would give the answer away are hidden.
const ASKED = {
  genus: ['art', 'def'],
  bestamd: ['def'],
  plural: ['pl', 'defPl'],
  bestamdpl: ['defPl'],
  oregelbundna: ['pl', 'defPl'],
};
const COLS = ['art', 'def', 'pl', 'defPl'];

// Form grid: type the missing forms of a noun. Full paradigm recall – the core production drill.
export default {
  id: 'bojning',
  title: 'Böj ordet',
  en: 'Inflect the noun',
  desc: 'Type the missing forms: en bil – bilen – bilar – bilarna. The main production drill.',
  supports: () => true,
  create(item, ctx) {
    const n = item.noun;
    const asked = ASKED[item.topic] ?? item.forms;
    const given = (f) => !asked.includes(f) && (f === 'art' || (item.topic === 'bestamdpl' && f === 'pl'));
    let article = null;
    let locked = false;
    const inputs = {};

    const ready = () => ctx.setReady(asked.every((f) => (f === 'art' ? article : inputs[f].value.trim())));

    const artCell = () => {
      const btn = (g) =>
        el('button', {
          class: 'art-btn',
          type: 'button',
          text: g,
          onclick: (e) => {
            if (locked) return;
            article = g;
            e.currentTarget.parentElement.querySelectorAll('.art-btn').forEach((b) => b.classList.toggle('on', b.textContent === g));
            ready();
          },
        });
      return el('div', { class: 'art-pick' }, btn('en'), btn('ett'), el('span', { class: 'art-word', text: n.sg }));
    };

    const cells = {};
    for (const f of COLS) {
      if (f === 'art' && asked.includes('art')) cells[f] = artCell();
      else if (asked.includes(f)) {
        inputs[f] = textInput({ className: 'grid-input', placeholder: '…', onInput: ready });
        cells[f] = inputs[f];
      } else if (given(f)) cells[f] = el('span', { class: 'given', text: canonical(n, f) });
      else cells[f] = el('span', { class: 'muted', text: '—' });
    }
    ready();
    setTimeout(() => Object.values(inputs)[0]?.focus(), 0);

    const tds = {};
    const table = el(
      'div',
      { class: 'scheme-scroll' },
      el(
        'table',
        { class: 'paradigm grid' },
        el('thead', {}, el('tr', {}, COLS.map((f) => el('th', { text: FORM_INFO[f].name })))),
        el('tbody', {}, el('tr', {}, COLS.map((f) => (tds[f] = el('td', {}, cells[f]))))),
      ),
    );

    const root = el('div', { class: 'exercise' }, el('div', { class: 'prompt' }, el('p', { class: 'prompt-en', text: `${n.en} / ${n.enPl}` })), table, charBar());

    return {
      root,
      check() {
        if (!asked.every((f) => (f === 'art' ? article : inputs[f].value.trim()))) return null;
        locked = true;
        const answers = Object.fromEntries(asked.map((f) => [f, f === 'art' ? `${article} ${n.sg}` : inputs[f].value]));
        const wrong = asked.filter((f) => !isCorrectForm(n, f, answers[f]));
        for (const f of asked) {
          tds[f].classList.add(wrong.includes(f) ? 'wrong' : 'right');
          if (inputs[f]) inputs[f].disabled = true;
        }
        const whys = wrong.length
          ? wrong.flatMap((f) => explain(n, f, answers[f]).map((w, i) => (i === 0 ? `${FORM_INFO[f].name}: ${w}` : w)))
          : asked.flatMap((f) => ruleFor(n, f).slice(0, 1));
        return {
          correct: wrong.length === 0,
          userText: wrong.length ? asked.map((f) => answers[f].trim()).join(' – ') : null,
          whys,
        };
      },
    };
  },
};
