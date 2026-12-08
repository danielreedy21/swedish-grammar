# CONTEXT.md – Svensk grammatik

Handover notes for anyone (person or agent) continuing work on this app. Read this first, then
[README.md](README.md) for the user-facing summary.

## 1. Purpose

A desktop app (Electron) for **practising Swedish grammar through exercises**. It was built for one learner
whose immediate problem was **word order (ordföljd)**, so that was the first section. **Substantiv** (nouns:
gender, definite forms, plural groups), **Verb** (verb groups, strong verbs, imperative, preteritum vs perfekt,
infinitive with/without att) and **Prepositioner** (time expressions, place, direction, verb/adjective +
preposition) are also finished. Adjektiv and Pronomen are placeholders marked "Kommer snart" (§11 has the
exercise ideas agreed for them).

Design goals, in priority order:

1. **Target the errors learners actually make.** SLA research on Swedish L2 shows V2/inversion errors persist
   for a long time. The exercises are built around the classic mistakes:
   - no inversion after a fronted element: *✗ Igår jag gick* → *Igår gick jag*
   - V2 order inside subordinate clauses (BIFF violated): *✗ att han är inte hemma* → *att han inte är hemma*
   - no inversion after a fronted subordinate clause: *✗ När jag kom hem, barnen sov*
   - inverted indirect questions: *✗ Jag undrar var bor han*
   - object shift of unstressed pronouns: *Jag känner honom inte* vs *Jag känner inte Anna*
   - English-style "do" (covered in the theory text only)
2. **Explain, don't just mark.** Every answer shows the correct sentence, the rule that was broken (when the
   answer matches a known error pattern), and a **satsschema** (positional grid) of the sentence.
3. **Vary the exercise type** (production, recognition, analysis, transformation) over the same sentences.
4. **Easy to extend** with more sentences, more exercise types and more grammar sections.

UI language: Swedish headings and labels, with English explanations alongside, because the user is an
intermediate learner.

**Spanish** was added later as a second practice language (sidebar switch: Svenska / Español). Its first and
so far only section is **Verbos**: conjugating the 100 most frequent verbs in seven tenses (§6e). Spanish
sections show Spanish UI labels (`core/i18n.js`); explanations are English in both languages.

## 2. Running, testing, environment

```bash
npm install
npm start     # electron .
npm test      # node --test tests/*.test.js  (data validation + sentence logic)
```

- **Node 22.23 on the dev machine** (it was Node 18.12 when the project started). Electron is pinned to
  **v39** (`^39` in devDependencies), the last release that installs on Node 18: Electron ≥ 40 needs
  Node ≥ 22.12 (its install script fails on older Node with `ERR_REQUIRE_ESM`). The dev machine now meets that,
  so upgrading Electron is possible but not done yet; keep v39 if the app must still install on Node 18–22.11.
- **Test script uses a glob** (`tests/*.test.js`, expanded by the shell). Node ≥ 21 treats a bare directory
  argument (`node --test tests/`) as a module path and fails with "Cannot find module …/tests".
- **No build step, no bundler, no framework.** Plain ES modules loaded straight from `src/` by
  `<script type="module">`. `package.json` has `"type": "module"`, so the Electron main process file is
  **`main.cjs`** (CommonJS).
- **`ELECTRON_RUN_AS_NODE=1` gotcha.** Shells spawned by the VS Code extension host (including Claude Code in
  VS Code) have this set, which makes Electron behave like plain Node ("bad option: --remote-debugging-port").
  Unset it before launching: `env -u ELECTRON_RUN_AS_NODE npm start`. A normal terminal does not have it.
- **The test runner** (`node --test`) may only print the file-level result. Use
  `node tests/sentence.test.js` to see per-test output and the printed list of every sentence (useful for
  proofreading Swedish).

### Driving the real app (verification)

There's no e2e suite in the repo. Verification so far was done with a throwaway Playwright script outside
the project (playwright-core 1.55 was installed in a scratch dir, **not** added to the project):

```js
import { _electron as electron } from 'playwright-core';
const env = { ...process.env }; delete env.ELECTRON_RUN_AS_NODE;
const app = await electron.launch({
  executablePath: 'node_modules/electron/dist/Electron.app/Contents/MacOS/Electron', // macOS
  args: ['.'], env,
});
const page = await app.firstWindow();
page.on('pageerror', (e) => console.log(e.stack));
await page.click('text=Blandat');          // start a mixed session
// ... interact, page.screenshot({ path: 'x.png' }) ...
```

