# HK Learn (working title)

Interactive placement and practice for Hong Kong students. The first version covers Maths from P1 to P6, in Traditional Chinese and English.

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
| Skills | `js/skills/maths.js` | 29 skills. Each has a generator `gen(rng, level)` that makes a fresh question at level 1, 2 or 3. |
| Slip tags | `js/tags.js` | Names the common wrong answers, e.g. forgetting to borrow when counting back across the hour. |
| Placement | `js/engine.js` | Asks one question per skill at the child's year, probes the year above or below depending on the result, then re-asks anything missed so one slip is not read as a gap. Usually 9 to 15 questions. |
| Practice | `js/engine.js` | Six questions weighted towards gaps and shaky skills, difficulty follows recent results. |
| Pictures | `js/visuals.js` | SVG clock, fraction bars, coins, shapes, and the timeline used in time hints. |
| Screens | `js/app.js`, `css/style.css` | Single page app with hash routing. |

Each generated question carries its own hint, worked explanation, and tagged wrong options, so the report can say what kind of mistake happened and not only that one did.

## Adding a skill

Add an object to the list in `js/skills/maths.js` with an `id`, `grade`, `strand`, bilingual `name`, and a `gen(rng, level)` function. Use `makeChoices` for multiple choice and tag the wrong options with a slip from `js/tags.js`. Run `npm test`. It checks every skill at every level over 400 seeds, including answer checks for the arithmetic, time and fraction questions.

## Things to be aware of

- Question content has not been reviewed by a Hong Kong teacher or tutor yet. The strand names and the skill list follow the EDB maths strands loosely and are not a mapped curriculum. That review is the most important next step before real children use it.
- Placement accuracy has only been tested against simulated children (82% exact level, always within one year). Real children will behave differently, so treat the level as an estimate.
- Progress lives in one browser on one device. Accounts, syncing and a parent login are not built.
- The name "HK Learn" and the interface name 學習樂園 are placeholders.
