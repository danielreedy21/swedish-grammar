import { test } from 'node:test';
import assert from 'node:assert/strict';
import ordfoljd from '../src/sections/ordfoljd/index.js';
import { diagnose, errorVariants, itemTokens, norm, parseItem, sentenceText } from '../src/core/sentence.js';

const all = [...ordfoljd.items, ...ordfoljd.transforms];
const bag = (toks) => toks.map((t) => (typeof t === 'string' ? t : t.text)).sort().join('|');
const item = (c, p) => parseItem({ en: '', c, p }, 'test', 'test');

test('every topic has exercises and every item has a known topic', () => {
  const topicIds = ordfoljd.topics.map((t) => t.id);
  for (const t of topicIds) assert.ok(ordfoljd.items.filter((i) => i.topic === t).length >= 5, `topic ${t} has too few items`);
  for (const it of all) assert.ok(topicIds.includes(it.topic), `${it.id} has unknown topic ${it.topic}`);
});

test('item ids are unique', () => {
  assert.equal(new Set(all.map((i) => i.id)).size, all.length);
});

test('every clause has a finite verb', () => {
  for (const it of all) for (const c of it.clauses) assert.ok(c.parts.v?.length, `${it.id} clause without finite verb`);
});

test('error variants use exactly the same words and are never the correct sentence', () => {
  for (const it of all) {
    const correct = norm(sentenceText(it));
    for (const v of errorVariants(it)) {
      assert.notEqual(norm(v.text), correct, it.id);
      assert.equal(bag(norm(v.text).split(' ')), bag(correct.split(' ')), `${it.id}: ${v.text}`);
      assert.ok(v.whys.length > 0);
    }
  }
});

test('builds sentences correctly', () => {
  assert.equal(sentenceText(item(['M: F=igår | v=läste | s=jag | a=inte | O=boken'])), 'Igår läste jag inte boken.');
  assert.equal(sentenceText(item(['M: F=jag | v=tror', 'S: k=att | s=han | a=inte | v=är | A=hemma'])), 'Jag tror att han inte är hemma.');
  assert.equal(
    sentenceText(item(['S: k=när | s=jag | v=kom | A=hem', 'M: v=sov | s=barnen | a=redan'])),
    'När jag kom hem, sov barnen redan.',
  );
  assert.equal(sentenceText(item(['M: F=jag | v=känner | o=honom | a=inte'])), 'Jag känner honom inte.');
  assert.equal(sentenceText(item(['M: v=talar | s=du | O=svenska'], '?')), 'Talar du svenska?');
});

test('generates the classic learner errors', () => {
  const texts = (c, p) => errorVariants(item(c, p)).map((v) => v.text);
  assert.ok(texts(['M: F=igår | v=gick | s=jag | A=på bio']).includes('Igår jag gick på bio.'));
  assert.ok(texts(['M: F=jag | v=äter | a=inte | O=kött']).includes('Jag inte äter kött.'));
  assert.ok(texts(['M: F=jag | v=tror', 'S: k=att | s=han | a=inte | v=är | A=hemma']).includes('Jag tror att han är inte hemma.'));
  assert.ok(texts(['M: F=jag | v=undrar', 'S: k=var | s=han | v=bor']).includes('Jag undrar var bor han.'));
  assert.ok(texts(['S: k=när | s=jag | v=kom | A=hem', 'M: v=sov | s=barnen | a=redan']).includes('När jag kom hem, barnen sov redan.'));
  assert.ok(texts(['M: F=jag | v=känner | o=honom | a=inte']).includes('Jag känner inte honom.'));
});

test('diagnose accepts correct answers regardless of case and punctuation', () => {
  const it = item(['M: F=igår | v=gick | s=jag | A=på bio']);
  assert.equal(diagnose(it, 'igår gick jag på bio').correct, true);
  const wrong = diagnose(it, 'Igår jag gick på bio.');
  assert.equal(wrong.correct, false);
  assert.equal(wrong.whys.length, 1);
});

test('tokens cover every field value', () => {
  for (const it of all) {
    const expected = it.clauses.flatMap((c) => Object.values(c.parts).flat());
    assert.equal(bag(itemTokens(it)), bag(expected), it.id);
  }
});

test('print all sentences (for proofreading)', () => {
  for (const it of all) console.log(`${it.id.padEnd(22)} ${sentenceText(it)}`);
});