Always listen for `pageerror`. Two bugs found this way were invisible in unit tests (see §8).

## 3. Directory layout

```
main.cjs                    Electron main process: one BrowserWindow, loads src/index.html (sandboxed, no node integration)
src/
  index.html                Shell: #sidebar + #main, strict CSP (self only; no inline scripts/styles)
  app.js                    Router: nav.section(id), nav.session(section, config); renders sidebar
  styles.css                All styling; CSS variables; automatic dark mode via prefers-color-scheme
  core/
    sentence.js             ★ Ordföljd model: satsschema parsing, sentence building, error generation, diagnose()
    scheme.js               Renders read-only satsschema tables (feedback + theory)
    nouns.js                ★ Substantiv model: N() helper, plural groups, rule texts, wrong forms, explain()
    paradigm.js             Renders noun paradigm tables (en bil – bilen – bilar – bilarna)
    prep.js                 ★ Gap-item model (Prepositioner, and Verb's sentence topics): P(), traps, explain()
    verbs.js                ★ Verb model: V() helper, imperative, group rules, strong-verb patterns, wrong forms
    verbtable.js            Renders verb principal-part tables
    es-verbs.js             ★ Spanish conjugation engine: E() helper, tenses, rule notes, diagnose()
    es-table.js             Renders one tense of a Spanish verb (feedback)
    i18n.js                 UI labels per language (sv, es); ui(section) picks by section.lang
    table.js                renderTable() for theory tables, renderHighlighted() for gap-item feedback
    stats.js                localStorage progress: per item and per topic; item weighting; scoped reset
    util.js                 el() DOM helper, shuffle, shuffleChanged, pick
  exercises/
    index.js                Registry (EXERCISES map, ids must be unique across sections) + "blandat"
    shared.js               charBar(chars?) (å ä ö é by default; SPANISH_CHARS), textInput(), nounHeading()
    tiles.js                Reusable click-to-build tile component
    bygg.js                 Bygg meningen: build from tiles (also exports buildWithTiles, startHint)
    ratt-fel.js             Rätt eller fel?: grammaticality judgement
    valj.js                 Välj rätt mening: multiple choice (correct + generated errors)
    placera.js              Var ska ordet stå?: place a removed v / a / o token into a gap
    omvandla.js             Omvandla: transformation tasks (uses section.transforms, not items)
    schema.js               Satsschema: sort a sentence's tokens into grid cells
    skriv.js                Skriv meningen: free typing, with shuffled words as support
    substantiv/
      en-ett.js             Sortera en/ett: fast gender recall (keys E/T)
      bojning.js            Böj ordet: type the missing forms in a paradigm grid
      valj-form.js          Välj rätt form: multiple choice among generated overgeneralisations
      lucktext.js           Lucktext: type the form in a template sentence, cued by English
      grupp.js              Vilken pluralgrupp?: pick group 1–5 (plural topic only)
    prepositioner/
      shared.js             gapSentence(): the item sentence with a node in the gap
      valj-prep.js          Välj preposition: multiple choice, English trap always included
      prep-lucka.js         Lucktext: type the preposition / time expression
      prep-rattfel.js       Rätt eller fel?: judge a sentence (wrong versions prefer the trap)
      prep-par.js           Para ihop: match 4 verbs/adjectives with their prepositions (uses ctx.items)
      (the three gap exercises above are generic: they only use gap-item fields, and show item.h as a hint)
    verb/
      bojning.js            Böj verbet: type the principal parts (or the imperative)
      form.js               Vilken form?: multiple choice among other groups' patterns
      grupp.js              Vilken verbgrupp?: 1 / 2a / 2b / 3 / 4 (grupper topic)
      gap.js                verb-valj / verb-lucka / verb-rattfel = the prepositioner gap exercises, renamed
    es-verbos/
      conjugar.js           Conjugar: tense + subject + verb → type the form (Spanish)
  views/
    home.js                 Section page: topic chips (with accuracy), length, exercise cards, theory tabs
    session.js              Practice session: queue, check/next flow, feedback, retry-once, summary
  sections/
    index.js                LANGUAGES (sv, es) with their sections; SECTIONS = flat list (ready: false = "Kommer snart")
    ordfoljd/
      index.js              Assembles the section: parses items/transforms, lists its exercise ids
      topics.js             8 topics: id, title, en, tip (one-liner), theory (HTML), examples (clause specs)
      items.js              ITEMS (sentences grouped by topic) and TRANSFORMS
    substantiv/
      index.js              Builds one item per (topic, noun), declares exercises and hooks
      topics.js             5 topics with theory; examples are lists of nouns shown as paradigm tables
      nouns.js              NOUNS: 147 nouns grouped by plural group, irregulars, compounds
    prepositioner/
      index.js              Builds items (attaches rule text), hooks, theory tables
      topics.js             5 topics; examples are { head, rows } tables
      items.js              RULES (shared rule texts) and ITEMS: 114 gap sentences
    verb/
      index.js              Two item kinds: verb items per (topic, verb) and gap items; hooks
      topics.js             5 topics with theory tables
      verbs.js              VERBS: 110 verbs with explicit group
      items.js              RULES and ITEMS for the tempus and infinitiv topics (43 gap sentences)
    es-verbos/
      index.js              Spanish Verbos: one item per (tense, verb, person); options + filterItems
      topics.js             7 tenses with theory and example tables
      verbs.js              VERBS: the 100 most frequent verbs, in frequency order
tests/sentence.test.js      Ordföljd: data integrity + sentence/error-generation tests
tests/nouns.test.js         Substantiv: groups, rules, wrong forms; prints every noun for proofreading
tests/prep.test.js          Prepositioner: options, traps, rules, collocations; prints every item + wrong version
tests/verbs.test.js         Verb: group consistency, imperatives, wrong forms, gap items; prints everything
tests/es-verbs.test.js      Spanish: engine vs hand-written tables, well-formed forms, diagnose; prints every verb
```

