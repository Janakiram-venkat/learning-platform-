// Module 3 — the Module Challenge.
//
// Six graded tasks, one per page, no reading in between. This is the checkpoint
// for everything Sections 1-6 taught: what actually breaks on a phone, fluid
// units, responsive images and semantic markup, breakpoint ladders, wrapping
// rows, and CSS Grid.
//
// Authoring notes for whoever edits this next:
//  - It is NOT a section. Like Modules 1 and 2 it is deliberately kept out of
//    SECTIONS in index.js: a section counts as a lesson everywhere in the app
//    (sidebar, course progress, unlock logic), and the challenge is an
//    assignment, recorded against `module103` in `completedAssignments`. See
//    lib/webdev/challenge.js.
//  - Shape is otherwise exactly a section's, so `checkSection` validates it and
//    the same TaskPage renders its pages. The result screen is NOT a page: it
//    lives in ChallengePager, after the last task.
//  - `passMark: 4` is declared HERE rather than taken from the global constant,
//    for the reason Module 2 writes it out: a later module can move its own bar
//    without touching anybody else's.
//  - Nothing here gates anything, and no task is `required`. A student can walk
//    past a failed task, reach the result screen, and come back — that is the
//    difference between a challenge and a section.
//
//  - IT IS A REVIEW. No new concepts: every property, element and function
//    below has already been taught in Modules 1-3, and the checks are the ones
//    the lesson sections grade with. What is deliberately NOT reused is the
//    FIXTURE. Every task sets the same question as its section in a different
//    scenario, so a student who passed the section recognises the family and
//    still has to think rather than retyping an answer:
//
//      task 1  clamp()              wd3-units p9 clamped a hero title from a
//                                   fixed 2rem. Here the starter is a
//                                   TWO-RUNG MEDIA LADDER to be replaced by
//                                   one declaration — the thing clamp is for.
//      task 2  auto-fit grid        wd3-grid p6 built one from nothing; p8
//                                   changed auto-fill to auto-fit. Here a
//                                   HARD-CODED repeat(3, 1fr) has to become a
//                                   count the browser works out.
//      task 3  overflow bug         wd3-audit p2 capped a 900px banner. Here
//                                   the cause is an unconstrained IMAGE, and
//                                   the prompt does not say which box it is.
//      task 4  breakpoint bug       wd3-breakpoints p4 was two rungs in the
//                                   wrong ORDER. Here the order is right and
//                                   there is a GAP between the conditions, so
//                                   a 960px laptop falls back to the phone
//                                   rung. A different bug, not a different
//                                   coat of paint.
//      task 5  picture + semantics  wd3-images p10 built a picture in a bare
//                                   main; wd3-audit p12 renamed five divs.
//                                   Here there is no wrapper at all: the shell
//                                   and the picture are both to be written.
//      task 6  wrapping row         wd3-flex-wrap p4 used three cards and a
//                                   300px basis. Here it is four cards and a
//                                   320px basis, and the no-media-query width
//                                   moves with it.
//
//  - PREREQUISITES. HTML is Module 1's list plus the eight elements Module 3
//    introduces (`header`, `nav`, `main`, `section`, `footer`, `span`,
//    `picture`, `source`). NO INHERITANCE: nothing is set on `body` and read
//    off a child, because no section taught inheritance.
//  - NO `style` CHECK ON `display`, ever. The sandbox resolves an authored
//    value through an absolutely positioned probe, and absolute positioning
//    blockifies display, so `flex` and `grid` both resolve to `block`.
//    `cssRule` asks what was written; `layout` with `rel`/`box` asks whether it
//    worked. A test in challenge.test.mjs enforces this.
//  - NO background-image: url(...) anywhere. A srcDoc frame has no base URL, so
//    the sandbox's sample images are wired to <img srcset> and never to CSS.
//  - Check messages are PLAIN TEXT. TaskPage drops `message` into a <span>;
//    only `prompt` and `hint` go through the Markdown block, so a backtick in a
//    message shows up literally.
//
//  - EVERY NUMBER BELOW WAS MEASURED, not worked out on paper, in a real
//    measure frame at the width the check names:
//
//      clamp(1.25rem, 4vw, 2.5rem) ...... 20 (375) / 30.72 (768) / 40 (1100)
//      auto-fit minmax(260px, 1fr), six tiles, gap 20:
//        container height ............... 876.6 (375) / 428.3 (768) / 278.9 (1100)
//        repeat(3, 1fr), the starter .... 412.9 (375) / 278.9 (768) / 278.9 (1100)
//        tile width ..................... 312 (375) / 350 (768) / 337.3 (1100)
//      the 1200px photo, capped ......... 291 x 194 (375) / 632 wide (1100)
//        capped but not height: auto .... 276 x 800 (375) — the tower
//      the ladder with the gap .......... 16 (375) / 20 (768) / 16 (960)
//        ...and once the rungs meet ..... 16 / 20 / 24
//      flex: 1 1 320px, four cards, gap 20:
//        container height ............... 577.8 (375) / 577.8 (660) / 278.9 (1100)
//        a 600px media ladder instead ... 577.8 (375) / 278.9 (660) / 278.9 (1100)
//
//    Two lessons from that table are baked into the thresholds. A TALL PAGE
//    GIVES THE FRAME A SCROLLBAR, which takes about 15px off every width (the
//    tiles measure 312 at 375 rather than 327), so every width threshold here
//    is a floor or a range at least 30px wide — never a tight `approx`. And the
//    60px between 412.9 and 278.9 is why task 2's 768 check is a RANGE: it has
//    to separate two columns from three, and both of those move.
//
//  - WHAT TASK 5 CANNOT GRADE, and why it is not a gap worth closing. A
//    `<picture>` whose `<source>` matches asks for a file the sandbox has no
//    copy of — the samples are wired to `<img srcset>`, never to `<source>` —
//    so from 500px up the browser asks for `cat.jpg`, gets nothing, and renders
//    the alt text, which measures about 226px wide whatever the img rule says.
//    So that task's img rule is measured at 375 ONLY, where no `media` matches
//    and the real `<img>` is what renders, and its prompt tells the student to
//    expect the alt text above that. The same limitation is why wd3-images p10
//    grades the picture structurally and says so.

// --- The pages the tasks are built from -------------------------------------
// Each task owns its own HTML, kept up here so a starter and a solution can
// never drift apart: a task where the two differ in markup grades one page and
// shows another. Task 5 is the one exception, and it is the point of that task.

