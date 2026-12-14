# HK Learn (working title)

Interactive placement and practice for Hong Kong students. The first version covers Maths from K1 to P6, in Traditional Chinese and English. That is 67 skills across nine classes (K1 to K3, then P1 to P6).

A child finds their working level with a short adaptive quiz, gets a map of strong and weak skills, then practises in short game style rounds. A wrong answer leads to a hint, a second try, and a fresh question a couple of turns later to check it stuck. Parents get a plain language report that names the slips that keep repeating.

Chinese, English and secondary years (S1 to S6) are planned but not built yet.

## Run it

There is no build step. Browsers block ES modules on `file://`, so serve the folder.

```bash
npm start            # python3 -m http.server 8080, then open http://localhost:8080
npm test             # generator and engine checks, no dependencies
python3 tests/ui_smoke.py   # drives the real UI in headless Chrome (needs playwright)
```

To publish, turn on GitHub Pages for the `main` branch, root folder. Progress is kept in the browser only (localStorage), so nothing is sent anywhere.

## How it works

| Piece | File | What it does |
| --- | --- | --- |
| Skills | `js/skills/maths_k.js`, `maths.js`, `maths_more.js` | 67 skills (19 kindergarten, 48 primary). Each has a generator `gen(rng, level)` that makes a fresh question at level 1, 2 or 3. |
| Slip tags | `js/tags.js` | Names the common wrong answers, e.g. forgetting to borrow when counting back across the hour. |
| Placement | `js/engine.js` | Asks one question per skill at the child's year, probes the year above or below depending on the result, then re-asks anything missed so one slip is not read as a gap. Usually 10 to 14 questions, never more than 16. |
| Practice | `js/engine.js` | Six questions weighted towards gaps and shaky skills, difficulty follows recent results. |
| Beat the clock | `js/engine.js`, `js/app.js` | Every question, placement included. A bar with a burning fuse counts down a target time per question. Right first time and inside the target earns +3 XP, inside half the target +5, and three right in a row earns +2 a question. Running out of time costs nothing, a right answer still scores. In placement the clock only records pace, it never changes the level. |
| Motion | `css/style.css`, `js/app.js` | Cards slide in, answers stagger in, pictures drop, grow or sweep into place, tapping pictures counts them, right answers burst confetti and wrong ones shake. Everything is CSS or a few lines of JS with no library, and it all switches off for people who set reduced motion. |
| Pictures | `js/visuals.js` | SVG clock, fraction bars, coins, flat shapes, solids, ten frames, rulers, pictograms, bar charts, angles, and the timeline used in time hints. |
| Screens | `js/app.js`, `css/style.css` | Single page app with hash routing. |

Each generated question carries its own hint, worked explanation, and tagged wrong options, so the report can say what kind of mistake happened and not only that one did.

### Timer notes

- Target time comes from `targetSecs()` in `js/engine.js` (about 15s in kindergarten and P1 up to 45s in P6, scaled by level, answer type and whether there is a picture). A skill can set its own `secs`. These are starting guesses, not measured on children, so expect to tune them.
- The clock runs for everyone, kindergarten included, because the aim is to build speed with accuracy. The EDB kindergarten guide warns against drilling young children, so if K1 and K2 children find it stressful, lengthen the K times in `targetSecs()`.
- Running out of time never ends a question and never loses points.
- Speed is stored per skill from the last six first-try right answers, and the parent report only labels a skill fast, good pace or slow after three timed answers. A fast wrong answer never counts as speed.

## Adding a skill

Add an object to one of the lists in `js/skills/` (`maths_k.js` for kindergarten, `maths.js` or `maths_more.js` for primary) with an `id`, `grade`, `strand`, bilingual `name`, and a `gen(rng, level)` function. Use `makeChoices` for multiple choice and tag the wrong options with a slip from `js/tags.js`. Run `npm test`. It checks every skill at every level over 400 seeds, including answer checks for the arithmetic, time and fraction questions.

## How the levels were set

Primary content follows the EDB Mathematics Curriculum (Primary 1 to 6) Supplement (2017) and the KS1 and KS2 explanatory notes. Where a skill sat in the wrong year in the first draft, it was moved to match the Supplement.

- Percentages and averages are P6. Simple equations and fraction division are P5. Adding within 100 is P1. Working backwards on time (finding the start) is P3.
- Ratio is not in the primary syllabus, so it was removed. P5 has the unitary method instead.
- Discount and interest are excluded from P6 percentages by the EDB, so those questions use other contexts.

Kindergarten is different. The EDB Kindergarten Education Curriculum Guide (2017) sets objectives for early maths (counting, comparing, shapes, patterns, ordering, sorting, time, simple adding and taking away) but gives no class by class targets, and says children should not be drilled or made to write. K1 to K3 are therefore a best fit built from that guide, the start of the P1 syllabus, and what local enrichment programmes teach. Every kindergarten question is tap to answer, so nobody needs to write.

## Things to be aware of

- Question content has not been reviewed by a Hong Kong teacher or tutor yet. The skill list follows the EDB syllabus but is not a line by line mapping, and the kindergarten levels are inferred. That review is the most important next step before real children use it.
- Placement accuracy has only been tested against simulated children (about 86% exact level, always within one year). Real children will behave differently, so treat the level as an estimate.
- Progress lives in one browser on one device. Accounts, syncing and a parent login are not built.
- The name "HK Learn" and the interface name 學習樂園 are placeholders.
