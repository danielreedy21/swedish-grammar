# Svensk grammatik

An Electron app with exercises for Swedish grammar. Two sections are finished: **Ordföljd** (word order) and
**Substantiv** (nouns: en/ett, definite forms, the five plural groups, irregular nouns).

```bash
npm install
npm start      # launch the app
npm test       # validate exercise data and sentence logic
```

Requires Node 18+ (Electron is pinned to v39, the last release that installs on Node 18).

## How it works

Every exercise sentence is stored as a **satsschema** – the positional grid Swedish schools use:

- Main clause: `F v s o a V O A` (fundament, finite verb, subject, shifted pronoun, sentence adverb, non-finite verb, object, adverbials)
- Subordinate clause: `k s a v V O A` (BIFF: adverb before finite verb)

```js
{ en: "I think he isn't at home.", c: ['M: F=jag | v=tror', 'S: k=att | s=han | a=inte | v=är | A=hemma'] }
```

From that one definition the app builds the correct sentence, the word tiles, the feedback grid, and the
**typical learner errors** (no inversion after a fronted element, V2 order in a subordinate clause, inverted
indirect questions, missing object shift, …) used for the judgement and multiple-choice exercises and for explaining
what went wrong in your own answer.

## Exercise types

### Ordföljd

| Exercise | Skill |
|---|---|
| Bygg meningen | Build a sentence from tiles (production) |
| Rätt eller fel? | Judge a sentence (noticing errors) |
| Välj rätt mening | Pick the correct version among learner errors |
| Var ska ordet stå? | Place the verb / *inte* / pronoun |
| Omvandla | Transform: front an element, embed after *Jag tror att …*, make a question |
| Satsschema | Sort a sentence's words into the grid (analysis) |
| Skriv meningen | Type the full sentence |
| Blandat | A random type per sentence |

### Substantiv

| Exercise | Skill |
|---|---|
| Sortera en/ett | Fast gender recall |
| Böj ordet | Type the missing forms (en bil – bilen – bilar – bilarna) |
| Välj rätt form | Pick the right form among typical overgeneralisations (*bokar*, *fönsteret*) |
| Lucktext | Type the form in a sentence, cued by English |
| Vilken pluralgrupp? | Sort nouns into plural groups 1–5 |
| Blandat | A random type per noun |

Every noun is stored once with its gender and four forms; the plural group, rule explanations and wrong
answer options are derived from that (`src/core/nouns.js`).

Missed sentences come back once at the end of a session, and sentences you got wrong come up more often in later sessions.
Progress is saved locally.

## Adding content

- Sentences: `src/sections/ordfoljd/items.js`; theory: `src/sections/ordfoljd/topics.js`
- Nouns: `src/sections/substantiv/nouns.js`; theory: `src/sections/substantiv/topics.js`
- New grammar section: add a folder under `src/sections/` and register it in `src/sections/index.js`
- New exercise type: add a module in `src/exercises/` and register it in `src/exercises/index.js`
