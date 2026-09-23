import { el } from './core/util.js';
import { SECTIONS } from './sections/index.js';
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
  sidebar.replaceChildren(
    el('div', { class: 'brand' }, el('span', { class: 'flag', 'aria-hidden': 'true' }), el('div', {}, el('h1', { text: 'Svensk grammatik' }), el('p', { text: 'Övningar i svensk grammatik' }))),
    el(
      'nav',
      { class: 'section-nav' },
      SECTIONS.map((s) =>
        el(
          'button',
          {
            class: `section-link${s.id === activeId ? ' active' : ''}`,
            disabled: !s.ready,
            onclick: () => s.ready && nav.section(s.id),
          },
          el('span', { class: 'section-title', text: s.title }),
          el('span', { class: 'section-en', text: s.ready ? s.en : 'Kommer snart' }),
        ),
      ),
    ),
  );
}

nav.section(SECTIONS.find((s) => s.ready).id);
