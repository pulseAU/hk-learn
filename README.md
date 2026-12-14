# HK Learn (working title)

Interactive placement and practice for Hong Kong students. This version covers Maths from K1 to S6, in Traditional Chinese and English. That is 113 skills across fifteen classes (K1 to K3, P1 to P6, S1 to S6).

A child finds their working level with a short adaptive quiz, gets a map of strong and weak skills, then practises in short game style rounds. A wrong answer leads to a hint, a second try, and a fresh question a couple of turns later to check it stuck. Parents get a plain language report that names the slips that keep repeating.

Chinese and English are planned but not built yet. The senior secondary years cover the Compulsory Part only. The M1 and M2 extension modules are not included.

## Run it

There is no build step. Browsers block ES modules on `file://`, so serve the folder.

```bash
npm start            # python3 -m http.server 8080, then open http://localhost:8080
npm test             # generator and engine checks, no dependencies
python3 tests/ui_smoke.py   # drives the real UI in headless Chrome (needs playwright)
```

To publish, turn on GitHub Pages for the `main` branch, root folder. Progress is kept in the browser only (localStorage), so nothing is sent anywhere. Several children can share one browser, each with their own profile and progress (the chips at the top of the home screen).

## How it works

| Piece | File | What it does |
| --- | --- | --- |
| Skills | `js/skills/maths_k.js`, `maths.js`, `maths_more.js`, `maths_junior.js`, `maths_s23.js`, `maths_senior.js` | 113 skills (19 kindergarten, 48 primary, 46 secondary). Each has a generator `gen(rng, level)` that makes a fresh question at level 1, 2 or 3. |
| Slip tags | `js/tags.js` | Names the common wrong answers, e.g. forgetting to borrow when counting back across the hour. |
| Placement | `js/engine.js` | Asks one question per skill at the child's year, probes the year above or below depending on the result, then re-asks anything missed so one slip is not read as a gap. Usually 10 to 14 questions, never more than 16. |
| Practice | `js/engine.js` | Six questions weighted towards gaps and shaky skills, difficulty follows recent results. |
| Beat the clock | `js/engine.js`, `js/app.js` | Every question, placement included. A bar with a burning fuse counts down a target time per question. Right first time and inside the target earns +3 XP, inside half the target +5, and three right in a row earns +2 a question. Running out of time costs nothing, a right answer still scores. In placement the clock only records pace, it never changes the level. |
| Motion | `css/style.css`, `js/app.js` | Cards slide in, answers stagger in, pictures drop, grow or sweep into place, tapping pictures counts them, right answers burst confetti and wrong ones shake. Everything is CSS or a few lines of JS with no library, and it all switches off for people who set reduced motion. |
| Pictures | `js/visuals.js` | SVG clock, fraction bars, coins, flat shapes, solids, ten frames, rulers, pictograms, bar charts, angles, the timeline used in time hints, and for secondary years triangles, parallel lines, circles and sectors, coordinate grids with curves, and data tables. |
| Screens | `js/app.js`, `css/style.css` | Single page app with hash routing. |

Each generated question carries its own hint, worked explanation, and tagged wrong options, so the report can say what kind of mistake happened and not only that one did.

### Timer notes

- Target time comes from `targetSecs()` in `js/engine.js` (about 15s in kindergarten and P1 up to 45s in P6, scaled by level, answer type and whether there is a picture). A skill can set its own `secs`. These are starting guesses, not measured on children, so expect to tune them.
- The clock runs for everyone, kindergarten included, because the aim is to build speed with accuracy. The EDB kindergarten guide warns against drilling young children, so if K1 and K2 children find it stressful, lengthen the K times in `targetSecs()`.
- Running out of time never ends a question and never loses points.
- Speed is stored per skill from the last six first-try right answers, and the parent report only labels a skill fast, good pace or slow after three timed answers. A fast wrong answer never counts as speed.

### Bands and HKDSE levels

The parent report has two rough guides, shown for secondary classes only.

- **School Band 1, 2, 3** (S1 to S6). Each skill gets a mastery score, which is the first try accuracy weighted by the level of question (level 1 counts 0.6, level 2 counts 0.85, level 3 counts 1). The mean over the skills of the child's own class gives Band 1 at 0.8 or more, Band 2 at 0.55 or more, otherwise Band 3.
- **HKDSE level 1 to 5\*\*** (S4 to S6). The same mastery score, averaged over S4 to the child's current class, is mapped to 1, 2, 3, 4, 5, 5\*, 5\*\* at thresholds of 0.4, 0.55, 0.7, 0.82, 0.9 and 0.95.
- Both need at least 3 answers per skill and at least half of the skills counted. Until then the report says there is not enough practice yet.

The cut points are judgement calls and have not been calibrated against real Band allocations or DSE results. They describe how the child is doing on this site and are not predictions. See `bandGuide` and `dseGuide` in `js/engine.js`.

## Adding a skill

Add an object to one of the lists in `js/skills/` (`maths_k.js` for kindergarten, `maths.js` or `maths_more.js` for primary, `maths_junior.js`, `maths_s23.js` or `maths_senior.js` for secondary) with an `id`, `grade`, `strand`, bilingual `name`, and a `gen(rng, level)` function. Use `makeChoices` for multiple choice and tag the wrong options with a slip from `js/tags.js`. Run `npm test`. It checks every skill at every level over 400 seeds, including answer checks for the arithmetic, time and fraction questions. Secondary questions are also re-checked by an independent evaluator in `tests/evalmath.js` and `tests/secondary_checks.js`, which re-derives each answer from the question text (polynomials, surds, equations, inequalities, trigonometry, probability and so on) rather than trusting the generator.

## How the levels were set

Primary content follows the EDB Mathematics Curriculum (Primary 1 to 6) Supplement (2017) and the KS1 and KS2 explanatory notes. Where a skill sat in the wrong year in the first draft, it was moved to match the Supplement.

- Percentages and averages are P6. Simple equations and fraction division are P5. Adding within 100 is P1. Working backwards on time (finding the start) is P3.
- Ratio is not in the primary syllabus, so it was removed. P5 has the unitary method instead.
- Discount and interest are excluded from P6 percentages by the EDB, so those questions use other contexts.

Secondary content follows the EDB Learning Content of Junior Secondary Mathematics (2017) for S1 to S3 and the Mathematics Education Key Learning Area Curriculum Guide, Secondary 4 to 6, Compulsory Part, for S4 to S6. Level 3 questions are deliberately hard, in the style of the harder school and DSE Paper 1 questions. Answers in S1 to S6 can be negative, so the keypad has a minus key.

Kindergarten is different. The EDB Kindergarten Education Curriculum Guide (2017) sets objectives for early maths (counting, comparing, shapes, patterns, ordering, sorting, time, simple adding and taking away) but gives no class by class targets, and says children should not be drilled or made to write. K1 to K3 are therefore a best fit built from that guide, the start of the P1 syllabus, and what local enrichment programmes teach. Every kindergarten question is tap to answer, so nobody needs to write.

## Things to be aware of

- Time targets for secondary questions (12s up to 120s) are guesses too.
- Question content has not been reviewed by a Hong Kong teacher or tutor yet. The skill list follows the EDB syllabus but is not a line by line mapping, and the kindergarten levels are inferred. That review is the most important next step before real children use it.
- Placement accuracy has only been tested against simulated children (about 86% exact level, always within one year). Real children will behave differently, so treat the level as an estimate.
- Progress lives in one browser on one device. Accounts, syncing and a parent login are not built.
- The name "HK Learn" and the interface name 學習樂園 are placeholders.