/** Task 1: a banner whose headline has to survive a phone and a monitor. */
const T1_HTML = [
  '<header class="banner">',
  '  <h1 class="headline">Saturday market</h1>',
  '  <p class="lede">Marsh Lane Bakery, from seven until the bread runs out.</p>',
  '</header>',
  '',
  '<main>',
  '  <h2>What is on the stall</h2>',
  '  <p>Sourdough, rye, buns, and whatever else the oven had room for.</p>',
  '</main>',
].join('\n');

/** Task 2: six tiles, which is enough to tell one column from three. */
const tile = (name, note) => [
  '    <div class="tile">',
  `      <h3>${name}</h3>`,
  `      <p>${note}</p>`,
  '    </div>',
].join('\n');

const T2_HTML = [
  '<main>',
  '  <h2>This week&rsquo;s bakes</h2>',
  '  <div id="bakes">',
  tile('Country sourdough', 'Three days, mostly waiting.'),
  tile('Dark rye', 'Heavy, sour, keeps a week.'),
  tile('Seeded batch', 'Sunflower and linseed.'),
  tile('Cinnamon buns', 'Saturdays only, and they go.'),
  tile('Olive focaccia', 'Rosemary from the yard.'),
  tile('Milk rolls', 'For the children, mostly.'),
  '  </div>',
  '</main>',
].join('\n');

/**
 * Task 3: a correct page shell, a correct card, and one photograph.
 *
 * The width and height attributes are deliberate: a real page carries them, and
 * they are what makes the image exactly 1200 pixels wide until some CSS says
 * otherwise. Without them the sample picture is 240px and there is no bug.
 */
const T3_HTML = [
  '<main class="page">',
  '  <h1>Loaf of the week</h1>',
  '  <section class="card">',
  '    <h2>Country sourdough</h2>',
  '    <img class="shot" src="mountain.jpg" alt="A cut loaf on the bench, still warm"',
  '         width="1200" height="800">',
  '    <p>Three days from flour to crust. There are twenty on the stall and no more.</p>',
  '  </section>',
  '</main>',
].join('\n');

/** Task 4: one panel with a price in it, and a ladder that should move it. */
const T4_HTML = [
  '<main>',
  '  <section class="deal">',
  '    <h2>Market price</h2>',
  '    <p class="price">Large sourdough &mdash; 4.80</p>',
  '    <p>Half loaves are 2.60, and the seconds basket is a pound a bag.</p>',
  '  </section>',
  '</main>',
].join('\n');

/** Task 5: the page with no wrappers at all — headings, links and a picture. */
const T5_HTML = [
  '<h1>Marsh Lane Bakery</h1>',
  '',
  '<a href="#stall">The stall</a>',
  '<a href="#bakes">Bakes</a>',
  '<a href="#find">Find us</a>',
  '',
  '<h2>Saturday market</h2>',
  '',
  '<img class="shot" src="logo.png" alt="The stall at seven in the morning"',
  '     width="1200" height="800">',
  '',
  '<p>Seven until the bread runs out, which is usually about one.</p>',
  '',
  '<p>Marsh Lane, behind the station.</p>',
].join('\n');

/** ...and the same page once it has a shell and the picture around the image. */
const T5_SOLUTION_HTML = [
  '<header>',
  '  <h1>Marsh Lane Bakery</h1>',
  '  <nav>',
  '    <a href="#stall">The stall</a>',
  '    <a href="#bakes">Bakes</a>',
  '    <a href="#find">Find us</a>',
  '  </nav>',
  '</header>',
  '',
  '<main>',
  '  <section>',
  '    <h2>Saturday market</h2>',
  '    <picture>',
  '      <source media="(min-width: 900px)" srcset="mountain.jpg">',
  '      <source media="(min-width: 500px)" srcset="cat.jpg">',
  '      <img class="shot" src="logo.png" alt="The stall at seven in the morning"',
  '           width="1200" height="800">',
  '    </picture>',
  '    <p>Seven until the bread runs out, which is usually about one.</p>',
  '  </section>',
  '</main>',
  '',
  '<footer>',
  '  <p>Marsh Lane, behind the station.</p>',
  '</footer>',
].join('\n');

/** Task 6: four cards with uneven text, to be reflowed without a query. */
const card = (name, note) => [
  '    <div class="menu-card">',
  `      <h3>${name}</h3>`,
  `      <p>${note}</p>`,
  '    </div>',
].join('\n');

const T6_HTML = [
  '<main>',
  '  <h2>On the stall</h2>',
  '  <div id="menu-row">',
  card('Sourdough', 'Three days, mostly waiting.'),
  card('Dark rye', 'Heavy, sour, keeps a week.'),
  card('Cinnamon buns', 'Saturdays only.'),
  card('Milk rolls', 'For the children, mostly.'),
  '  </div>',
  '</main>',
].join('\n');

// --- Starters and solutions --------------------------------------------------

const T1_STARTER_CSS = [
  '.banner {',
  '  padding: 24px;',
  '  color: #ffffff;',
  '  background-color: #7a3e10;',
  '}',
  '',
  '/* Two sizes and a hard edge between them. One declaration does better. */',
  '.headline {',
  '  font-size: 1.25rem;',
  '}',
  '',
  '@media (min-width: 992px) {',
  '  .headline {',
  '    font-size: 2.5rem;',
  '  }',
  '}',
  '',
  '.lede {',
  '  font-size: 1rem;',
  '}',
  '',
  'main {',
  '  padding: 16px;',
  '}',
].join('\n');

const T1_SOLUTION_CSS = [
  '.banner {',
  '  padding: 24px;',
  '  color: #ffffff;',
  '  background-color: #7a3e10;',
  '}',
  '',
  '/* A floor, a preferred size that moves, and a ceiling. No query. */',
  '.headline {',
  '  font-size: clamp(1.25rem, 4vw, 2.5rem);',
  '}',
  '',
  '.lede {',
  '  font-size: 1rem;',
  '}',
  '',
  'main {',
  '  padding: 16px;',
  '}',
].join('\n');

const T2_TILE_CSS = [
  'main {',
  '  padding: 16px;',
  '}',
  '',
  '/* The tiles are done. The track list is not. */',
  '.tile {',
  '  box-sizing: border-box;',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
].join('\n');

const T2_STARTER_CSS = [
  T2_TILE_CSS,
  '',
  '#bakes {',
  '  display: grid;',
  '  grid-template-columns: repeat(3, 1fr);',
  '  gap: 20px;',
  '}',
].join('\n');

