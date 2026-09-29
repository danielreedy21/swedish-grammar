import { el } from './util.js';
import { FORM_INFO, GROUP_INFO, canonical, isIrregular, pluralGroup } from './nouns.js';

// Table of noun forms: one row per noun. `highlight` marks the form(s) that were asked.
export function renderParadigm(nouns, { highlight = [] } = {}) {
  const cols = ['art', 'def', 'pl', 'defPl'];
  return el(
    'div',
    { class: 'scheme-scroll' },
    el(
      'table',
      { class: 'paradigm' },
      el('thead', {}, el('tr', {}, cols.map((f) => el('th', { text: FORM_INFO[f].name })), el('th', { text: 'Grupp' }))),
      el(
        'tbody',
        {},
        nouns.map((n) =>
          el(
            'tr',
            {},
            cols.map((f) => el('td', { class: highlight.includes(f) ? 'hl' : null }, f === 'art' ? [el('span', { class: `g-${n.g}`, text: n.g }), ` ${n.sg}`] : canonical(n, f))),
            el('td', { class: 'muted', text: isIrregular(n) ? 'oregelb.' : `${pluralGroup(n)} (${GROUP_INFO[pluralGroup(n)].label})` }),
          ),
        ),
      ),
    ),
  );
}