## 4. The core idea: every sentence is a satsschema

This is the one concept you need to understand. Content is **not** stored as plain strings. Each sentence is
a list of clauses, and each clause maps **scheme fields** to tiles.

| Clause | Field order | Fields |
|---|---|---|
| Main (`M:`) | `F v s o a V O A` | F fundament · v finite verb · s subject · **o shifted object pronoun** · a sentence adverb · V non-finite verb(s) · O object/predicative · A adverbials |
| Sub (`S:`) | `k s a v V O A` | k subordinator (att, eftersom, om, var, vem som…) · then BIFF order |

Compact authoring syntax (parsed by `parseClause`):

```js
{ en: "I think he isn't at home.",
  c: ['M: F=jag | v=tror', 'S: k=att | s=han | a=inte | v=är | A=hemma'],
  p: '.',                       // end punctuation, default '.'
  alt: ['…'] }                  // optional: other fully correct sentences
```

- `|` separates fields; `+` splits one field into **several tiles** (`A=på tåget+på morgonen`,
  `V=velat+läsa`). Without `+`, a multi-word value is **one tile** (`F=i morgon bitti`).
- Clauses are listed **in sentence order**. A sub clause before a main clause means the sub clause *is* the
  main clause's fundament: omit `F` in that main clause. The comma is inserted automatically (sub → main only),
  and the scheme shows `‹bisatsen›` in F.
- Yes/no questions: main clause with **no F** and `p: '?'`.
- Question word as subject: put it in F and leave `s` empty (`F=vem | v=bor | A=här`). In indirect questions
  use `k=vem som` with no `s`. Relative `som` as subject: `k=som`, no `s`.
