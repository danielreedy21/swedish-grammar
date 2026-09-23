# CONTEXT.md – Svensk grammatik

Handover notes for anyone (person or agent) continuing work on this app. Read this first, then
[README.md](README.md) for the user-facing summary.

## 1. Purpose

A desktop app (Electron) for **practising Swedish grammar through exercises**. It was built for one learner
whose immediate problem is **word order (ordföljd)**, so that is the first and only finished section. Other
sections (Substantiv, Adjektiv, Verb, Pronomen, Prepositioner) are placeholders marked "Kommer snart".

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

## 2. Running, testing, environment

```bash
npm install
npm start     # electron .
npm test      # node --test tests/  (data validation + sentence logic)
```

- **Node 18.12 on the dev machine.** Electron is pinned to **v39** (`^39` in devDependencies). Electron ≥ 40
  needs Node ≥ 22.12 and its install script fails on Node 18 (`ERR_REQUIRE_ESM`). Upgrade Electron only
  together with Node.
- **No build step, no bundler, no framework.** Plain ES modules loaded straight from `src/` by
  `<script type="module">`. `package.json` has `"type": "module"`, so the Electron main process file is
  **`main.cjs`** (CommonJS).
- **`ELECTRON_RUN_AS_NODE=1` gotcha.** Shells spawned by the VS Code extension host (including Claude Code in
  VS Code) have this set, which makes Electron behave like plain Node ("bad option: --remote-debugging-port").
  Unset it before launching: `env -u ELECTRON_RUN_AS_NODE npm start`. A normal terminal does not have it.
- **Node 18's test runner** only prints the file-level result by default. Use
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
    sentence.js             ★ The sentence model: satsschema parsing, sentence building, error generation, diagnose()
    scheme.js               Renders read-only satsschema tables (feedback + theory)
    stats.js                localStorage progress: per item and per topic; item weighting for sampling
    util.js                 el() DOM helper, shuffle, shuffleChanged, pick
  exercises/
    index.js                Registry (EXERCISES map) + MIXABLE list used by "Blandat"
    tiles.js                Reusable click-to-build tile component
    bygg.js                 Bygg meningen: build from tiles (also exports buildWithTiles, startHint)
    ratt-fel.js             Rätt eller fel?: grammaticality judgement
    valj.js                 Välj rätt mening: multiple choice (correct + generated errors)
    placera.js              Var ska ordet stå?: place a removed v / a / o token into a gap
    omvandla.js             Omvandla: transformation tasks (uses section.transforms, not items)
    schema.js               Satsschema: sort a sentence's tokens into grid cells
    skriv.js                Skriv meningen: free typing, with shuffled words as support
  views/
    home.js                 Section page: topic chips (with accuracy), length, exercise cards, theory tabs
    session.js              Practice session: queue, check/next flow, feedback, retry-once, summary
  sections/
    index.js                SECTIONS registry (ready: false = "Kommer snart")
    ordfoljd/
      index.js              Assembles the section: parses items/transforms, lists its exercise ids
      topics.js             8 topics: id, title, en, tip (one-liner), theory (HTML), examples (clause specs)
      items.js              ITEMS (sentences grouped by topic) and TRANSFORMS
tests/sentence.test.js      Data integrity + sentence/error-generation tests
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
// ctx.setReady(bool)   enable/disable the Kontrollera button
// ctx.submit(result)   for click-to-answer exercises (no check()); submits immediately
// result = { correct, userText?, whys?: string[], note?: string, highlight?: [{clause, field}] }
```

The session ([views/session.js](src/views/session.js)) owns the Kontrollera/Nästa button, Enter-key handling,
recording stats, feedback rendering (correct sentence, `whys` or the topic `tip`, and the scheme) and the
summary. A missed item is re-queued **once** at the end as `bygg` (or `omvandla` for transforms). Only the
first attempt counts toward the score.

Register new exercises in [exercises/index.js](src/exercises/index.js) (and in `MIXABLE` if Blandat should use
it), then add the id to the section's `exercises` array.

## 6. Sections and topics

A section object (see [sections/ordfoljd/index.js](src/sections/ordfoljd/index.js)):

```js
{ id, title, en, ready: true, intro, topics, items, transforms, exercises: ['bygg', …] }
```

`views/home.js` and `views/session.js` are generic and work for any section in this shape. Topics need
`id, title, en, tip, theory (HTML string), examples (clause specs rendered as schemes)`. Item ids are
generated (`ord-<topic>-<n>`, `ord-tr-<n>`) from **position in the list**. Stats are keyed by id, so inserting
items mid-list shifts stats onto other sentences. Append new items at the end of a topic list, or switch to
explicit ids.

**The satsschema model is specific to word order.** Future sections (noun declension, adjective agreement,
verb tenses) will probably need a **different item model** and their own exercises (e.g. fill in the form,
choose en/ett). Keep `core/sentence.js` for word order and add new core modules as needed. The shell, session
flow, stats and `ctx`/result contract can be reused as they are.

## 7. Persistence

`localStorage` key `svensk-grammatik-stats-v1`:
`{ items: { [id]: {right, wrong, last, seen} }, topics: { [topicId]: {right, wrong} } }`.
`itemWeight` prefers items last answered wrong (5), then unseen (3), then others (1 + error rate). Sessions
sample by weight without replacement. "Nollställ statistik" on the home page resets everything (click twice to
confirm). There's no export/sync.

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
- Comma after a fronted subordinate clause is always inserted (optional in modern Swedish, but it helps
  learners see the "comma → verb" pattern).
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

Run `npm test` after any change to content or `core/sentence.js`. There are no UI tests. Verify UI changes by
launching the app (see §2).

## 10. Status and possible next steps

Done: Ordföljd section with 8 topics, ~66 sentences, 15 transforms, 8 exercise types, stats, dark mode. The
app has been driven end to end (mixed sessions, no console errors).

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
- Next grammar sections (the placeholders in `sections/index.js`), with their own item models (see §6).
- Packaging (electron-builder) if the user wants a double-clickable app.
- Git: the project had no commits at the time of writing. Check `git log` before assuming history.
