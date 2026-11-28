import { test } from 'node:test';
import assert from 'node:assert/strict';
import prepositioner from '../src/sections/prepositioner/index.js';
import { RULES } from '../src/sections/prepositioner/items.js';
import { collocation, explain, filled, isCorrectPrep } from '../src/core/prep.js';

const items = prepositioner.items;

test('every topic has items and ids are unique', () => {
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  for (const t of prepositioner.topics) assert.ok(items.filter((i) => i.topic === t.id).length >= 15, t.id);
});

test('wrong options are never accepted answers, and there are at least two', () => {
  for (const it of items) {
    assert.ok(it.wrong.length >= 2, `${it.s}: needs ≥2 wrong options`);
    for (const w of it.wrong) assert.ok(!isCorrectPrep(it, w), `${it.s}: ${w}`);
  }
});

test('traps name their English word, rule keys exist', () => {
  for (const it of items) {
    if (it.t) assert.ok(it.te, `${it.s}: trap without te`);
    if (it.r) assert.ok(RULES[it.r], `${it.s}: unknown rule ${it.r}`);
    assert.ok(it.c || it.r, `${it.s}: needs a collocation or a rule`);
  }
});

test('verb and adjective items have a parsable collocation', () => {
  for (const it of items.filter((i) => i.topic === 'verb' || i.topic === 'adjektiv')) {
    const c = collocation(it);
    assert.ok(c && c.stem && c.gloss, `${it.s}: collocation "${it.c}" must end with the answer`);
  }
});

test('explain names the English trap', () => {
  const it = items.find((i) => i.s.startsWith('Jag tänker ofta'));
  assert.match(explain(it, 'om')[0], /Engelskans «about»/);
  assert.match(explain(it, 'för')[0], /passar inte/);
  assert.equal(explain(it, 'på')[0], 'tänka på = think about');
});

test('print all items with every wrong version (for proofreading)', () => {
  for (const it of items) {
    console.log(`${it.id.padEnd(16)} ${filled(it)}   (${it.en})`);
    for (const w of it.wrong) console.log(`${''.padEnd(19)}✗ ${filled(it, w)}${w === it.t ? '   ← trap' : ''}`);
  }
});
