// Progress is kept in localStorage: per item (for picking weak items) and per topic (for accuracy badges).
const KEY = 'svensk-grammatik-stats-v1';

function empty() {
  return { items: {}, topics: {} };
}

export function loadStats() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? empty();
  } catch {
    return empty();
  }
}

function save(stats) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {
    /* storage unavailable – progress just isn't remembered */
  }
}

export function record(item, correct) {
  const stats = loadStats();
  const it = (stats.items[item.id] ??= { right: 0, wrong: 0 });
  const tp = (stats.topics[item.topic] ??= { right: 0, wrong: 0 });
  it[correct ? 'right' : 'wrong']++;
  tp[correct ? 'right' : 'wrong']++;
  it.last = correct;
  it.seen = Date.now();
  save(stats);
}

export function topicAccuracy(stats, topic) {
  const t = stats.topics[topic];
  if (!t || t.right + t.wrong === 0) return null;
  return { pct: Math.round((100 * t.right) / (t.right + t.wrong)), total: t.right + t.wrong };
}

// Higher weight = more likely to be chosen: unseen items and items last answered wrong.
export function itemWeight(stats, item) {
  const s = stats.items[item.id];
  if (!s) return 3;
  if (s.last === false) return 5;
  return 1 + s.wrong / (s.right + s.wrong + 1);
}

// Without arguments everything is cleared; otherwise only the given items' and topics' progress.
export function resetStats(items, topics) {
  if (!items) return save(empty());
  const stats = loadStats();
  for (const it of items) delete stats.items[it.id];
  for (const t of topics) delete stats.topics[t.id];
  save(stats);
}
