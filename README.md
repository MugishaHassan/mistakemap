# MistakeMap

Same wrong answer, different mistakes.

**Try it:** https://mugishahassan.github.io/mistakemap/

Two children both write 1/2 + 1/4 = 2/4. One adds the tops and keeps the bigger bottom number. The other matches the bottoms and forgets to change the tops. A red cross looks the same in both books, but they need different help.

MistakeMap gives a teacher five questions for the board. Each learner writes five answers on a scrap of paper. The teacher taps what they wrote into one phone and sees who thinks alike, their answer drawn to scale, one question to ask, and one thing to do.

## Open it

Open `index.html` in a browser. There is nothing to install, no account and no server. Once it has been opened from a website, it also works without a connection. Answers stay on the device.

- `index.html` explains the idea and lets you play a learner.
- `class.html` checks a class. `class.html#demo` shows an invented one.
- `quiz.html` checks a quiz you already use.
- `proof.html` shows what is known, how we fooled our own quiz, and where it still fails.

## How it works

Each mistake is a small function in `ways.js`: give it a question and it gives the answer that learner would write. `quiz.js` uses these functions three ways.

1. **It builds quizzes.** Any two ways of thinking give different answers to at least three of the five questions, so one careless slip cannot turn one mistake into another. In the comparing topics, tricks such as "take the second biggest bottom number" are kept from passing as the right way.
2. **It reads answers.** A learner is named only if at least four answers fit one way of thinking. If two ways explain everything, it says the learner is switching. Otherwise it says there is no clear pattern.
3. **It checks other quizzes.** It answers them the way each mistaken learner would, shows which wrong ideas get full marks, and suggests questions until one careless slip cannot hide a mistake.

`teach.js` writes the advice for each mistake from the learners' own numbers. `draw.js` draws answers to scale. `class.js` also runs the "Can you trust these groups?" check, where the teacher talks to a few learners and the app hides what it thinks of each one. The groups are already on the page by then, so that is not a blind test. For testing MistakeMap, tick the box before the first paper: the groups and colours stay hidden until the teacher asks to see them, so the class page can keep the groups hidden for all 20 talks of the trial. `sim.js` invents learners for the proof page. There is no AI inside the app, so the same answers always give the same result.

## Tests

```
node tests/ways-test.cjs      the rules, 1,200 quizzes, every possible slip and the known tricks
node tests/sim-test.cjs       reruns the invented learners, the tricks and the published tables
npm install playwright-core axe-core
node tests/screen-test.cjs    every page in Chrome: clicks, phones, offline, two tabs, printing, accessibility
```

## What is not proven

No child or teacher has used it yet. The rules match groups of real children in published research, but that does not show MistakeMap would sort a class correctly. It knows only the mistakes in its table. `proof.html` says how often it goes wrong and how a school could test it.

## Sources

- K. Tatsuoka (1984), "Analysis of errors in fraction addition and subtraction problems", ERIC ED257665. The numbers in `data/studies.js` come from tables 3 and 4.
- C. González-Forte, C. Fernández, J. Van Hoof and W. Van Dooren (2022), on pupils' reasons when they compare fractions, International Journal of Science and Mathematics Education.
- V. Steinle and K. Stacey (2003), "Exploring the right, probing questions to uncover decimal misconceptions", MERGA 26. The numbers in `data/decimals.js` come from tables 1 and 4.
- D. Clarke, A. Roche and A. Mitchell (2007), on comparing fractions with 323 grade 6 children, MERGA 30.
- B. Bottge and others (2014), "Detecting and correcting fractions computation error patterns", Exceptional Children.
- A. Malone and L. Fuchs (2017), on error patterns in ordering fractions, Journal of Learning Disabilities.
- S. Helme and K. Stacey (2000), on what happened when teachers were told their pupils' mistakes, MERGA 23.
- National Foundation for Educational Research, "What are the common mistakes when adding fractions?"

Built with help from AI coding tools. They are named in the project write-up.
