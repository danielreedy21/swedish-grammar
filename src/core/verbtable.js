import { el } from './util.js';
import { VERB_FORM_INFO, VERB_GROUP_INFO, verbCanonical } from './verbs.js';

// Principal parts of one or more verbs; `highlight` marks the practised form(s).
export function renderVerbTable(verbs, { highlight = [], imperative = false } = {}) {
  const cols = imperative ? ['inf', 'pres', 'pret', 'sup', 'imp'] : ['inf', 'pres', 'pret', 'sup'];
  return el(
    'div',
    { class: 'scheme-scroll' },
    el(
      'table',
      { class: 'paradigm' },
      el('thead', {}, el('tr', {}, cols.map((f) => el('th', { text: VERB_FORM_INFO[f].name })), el('th', { text: 'Grupp' }))),
      el(
        'tbody',
        {},
        verbs.map((v) =>
          el(
            'tr',
            {},
            cols.map((f) => el('td', { class: highlight.includes(f) ? 'hl' : null, text: f === 'imp' ? `${v.imp}!` : verbCanonical(v, f) })),
            el('td', { class: 'muted', text: VERB_GROUP_INFO[v.group].label }),
          ),
        ),
      ),
    ),
  );
}
