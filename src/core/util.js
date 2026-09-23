// el('div', { class: 'x', text: 'hi', onclick: fn, dataset: {...} }, child1, child2)
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, '');
    else node.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c != null && c !== false) node.append(c);
  return node;
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Shuffle that never returns the original order (when that is possible).
export function shuffleChanged(arr, key = (x) => x) {
  if (arr.length < 2) return [...arr];
  const same = (b) => b.every((x, i) => key(x) === key(arr[i]));
  if (new Set(arr.map(key)).size < 2) return [...arr];
  let out;
  do out = shuffle(arr);
  while (same(out));
  return out;
}

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
