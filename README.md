# HK Learn (working title)

Interactive placement and practice for Hong Kong students. This version covers Maths, Chinese and English from K1 to S6, with the interface in Traditional Chinese and English. That is 197 skills across fifteen classes (K1 to K3, P1 to P6, S1 to S6), 113 in Maths, 37 in Chinese and 47 in English.

A child finds their working level with a short adaptive quiz, gets a map of strong and weak skills, then practises in short game style rounds. A wrong answer leads to a hint, a second try, and a fresh question a couple of turns later to check it stuck. Parents get a plain language report that names the slips that keep repeating.

Chinese and English are multiple choice only. Nothing here marks writing, listening or speaking, which are large parts of the real subjects. The senior secondary maths years cover the Compulsory Part only, and the M1 and M2 extension modules are not included.

## Run it

There is no build step. Browsers block ES modules on `file://`, so serve the folder.

```bash
npm start            # python3 -m http.server 8080, then open http://localhost:8080
npm test             # generator and engine checks, no dependencies
python3 tests/ui_smoke.py   # drives the real UI in headless Chrome (needs playwright)
```

To publish, turn on GitHub Pages for the `main` branch, root folder. Progress is kept in the browser (localStorage). On GitHub Pages nothing is sent anywhere. Several children can share one browser, each with their own profile and progress (the chips at the top of the home screen).

## Parent accounts (optional)

Hosted on Vercel with a Postgres database such as Neon, a parent can sign in with Google and carry progress between devices. Without the two settings below the sign in link stays hidden and the site behaves as above.

| Vercel environment variable | What it is |
|---|---|
| `DATABASE_URL` | The Neon connection string. Keep it secret and never commit it. |
| `GOOGLE_CLIENT_ID` | An OAuth client ID of type Web application from Google Cloud. It is not a secret. Add the site's address under Authorised JavaScript origins. |

The tables are created on first use. The server code is in `api/` and `server/`, the browser side in `js/account.js` and `js/sync.js`. `privacy.html` is a draft and has not been checked by a lawyer.

When two devices have changed the same child since they last synced, the record that got further (rounds, then XP) is kept. A child set up separately on two devices appears twice.

```bash
TEST_DATABASE_URL=postgres://... npm run test:account   # API and two device sync, wipes that database's account tables
TEST_DATABASE_URL=postgres://... node tests/account_server.mjs 8400 &
python3 tests/account_ui.py http://127.0.0.1:8400        # the sign in screens in a browser
```

## How it works

| Piece | File | What it does |
| --- | --- | --- |
| Skills | `js/skills/maths_k.js`, `maths.js`, `maths_more.js`, `maths_junior.js`, `maths_s23.js`, `maths_senior.js` | 113 maths skills (19 kindergarten, 48 primary, 46 secondary). Each has a generator `gen(rng, level)` that makes a fresh question at level 1, 2 or 3. |
| Language skills | `js/skills/chinese*.js`, `english*.js`, helpers in `lang.js` and `en_util.js` | 84 skills. Each one draws from a hand written bank of items (a question, the right answer, wrong answers with slip tags, a tier from 1 to 3). Level 1 uses tiers 1 and 2, level 2 uses all, level 3 uses tiers 2 and 3. Reading skills hold short passages with four or five questions each. |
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

### Chinese and English

Each subject has its own placement, its own map and its own report. The tabs at the top of the home screen switch between them, and each child keeps one placement per subject.

Chinese covers pictures and characters, numerals, antonyms, stroke counts (K1 to K3), measure words, punctuation, radicals and components, synonyms, similar characters, collocation (P1 to P3), word classes, idioms, rhetoric, faulty sentences, connectives, a short poem and reading (P4 to P6), then classical words and function words, figures of speech, explanation and argument methods, sentence faults, literary knowledge, idiom use, word discrimination, classical sentence patterns, sentence ordering, classical translation and reading (S1 to S6). English covers letters, picture words, first sounds, number words, colours, rhymes and everyday phrases (K1 to K3), articles, plurals, this and that, be, prepositions, word groups, simple present, spelling, opposites (P1 to P3), simple past, comparison, question words, present perfect, future forms, modals, connectives, first conditional, word forms and reading (P4 to P6), then past continuous, quantifiers, passive, relative clauses, reported speech, second and third conditionals, verb patterns, vocabulary, cloze, word formation, phrasal verbs, register, error spotting, advanced grammar, vocabulary in context and reading (S1 to S6).

Sources for level setting are the EDB Chinese Language Education Key Learning Area Primary Learning Objectives (2023) language knowledge items, the junior and senior secondary Chinese curriculum guides, the EDB English Language Curriculum Guide (Primary 1 to 6) with its KS1 and KS2 grammar item lists, and the secondary English curriculum guide. The grade for each skill is a best fit and has not been checked by a teacher.

How the banks were checked. The generator test checks the same things as for maths (three or four options, exactly one right, no duplicate options, at least eight distinct questions per level). On top of that, the following were re-checked against independent sources that are not part of this repo, which are `cnchar` and `makemeahanzi` for stroke counts and character components, `pluralize` and `lemminflect` for plurals, past tense, past participles, third person forms and comparatives, and the `word-list` package for spelling (every right spelling is a word and every wrong spelling is not). Items where more than one option could be defended were reworded or removed in a review pass, but classical Chinese, literary and register items rest on the author's judgement and need a teacher's eye.

### The buddy