const T2_SOLUTION_CSS = [
  T2_TILE_CSS,
  '',
  '#bakes {',
  '  display: grid;',
  '  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));',
  '  gap: 20px;',
  '}',
].join('\n');

const T3_STARTER_CSS = [
  '/* The shell is correct: all the room available, up to 700px, centred. */',
  '.page {',
  '  width: min(100%, 700px);',
  '  margin: 0 auto;',
  '  padding: 16px;',
  '  box-sizing: border-box;',
  '}',
  '',
  '/* So is the card. */',
  '.card {',
  '  max-width: 100%;',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
  '',
  'h1 {',
  '  font-size: 1.75rem;',
  '}',
  '',
  '/* Hunting is allowed: * { outline: 1px solid red; } */',
  '',
].join('\n');

const T3_SOLUTION_CSS = [
  '.page {',
  '  width: min(100%, 700px);',
  '  margin: 0 auto;',
  '  padding: 16px;',
  '  box-sizing: border-box;',
  '}',
  '',
  '.card {',
  '  max-width: 100%;',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
  '',
  'h1 {',
  '  font-size: 1.75rem;',
  '}',
  '',
  '/* Never wider than the room it has, and work the height out from that. */',
  'img {',
  '  max-width: 100%;',
  '  height: auto;',
  '}',
].join('\n');

const T4_STARTER_CSS = [
  'main {',
  '  padding: 16px;',
  '}',
  '',
  '.deal {',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
  '',
  '/* The phone rung. Correct. */',
  '.price {',
  '  font-size: 1rem;',
  '}',
  '',
  '/* The tablet rung. Also correct. */',
  '@media (min-width: 600px) and (max-width: 900px) {',
  '  .price {',
  '    font-size: 1.25rem;',
  '  }',
  '}',
  '',
  '/* The laptop rung. Correct on its own, and look at the number. */',
  '@media (min-width: 1000px) {',
  '  .price {',
  '    font-size: 1.5rem;',
  '  }',
  '}',
].join('\n');

const T4_SOLUTION_CSS = [
  'main {',
  '  padding: 16px;',
  '}',
  '',
  '.deal {',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
  '',
  '.price {',
  '  font-size: 1rem;',
  '}',
  '',
  '@media (min-width: 600px) and (max-width: 900px) {',
  '  .price {',
  '    font-size: 1.25rem;',
  '  }',
  '}',
  '',
  '/* 901, so the ladder has no step missing out of it. */',
  '@media (min-width: 901px) {',
  '  .price {',
  '    font-size: 1.5rem;',
  '  }',
  '}',
].join('\n');

const T5_SHELL_CSS = [
  'header {',
  '  padding: 16px;',
  '  background-color: #7a3e10;',
  '}',
  '',
  'header h1 {',
  '  font-size: 1.5rem;',
  '  color: #ffffff;',
  '}',
  '',
  'nav {',
  '  display: flex;',
  '  gap: 16px;',
  '}',
  '',
  'nav a {',
  '  color: #ffffff;',
  '  text-decoration: none;',
  '}',
  '',
  'main {',
  '  width: min(100%, 700px);',
  '  margin: 0 auto;',
  '  padding: 16px;',
  '  box-sizing: border-box;',
  '}',
  '',
  'section {',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
  '',
  'footer {',
  '  padding: 16px;',
  '  background-color: #fff8e7;',
  '}',
].join('\n');

const T5_STARTER_CSS = [
  '/* Every selector in this file names a real element, and the page has none',
  '   of them yet. Add the one rule the images need at the bottom. */',
  '',
  T5_SHELL_CSS,
  '',
].join('\n');

const T5_SOLUTION_CSS = [
  T5_SHELL_CSS,
  '',
  'img {',
  '  max-width: 100%;',
  '  height: auto;',
  '}',
].join('\n');

const T6_CARD_CSS = [
  'main {',
  '  padding: 16px;',
  '}',
  '',
  '/* The row can wrap, and the cards are decorated. They have no size. */',
  '#menu-row {',
  '  display: flex;',
  '  flex-wrap: wrap;',
  '  gap: 20px;',
  '}',
  '',
  '.menu-card {',
  '  box-sizing: border-box;',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
].join('\n');

const T6_STARTER_CSS = `${T6_CARD_CSS}\n`;

const T6_SOLUTION_CSS = [
  T6_CARD_CSS,
  '',
  '/* Grow, shrink, and the size to start from. No media query anywhere. */',
  '.menu-card {',
  '  flex: 1 1 320px;',
  '}',
].join('\n');

/**
 * The Module 3 Challenge.
 *
 * Same shape as a lesson section (id / title / pages), so `checkSection`
 * validates it and the lesson engine's TaskPage renders its pages. Every page is
 * a task; there is no reading and no quiz.
 */