- Write words **lowercase** except proper nouns. Capitalization of the first word is automatic.
- `o` is only for an **unstressed pronoun object that has shifted** in front of the adverb (only possible
  when there's no non-finite verb). A non-shifted pronoun (e.g. with an auxiliary) goes in `O`.
- Particle verbs are awkward in this scheme. Currently they're avoided or kept as one V tile (`V=gå upp`).
  If you add many, consider a dedicated particle field.

Everything is derived from this one representation:

| Function (`core/sentence.js`) | Produces |
|---|---|
| `itemTokens(item, orders?)` | ordered tokens `{text, clause, field}`, i.e. the tiles |
| `sentenceText(item, orders?)` / `joinTokens` | the sentence string (capitalized, commas, punctuation) |
| `errorVariants(item)` | distinct **wrong** sentences, each with `whys` (explanations) |
| `diagnose(item, text)` | `{correct, whys}` for any learner answer (compares normalized text) |
| `correctForms(item)` | canonical sentence + `alt` |

`norm()` lowercases and strips `.,?!` before comparing, so case and punctuation never matter.

### Error generation (`MUTATIONS`)

Each mutation has `applies(item, clauseIndex)`, an alternative field `order` for that clause, and a
`why(item, ci)` explanation (Swedish + English). `errorVariants` applies each mutation alone, plus every pair of
mutations across **different** clauses, then removes duplicates and anything equal to a correct form.

| id | Condition | Result |
|---|---|---|
| `noInversion` | main, has s, and (has F or preceded by a sub clause) | *Igår jag gick…* / *När…, barnen sov* |
| `adverbBeforeVerbMain` | main, subject in F (no s), has a | *Jag inte äter kött* |
| `v2InSub` | sub with a | *att han är inte hemma* |
| `inversionInSub` | sub with s | *var bor han*, *att är han…* |
| `noObjectShift` | main with o and a, no V | *Jag känner inte honom* |
| `nounShifted` | main with O and a, no o, no V | *Jag känner Anna inte* |

Consequences to know about:

- Items with no `a`, no inversion and no clause interaction (most of the **Rak ordföljd** topic) produce
  **no** error variants. So they never appear in Rätt eller fel / Välj rätt mening (those exercises'
  `supports()` filters them out). That's intentional: "Jag kaffe dricker"-type errors aren't realistic.
- To add a new error type, add a mutation. Its `order` must still contain **every** field (the tests check that
  variants use exactly the same words).
- *Jag känner inte HONOM* is grammatical with contrastive stress. The app assumes unstressed pronouns, and the
  theory text says so.

## 5. Exercise interface

Each exercise module default-exports:

```js
{
  id, title, en, desc,          // shown on the card
  source?: 'transforms',        // default: section.items
  mixed?: true,                 // only "blandat"
  supports(item) -> boolean,    // can this item be used?
  create(item, ctx) -> {
    root: HTMLElement,
    check?() -> result | null,  // present = session shows "Kontrollera"; return null if not ready
    destroy?(),                 // remove document listeners
  }
}
// ctx.setReady(bool)   enable/disable the Kontrollera / Comprobar button
// ctx.submit(result)   for click-to-answer exercises (no check()); submits immediately
// result = { correct, userText?, whys?: string[], note?: string, highlight?: [{clause, field}] }
```

The session ([views/session.js](src/views/session.js)) owns the Kontrollera/Nästa button, Enter-key handling,
recording stats, feedback rendering (the section's `answerText`, `whys` or the topic `tip`, and the section's
`renderDetails`) and the summary. A missed item is re-queued **once** at the end, in the exercise the section's
`retryExercise` hook names (Ordföljd: `bygg`/`omvandla`, Substantiv: `bojning`). Only the first attempt counts
toward the score.

Register new exercises in [exercises/index.js](src/exercises/index.js), then add the id to the section's
`exercises` array. "Blandat" automatically mixes all of the section's exercises except itself and those with a
`source` (transforms).

## 6. Sections and topics

A section object (see [sections/ordfoljd/index.js](src/sections/ordfoljd/index.js) and
[sections/substantiv/index.js](src/sections/substantiv/index.js)):

```js
{
  id, title, en, ready: true, intro, topics, items, transforms, exercises: ['bygg', …],
  // hooks used by the generic views:
  answerText(item) -> string            // "Rätt: …" line and the summary's missed list
  renderDetails(item, result) -> Node   // satsschema / paradigm table under the feedback
  retryExercise(item, ex) -> id         // exercise used when a missed item comes back
  renderExample(example, topic) -> Node // theory-tab examples
}
```

`views/home.js` and `views/session.js` know nothing about word order or nouns; everything section-specific
goes through these hooks. Items need `id`, `topic` and `en`; everything else is up to the section and its
exercises. Topic ids are used as stats keys, so keep them **unique across sections**. Topics need
`id, title, en, tip, theory (HTML string), examples`.

Item ids: Ordföljd generates `ord-<topic>-<n>` from **position in the list**, so inserting items mid-list
shifts stats onto other sentences. Append at the end of a topic list. Substantiv uses
`sub-<topic>-<singular>`, so order doesn't matter there, but singulars must be unique.

**Languages.** `sections/index.js` exports `LANGUAGES` (`{ id, name, title, subtitle, sections }`) and sets
`section.lang` on each section; `SECTIONS` is the flat list. The sidebar shows the active section's language,
and the language switch opens that language's first ready section. Views take their labels from
`ui(section)` (`core/i18n.js`): add a key to **both** `sv` and `es` when adding UI text to a shared view.

**Options (optional).** A section may declare `options` (`{ id, type: 'toggle' | 'select', label, default,
values? }`), shown on the home page next to the length select, and `filterItems(items, options)`, which the
session applies before sampling. The Spanish section uses them for "Incluir vosotros" and "Top 25/50/100".

Each section has its **own item model**: the satsschema in `core/sentence.js` is word-order-only, the noun
paradigm in `core/nouns.js` is noun-only. New sections (Adjektiv, Verb …) should add their own core module
and exercises the same way; the shell, session flow, stats and `ctx`/result contract are shared.

## 6b. The Substantiv model (`core/nouns.js`)

Each noun is written once: `N('en', 'bil bilen bilar bilarna', 'car')`, with optional English plural
(`'foot/feet'`) and extras `{ head, irr, note }`:
- `head`: last part of a compound (*sjukhus* → `hus`); the gender rule then says "sista delen bestämmer".
- `irr: true`: irregular plural (umlaut etc.). Irregular nouns go to the Oregelbundna topic and are left out
  of the Plural topic and the group exercise.
- `note`: extra feedback line (e.g. *ett barn* as an exception to "people are en-words").
- `/` inside a form lists accepted alternatives (`knäet/knät`, `brodern/brorn`); the first is canonical.

Items are **one per (topic, noun)**, so gender and plural of the same word are tracked separately. The topic
decides the asked forms: genus → `art` (en/ett + word), bestamd → `def`, plural → `pl`, bestamdpl → `defPl`,
oregelbundna → `pl` + `defPl`. `bojning.js` has its own `ASKED` table (it also asks dependent forms and hides
forms that would give the answer away).

Derived from the forms:
- `pluralGroup()`: 5 if plural = singular; 4 if +n; 3 if +r; then by ending -or → 1, -ar → 2, -er → 3;
  otherwise irregular. Order matters (*sko → skor* must be 3, not 1).
- `genderRule()`, `groupRule()`, `defRule()`, `defPlRule()`: Swedish explanations with the noun itself as the
  example, including exceptions ("de flesta ord på -a är en-ord … men ett öga är ett undantag") and spelling
  notes (double consonant, dropped -e-, -um).
- `wrongForms(noun, form)`: overgeneralisations (every plural pattern applied to the singular, wrong
  definite endings, wrong definite plural endings), each with a description of what the learner did.
  Filtered: never correct, no doubled vowels (*skoor*), and **never a real form of another noun** (*bror* as a
  plural of *bro*). Forms of the *same* noun are allowed (*husen* for "the house"). That needs
  `registerLexicon(NOUNS)`, which the section index calls.
- `explain(noun, form, answer)`: "«husen» är bestämd form plural – här söks bestämd form singular", or
  "«bokar» = plural på -ar (grupp 2)", followed by the rule.

## 6c. The Prepositioner model (`core/prep.js`)

An item is one sentence with one gap:
`P('Jag tänker ofta [på] dig.', 'I often think about you.', { t: 'om', te: 'about', w: ['för', 'av'], c: 'tänka på = think about' })`
- `[på/över]` lists accepted answers (first is canonical). The gap may be a whole phrase (`[i fredags]`).
- `w`: wrong options, **written by hand and vetted**. Random prepositions are too often valid Swedish with a
  different meaning (*lita till*, *hälsa till*, *rädd om*, *vid stationen*), so there is no generated pool.
- `t` + `te`: the English word-for-word trap (*om* from "about"). Always offered in Välj, preferred in Rätt
  eller fel, and explained ("Engelskans «about» lockar till «om» …").
- `c`: collocation + gloss for verb/adjective items. Must end with the canonical answer (the matching exercise
  splits it into stem + preposition); keep alternatives out of `c`.
- `r`: key into `RULES` (items.js); the section index attaches the text as `item.rule`.
- `wn`: notes for particular wrong options, used when a "wrong" option is real Swedish with another meaning
  (*i en vecka* = for a week, *i landet* = in the nation).
Item ids are positional (`prep-<topic>-<n>`): append new items at the end of a topic.

The gap model is shared: the Verb section uses the same `P()` items for its sentence topics, with `h` (the
base verb) shown as a hint next to the gap, and reuses the three gap exercises under its own ids.

Time-expression items deliberately contrast forms that are all real Swedish (*i fredags / på fredag / på
fredagar*); the English sentence decides which is right. Elsewhere, prefer wrong options that are wrong in any
reading.

## 6d. The Verb model (`core/verbs.js`)

`V('2b', 'köpa köper köpte köpt', 'buy', { noImp, notWrong, imp })`. The group is **written explicitly**
('1', '2a', '2b', '3', '4') rather than derived: spelling rules (glömde, tände, använt) make derivation
fragile. `tests/verbs.test.js` checks that the forms fit the declared group.
- `imp` is derived (group 1/3 = infinitive; others drop -a, two-letter verbs keep it, final -mm → -m).
- `noImp`: left out of the Imperativ topic (modal/stative verbs).
- `notWrong`: generated forms that must not be offered as mistakes (*vart*, common in speech for *varit*).
- `verbWrongForms()` applies other groups' patterns (*köpade*, *skrivde*, *skrevit*, *drickit*), filters
  implausible strings (new vowel pairs, triple letters) and other verbs' real forms (*satt*).
- `strongPattern()` names the vowel family (i – e – i like skriva, bita, bli) for group 4 feedback.

Two item kinds live in one section: verb items (`item.verb`, topics grupper/starka/imperativ) and gap items
(`item.answers`, topics tempus/infinitiv). Exercises pick their kind in `supports()`; hooks branch on
`item.verb`. The gap exercises' `supports()` requires `item.answers`, so they never get verb items.

Writing tense items: don't start a sentence with a time word or question word when the wrong options include
*har + supinum* – the option would also break word order (*Vad har gjort du*). Put the time expression last.

## 6e. The Spanish verb model (`core/es-verbs.js`)

`E('tener', 'have', { st: 'ie', yo: 'tengo', pret: 'tuv', fut: 'tendr' })`: only what is irregular is written,
everything else is derived. Options: `st` stem change ('ie', 'ue' incl. jugar u → ue, 'i'), `yo` irregular yo
present (its stem is also the subjunctive stem in every person), `subj` subjunctive stem otherwise (saber → sep),
`pret` strong preterite stem (+ `pret3` for hizo), `fut` future/conditional stem, `pp` participle, `forms`
whole irregular tenses (ser, ir, estar, haber, dar, ver, oír), `persons` (ocurrir: 3rd person only),
`noPerfecto` (haber).
- Automatic: spelling changes (busqué, llegué, empecé, sigo, dirijo, conozco), vowel-stem preterites (leyó,
  leíste, leído), -ir raising (sintió, pidamos, murieron), -eron after j (dijeron), future stem from the
  infinitive without accent (oír → oiré).
- Seven tenses = seven topics (`es-presente` … `es-subjuntivo`). Items are one per (tense, verb, person),
  id `es-<tense>-<inf>-<person>`, 4166 in all. `VERBS` order is frequency rank: the "Top n" option takes the
  first n, so **append new verbs or re-rank deliberately**.
- `diagnose()` drops a leading subject pronoun, ignores case, but **counts accents** (hablo ≠ habló). It names
  accent-only mistakes, the form of another person or tense, regularisations (tenió, penso), a one-word
  perfect; then `notesFor()` adds the rule for that exact form (stem change, irregular stem, spelling …).
- Proofread with `node tests/es-verbs.test.js` (prints all 100 verbs in all tenses). When adding a verb with
  anything unusual, add its forms to `EXPECTED` in the test, written by hand, not copied from the output.
- The list is corpus frequency, so some learner staples (comer, beber, dormir, comprar) are not in it.

## 7. Persistence

`localStorage` key `svensk-grammatik-stats-v1`:
`{ items: { [id]: {right, wrong, last, seen} }, topics: { [topicId]: {right, wrong} } }`.
`itemWeight` prefers items last answered wrong (5), then unseen (3), then others (1 + error rate). Sessions
sample by weight without replacement. Swedish and Spanish share the key (ids and topic ids are prefixed, e.g.
`es-…`). The reset button on the home page ("Nollställ statistik" / "Borrar estadísticas", click twice) clears
only the **current language's** items and topics. There's no export/sync.

## 8. Conventions and gotchas

- **DOM:** always build nodes with `el(tag, props, ...children)` from `core/util.js`. It skips `null`/`false`
  children. The native `replaceChildren`/`append` do **not**: `cond && el(...)` passed to them renders the
  text "false" (this was a real bug in the feedback panel). Filter first: `replaceChildren(...parts.filter(Boolean))`.
- **CSP** is `default-src 'self'`: no inline `<script>`, no `style=""` attributes in HTML strings, and no
  remote resources. Setting `element.style.x` from JS is fine.
- **Callbacks during construction:** `createTileBuilder` calls `onChange` during its first render. Callers that
  refer to the builder inside `onChange` must declare it with `let` first (a `const` caused a
  temporal-dead-zone crash in every build exercise). Keep this in mind for any component that calls back while
  it's being built.
- **Keyboard:** the session handles Enter (check/next). Exercises add their own document listeners (Backspace
  in tiles, R/F in Rätt eller fel, 1–4 in Välj) and **must remove them in `destroy()`**.
- **Satsschema click model:** click a tile to select it, then click a cell. Clicking a word already in a cell
  while another tile is selected drops the selected tile into that cell (an earlier version re-selected
  instead and could loop). Clicking a placed tile with nothing selected selects it; clicking it again returns
  it to the pool.
- **Hints:** Bygg and Skriv show "Börja med «x»" (the first token) unless it's a finite verb (yes/no
  question). This avoids marking correct alternative orders (e.g. *Jag gick på bio igår*) as wrong. Placera
  deliberately does **not** capitalize the first word, so the capital doesn't give the answer away.
