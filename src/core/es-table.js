import { el } from './util.js';
import { PERSONS, TENSE_INFO, conjugate, personsOf } from './es-verbs.js';

// The verb's six forms in one tense, with the practised person highlighted.
export function renderConjugationTable(verb, tense, highlight) {
  const forms = conjugate(verb, tense);
  const used = personsOf(verb);
  return el(
    'div',
    { class: 'scheme-scroll' },
    el(
      'table',
      { class: 'paradigm es-conj' },
      el('thead', {}, el('tr', {}, el('th', { text: verb.inf }), el('th', { text: TENSE_INFO[tense].name }))),
      el(
        'tbody',
        {},
        forms.map((f, p) =>
          used.includes(p) && el('tr', {}, el('td', { class: 'muted', text: PERSONS[p] }), el('td', { class: p === highlight ? 'hl' : null, text: f })),
        ),
      ),
    ),
  );
}
