import { test } from 'node:test';
import assert from 'node:assert/strict';
import verbSection from '../src/sections/verb/index.js';
import { VERBS } from '../src/sections/verb/verbs.js';
import { EXERCISES } from '../src/exercises/index.js';
import {
  VERB_FORMS, explainVerb, isCorrectVerbForm, strongPattern, verbCanonical, verbRuleFor, verbWrongForms,
} from '../src/core/verbs.js';
import { filled, isCorrectPrep } from '../src/core/prep.js';

test('infinitives are unique, ids are unique, every topic has items', () => {
  assert.equal(new Set(VERBS.map((v) => v.inf)).size, VERBS.length);
  assert.equal(new Set(verbSection.items.map((i) => i.id)).size, verbSection.items.length);
  for (const t of verbSection.topics) assert.ok(verbSection.items.filter((i) => i.topic === t.id).length >= 15, t.id);
});

test('forms match the declared group', () => {
  for (const v of VERBS) {
    const [pres, pret, sup] = ['pres', 'pret', 'sup'].map((f) => verbCanonical(v, f));
    const msg = `${v.inf} (${v.group}): ${pres} ${pret} ${sup}`;
    if (v.group === '1') assert.ok(pres === v.inf + 'r' && pret === v.inf + 'de' && sup === v.inf + 't', msg);
    if (v.group === '2a') assert.ok(pret.endsWith('de') && !pret.endsWith('dde') && sup.endsWith('t'), msg);
    if (v.group === '2b') assert.ok(pret.endsWith('te') && sup.endsWith('t'), msg);
    if (v.group === '3') assert.ok(pret.endsWith('dde') && sup.endsWith('tt') && !v.inf.endsWith('a'), msg);
  }
});

test('imperatives are derived correctly', () => {
  const imp = (inf) => VERBS.find((v) => v.inf === inf).imp;
  assert.deepEqual(['tala', 'köpa', 'stänga', 'bo', 'skriva', 'komma', 'glömma', 'ta', 'vara', 'göra', 'säga'].map(imp), [
    'tala', 'köp', 'stäng', 'bo', 'skriv', 'kom', 'glöm', 'ta', 'var', 'gör', 'säg',
  ]);
});

test('wrong forms are never correct and never another verb’s form', () => {
  const formsOf = (v) => VERB_FORMS.flatMap((f) => v[f].split('/'));
  for (const v of VERBS) {
    const others = new Set(VERBS.filter((w) => w !== v).flatMap(formsOf));
    const own = new Set(formsOf(v));
    for (const f of VERB_FORMS) for (const w of verbWrongForms(v, f)) {
      assert.ok(!isCorrectVerbForm(v, f, w.text), `${v.inf} ${f}: ${w.text}`);
      assert.ok(own.has(w.text) || !others.has(w.text), `${v.inf} ${f}: ${w.text} is another verb's form`);
    }
  }
});

test('explain recognises typical mistakes', () => {
  const skriva = VERBS.find((v) => v.inf === 'skriva');
  assert.match(explainVerb(skriva, 'pret', 'skrivde')[0], /grupp 2a/);
  assert.match(explainVerb(skriva, 'sup', 'skrev')[0], /preteritum – här söks supinum/);
  assert.match(verbRuleFor(skriva, 'pret')[1], /i – e – i/);
  assert.ok(strongPattern(VERBS.find((v) => v.inf === 'dricka')));
});

test('gap items: wrong options are never correct', () => {
  for (const it of verbSection.items.filter((i) => i.answers)) {
    assert.ok(it.wrong.length >= 2 && it.h && it.rule, it.s);
    for (const w of it.wrong) assert.ok(!isCorrectPrep(it, w), `${it.s}: ${w}`);
  }
});

test('every item is supported by at least two exercises of the section', () => {
  for (const it of verbSection.items) {
    const n = verbSection.exercises.map((id) => EXERCISES[id]).filter((e) => !e.mixed && e.supports(it)).length;
    assert.ok(n >= 2, it.id);
  }
});

test('print everything (for proofreading)', () => {
  for (const v of VERBS) {
    console.log(`[${v.group.padEnd(2)}] ${['inf', 'pres', 'pret', 'sup'].map((f) => v[f].padEnd(12)).join('')} ${(v.imp + '!').padEnd(10)} ${v.en}`);
    for (const f of ['pres', 'pret', 'sup', 'imp']) console.log(`       ${f.padEnd(5)} ✗ ${verbWrongForms(v, f).map((w) => w.text).join(', ')}`);
  }
  for (const it of verbSection.items.filter((i) => i.answers)) {
    console.log(`${it.id.padEnd(18)} ${filled(it)}   (${it.h})`);
    for (const w of it.wrong) console.log(`${''.padEnd(21)}✗ ${filled(it, w)}`);
  }
});