- **Swedish correctness is the top priority.** Every sentence in `items.js` was proofread (run
  `node tests/sentence.test.js` to list them all). When adding sentences, check the printed output, and add
  `alt` for genuinely correct alternative orders (e.g. swapped end adverbials).
- **Check the generated errors, not just the sentences.** A "wrong" variant that is actually acceptable
  Swedish teaches the learner something false. Things to avoid or cover with `alt`:
  - `bara`, `kanske`, `nästan`, `just` as `a` in subject-first main clauses (they may precede the verb:
    *Han kanske kommer* is fine)
  - adverbs that can also end the clause (`också`, `verkligen`). Add the end position as `alt`
  - `det`/`den` as shifted `o` (*Jag förstår inte det* is very common), and yes/no questions with object
    shift. Prefer personal pronouns (honom, henne, dig, oss, dem)
  - adverbs that can be end adverbials in a sub clause (e.g. `äntligen`: *att du kom äntligen*)
  - separable particle verbs, unless the particle is inside one tile (`V=gå upp`) or is a simple
    place adverbial (`A=in`, `A=hem`)
  Print every sentence with all its variants to review them (see `errorVariants`).
- Comma after a fronted subordinate clause is always inserted (optional in modern Swedish, but it helps
  learners see the "comma → verb" pattern).
