import { el } from './core/util.js';
import { LANGUAGES, SECTIONS, languageOf } from './sections/index.js';
import { UI } from './core/i18n.js';
import { renderSectionHome } from './views/home.js';
import { renderSession } from './views/session.js';

const sidebar = document.getElementById('sidebar');
const main = document.getElementById('main');
let cleanup = null;

function show(view) {
  cleanup?.();
  cleanup = null;
  main.replaceChildren();
  main.scrollTop = 0;
  cleanup = view(main) ?? null;
}

export const nav = {
  section(id) {
    const section = SECTIONS.find((s) => s.id === id);
    renderSidebar(id);
    show((root) => renderSectionHome(root, section, nav));
  },
  session(section, config) {
    show((root) => renderSession(root, section, config, nav));
  },
};

function renderSidebar(activeId) {
  const lang = languageOf(SECTIONS.find((s) => s.id === activeId));
  const t = UI[lang.id];
  document.title = lang.title;
  document.documentElement.lang = lang.id;
  sidebar.replaceChildren(
    el(
      'div',
      { class: 'lang-switch', role: 'tablist' },
      LANGUAGES.map((l) =>
        el('button', {
          class: `lang-btn${l === lang ? ' active' : ''}`,
          role: 'tab',
          'aria-selected': String(l === lang),
          text: l.name,
          onclick: () => l !== lang && nav.section(l.sections.find((s) => s.ready).id),
        }),
      ),
    ),
    el('div', { class: 'brand' }, el('span', { class: `flag flag-${lang.id}`, 'aria-hidden': 'true' }), el('div', {}, el('h1', { text: lang.title }), el('p', { text: lang.subtitle }))),
    el(
      'nav',
      { class: 'section-nav' },
      lang.sections.map((s) =>
        el(
          'button',
          {
            class: `section-link${s.id === activeId ? ' active' : ''}`,
            disabled: !s.ready,
            onclick: () => s.ready && nav.section(s.id),
          },
          el('span', { class: 'section-title', text: s.title }),
          el('span', { class: 'section-en', text: s.ready ? s.en : t.comingSoon }),
        ),
      ),
    ),
  );
}

nav.section(SECTIONS.find((s) => s.ready).id);
