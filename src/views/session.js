import { el, pick } from '../core/util.js';
import { itemWeight, loadStats, record } from '../core/stats.js';
import { EXERCISES } from '../exercises/index.js';
import { ui } from '../core/i18n.js';

// Weighted sampling without replacement: weak and unseen items come up more often.
function sample(pool, n, stats) {
  const left = [...pool];
  const out = [];
  while (out.length < n && left.length) {
    const weights = left.map((it) => itemWeight(stats, it));
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    let i = 0;
    while ((r -= weights[i]) > 0) i++;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}

function buildQueue(section, config) {
  const ex = EXERCISES[config.exerciseId];
  // Section options (home page) narrow the pool first, e.g. Spanish: no vosotros, top 25 verbs only.
  const all = ex.source === 'transforms' ? section.transforms : section.items;
  const source = section.filterItems ? section.filterItems(all, config.options ?? {}) : all;
  let pool = source.filter((it) => config.topics.includes(it.topic));
  if (!ex.mixed) pool = pool.filter((it) => ex.supports(it));
  // Fall back to all topics if the chosen ones have nothing for this exercise type.
  if (!pool.length) pool = source.filter((it) => ex.mixed || ex.supports(it));
  const items = sample(pool, config.length, loadStats());
  // "Blandat" picks, per item, among the section's own item-based exercises.
  const mixable = section.exercises.map((id) => EXERCISES[id]).filter((e) => !e.mixed && !e.source);
  return items.map((item) => ({ item, ex: ex.mixed ? pick(mixable.filter((m) => m.supports(item))) : ex }));
}

export function renderSession(root, section, config, nav) {
  const t = ui(section);
  const queue = buildQueue(section, config);
  const total = queue.length;
  const retried = new Set();
  let done = 0;
  let right = 0;
  const missed = [];
  let current = null;
  let instance = null;
  let answered = false;

  const progressFill = el('div', { class: 'progress-fill' });
  const counter = el('span', { class: 'counter' });
  const exTitle = el('span', { class: 'session-ex' });
  const stage = el('div', { class: 'stage' });
  const feedback = el('div', { class: 'feedback', hidden: true });
  const checkBtn = el('button', { class: 'primary', text: t.check, onclick: () => check() });
  const nextBtn = el('button', { class: 'primary', text: t.next, hidden: true, onclick: () => next() });

  const topicTitle = (id) => section.topics.find((t) => t.id === id);

  const view = el(
    'div',
    { class: 'page session' },
    el(
      'div',
      { class: 'session-bar' },
      el('button', { class: 'link-btn', text: t.quit, onclick: () => nav.section(section.id) }),
      exTitle,
      counter,
    ),
    el('div', { class: 'progress' }, progressFill),
    el('section', { class: 'card stage-card' }, stage, feedback, el('div', { class: 'actions' }, el('span', { class: 'kbd-hint muted', text: 'Enter ↵' }), checkBtn, nextBtn)),
  );
  root.append(view);

  const ctx = {
    items: section.items, // for exercises that combine several items (Para ihop)
    setReady: (ready) => (checkBtn.disabled = !ready),
    submit: (result) => finish(result),
  };

  function next() {
    instance?.destroy?.();
    if (!queue.length) return summary();
    current = queue.shift();
    answered = false;
    feedback.hidden = true;
    nextBtn.hidden = true;
    const tp = topicTitle(current.item.topic);
    exTitle.replaceChildren(el('strong', { text: current.ex.title }), el('span', { class: 'muted', text: ` · ${tp.title}` }));
    counter.textContent = `${Math.min(done + 1, total)} / ${total}`;
    progressFill.style.width = `${(100 * done) / total}%`;
    checkBtn.disabled = true;
    instance = current.ex.create(current.item, ctx);
    checkBtn.hidden = !instance.check;
    stage.replaceChildren(instance.root);
  }

  function check() {
    if (answered || !instance.check) return;
    const result = instance.check();
    if (result) finish(result);
  }

  function finish(result) {
    answered = true;
    const { item } = current;
    const isRetry = retried.has(item.id);
    record(item, result.correct);
    if (!isRetry) {
      done++;
      if (result.correct) right++;
      else missed.push(item);
    }
    // A missed item comes back once at the end of the session, in the section's production exercise.
    if (!result.correct && !isRetry) {
      retried.add(item.id);
      queue.push({ item, ex: EXERCISES[section.retryExercise(item, current.ex)] });
    }
    progressFill.style.width = `${(100 * done) / total}%`;

    const tp = topicTitle(item.topic);
    feedback.className = `feedback ${result.correct ? 'right' : 'wrong'}`;
    const parts = [
      el('div', { class: 'fb-head' }, el('span', { class: 'fb-icon', text: result.correct ? '✓' : '✗' }), el('strong', { text: result.correct ? pick(t.praise) : t.notQuite })),
      result.note && el('p', { class: 'fb-note', text: result.note }),
      !result.correct && result.userText && el('p', { class: 'fb-user' }, el('span', { class: 'muted', text: t.yourAnswer }), el('s', { text: result.userText })),
      el('p', { class: 'fb-correct' }, el('span', { class: 'muted', text: t.correct }), el('strong', { text: section.answerText(item) }), el('span', { class: 'muted', text: `  ${item.en}` })),
      result.whys?.length ? el('ul', { class: 'fb-why' }, result.whys.map((w) => el('li', { text: w }))) : el('p', { class: 'fb-tip', text: `💡 ${tp.tip}` }),
      section.renderDetails(item, result),
    ];
    feedback.replaceChildren(...parts.filter(Boolean));
    feedback.hidden = false;
    checkBtn.hidden = true;
    nextBtn.hidden = false;
    nextBtn.focus();
  }

  function summary() {
    instance = null;
    progressFill.style.width = '100%';
    counter.textContent = `${total} / ${total}`;
    const pct = total ? Math.round((100 * right) / total) : 0;
    const byTopic = {};
    for (const it of missed) byTopic[it.topic] = (byTopic[it.topic] ?? 0) + 1;
    view.querySelector('.stage-card').replaceChildren(
      el(
        'div',
        { class: 'summary' },
        el('div', { class: 'score' }, el('span', { class: 'score-num', text: `${right}/${total}` }), el('span', { class: 'muted', text: `${pct}${t.firstTry}` })),
        missed.length
          ? el(
              'div',
              {},
              el('h3', { text: t.practiceMore }),
              el('ul', { class: 'missed' }, Object.entries(byTopic).map(([id, n]) => el('li', {}, el('strong', { text: topicTitle(id).title }), ` – ${t.errors(n)} · `, el('span', { class: 'muted', text: topicTitle(id).tip })))),
              el('h3', { text: t.missed }),
              el('ul', { class: 'missed' }, missed.map((it) => el('li', {}, el('strong', { text: section.answerText(it) }), el('span', { class: 'muted', text: ` ${it.en}` })))),
            )
          : el('p', { class: 'lead', text: t.flawless }),
        el(
          'div',
          { class: 'actions' },
          el('button', { class: 'secondary', text: t.back, onclick: () => nav.section(section.id) }),
          el('button', { class: 'primary', text: t.again, onclick: () => nav.session(section, config) }),
        ),
      ),
    );
  }

  function onKey(e) {
    if (e.key !== 'Enter' || e.repeat) return;
    if (!instance) return;
    e.preventDefault();
    if (answered) next();
    else check();
  }
  document.addEventListener('keydown', onKey);
  next();

  return () => {
    instance?.destroy?.();
    document.removeEventListener('keydown', onKey);
  };
}