- **Nouns: proofread with `node tests/nouns.test.js`.** It prints every noun's paradigm, group, rule texts
  and generated wrong forms. Check new nouns there, especially that the derived group is right and no
  wrong form is actually acceptable Swedish. Prefer concrete, countable nouns: the Lucktext templates
  (*Här är tre ___.*) assume a countable noun, and all four forms are required.
- **Prepositions: proofread with `node tests/prep.test.js`.** It prints every sentence with every wrong
  version. For each ✗ line ask: could this be correct Swedish with another meaning? If yes, replace the option
  or add a `wn` note. Accept both spellings where Swedish has two (`[i morgon/imorgon]`).
- **Typing Swedish letters:** use `charBar()` from `exercises/shared.js` next to any text input.
- Code style: 2-space indent, single quotes, short comments explaining *why*. Match the existing files.

## 9. Tests

[tests/sentence.test.js](tests/sentence.test.js) checks:
- every topic has ≥ 5 items, and every item's topic exists
- unique ids
- every clause has a finite verb
- error variants use exactly the same words and never equal a correct form
- exact expected strings for sentence building and the classic errors
- `diagnose` ignores case and punctuation
- tokens cover every field value

[tests/nouns.test.js](tests/nouns.test.js) checks unique nouns, topic sizes, plural-group derivation, gender
consistency of groups 1/2/4, a rule for every form, that wrong forms are never correct or another noun's real
form, alternatives, and `explain` messages.

