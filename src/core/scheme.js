import { el } from './util.js';
import { FIELD_INFO, MAIN_FIELDS, SUB_FIELDS, has, precededBySub } from './sentence.js';

// Columns to show for a clause. The pronoun-object column only appears when an item uses it.
export function schemeColumns(item, clause) {
  if (clause.type === 'sub') return SUB_FIELDS;
  const anyShift = item.clauses.some((c) => c.type === 'main' && has(c, 'o'));
  return anyShift ? MAIN_FIELDS : MAIN_FIELDS.filter((f) => f !== 'o');
}

export function clauseLabel(clause) {
  return clause.type === 'main' ? 'Huvudsats' : 'Bisats';
}

// Read-only satsschema table(s) for an item.
export function renderScheme(item, { highlight = [] } = {}) {
  const wrap = el('div', { class: 'scheme' });
  item.clauses.forEach((clause, ci) => {
    const cols = schemeColumns(item, clause);
    const table = el(
      'table',
      { class: `scheme-table ${clause.type}` },
      el('caption', { text: clauseLabel(clause) }),
      el('thead', {}, el('tr', {}, cols.map((f) => el('th', { title: `${FIELD_INFO[f].name} – ${FIELD_INFO[f].en}` }, el('span', { class: 'f-key', text: f }), el('span', { class: 'f-name', text: FIELD_INFO[f].name }))))),
      el(
        'tbody',
        {},
        el(
          'tr',
          {},
          cols.map((f) => {
            if (f === 'F' && precededBySub(item, ci)) return el('td', { class: 'from-sub', text: '‹bisatsen›' });
            const hl = highlight.some((h) => h.clause === ci && h.field === f);
            return el('td', { class: `f-${f}${hl ? ' hl' : ''}`, text: (clause.parts[f] ?? []).join(' ') });
          }),
        ),
      ),
    );
    wrap.append(el('div', { class: 'scheme-scroll' }, table));
  });
  return wrap;
}