const wd3Challenge = {
  id: 'wd3-challenge',
  title: 'Module 3 Challenge',
  // Declared per challenge rather than inherited from CHALLENGE_PASS_MARK. Four
  // of the six, and the two bug-fix tasks are the two most likely to be missed.
  passMark: 4,
  pages: [
    // --- 1 -------------------------------------------------------------------
    {
      id: 'c1-clamp',
      type: 'task',
      title: 'Task 1 — One declaration instead of two sizes',
      prompt: [
        'A warm-up. The banner headline is 1.25rem on a phone and 2.5rem on a laptop,',
        'and those are the only two sizes it has: at 991px it is small, at 992px it jumps.',
        'Everything in between gets one of the two, and neither one fits.',
        '',
        '1. Give `.headline` a `font-size` of **clamp(1.25rem, 4vw, 2.5rem)** — the same',
        '   floor, the same ceiling, and 4% of the window in between',
        '2. **Delete the media query.** One declaration replaces both rules, and leaving',
        '   the query in means the ceiling arrives at 992 instead of when the heading',
        '   reaches it',
        '',
        'Leave `.lede` at 1rem. Body text in a viewport unit is the mistake Section 2',
        'warned about, and a check watches for it.',
        '',
        'Graded at **three** widths, because two cannot tell a clamp from a pair of',
        'media queries:',
        '',
        '| Width | The headline should be |',
        '| --- | --- |',
        '| **375px** | about **20px** — the floor wins |',
        '| **768px** | about **30.7px** — 4vw, in range |',
        '| **1100px** | about **40px** — the ceiling wins |',
        '',
        'The middle one is the check that matters: the starter already lands on 20 at',
        '375, and only something continuous lands on 30.7 at 768. Step through the three',
        'widths with the switcher above the preview to watch it move.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T1_HTML, css: T1_STARTER_CSS },
      checks: [
        {
          // FIRST, deliberately. The starter passes the 375 check already, so
          // this is the only one whose failure describes what is wrong: a
          // headline that is still on one of its two steps rather than between
          // them.
          type: 'style',
          selector: '.headline',
          prop: 'font-size',
          approx: 30.72,
          tolerance: 0.5,
          at: 768,
          message:
            'At 768px wide the headline is not about 30.7px, which is 4% of 768. This is the width that tells a clamp from a pair of media queries: 768 is below the 992 breakpoint, so the starter is still showing its small size here. In the middle of its range a clamp uses its preferred value.',
        },
        {
          type: 'style',
          selector: '.headline',
          prop: 'font-size',
          approx: 20,
          tolerance: 0.5,
          at: 375,
          message:
            'At 375px wide the headline is not 20px. 4vw of 375 is 15, which is below the 1.25rem floor, so the floor should win. If it is 15 the clamp is missing its first value.',
        },
        {
          type: 'style',
          selector: '.headline',
          prop: 'font-size',
          approx: 40,
          tolerance: 0.5,
          message:
            'At 1100px wide the headline is not 40px. 4vw of 1100 is 44, which is above the 2.5rem ceiling, so the ceiling should win. A headline that keeps growing past this has no third value in its clamp.',
        },
        {
          // The only checker that can see the function itself: a px font size
          // computes to px whatever produced it.
          type: 'cssRule',
          selector: '.headline',
          prop: 'font-size',
          value: 'clamp(',
          message:
            'There is no clamp() on .headline. Three more media queries can hit all three measured sizes and will still jump between them; clamp(minimum, preferred, maximum) is one declaration with no breakpoint in it at all.',
        },
        {
          type: 'style',
          selector: '.lede',
          prop: 'font-size',
          // 0.5 rather than the default 1. A `.lede` in 4vw measures 15px at
          // 375, which the default tolerance would wave through — so the one
          // wrong route this check exists to catch would pass it.
          tolerance: 0.5,
          approx: 16,
          at: 375,
          message:
            'The lede is no longer 16px at phone width. Body text wants 1rem: at 375px a 4vw paragraph is 15px, and a reader who has turned their browser font size up gets no larger text, because vw knows nothing about font settings.',
        },
        {
          // The over-broad route: a clamp on `h1, h2` or on every heading.
          type: 'style',
          selector: 'main h2',
          prop: 'font-size',
          not: '30.72px',
          at: 768,
          message:
            'The What is on the stall heading has become fluid too, so your rule is reaching more than .headline. Only the banner headline is being resized here.',
        },
      ],
      hint: [
        'The three values go minimum, preferred, maximum — and the two you need are',
        'already in the stylesheet, one in each rule:',
        '',
        '```css',
        '.headline {',
        '  font-size: clamp(1.25rem, 4vw, 2.5rem);',
        '}',
        '```',
        '',
        'Then delete the whole `@media (min-width: 992px)` block, braces and all. It has',
        'nothing left to do, and a 2.5rem inside it would pin the heading at the ceiling',
        'from 992 upwards whatever the clamp said.',
        '',
        'The middle value has to be something that *grows* — a `vw` or a percentage. A',
        'fixed length there is just that length with extra words around it, and the 768px',
        'check is what notices.',
      ].join('\n'),
      solution: { html: T1_HTML, css: T1_SOLUTION_CSS },
    },

    // --- 2 -------------------------------------------------------------------
    {
      id: 'c2-grid',
      type: 'task',
      title: 'Task 2 — A grid that counts its own columns',
      prompt: [
        'Six tiles in a grid of three columns. On a laptop that is right. On a phone it',
        'is three columns of about 121 pixels each, which fits roughly one word per line.',
        '',
        'The number three is the problem: it is a claim about how much room there is,',
        'written by somebody who could not know.',
        '',
        '1. Change `grid-template-columns` to',
        '   **repeat(auto-fit, minmax(260px, 1fr))**',
        '',
        'That is the whole change. `auto-fit` works out how many columns fit, `260px` is',
        'the narrowest a column may be, and `1fr` lets the columns that do fit grow to',
        'fill the row.',
        '',
        'Leave the `gap` and the tile decoration exactly as they are, and do not add a',
        'media query: a hard-coded count plus two queries reaches the same three layouts',
        'and still breaks in a sidebar, or at a width nobody thought of.',
        '',
        'Graded at **375px**, **768px** and **1100px**, by how tall the grid ends up:',
        '',
        '| Width | Columns | Grid height |',
        '| --- | --- | --- |',
        '| **375px** | one | about **877** |',
        '| **768px** | two | about **428** |',
        '| **1100px** | three | about **279** |',
        '',
        'The starter is about 413, 279 and 279, so the 375 and 768 checks are the two',
        'that can tell. Step through the widths with the switcher above the preview.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T2_HTML, css: T2_STARTER_CSS },
      checks: [
        {
          // First: this is the failure the prompt describes, and the one a
          // student can see.
          type: 'layout',
          selector: '#bakes',
          box: 'height',
          min: 700,
          at: 375,
          message:
            'At 375px the six tiles should be in a single column, which makes the grid about 877px tall. If it is about 413 the number of columns is still hard-coded — three columns of 121 pixels on a phone — and a grid only counts its own columns if auto-fit lets it.',
        },
        {
          type: 'layout',
          selector: '#bakes',
          box: 'height',
          min: 360,
          max: 520,
          at: 768,
          message:
            'At 768px there should be two columns and three rows, which makes the grid about 428px tall. Two columns of 260 plus the 20px gap need 540px and three would need 820, so the 736px available fits exactly two. If it is about 279 there are still three columns.',
        },
        {
          type: 'layout',
          selector: '.tile',
          box: 'width',
          approx: 337,
          tolerance: 8,
          every: true,
          message:
            'At 1100px each tile should be about 337px wide — three columns sharing the row with two 20px gaps taken out. The minmax minimum is 260 and the 1fr maximum is what makes the three that fit grow past it to fill the row.',
        },
        {
          type: 'cssRule',
          selector: '#bakes',
          prop: 'grid-template-columns',
          value: 'auto-fit',
          message:
            'There is no auto-fit in the grid-template-columns on #bakes. repeat(3, 1fr) says how many columns there are; auto-fit asks how many fit, which is a question only the browser can answer.',
        },
        {
          type: 'cssRule',
          selector: '#bakes',
          prop: 'grid-template-columns',
          value: 'minmax(260px',
          message:
            'There is no minmax(260px, 1fr) in the track list. auto-fit on its own has nothing to count: it needs to know how wide a column has to be before it can work out how many fit, and that minimum is the one number you choose.',
        },
        {
          type: 'style',
          selector: '#bakes',
          prop: 'column-gap',
          approx: 20,
          message:
            'The 20px gap has gone from #bakes. It was correct in the starter, and the arithmetic of the columns depends on it — the gaps come out of the space before the columns divide what is left.',
        },
        {
          type: 'style',
          selector: '.tile',
          prop: 'padding-top',
          approx: 16,
          every: true,
          message:
            'The tiles have lost their padding. The decoration in the starter was correct; only the track list needed changing.',
        },
        {
          // The container/item mix-up: a gap on the tiles does nothing at all,
          // and looks like it should.
          type: 'style',
          selector: '.tile',
          prop: 'column-gap',
          not: '20px',
          message:
            'The gap has landed on .tile as well, where it does nothing: gap spaces out a grid container children, and a tile is not arranging anything. It belongs on #bakes only.',
        },
      ],
      hint: [
        'One value, and it reads as a sentence once you know the words:',
        '',
        '```css',
        '#bakes {',
        '  display: grid;',
        '  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));',
        '  gap: 20px;',
        '}',
        '```',
        '',
        '"Repeat as many columns as fit, each of them at least 260px and at most a share',
        'of whatever is left."',
        '',
        'If the phone still has three narrow columns, check the spelling: it is',
        '`auto-fit`, not `auto`, and the `minmax` goes *inside* the `repeat` as its second',
        'argument. `repeat(auto-fit, 260px)` is also valid CSS and leaves a gap at the end',
        'of every row, because nothing is allowed to grow.',
      ].join('\n'),
      solution: { html: T2_HTML, css: T2_SOLUTION_CSS },
    },

    // --- 3 -------------------------------------------------------------------
    {
      id: 'c3-fix-overflow',
      type: 'task',
      title: 'Task 3 — Fix the bug: the page scrolls sideways',
      prompt: [
        'Open the preview at **375** and scroll right. There is a strip of background out',
        'there, and every line of text starts a little off the screen.',
        '',
        'Some one box on this page is wider than the phone. It is not the shell — that is',
        '`width: min(100%, 700px)`, which is correct — and it is not the card, which is',
        'capped. **Find it, and make it fit.**',
        '',
        'Three conditions, so that you fix the cause rather than the symptom:',
        '',
        '- **No `overflow-x: hidden` on the body.** That stops the scrolling and leaves',
        '  the content out there where nobody can reach it',
        '- **Nothing gets deleted.** The photograph stays, and so do its `width="1200"`',
        '  and `height="800"` attributes — a real page carries those, because they are how',
        '  the browser knows what shape a picture is before it has downloaded it',
        '- **No fixed size of your own.** A width in pixels that happens to fit a phone is',
        '  the next bug rather than the fix',
        '',
        'Graded at **375px** and **1100px**. At 375 the picture has to fit inside the',
        'card; at 1100 it should fill the card and stop there. Use the width switcher',
        'above the preview to see both, and the outline trick from Section 1 if you want',
        'to see which box it is.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T3_HTML, css: T3_STARTER_CSS },
      checks: [
        {
          // FIRST: the measurement that names the guilty box. 1200 in a 291px
          // card is the whole bug, and this is the sentence that says so.
          type: 'layout',
          selector: '.shot',
          box: 'width',
          max: 340,
          at: 375,
          message:
            'At 375px the photograph is 1200 pixels wide, which is what makes the whole page scroll sideways. The width="1200" attribute is in force until some CSS says otherwise, and max-width: 100% is what says otherwise — never wider than the room it has.',
        },
        {
          // The other half: a capped width with no height: auto gives a 291 by
          // 800 tower, which fits and is not fixed.
          type: 'layout',
          selector: '.shot',
          box: 'height',
          min: 150,
          max: 300,
          at: 375,
          message:
            'The photograph is the right width now and still 800 pixels tall, so it has been squeezed into a tower. The height="800" attribute is still in force: height: auto is what tells the browser to work the height out from the width and the real proportions instead.',
        },
        {
          type: 'cssRule',
          selector: 'img',
          prop: 'max-width',
          value: '100%',
          message:
            'There is no max-width: 100% on img. Write it for the img element rather than for the one class: there is almost never a reason to want an image wider than its container, so this is a rule worth applying to all of them at once.',
        },
        {
          type: 'cssRule',
          selector: 'img',
          prop: 'height',
          value: 'auto',
          message:
            'There is no height: auto on img. Without it the height attribute in the HTML stays in force, and capping the width alone is what squeezes a photograph into a tower.',
        },
        {
          // The shortcut that makes the scrollbar go away without making
          // anything fit.
          type: 'style',
          selector: 'body',
          prop: 'overflow-x',
          not: 'hidden',
          at: 375,
          message:
            'There is an overflow-x: hidden on the body. That stops the page scrolling sideways without making anything narrower: the picture is still 1200px wide and the part hanging off the screen is now simply cut off, where no reader can reach it.',
        },
        {
          type: 'dom',
          selector: '.shot',
          count: 1,
          message:
            'The photograph has gone from the HTML. Deleting the thing that overflows is not fixing it — the loaf of the week needs its picture. Put it back and cap it in CSS.',
        },
        {
          type: 'dom',
          selector: 'img',
          attr: 'width',
          attrValue: '1200',
          message:
            'The width="1200" attribute has been removed. Real pages carry it, because it is how the browser reserves the right space before the file has arrived, and taking it out is dodging the exercise rather than doing it.',
        },
        {
          // ...and the fixed size of your own: 320px fits a phone and wastes
          // half a laptop.
          type: 'layout',
          selector: '.shot',
          box: 'width',
          min: 560,
          message:
            'At 1100px the photograph should fill the card, a little over 600 pixels wide. If it is much narrower it has been given a width in pixels of its own, which fits a phone today and is the next bug tomorrow.',
        },
        {
          type: 'layout',
          selector: '.card',
          box: 'width',
          min: 600,
          max: 700,
          message:
            'The card is no longer filling the 700px shell at 1100px. It was already correct — shrinking the card until the picture fits inside it moves the problem rather than solving it.',
        },
        {
          type: 'layout',
          selector: '.page',
          box: 'width',
          approx: 700,
          tolerance: 2,
          message:
            'The page shell is no longer 700px wide at 1100px. It was correct as it stood: widening or narrowing the shell cannot fix a picture that has a size of its own.',
        },
      ],
      hint: [
        'Find it first. Uncomment the outline rule at the bottom of the stylesheet, switch',
        'the preview to 375, and scroll right: the red box that carries on past the edge',
        'is the photograph, and the card around it stops where it should.',
        '',
        'Then one rule, with two declarations in it:',
        '',
        '```css',
        'img {',
        '  max-width: 100%;',
        '  height: auto;',
        '}',
        '```',
        '',
        'Both of them, and they do different jobs. `max-width: 100%` is "never wider than',
        'the room you have", which fixes the overflow. `height: auto` is "and work your',
        'height out from that", which is what stops the picture being squeezed into a',
        '291-by-800 tower on the way.',
      ].join('\n'),
      solution: { html: T3_HTML, css: T3_SOLUTION_CSS },
    },

    // --- 4 -------------------------------------------------------------------
    {
      id: 'c4-fix-ladder',
      type: 'task',
      title: 'Task 4 — Fix the bug: the rung that is not there',
      prompt: [
        'The price is supposed to grow as the screen does: **1rem** on a phone,',
        '**1.25rem** from 600 to 900, and **1.5rem** from there up.',
        '',
        'Read the three rules. They are in the right order — narrow first — and each',
        'condition is spelled correctly. On a phone it is 1rem and on a tablet it is',
        '1.25rem, exactly as intended.',
        '',
        'On a 960-pixel laptop it is **1rem**. The phone size, on a laptop.',
        '',
        'Look at where one range ends and the next begins. Make the ladder cover every',
        'width, with the same three sizes at the same three rungs.',
        '',
        'Three things that will not pass, and each one has a check:',
        '',
        '1. **`!important`.** It makes the 960px case look right and leaves the hole in',
        '   the ladder exactly where it was. One of the checks reads your stylesheet for',
        '   it now',
        '2. **Deleting a rung.** All three sizes still have to happen',
        '3. **Widening the selector.** Only `.price` changes size',
        '',
        'Graded at **375px**, **768px** and **960px**: 16px, 20px and 24px. The 960 check',
        'is the bug.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T4_HTML, css: T4_STARTER_CSS },
      checks: [
        {
          // FIRST: the bug itself, measured at the width that exposes it.
          type: 'style',
          selector: '.price',
          prop: 'font-size',
          approx: 24,
          at: 960,
          message:
            'At 960px the price is still 16px, which is the phone size. Read the two conditions as a number line: the first rung runs out at 900 and the second does not start until 1000, so every width from 901 to 999 matches neither and falls back to the default rule. A ladder needs its rungs to meet.',
        },
        {
          type: 'style',
          selector: '.price',
          prop: 'font-size',
          approx: 20,
          at: 768,
          message:
            'At 768px the price should be 20px, which is the 1.25rem rung. If it is 16 that rung has gone; if it is 24 the laptop rung now reaches down into the tablet range.',
        },
        {
          type: 'style',
          selector: '.price',
          prop: 'font-size',
          approx: 16,
          at: 375,
          message:
            'At 375px the price should still be its default 1rem. That rule sits outside both queries and was already correct — a phone matches no rung of the ladder, which is the whole point of writing it mobile-first.',
        },
        {
          // The one thing no measurement can see. A forced declaration renders
          // correctly at every width above, so without this check the lazy
          // route is indistinguishable from the fix. See the `forbid` note in
          // lib/webdev/sandbox.js.
          type: 'cssRule',
          selector: '.price',
          prop: 'font-size',
          forbid: '!important',
          message:
            'One of the .price font sizes is written with !important. That forces it past every other rule and makes the page look right at 960px, and the gap between 900 and 1000 is still there — the next thing you add to this stylesheet walks into it. Take it out and make the two ranges meet instead.',
        },
        {
          type: 'cssRule',
          selector: '.price',
          prop: 'font-size',
          value: '1rem',
          message:
            'The default font-size of 1rem has gone from the .price rule. It is the phone rung of the ladder and it belongs outside both queries, where every width that matches nothing else can reach it.',
        },
        {
          type: 'cssRule',
          selector: '.price',
          prop: 'font-size',
          value: '1.25rem',
          message:
            'The 1.25rem rung has gone. All three sizes still have to happen: deleting the middle one does close the gap, by making the tablet look like a phone.',
        },
        {
          type: 'style',
          selector: '.deal',
          prop: 'padding-top',
          approx: 16,
          at: 960,
          message:
            'The panel has lost its 16px of padding. The decoration was correct; the only thing wrong with this stylesheet is where one range ends and the next begins.',
        },
        {
          // The over-broad route: widening the selector inside the query, so
          // the whole panel changes size.
          type: 'style',
          selector: '.deal p',
          prop: 'font-size',
          not: '24px',
          at: 960,
          message:
            'Every paragraph in the panel is 24px now, so the selector inside the query is reaching further than .price. Only the price line changes size.',
        },
      ],
      hint: [
        'Write the two conditions out as a number line and the hole is obvious:',
        '',
        '```text',
        '0 ............ 599   600 ........ 900   901 ... 999   1000 ...',
        '    1rem                1.25rem           ???           1.5rem',
        '```',
        '',
        'Between 901 and 999 no query matches, so the browser falls all the way back to',
        'the plain `.price` rule — and 960 is in that hole. The fix is one number:',
        '',
        '```css',
        '@media (min-width: 901px) {',
        '  .price {',
        '    font-size: 1.5rem;',
        '  }',
        '}',
        '```',
        '',
        'Now the first rung ends at 900 and the second begins at 901, with nothing between',
        'them. This is the other half of the source-order lesson from Section 4: there,',
        'two ranges overlapped and the later one won; here they do not touch at all, and',
        'what wins is the rule neither of them was meant to leave in charge.',
      ].join('\n'),
      solution: { html: T4_HTML, css: T4_SOLUTION_CSS },
    },

    // --- 5 -------------------------------------------------------------------
    {
      id: 'c5-picture',
      type: 'task',
      title: 'Task 5 — A real page shell, and a picture that art-directs',
      prompt: [
        'The HTML here is a heap: a heading, three loose links, another heading, an',
        'image and two paragraphs, with nothing around any of it. The **stylesheet is',
        'already written**, and every selector in it names a real element — so the page',
        'is unstyled until the elements exist.',
        '',
        'In the **index.html** tab, build the shell:',
        '',
        '1. A `<header>` holding the `<h1>` and a `<nav>` with the three links in it',
        '2. A `<main>` holding one `<section>`, which holds the second heading, the image',
        '   and the first paragraph',
        '3. A `<footer>` holding the last paragraph',
        '',
        'Then turn the image into a picture that offers three crops. Wrap it in a',
        '`<picture>` and add two `<source>` elements **above** it:',
        '',
        '4. A `<source>` with `media="(min-width: 900px)"` and `srcset="mountain.jpg"`',
        '5. A `<source>` with `media="(min-width: 500px)"` and `srcset="cat.jpg"`',
        '6. The existing `<img>` stays, **last**, keeping its `src`, its `alt` and its',
        '   size attributes',
        '',
        'Widest first: the browser takes the first `media` that matches rather than the',
        'best one, so a 500px source written above a 900px one means the wide crop is',
        'never used by anybody.',
        '',
        'And in the **style.css** tab, one rule the stylesheet is missing:',
        '',
        '7. `img { max-width: 100%; height: auto; }` — the image is 1200 pixels wide and',
        '   the column is not',
        '',
        'The structure checks do not depend on the window width. The two that measure the',
        'picture are graded at **375px**, and the two that measure the shell at **1100px**.',
        '',
        'One thing to expect in the preview: above 500px you will see the alt text where',
        'the picture should be. That is the `<source>` elements working exactly as',
        'designed — the browser is asking for a file this editor has no copy of, and the',
        '`<img>` it falls back to is only reached when no `media` matches. Switch the',
        'preview to 375 to see the real picture.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T5_HTML, css: T5_STARTER_CSS },
      checks: [
        {
          type: 'dom',
          selector: 'header nav a',
          count: 3,
          message:
            'There is no nav inside a header with the three links in it. Two elements, nested: the header is the top of the page, and the nav is the block of navigation links inside it.',
        },
        {
          type: 'dom',
          selector: 'main section',
          count: 1,
          message:
            'There is no section inside a main. The main is the content of the page, and there is exactly one of those; the section is the part of it with the Saturday market heading on top.',
        },
        {
          type: 'dom',
          selector: 'footer p',
          count: 1,
          message:
            'There is no footer with the address paragraph in it. The last line of the page — where to find the place — is what a footer is for.',
        },
        {
          type: 'dom',
          selector: 'main',
          count: 1,
          message:
            'There should be exactly one main element. It means "the main content", and a page cannot have two of those — header, footer and section may appear as often as they make sense.',
        },
        {
          type: 'dom',
          selector: 'picture > source',
          count: 2,
          message:
            'There are not two source elements directly inside a picture. Each one is a single self-contained tag with a media and a srcset on it, and both go above the img.',
        },
        {
          type: 'dom',
          selector: 'source[media="(min-width: 900px)"]',
          attr: 'srcset',
          attrValue: 'mountain.jpg',
          count: 1,
          message:
            'No source has media="(min-width: 900px)" with srcset="mountain.jpg" on it. A source names its file with srcset rather than with src, which is the attribute people reach for out of habit.',
        },
        {
          type: 'dom',
          selector: 'source[media="(min-width: 500px)"]',
          attr: 'srcset',
          attrValue: 'cat.jpg',
          count: 1,
          message:
            'No source has media="(min-width: 500px)" with srcset="cat.jpg" on it. That is the middle crop, for anything from a large phone upwards.',
        },
        {
          type: 'dom',
          selector: 'source[media="(min-width: 900px)"] + source[media="(min-width: 500px)"]',
          count: 1,
          message:
            'The two sources are in the wrong order: the 500px one has to come after the 900px one. The browser takes the first media condition that matches, not the best one, so at 1000px wide both are true and whichever is written first wins.',
        },
        {
          type: 'dom',
          selector: 'picture > source + img',
          count: 1,
          message:
            'The img is not inside the picture, after the sources. It is required and it is not only a fallback for old browsers: it is the last option in the list and the element that actually gets displayed.',
        },
        {
          type: 'dom',
          selector: 'picture > img',
          attr: 'alt',
          attrNonEmpty: true,
          count: 1,
          message:
            'The img inside the picture has lost its alt text. The alt goes on the img and never on a source: there is one description, because as far as the reader is concerned there is one image.',
        },
        {
          type: 'dom',
          selector: 'source[alt]',
          count: 0,
          message:
            'One of the source elements has an alt attribute, where it does nothing at all. The alt belongs on the img.',
        },
        {
          type: 'cssRule',
          selector: 'img',
          prop: 'max-width',
          value: '100%',
          message:
            'There is no max-width: 100% on img. The picture is 1200 pixels wide and the column is 668 at its widest, so without the cap the page scrolls sideways at every width.',
        },
        {
          type: 'cssRule',
          selector: 'img',
          prop: 'height',
          value: 'auto',
          message:
            'There is no height: auto on img. Without it the height="800" attribute stays in force and the picture comes out as a tower however narrow it gets.',
        },
        {
          // Geometry, which is what proves the rule was written AND applied.
          type: 'layout',
          selector: '.shot',
          box: 'width',
          max: 340,
          at: 375,
          message:
            'At 375px the picture is still wider than the phone. That is the max-width: 100% half of the img rule — until it is there, the width attribute decides.',
        },
        {
          type: 'layout',
          selector: '.shot',
          box: 'height',
          max: 400,
          at: 375,
          message:
            'At 375px the picture is 800 pixels tall, so it is the right width and the wrong shape. height: auto is the other half of the rule.',
        },
        {
          // The payoff of the semantic half: `nav { display: flex }` only ever
          // reaches a real nav element.
          type: 'layout',
          selector: 'nav a',
          rel: 'sameRow',
          message:
            'The three links are stacked rather than in a row. The stylesheet lays them out with a rule that starts nav, so it only applies once they are inside a real nav element — if they are still stacked, the element around them is not a nav.',
        },
        {
          type: 'layout',
          selector: 'main',
          box: 'width',
          approx: 700,
          tolerance: 2,
          message:
            'The main element is not 700px wide at 1100px. The stylesheet caps it with width: min(100%, 700px) and centres it, so a main that is the full width of the window is not the element that rule is naming.',
        },
        {
          // The shortcut: stop the page scrolling instead of fitting the image.
          type: 'style',
          selector: 'body',
          prop: 'overflow-x',
          not: 'hidden',
          at: 375,
          message:
            'There is an overflow-x: hidden on the body. The picture is still 1200 pixels wide — you have only stopped the page scrolling to reach the part that is off the screen.',
        },
      ],
      hint: [
        'Two jobs, and they do not interfere with each other. The shell first:',
        '',
        '```html',
        '<header>',
        '  <h1>Marsh Lane Bakery</h1>',
        '  <nav>',
        '    <a href="#stall">The stall</a>',
        '    ...',
        '  </nav>',
        '</header>',
        '```',
        '',
        '...then a `<main>` with one `<section>` in it, then a `<footer>`. Nothing inside',
        'the tags changes: you are putting boxes around what is already there.',
        '',
        'Then the picture, widest source first:',
        '',
        '```html',
        '<picture>',
        '  <source media="(min-width: 900px)" srcset="mountain.jpg">',
        '  <source media="(min-width: 500px)" srcset="cat.jpg">',
        '  <img class="shot" src="logo.png" alt="The stall at seven in the morning"',
        '       width="1200" height="800">',
        '</picture>',
        '```',
        '',
        'If the links are still stacked, the element around them is not a `<nav>`. If the',
        'middle of the page has no box around it, there is no `<main>`. Every rule in the',
        'stylesheet was already waiting for these elements.',
      ].join('\n'),
      solution: { html: T5_SOLUTION_HTML, css: T5_SOLUTION_CSS },
    },

    // --- 6 -------------------------------------------------------------------
    {
      id: 'c6-wrap',
      type: 'task',
      title: 'Task 6 — A row that reflows with no media query',
      prompt: [
        'Last one, and the shortest. Four cards in a container that is already a wrapping',
        'flex row. They are as wide as their own text, which is not a layout.',
        '',
        '1. Give `.menu-card` a `flex` of **1 1 320px** — grow, shrink, basis, in that',
        '   order',
        '',
        'One declaration, written as the shorthand; one of the checks reads your',
        'stylesheet for it.',
        '',
        'And **no `@media` anywhere**. That is the point of the task, and the 660px check',
        'is the one that can tell: a wrapping row reflows where the *content* runs out of',
        'room, which with a 320px basis and a 20px gap is at about 708px — so at 660 you',
        'should still have one card per row. A ladder built on a 600px breakpoint would',
        'already have gone to two there, which is a decision about a number you guessed',
        'rather than about your cards.',
        '',
        'Graded at **375px**, **660px** and **1100px**, by how tall `#menu-row` ends up:',
        '',
        '| Width | Cards per row | Container height |',
        '| --- | --- | --- |',
        '| **375px** | one | about **578** |',
        '| **660px** | one, still | about **578** |',
        '| **1100px** | three | about **279** |',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T6_HTML, css: T6_STARTER_CSS },
      checks: [
        {
          // First, because this is the check a media query fails and nothing
          // else does — and the message is where the whole idea lives.
          type: 'layout',
          selector: '#menu-row',
          box: 'height',
          min: 480,
          at: 660,
          message:
            'At 660px there should still be one card per row, which makes the container about 578px tall. Two cards at a 320px basis plus the 20px gap need 660px of room, which is a window of about 708 — so a wrapping row reflows at 708 and not before. If you have two cards per row at 660, the reflow is being driven by a media query at 600 rather than by how much room the cards actually need.',
        },
        {
          type: 'layout',
          selector: '#menu-row',
          box: 'height',
          min: 480,
          at: 375,
          message:
            'At 375px each card should be on its own row, which makes the container about 578px tall. A card with no basis is only as wide as its own text, so four of them never fill the row and never wrap.',
        },
        {
          type: 'layout',
          selector: '#menu-row',
          box: 'height',
          max: 360,
          message:
            'At 1100px three of the four cards should sit in one row, which makes the container about 279px tall. Three cards at 320px plus two 20px gaps need 1000px and the row has 1052, so three fit and the fourth wraps.',
        },
        {
          type: 'layout',
          selector: '.menu-card',
          box: 'width',
          min: 300,
          every: true,
          at: 375,
          message:
            'At 375px each card should fill the width of the column, about 327px. If they are 320px wide the cards are not growing — check the first value of the shorthand.',
        },
        {
          type: 'style',
          selector: '.menu-card',
          prop: 'flex-basis',
          approx: 320,
          every: true,
          message:
            'The cards have no flex-basis of 320px. If the computed basis is 0 you have written flex: 1, which resets the basis to nothing — and an item that starts from nothing is never too big for the row, so it never wraps.',
        },
        {
          type: 'style',
          selector: '.menu-card',
          prop: 'flex-grow',
          approx: 1,
          tolerance: 0.01,
          every: true,
          message:
            'The cards have a flex-grow of 0, so they never take the leftover space and every row ends with a gap. It is the first of the three values: flex: 1 1 320px.',
        },
        {
          type: 'style',
          selector: '.menu-card',
          prop: 'flex-shrink',
          approx: 1,
          tolerance: 0.01,
          every: true,
          message:
            'The cards have a flex-shrink of 0, so they will not give space up when there is not enough. It is the middle value, and 0 there means a narrow screen gets an overflowing row instead of a wrapped one.',
        },
        {
          type: 'cssRule',
          selector: '.menu-card',
          prop: 'flex',
          value: '320px',
          message:
            'There is no flex shorthand naming 320px on .menu-card. Three separate properties give the same result; writing all three values together is the habit worth having, because then the basis is visible instead of being whatever an earlier rule left it as.',
        },
        {
          type: 'style',
          selector: '#menu-row',
          prop: 'flex-wrap',
          value: 'wrap',
          message:
            'The flex-wrap: wrap has gone from #menu-row. It was correct in the starter: the row could wrap all along, and the cards were not asking for enough room to need to.',
        },
        {
          // The container/item mix-up, which is the one wrong route that looks
          // most like the right one.
          type: 'style',
          selector: '#menu-row',
          prop: 'flex-basis',
          not: '320px',
          message:
            'The shorthand has landed on #menu-row, where the basis does nothing: flex describes a flex ITEM, and #menu-row is the container. It belongs on .menu-card.',
        },
      ],
      hint: [
        'One declaration:',
        '',
        '```css',
        '.menu-card {',
        '  flex: 1 1 320px;',
        '}',
        '```',
        '',
        'Read the three values as a sentence: "take a share of what is left over, give',
        'space up when there is not enough, and start from 320 pixels."',
        '',
        'The basis is the one doing the work here. It is what makes a card ask for 320px,',
        'and a row only wraps when the things in it ask for more room than there is.',
        '`flex: 1` looks like the same thing and is not — it resets the basis to 0, and an',
        'item that starts from nothing is never too big for any row.',
      ].join('\n'),
      solution: { html: T6_HTML, css: T6_SOLUTION_CSS },
    },
  ],
};

export default wd3Challenge;
