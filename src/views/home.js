import { el } from '../core/util.js';
import { loadStats, resetStats, topicAccuracy } from '../core/stats.js';
import { EXERCISES } from '../exercises/index.js';
import { ui } from '../core/i18n.js';
import { languageOf } from '../sections/index.js';

// Topic selection, session length and options are remembered per section while the app is open.
const prefsBySection = {};

export function renderSectionHome(root, section, nav) {
  const stats = loadStats();
  const t = ui(section);
  const prefs = (prefsBySection[section.id] ??= {
    topics: new Set(section.topics.map((tp) => tp.id)),
    length: 10,
    options: Object.fromEntries((section.options ?? []).map((o) => [o.id, o.default])),
  });
  let theoryTopic = section.topics[0].id;

  // ---- Theory ----
  const theoryBody = el('div', { class: 'theory-body' });
  const theoryTabs = el('div', { class: 'tabs', role: 'tablist' });
  function renderTheory() {
    const tp = section.topics.find((x) => x.id === theoryTopic);
    theoryTabs.replaceChildren(
      ...section.topics.map((x) => el('button', { class: `tab${x.id === theoryTopic ? ' active' : ''}`, role: 'tab', text: x.title, onclick: () => ((theoryTopic = x.id), renderTheory()) })),
    );
    theoryBody.replaceChildren(
      el('h3', {}, tp.title, el('span', { class: 'muted', text: ` – ${tp.en}` })),
      el('div', { class: 'theory-text', html: tp.theory }),
      el('div', { class: 'theory-examples' }, (tp.examples ?? []).map((ex) => section.renderExample(ex, tp))),
    );
  }
  renderTheory();

  // ---- Topic chips ----
  const chipsEl = el('div', { class: 'chips' });
  function renderChips() {
    chipsEl.replaceChildren(
      ...section.topics.map((tp) => {
        const acc = topicAccuracy(stats, tp.id);
        const on = prefs.topics.has(tp.id);
        return el(
          'button',
          {
            class: `chip${on ? ' on' : ''}`,
            'aria-pressed': String(on),
            onclick: () => {
              if (on && prefs.topics.size === 1) return;
              on ? prefs.topics.delete(tp.id) : prefs.topics.add(tp.id);
              renderChips();
            },
          },
          el('span', { text: tp.title }),
          acc && el('span', { class: `acc ${acc.pct >= 80 ? 'good' : acc.pct >= 50 ? 'mid' : 'low'}`, title: t.answers(acc.total), text: `${acc.pct}%` }),
        );
      }),
      el('button', { class: 'chip-link', text: t.all, onclick: () => ((prefs.topics = new Set(section.topics.map((tp) => tp.id))), renderChips()) }),
    );
  }
  renderChips();

  const lengthSel = el(
    'select',
    { class: 'length-select', onchange: (e) => (prefs.length = Number(e.target.value)) },
    [5, 10, 15, 20].map((n) => el('option', { value: n, selected: n === prefs.length, text: t.tasks(n) })),
  );

  // Section-specific settings (e.g. Spanish: include vosotros, verb range).
  const optionEls = (section.options ?? []).map((o) =>
    o.type === 'toggle'
      ? el('label', { class: 'opt-toggle', title: o.title }, el('input', { type: 'checkbox', checked: prefs.options[o.id], onchange: (e) => (prefs.options[o.id] = e.target.checked) }), o.label)
      : el(
          'label',
          { class: 'opt-select', title: o.title },
          el('span', { class: 'muted', text: o.label }),
          el('select', { class: 'length-select', onchange: (e) => (prefs.options[o.id] = Number(e.target.value)) }, o.values.map(([v, label]) => el('option', { value: v, selected: v === prefs.options[o.id], text: label }))),
        ),
  );

  const cards = section.exercises.map((id) => {
    const ex = EXERCISES[id];
    return el(
      'button',
      { class: `ex-card${ex.mixed ? ' featured' : ''}`, onclick: () => nav.session(section, { exerciseId: id, topics: [...prefs.topics], length: prefs.length, options: { ...prefs.options } }) },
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
        el('div', { class: 'card-head' }, el('h3', { text: t.practice }), el('span', { class: 'muted', text: t.practiceSub })),
        chipsEl,
        el('div', { class: 'row' }, el('label', { class: 'muted', text: t.length }), lengthSel, optionEls),
        el('div', { class: 'ex-grid' }, cards),
      ),
      el('section', { class: 'card' }, el('div', { class: 'card-head' }, el('h3', { text: t.theory }), el('span', { class: 'muted', text: t.theorySub })), theoryTabs, theoryBody),
      el(
        'footer',
        { class: 'page-foot' },
        el('button', {
          class: 'link-btn',
          text: t.reset,
          onclick: (e) => {
            if (e.target.dataset.confirm) {
              // Only this language's progress: resetting Spanish must not wipe Swedish.
              const sections = languageOf(section).sections.filter((s) => s.ready);
              resetStats(sections.flatMap((s) => [...s.items, ...(s.transforms ?? [])]), sections.flatMap((s) => s.topics));
              nav.section(section.id);
            } else {
              e.target.dataset.confirm = '1';
              e.target.textContent = t.resetConfirm;
            }
          },
        }),
      ),
    ),
  );
}
