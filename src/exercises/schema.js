import { el } from '../core/util.js';
import { FIELD_INFO, itemTokens, precededBySub, sentenceText } from '../core/sentence.js';
import { clauseLabel, schemeColumns } from '../core/scheme.js';

// Analysis drill: sort the words of a correct sentence into the satsschema.
// Building the positional model explicitly is how Swedish schools teach word order.
export default {
  id: 'schema',
  title: 'Satsschema',
  en: 'Sentence scheme',
  desc: 'Sort each part of a sentence into its slot (F, v, s, a, …). Builds the mental model behind the rules.',
  supports: () => true,
  create(item, ctx) {
    const toks = itemTokens(item);
    const placement = toks.map(() => null); // token index -> "clause:field"
    let selected = null;
    let locked = false;

    const poolEl = el('div', { class: 'tile-bank' });
    const tablesEl = el('div', { class: 'scheme' });
    const cells = new Map(); // "ci:field" -> td

    item.clauses.forEach((clause, ci) => {
      const cols = schemeColumns(item, clause);
      const row = el('tr');
      for (const f of cols) {
        const key = `${ci}:${f}`;
        if (f === 'F' && precededBySub(item, ci)) {
          row.append(el('td', { class: 'from-sub', text: '‹bisatsen›' }));
          continue;
        }
        const td = el('td', { class: 'drop', onclick: () => dropInto(key) });
        cells.set(key, td);
        row.append(td);
      }
      tablesEl.append(
        el(
          'div',
          { class: 'scheme-scroll' },
          el(
            'table',
            { class: `scheme-table ${clause.type} interactive` },
            el('caption', { text: clauseLabel(clause) }),
            el('thead', {}, el('tr', {}, cols.map((f) => el('th', { title: FIELD_INFO[f].en }, el('span', { class: 'f-key', text: f }), el('span', { class: 'f-name', text: FIELD_INFO[f].name }))))),
            el('tbody', {}, row),
          ),
        ),
      );
    });

    function dropInto(key) {
      if (locked || selected == null) return;
      placement[selected] = key;
      selected = null;
      render();
    }

    function tileBtn(i, extraClass = '') {
      return el('button', {
        class: `tile ${extraClass}${selected === i ? ' selected' : ''}`,
        text: toks[i].text,
        disabled: locked,
        onclick: (e) => {
          e.stopPropagation();
          if (placement[i] != null && selected != null && selected !== i) {
            // Another word is selected: clicking a word in a cell drops the selected word into that cell.
            placement[selected] = placement[i];
            selected = null;
          } else if (placement[i] != null && selected !== i) {
            // Clicking a placed tile selects it so it can be moved; clicking again returns it.
            selected = i;
          } else if (placement[i] != null) {
            placement[i] = null;
            selected = null;
          } else {
            selected = selected === i ? null : i;
          }
          render();
        },
      });
    }

    function render() {
      poolEl.replaceChildren(...toks.map((_, i) => (placement[i] == null ? tileBtn(i) : el('span', { class: 'tile ghost', text: toks[i].text }))));
      for (const [key, td] of cells) {
        td.replaceChildren(...toks.map((_, i) => i).filter((i) => placement[i] === key).map((i) => tileBtn(i, 'small')));
        td.classList.toggle('armed', selected != null && !locked);
      }
      ctx.setReady(placement.every((p) => p != null));
    }
    render();

    const root = el(
      'div',
      { class: 'exercise' },
      el(
        'div',
        { class: 'prompt' },
        el('p', { class: 'judge-sentence', text: sentenceText(item) }),
        el('p', { class: 'prompt-hint muted', text: 'Klicka på ett ord och sedan på rutan där det hör hemma. (Click a word, then its slot.)' }),
      ),
      poolEl,
      tablesEl,
    );

    return {
      root,
      check() {
        if (!placement.every((p) => p != null)) return null;
        locked = true;
        selected = null;
        const wrong = toks.map((t, i) => ({ t, i })).filter(({ t, i }) => placement[i] !== `${t.clause}:${t.field}`);
        // Identical words (e.g. two "inte") are interchangeable – only count real mismatches.
        const realWrong = wrong.filter(({ t, i }) => !toks.some((u, j) => j !== i && u.text === t.text && placement[i] === `${u.clause}:${u.field}`));
        render();
        for (const [key, td] of cells) {
          const expected = toks.filter((t) => `${t.clause}:${t.field}` === key).map((t) => t.text).sort().join('|');
          const got = toks.filter((_, i) => placement[i] === key).map((t) => t.text).sort().join('|');
          if (expected || got) td.classList.add(expected === got ? 'right' : 'wrong');
        }
        return {
          correct: realWrong.length === 0,
          whys: realWrong.map(({ t }) => `«${t.text}» hör till ${FIELD_INFO[t.field].name} (${t.field}) – ${FIELD_INFO[t.field].en}.`),
        };
      },
    };
  },
};
