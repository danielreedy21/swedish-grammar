import { test } from 'node:test';
import assert from 'node:assert/strict';
import substantiv from '../src/sections/substantiv/index.js';
import { NOUNS } from '../src/sections/substantiv/nouns.js';
import {
  FORMS, N, canonical, explain, isCorrectForm, isIrregular, pluralGroup, ruleFor, wrongForms,
} from '../src/core/nouns.js';

test('nouns are unique and every topic has items', () => {
  assert.equal(new Set(NOUNS.map((n) => n.sg)).size, NOUNS.length);
  assert.equal(new Set(substantiv.items.map((i) => i.id)).size, substantiv.items.length);
  for (const t of substantiv.topics) assert.ok(substantiv.items.filter((i) => i.topic === t.id).length >= 10, t.id);
});

test('theory examples refer to known nouns', () => {
  const known = new Set(NOUNS.map((n) => n.sg));
  for (const t of substantiv.topics) for (const list of t.examples) for (const w of list) assert.ok(known.has(w), `${t.id}: ${w}`);
});

test('plural groups are derived correctly', () => {
  const g = (...a) => pluralGroup(N(...a, 'x'));
  assert.equal(g('en', 'flicka flickan flickor flickorna'), 1);
  assert.equal(g('en', 'bil bilen bilar bilarna'), 2);
  assert.equal(g('en', 'telefon telefonen telefoner telefonerna'), 3);
  assert.equal(g('en', 'sko skon skor skorna'), 3);
  assert.equal(g('ett', 'äpple äpplet äpplen äpplena'), 4);
  assert.equal(g('ett', 'hus huset hus husen'), 5);
  assert.equal(g('ett', 'öga ögat ögon ögonen'), null);
});

test('regular nouns: group 4 and 5 ett-words, groups 1-2 en-words', () => {
  for (const n of NOUNS.filter((x) => !isIrregular(x))) {
    const grp = pluralGroup(n);
    if (grp === 1 || grp === 2 || grp === 4) assert.equal(n.g, grp === 4 ? 'ett' : 'en', `${n.sg} in group ${grp}`);
  }
});

test('every noun has a rule for every form', () => {
  for (const n of NOUNS) for (const f of FORMS) assert.ok(ruleFor(n, f).length > 0 && ruleFor(n, f).every(Boolean), `${n.sg} ${f}`);
});

test("wrong forms are never another noun's real form", () => {
  const formsOf = (n) => [n.sg, ...['def', 'pl', 'defPl'].flatMap((f) => n[f].split('/'))];
  for (const n of NOUNS) {
    const own = new Set(formsOf(n));
    const others = new Set(NOUNS.filter((m) => m !== n).flatMap(formsOf).filter((w) => !own.has(w)));
    for (const f of ['def', 'pl', 'defPl']) for (const w of wrongForms(n, f)) assert.ok(!others.has(w.text), `${n.sg} ${f}: ${w.text}`);
  }
});

test('wrong forms are never correct, and alternatives are accepted', () => {
  for (const n of NOUNS) for (const f of FORMS) for (const w of wrongForms(n, f)) assert.ok(!isCorrectForm(n, f, w.text), `${n.sg} ${f}: ${w.text}`);
  const knä = NOUNS.find((n) => n.sg === 'knä');
  assert.ok(isCorrectForm(knä, 'def', 'knät') && isCorrectForm(knä, 'def', ' Knäet '));
});

test('explain recognises overgeneralisations', () => {
  const bok = NOUNS.find((n) => n.sg === 'bok');
  assert.match(explain(bok, 'pl', 'bokar')[0], /grupp 2/);
  const fönster = NOUNS.find((n) => n.sg === 'fönster');
  assert.match(explain(fönster, 'def', 'fönsteret')[0], /-et \(ett-ord\)/);
  const hus = NOUNS.find((n) => n.sg === 'hus');
  assert.match(explain(hus, 'def', 'husen')[0], /bestämd form plural/);
});

test('print all nouns (for proofreading)', () => {
  for (const n of NOUNS) {
    const grp = isIrregular(n) ? 'irr' : pluralGroup(n);
    console.log(`${n.g.padEnd(3)} ${n.sg.padEnd(16)} ${canonical(n, 'def').padEnd(18)} ${canonical(n, 'pl').padEnd(16)} ${canonical(n, 'defPl').padEnd(20)} [${grp}]  ${n.en}/${n.enPl}`);
    for (const f of FORMS) console.log(`      ${f.padEnd(6)} ${ruleFor(n, f).join(' ')}   ✗ ${wrongForms(n, f).map((w) => w.text).join(', ')}`);
  }
});
