import { el } from '../core/util.js';
import { loadStats, resetStats, topicAccuracy } from '../core/stats.js';
import { EXERCISES } from '../exercises/index.js';

// Topic selection and session length are remembered per section while the app is open.
const prefsBySection = {};

export function renderSectionHome(root, section, nav) {
  const stats = loadStats();
  const prefs = (prefsBySection[section.id] ??= { topics: new Set(section.topics.map((t) => t.id)), length: 10 });
  let theoryTopic = section.topics[0].id;

  // ---- Theory ----
  const theoryBody = el('div', { class: 'theory-body' });
  const theoryTabs = el('div', { class: 'tabs', role: 'tablist' });
  function renderTheory() {
    const t = section.topics.find((x) => x.id === theoryTopic);
    theoryTabs.replaceChildren(
      ...section.topics.map((x) => el('button', { class: `tab${x.id === theoryTopic ? ' active' : ''}`, role: 'tab', text: x.title, onclick: () => ((theoryTopic = x.id), renderTheory()) })),
    );
    theoryBody.replaceChildren(
      el('h3', {}, t.title, el('span', { class: 'muted', text: ` – ${t.en}` })),
      el('div', { class: 'theory-text', html: t.theory }),
      el('div', { class: 'theory-examples' }, (t.examples ?? []).map((ex) => section.renderExample(ex, t))),
    );
  }
  renderTheory();

  // ---- Topic chips ----
  const chipsEl = el('div', { class: 'chips' });
  function renderChips() {
    chipsEl.replaceChildren(
      ...section.topics.map((t) => {
        const acc = topicAccuracy(stats, t.id);
        const on = prefs.topics.has(t.id);
        return el(
          'button',
          {
            class: `chip${on ? ' on' : ''}`,
            'aria-pressed': String(on),
            onclick: () => {
              if (on && prefs.topics.size === 1) return;
              on ? prefs.topics.delete(t.id) : prefs.topics.add(t.id);
              renderChips();
            },
          },
          el('span', { text: t.title }),
          acc && el('span', { class: `acc ${acc.pct >= 80 ? 'good' : acc.pct >= 50 ? 'mid' : 'low'}`, title: `${acc.total} svar`, text: `${acc.pct}%` }),
        );
      }),
      el('button', { class: 'chip-link', text: 'Alla', onclick: () => ((prefs.topics = new Set(section.topics.map((t) => t.id))), renderChips()) }),
    );
  }
  renderChips();

  const lengthSel = el(
    'select',
    { class: 'length-select', onchange: (e) => (prefs.length = Number(e.target.value)) },
    [5, 10, 15, 20].map((n) => el('option', { value: n, selected: n === prefs.length, text: `${n} uppgifter` })),
  );

  const cards = section.exercises.map((id) => {
    const ex = EXERCISES[id];
    return el(
      'button',
      { class: `ex-card${ex.mixed ? ' featured' : ''}`, onclick: () => nav.session(section, { exerciseId: id, topics: [...prefs.topics], length: prefs.length }) },
      el('span', { class: 'ex-title', text: ex.title }),
      el('span', { class: 'ex-en', text: ex.en }),
      el('span', { class: 'ex-desc', text: ex.desc }),
    );
  });

  root.append(
    el(
      'div',
      { class: 'page' },
      el('header', { class: 'page-head' }, el('h2', {}, section.title, el('span', { class: 'muted', text: ` · ${section.en}` })), el('p', { class: 'lead', text: section.intro })),
      el(
        'section',
        { class: 'card' },
        el('div', { class: 'card-head' }, el('h3', { text: 'Träna' }), el('span', { class: 'muted', text: 'Välj ämnen och en övningstyp' })),
        chipsEl,
        el('div', { class: 'row' }, el('label', { class: 'muted', text: 'Längd:' }), lengthSel),
        el('div', { class: 'ex-grid' }, cards),
      ),
      el('section', { class: 'card' }, el('div', { class: 'card-head' }, el('h3', { text: 'Teori' }), el('span', { class: 'muted', text: 'Regler och exempel' })), theoryTabs, theoryBody),
      el(
        'footer',
        { class: 'page-foot' },
        el('button', {
          class: 'link-btn',
          text: 'Nollställ statistik',
          onclick: (e) => {
            if (e.target.dataset.confirm) {
              resetStats();
              nav.section(section.id);
            } else {
              e.target.dataset.confirm = '1';
              e.target.textContent = 'Klicka igen för att nollställa';
            }
          },
        }),
      ),
    ),
  );
}