[tests/es-verbs.test.js](tests/es-verbs.test.js) compares the engine with hand-written tables for ~50 verbs,
checks that every form is well-formed (letters only, at most one accent per word), item ids and the options
filter, answer normalisation, `diagnose` messages, and that every form has a rule note.

Run `npm test` after any change to content or core modules. There are no UI tests. Verify UI changes by
launching the app (see §2).

## 10. Status and possible next steps

Done:
- Ordföljd: 8 topics, 201 sentences, 45 transforms, 7 exercise types + Blandat.
- Substantiv: 5 topics, 147 nouns, 5 exercise types + Blandat.
- Prepositioner: 5 topics, 114 sentences, 4 exercise types + Blandat.
- Verb: 5 topics, 110 verbs + 43 sentences, 6 exercise types + Blandat.
- Español – Verbos: 7 tenses, 100 verbs, 1 exercise type (Conjugar), options for vosotros and verb range.
- Shared: stats, dark mode, å/ä/ö (and á é í ó ú ñ ü) buttons, language switch. Driven end to end in the app
  (sessions in both languages, scoped reset, no console errors).
- When driving the app with Playwright, pass `--user-data-dir=<scratch dir>` in `args` so the test doesn't
  touch the user's real progress.

Ideas the user may want next (not started):
- **More sentences per topic**, especially the topics the user is weakest in. Topic accuracy is shown on the
  chips.
