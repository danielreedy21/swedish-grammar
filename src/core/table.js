import { el } from './util.js';

// Simple theory table: { head: [...], rows: [[...], ...] }.
export function renderTable({ head, rows }) {
  return el(
    'div',
    { class: 'scheme-scroll' },
    el(
      'table',
      { class: 'paradigm' },
      el('thead', {}, el('tr', {}, head.map((h) => el('th', { text: h })))),
      el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c) => el('td', { text: c }))))),
    ),
  );
}

// A gap sentence with the answer highlighted (feedback detail for gap items).
export function renderHighlighted(before, answer, after) {
  const first = before || answer;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return el('p', { class: 'prep-sentence' }, before ? cap(before) : '', el('mark', { text: before ? answer : cap(first) }), after);
}
