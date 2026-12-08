# Svensk grammatik

An Electron app with grammar exercises for **Swedish** and **Spanish** (switch language at the top of the
sidebar). Swedish has four finished sections: **Ordföljd** (word order),
**Substantiv** (nouns: en/ett, definite forms, the five plural groups, irregular nouns), **Verb** (verb groups,
strong verbs, imperative, preteritum vs perfekt, infinitive with or without att) and **Prepositioner** (time
expressions, i/på/vid, till/hos/hem/hemma, verb and adjective + preposition). Spanish has **Verbos**: conjugating
the 100 most common verbs in seven tenses.

```bash
npm install
npm start      # launch the app
npm test       # validate exercise data and sentence logic
```

Requires Node 18+ (Electron is pinned to v39, the last release that installs on Node 18; Electron 40+ needs Node 22.12+).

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

### Prepositioner

| Exercise | Skill |
|---|---|
| Välj preposition | Pick the preposition; the English word-for-word choice is always an option |
| Lucktext | Type the preposition or time expression |
| Rätt eller fel? | Judge whether a sentence uses the right preposition |
| Para ihop | Match verbs/adjectives with their prepositions |
| Blandat | A random type per sentence |

Each sentence names its "English trap" (*tänka om* from "think about"), and the feedback explains it.

### Verb

| Exercise | Skill |
|---|---|
| Böj verbet | Type the forms (tala – talar – talade – talat, or the imperative) |
| Vilken form? | Pick the right form among other groups' patterns (*skrivde*, *köpade*) |
| Vilken verbgrupp? | Sort verbs into groups 1, 2a, 2b, 3, 4 |
| Välj verbform / Lucktext / Rätt eller fel? | Preteritum or perfekt, and infinitive with or without *att*, in sentences |
| Blandat | A random type per item |

### Español: Verbos

| Exercise | Skill |
|---|---|
| Conjugar | Given a tense, a subject and a verb, type the form (*tener · indefinido · ellos → tuvieron*) |

Tenses (the topic chips): presente, pretérito indefinido, imperfecto, pretérito perfecto, futuro, condicional and
presente de subjuntivo. Options: include or skip *vosotros*, and practise the top 25, 50 or 100 verbs. Accents
count; the subject pronoun is optional. Wrong answers are explained: a missing accent, the form of another person
or tense, a regular form for an irregular verb, a missing stem change. Every form is derived from a short verb
definition (`src/core/es-verbs.js`), checked against hand-written tables in `tests/es-verbs.test.js`.

Missed sentences come back once at the end of a session, and sentences you got wrong come up more often in later sessions.
Progress is saved locally.

## Adding content

- Sentences: `src/sections/ordfoljd/items.js`; theory: `src/sections/ordfoljd/topics.js`
- Nouns: `src/sections/substantiv/nouns.js`; theory: `src/sections/substantiv/topics.js`
- Prepositions: `src/sections/prepositioner/items.js`; theory: `src/sections/prepositioner/topics.js`
- Verbs: `src/sections/verb/verbs.js` (verbs), `src/sections/verb/items.js` (sentences); theory: `topics.js`
- Spanish verbs: `src/sections/es-verbos/verbs.js`; theory: `src/sections/es-verbos/topics.js`
- New grammar section: add a folder under `src/sections/` and register it under its language in `src/sections/index.js`
- New exercise type: add a module in `src/exercises/` and register it in `src/exercises/index.js`