Each child picks an animal. The six animals are drawn as layered, shaded vector characters in `js/pets.js` (no images, no emoji). They breathe, blink, look around and move their ears and tails, and each one has its own flourishes. Hats, clothes, food icons and the seven rooms are drawn the same way, and growing up adds a scarf, a badge and a glow.

Practice earns coins, and coins look after the buddy.

- **Earning.** A first try right answer pays 2 coins. Speed adds 1, a combo adds 1, and a fix it question adds 1. Getting it right after a hint pays 1. Streak milestones at 5, 10, 15 and 20 in a row pay 3, 5, 8 and 12 extra. The first finished round or placement of each day pays 5.
- **Reactions.** Every right answer makes the buddy jump in a speech bubble. A streak turns the jump into a flip, and a milestone adds a bigger burst and confetti. Coins fly from the buddy into the purse at the top, and a streak bar shows how far off the next bonus is. A wrong answer only gets a gentle head tilt. Short synthesised sounds go with each (a switch in the header turns them off, no audio files).
- **Spending.** Food (6 items) raises Power and fills the tummy bar. Hats and clothes (8) and rooms (7) are bought once and kept. Growing up (Baby, Rookie, Hero, Legend) needs enough total XP and coins. Power is XP divided by 10, plus what the buddy has eaten.
- **Gentle by design.** Nothing is ever taken away. The tummy bar falls slowly and never below 20. After two or more days away the buddy just gets sleepy, then cheers when practice starts again. Rewards depend on skill and effort, never on chance.

Game rules are in `js/buddy.js` and checked by `tests/buddy.test.js`. Prices, items, stage thresholds and milestones are all in that one file. The animals are drawn, not photographed, so they are polished illustrations rather than photo realistic.

### Bands and HKDSE levels

The parent report has two rough guides, shown for secondary classes only. For Chinese and English they use the same method, but they only reflect the multiple choice items on this site, so they say nothing about writing, listening or speaking, and those are a large part of the real HKDSE grade.

- **School Band 1, 2, 3** (S1 to S6). Each skill gets a mastery score, which is the first try accuracy weighted by the level of question (level 1 counts 0.6, level 2 counts 0.85, level 3 counts 1). The mean over the skills of the child's own class gives Band 1 at 0.8 or more, Band 2 at 0.55 or more, otherwise Band 3.
- **HKDSE level 1 to 5\*\*** (S4 to S6). The same mastery score, averaged over S4 to the child's current class, is mapped to 1, 2, 3, 4, 5, 5\*, 5\*\* at thresholds of 0.4, 0.55, 0.7, 0.82, 0.9 and 0.95.
- Both need at least 3 answers per skill and at least half of the skills counted. Until then the report says there is not enough practice yet.

The cut points are judgement calls and have not been calibrated against real Band allocations or DSE results. They describe how the child is doing on this site and are not predictions. See `bandGuide` and `dseGuide` in `js/engine.js`.

## Claw machine

A 3D claw machine with real physics, opened from the home page or the buddy page. New profiles also land on it once, as a welcome gift with one free try.

- It costs 6 coins a try (the first try for each child is free). A plush that drops down the chute pays 8 coins back and joins the child's collection. One toy at a time is a rare golden one that pays 40.
- Steer with the arrow keys and drop with Space, or use the on screen arrows and the Drop button. The arrows follow the camera, and the aiming ring shows where the claw is lined up over the pile. The claw hangs on a cable, so it swings and settles after each move. The prongs are real collision bodies and the grip strength changes from try to try.
- `js/claw/sim.js` is the physics (cannon-es) with no graphics, so `tests/claw.test.js` can play it in Node. `js/claw/scene.js` and `plush.js` draw it with three.js. `js/claw/index.js` is the game flow and loads only when the machine opens.
- The libraries are vendored as one file, `vendor/claw-libs.js`, so the site still needs no build or network. To rebuild it, install `three`, `cannon-es` and `esbuild` in a scratch folder and run `npx esbuild vendor/entry.src.js --bundle --minify --format=esm --outfile=vendor/claw-libs.js`.
- The look follows the bright shop machines common in Hong Kong. The blue and yellow cabinet, white tube lighting, price display and 取物口 prize window are drawn in `scene.js`, and the marquee carries the Learning Garden abacus logo and name.
- Realism notes. The claw never leaves the glass (the carriage stops short by the width of the open claw, the prongs open less near a wall, and tests fly it into every corner). Grip is set per try with a separate carry strength that can let a prize creep loose on the way, as on real machines. It is skill plus a visible grip wobble, with no hidden pay-out schedule. Toys are lumpy compound bodies with soft contacts, and their heads wobble and bodies squash when knocked, which is drawn only and does not change the physics.
- `python3 tests/claw_ui.py` opens it in headless Chrome with software WebGL and plays a round.

## Adding a skill

For Chinese or English, add an item to a bank in `js/skills/chinese_*.js` or `english_*.js`, or build a new skill with `itemSkill`, `pairSkill` or `readSkill` from `js/skills/lang.js`. New slip tags go in `js/tags_lang.js`. For maths:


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
- Question content, Chinese and English especially, has not been reviewed by a Hong Kong teacher or tutor yet. The skill list follows the EDB syllabus but is not a line by line mapping, and the kindergarten levels are inferred. That review is the most important next step before real children use it.
- Placement accuracy has only been tested against simulated children (about 86% exact level, always within one year). Real children will behave differently, so treat the level as an estimate.
- Progress lives in one browser on one device. Accounts, syncing and a parent login are not built.
- The name "HK Learn" and the interface name 學習樂園 are placeholders.