- **Contrast drills** that put main and sub clause pairs side by side (*Han kommer inte* / *…att han inte
  kommer*).
- **Coordinating vs subordinating conjunctions** (*för/så/men* vs *eftersom/så att*). This is a common confusion
  and only mentioned in theory so far.
- **Particle verbs**, **multiple sentence adverbs** (*inte heller, inte alltid*), and **reflexives**
  (*han tvättar sig inte*).
- Audio (TTS) for sentences, and spaced repetition across days instead of per-session weighting.
- Next grammar sections (the placeholders in `sections/index.js`), with their own item models (see §6 and §11).
- Substantiv: more nouns; uncountable nouns (*mjölk, vatten*) would need optional plural forms.
- Verb: s-passive, particle verbs, and ska vs kommer att (left out on purpose: the difference is soft in
  real use, so multiple-choice items would often mark acceptable Swedish as wrong).
- Spanish: more sections (ser vs estar, por vs para, preterite vs imperfect in context, gender/articles,
  object pronouns), imperative and imperfect subjunctive tenses, sentence-context conjugation drills, and a
  "full table" exercise (type all six forms).
- Packaging (electron-builder) if the user wants a double-clickable app.
- Git: check `git log` before assuming history; recent work may still be uncommitted.

## 11. Exercise ideas agreed for the remaining sections

From a discussion with the user (not yet researched in depth):
- **Adjektiv:** agreement (-, -t, -a), irregulars (liten/litet/lilla/små), double definiteness (*den stora
  bilen*), predicative agreement (*huset är stort*). Noun-phrase tile builder (reuse `tiles.js`), transform
  *en röd bil → det röda huset → de röda bilarna*, attributive/predicative pairs, comparison. Builds on the
  noun genders, so reuse `NOUNS`.
- **Pronomen:** *sin/sitt/sina* vs *hans/hennes* (who owns what), reflexive *sig*, subject/object forms
  (*de/dem*), possessive agreement (*min/mitt/mina*).
- Cross-cutting: a reusable gap-fill and form-grid exercise, and spaced repetition across days for
  memorisation topics (gender, irregular verbs, prepositions).
