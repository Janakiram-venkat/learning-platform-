// Module 2 — the Module Challenge.
//
// Six graded tasks, one per page, no reading in between. This is the checkpoint
// for everything Sections 1-6 taught: selectors and the cascade, text and
// colour, the box model, flexbox, and media queries.
//
// Authoring notes for whoever edits this next:
//  - It is NOT a section. Like Module 1's challenge it is deliberately kept out
//    of SECTIONS in index.js: a section counts as a lesson everywhere in the app
//    (sidebar, course progress, unlock logic), and the challenge is an
//    assignment, recorded against `module102` in `completedAssignments`. See
//    lib/webdev/challenge.js.
//  - Shape is otherwise exactly a section's, so `checkSection` validates it and
//    the same TaskPage renders its pages. The result screen is NOT a page: it
//    lives in ChallengePager, after the last task.
//  - `passMark: 4` is declared HERE rather than taken from the global constant.
//    The two numbers happen to agree today, which is exactly why the field is
//    worth writing out: a later module can move its own bar without touching
//    Module 1's. See scoreChallenge in lib/webdev/challengeScore.js.
//  - Nothing here gates anything, and no task is `required`. A student can walk
//    past a failed task, reach the result screen, and come back to retry — that
//    is the difference between a challenge and a section.
//  - IT IS A REVIEW. No new concepts: every property, selector and element below
//    has already been taught in Module 2 or Module 1, and the checks are the
//    ones the lesson sections grade with. Tasks 3 and 4 reuse the SHAPE of the
//    two bug-fix tasks (wd2-selectors p10, wd2-box-model p5) with a different
//    manifestation each time, so a student who understood the lesson recognises
//    the family and still has to think.
//  - PREREQUISITES, the three that are invisible when broken:
//      HTML is Module 1's tag list only — so no <nav>, <section>, <header>,
//      <footer> or <span>. The navbar in task 5 is a div with <a> links in it.
//      NO INHERITANCE: nothing is set on `body` and read off a child, because
//      no section taught inheritance. Where several elements want one
//      declaration, a grouped selector does it.
//      NO `style` CHECK ON `display`, ever. The sandbox resolves an authored
//      value through an absolutely positioned probe, and absolute positioning
//      blockifies display, so `flex` and `inline-block` both resolve to
//      `block`. `cssRule` asks what was written; `layout` with `rel`/`box` asks
//      whether it worked. A test in challenge.test.mjs enforces this.
//  - NO background-image: url(...) anywhere. A srcDoc frame has no base URL, so
//    the sandbox's sample images are wired to <img srcset> and never to CSS. The
//    backgrounds in task 2 are gradients, as every runnable example in Section 3
//    is.
//  - MARGIN COLLAPSING IS NOT GRADED. No checker can measure the gap between two
//    boxes, so no task here depends on it.
//  - GRADING WIDTH. Every `style` and `layout` check is measured at 1100px (see
//    DEFAULT_GRADING_WIDTH in lib/webdev/sandbox.js), not at the width of the
//    visible preview. Only task 6 names a second width with `at: 375`, and its
//    prompt says so — the same contract wd2-responsive p3 and p4 set up.
//  - Check messages are PLAIN TEXT. TaskPage drops `message` into a <span>; only
//    `prompt` and `hint` go through the Markdown block, so a backtick in a
//    message shows up literally.

// --- The pages the tasks are built from -------------------------------------
// Each task owns its own HTML, kept up here so the starter and the solution can
// never drift apart: a task where the two differ in markup grades one page and
// shows another.

/** Task 1: the menu, labelled, with one link inside it and one outside. */
const T1_HTML = [
  '<h1>Sunrise Cafe</h1>',
  '',
  '<div id="menu">',
  '  <h2>Today\'s Menu</h2>',
  '  <ul>',
  '    <li class="special">Leek and potato soup</li>',
  '    <li id="bread">Sourdough bread</li>',
  '    <li class="special">Apple cake</li>',
  '  </ul>',
  '  <a href="#top">Back to top</a>',
  '</div>',
  '',
  '<p>Questions? <a href="#menu">Jump to the menu</a></p>',
].join('\n');

/** Task 2: a banner to paint, and one paragraph that must stay readable. */
const T2_HTML = [
  '<div id="hero">',
  '  <h1>Sunrise Cafe</h1>',
  '  <p class="tagline">Bread, soup and good coffee since 2011.</p>',
  '</div>',
  '',
  '<p id="hours">Open from seven every morning. The kitchen runs until four.</p>',
].join('\n');

/** Task 3: two menu items inside the menu, and one paragraph outside it. */
const T3_HTML = [
  '<h1>Sunrise Cafe</h1>',
  '',
  '<div id="menu">',
  '  <p class="item">Leek and potato soup</p>',
  '  <p class="item">Apple cake</p>',
  '</div>',
  '',
  '<p id="hours">Open from seven every morning.</p>',
].join('\n');

/** Task 4: a fixed-width column with a panel in it that does not fit. */
const T4_HTML = [
  '<h2>Bread club</h2>',
  '',
  '<div id="column">',
  '  <div class="panel">',
  '    <h3>One loaf a week</h3>',
  '    <p>Collected on Saturday morning.</p>',
  '  </div>',
  // A div rather than a p, deliberately: the wrong route this task guards
  // against is a padding rule on `div` instead of on `.panel`, and a <p> here
  // would slip straight past that guard.
  '  <div class="note">Ask at the counter to join.</div>',
  '</div>',
].join('\n');

/** Task 5: the navbar — a div and some links, because Module 1 had no <nav>. */
const T5_HTML = [
  '<div id="navbar">',
  '  <a class="brand" href="#top">Sunrise Cafe</a>',
  '  <div id="nav-links">',
  '    <a class="nav-link" href="#menu">Menu</a>',
  '    <a class="nav-link" href="#hours">Hours</a>',
  '    <a class="nav-link" href="#find">Find us</a>',
  '  </div>',
  '</div>',
].join('\n');

/** Task 6: three cards with uneven text, to be reflowed at a breakpoint. */
const T6_HTML = [
  '<div id="cards">',
  '  <div class="card">',
  '    <h2>Soup</h2>',
  '    <p>Leek and potato, with a slice of bread.</p>',
  '  </div>',
  '  <div class="card">',
  '    <h2>Bread</h2>',
  '    <p>Sourdough.</p>',
  '  </div>',
  '  <div class="card">',
  '    <h2>Cake</h2>',
  '    <p>Apple, or lemon on a good day.</p>',
  '  </div>',
  '</div>',
].join('\n');

// --- Starters and solutions --------------------------------------------------

const T1_STARTER_CSS = '/* One id, one class, one descendant selector. */\n';

const T1_SOLUTION_CSS = [
  '#menu {',
  '  background-color: #fff8e7;',
  '}',
  '',
  '.special {',
  '  font-weight: bold;',
  '}',
  '',
  '#menu a {',
  '  color: seagreen;',
  '}',
].join('\n');

const T2_STARTER_CSS = '/* A page tint, a gradient banner, and the text to sit on it. */\n';

const T2_SOLUTION_CSS = [
  'body {',
  '  background-color: #fff8e7;',
  '}',
  '',
  '#hero {',
  '  background-image: linear-gradient(to bottom, #b5651d, #7a3e10);',
  '}',
  '',
  'h1, .tagline {',
  '  color: #ffffff;',
  '}',
  '',
  '#hours {',
  '  font-size: 1.25rem;',
  '}',
].join('\n');

const T3_STARTER_CSS = [
  '/* The cafe house style. It sets the weight as well as the colour, and it',
  '   has to stay exactly as it is. */',
  '#menu .item {',
  '  color: #777777;',
  '  font-weight: bold;',
  '}',
  '',
  '/* Your rule. Correct, last in the file, and doing nothing at all. */',
  '.item {',
  '  color: crimson;',
  '}',
].join('\n');

const T3_SOLUTION_CSS = [
  '/* The cafe house style. It sets the weight as well as the colour, and it',
  '   has to stay exactly as it is. */',
  '#menu .item {',
  '  color: #777777;',
  '  font-weight: bold;',
  '}',
  '',
  '/* Same specificity as the rule above, and further down, so it wins. */',
  '#menu .item {',
  '  color: crimson;',
  '}',
].join('\n');

const T4_STARTER_CSS = [
  '#column {',
  '  width: 320px;',
  '  background-color: #e9e3d5;',
  '}',
  '',
  '.panel {',
  '  width: 100%;',
  '  padding: 12px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #ffffff;',
  '}',
].join('\n');

const T4_SOLUTION_CSS = [
  '#column {',
  '  width: 320px;',
  '  background-color: #e9e3d5;',
  '}',
  '',
  '.panel {',
  '  box-sizing: border-box;',
  '  width: 100%;',
  '  padding: 12px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #ffffff;',
  '}',
].join('\n');

const T5_STARTER_CSS = [
  '/* Done for you, so the brand is taller than the links and align-items',
  '   has something to do. */',
  '.brand {',
  '  font-size: 1.5rem;',
  '  text-decoration: none;',
  '}',
  '',
  '.nav-link {',
  '  text-decoration: none;',
  '}',
  '',
  '/* Your rules go below. */',
  '',
].join('\n');

const T5_SOLUTION_CSS = [
  '.brand {',
  '  font-size: 1.5rem;',
  '  text-decoration: none;',
  '}',
  '',
  '.nav-link {',
  '  text-decoration: none;',
  '}',
  '',
  '#navbar {',
  '  display: flex;',
  '  justify-content: space-between;',
  '  align-items: center;',
  '  padding: 14px;',
  '  background-color: #b5651d;',
  '}',
  '',
  '#nav-links {',
  '  display: flex;',
  '  gap: 18px;',
  '}',
  '',
  '.brand, .nav-link {',
  '  color: #ffffff;',
  '}',
].join('\n');

const T6_STARTER_CSS = [
  '/* The card decoration is done. You need the layout, and the hover. */',
  '.card {',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
  '',
].join('\n');

const T6_SOLUTION_CSS = [
  '.card {',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '  padding: 16px;',
  '  transition: background-color 0.2s;',
  '}',
  '',
  '.card:hover {',
  '  background-color: #ffe9c7;',
  '}',
  '',
  '#cards {',
  '  display: flex;',
  '  gap: 16px;',
  '}',
  '',
  '@media (max-width: 600px) {',
  '  #cards {',
  '    flex-direction: column;',
  '  }',
  '}',
].join('\n');

/**
 * The Module 2 Challenge.
 *
 * Same shape as a lesson section (id / title / pages), so `checkSection`
 * validates it and the lesson engine's TaskPage renders its pages. Every page is
 * a task; there is no reading and no quiz.
 */
const wd2Challenge = {
  id: 'wd2-challenge',
  title: 'Module 2 Challenge',
  // Declared per challenge rather than inherited from CHALLENGE_PASS_MARK. Four
  // of the six, and the two bug-fix tasks are the two most likely to be missed.
  passMark: 4,
  pages: [
    // --- 1 -------------------------------------------------------------------
    {
      id: 'c1-selectors',
      type: 'task',
      title: 'Task 1 — Three kinds of selector',
      prompt: [
        'A warm-up, and a reminder of what each selector reaches.',
        '',
        '1. Give `#menu` a `background-color` of **#fff8e7**',
        '2. Make both `.special` items `font-weight: bold`',
        '3. Make the link **inside** `#menu` **seagreen**',
        '',
        'Two things have to stay where they are. "Sourdough bread" has no `special`',
        'class, so it must not go bold, and the "Jump to the menu" link is outside the',
        'menu, so it must keep its normal colour — a plain `a` rule will not do.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T1_HTML, css: T1_STARTER_CSS },
      checks: [
        {
          type: 'style',
          selector: '#menu',
          prop: 'background-color',
          value: '#fff8e7',
          message:
            'The menu div is not tinted yet. An id selector is a hash and the id value: #menu { background-color: #fff8e7; }.',
        },
        {
          type: 'style',
          selector: '.special',
          prop: 'font-weight',
          value: 'bold',
          every: true,
          message:
            'Both items carrying the special class should be bold. A class selector is a dot and the class value: .special { font-weight: bold; }.',
        },
        {
          // The over-broad route for check 2: `li { font-weight: bold }` bolds
          // all three, and the one without the class is the tell.
          type: 'style',
          selector: '#bread',
          prop: 'font-weight',
          not: 'bold',
          message:
            'All three items went bold, so your selector is li rather than .special. Only the two items with class="special" should change.',
        },
        {
          type: 'style',
          selector: '#menu a',
          prop: 'color',
          value: 'seagreen',
          message:
            'The "Back to top" link inside the menu should be seagreen. A space between two selectors means "somewhere inside": #menu a.',
        },
        {
          // ...and the over-broad route for check 4.
          type: 'style',
          selector: 'p a',
          prop: 'color',
          not: 'seagreen',
          message:
            'The link in the paragraph went seagreen too, so your selector is catching every link on the page. Put #menu and a space in front of the a so it only reaches inside the menu.',
        },
      ],
      hint: [
        'Three rules, one per line of the task:',
        '',
        '```css',
        '#menu {',
        '  background-color: #fff8e7;',
        '}',
        '',
        '.special {',
        '  font-weight: bold;',
        '}',
        '```',
        '',
        'The third is the descendant one, and it reads right to left — "an `a`, inside',
        '`#menu`". The space is the whole selector: `#menu a` and `#menu.a` mean',
        'different things, and the second one matches nothing here.',
      ].join('\n'),
      solution: { html: T1_HTML, css: T1_SOLUTION_CSS },
    },

    // --- 2 -------------------------------------------------------------------
    {
      id: 'c2-text-colors',
      type: 'task',
      title: 'Task 2 — Type, colour and a gradient',
      prompt: [
        'Paint the banner, and keep the page under it readable.',
        '',
        '1. Give the `body` a `background-color` of **#fff8e7**',
        '2. Give `#hero` a `background-image` of',
        '   `linear-gradient(to bottom, #b5651d, #7a3e10)`',
        '3. Make the `h1` **and** the `.tagline` **white** (`#ffffff`) — they are on a',
        '   dark banner now, so they have to be',
        '4. Give `#hours` a `font-size` of **1.25rem**. Write it in `rem`, not in pixels:',
        '   one check reads your stylesheet to make sure',
        '',
        'The page tint goes on the `body` and nowhere else, and only the two lines on',
        'the banner go white. Paint either one too widely and you will see it.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T2_HTML, css: T2_STARTER_CSS },
      checks: [
        {
          type: 'style',
          selector: 'body',
          prop: 'background-color',
          value: '#fff8e7',
          message:
            'The page is not tinted yet. Write a body rule with background-color: #fff8e7; in it.',
        },
        {
          // `not: none` rather than an exact match: the computed gradient string
          // reports `90deg` where you wrote `to bottom`, which is the same
          // picture. The cssRule check below is what pins the gradient itself.
          type: 'style',
          selector: '#hero',
          prop: 'background-image',
          not: 'none',
          message:
            'The hero div still has no background image. The property is background-image, and its value here is a linear-gradient(...).',
        },
        {
          type: 'cssRule',
          selector: '#hero',
          prop: 'background-image',
          value: 'linear-gradient',
          message:
            'The hero has a background, but not a gradient one. Its value should be linear-gradient(to bottom, #b5651d, #7a3e10).',
        },
        {
          type: 'style',
          selector: 'h1',
          prop: 'color',
          value: '#ffffff',
          message: 'The h1 should be white, so it can be read against the dark banner.',
        },
        {
          type: 'style',
          selector: '.tagline',
          prop: 'color',
          value: '#ffffff',
          message:
            'The tagline should be white too — group it with the h1, or select both of them inside #hero.',
        },
        {
          type: 'style',
          selector: '#hours',
          prop: 'font-size',
          approx: 20,
          message:
            'The opening hours paragraph should be 1.25rem, which is 20px at the default root size.',
        },
        {
          // getComputedStyle reports px whatever unit was written, so the unit
          // only survives in the source. Same pairing as wd2-text-colors p7.
          type: 'cssRule',
          selector: '#hours',
          prop: 'font-size',
          value: 'rem',
          message:
            "The size is right but the unit is not. Write font-size: 1.25rem — a size in rem scales with the reader's own browser setting, and 20px does not.",
        },
        {
          // The over-broad route for check 3: white text everywhere makes the
          // paragraph invisible on the cream page.
          type: 'style',
          selector: '#hours',
          prop: 'color',
          not: '#ffffff',
          message:
            'The opening hours paragraph went white as well, which makes it invisible against the cream background. Only the two lines on the dark banner should be white.',
        },
        {
          // ...and for check 1: a rule on `*`, or on every element by name,
          // tints the body and paints over the gradient.
          type: 'style',
          selector: '#hero',
          prop: 'background-color',
          not: '#fff8e7',
          message:
            'The hero has the page tint painted on top of it, so your background-color rule is reaching further than the body. Only body should get #fff8e7 — the hero gets the gradient instead.',
        },
      ],
      hint: [
        'Four rules, and the third one is grouped:',
        '',
        '```css',
        'body {',
        '  background-color: #fff8e7;',
        '}',
        '',
        '#hero {',
        '  background-image: linear-gradient(to bottom, #b5651d, #7a3e10);',
        '}',
        '',
        'h1, .tagline {',
        '  color: #ffffff;',
        '}',
        '```',
        '',
        'Watch which selector gets which background. `background-color` on the `body`',
        'tints the page; `background-image` on `#hero` fills the banner. Put the tint on',
        'anything broader than `body` and it covers the gradient up.',
      ].join('\n'),
      solution: { html: T2_HTML, css: T2_SOLUTION_CSS },
    },

    // --- 3 -------------------------------------------------------------------
    {
      id: 'c3-fix-specificity',
      type: 'task',
      title: 'Task 3 — Fix the bug: a rule that is losing',
      prompt: [
        'The two menu items should be crimson. Look at style.css: the `.item` rule says',
        '`color: crimson`, it is spelled correctly, and it is the **last** rule in the',
        'file.',
        '',
        'The items are grey.',
        '',
        'Make them crimson. Two conditions, so that you fix it rather than paper over',
        'it:',
        '',
        '- The `#menu .item` rule stays exactly as it is — both of its declarations,',
        '  including `color: #777777`. Deleting it or editing it is not the fix',
        '- The paragraph underneath the menu keeps its normal colour',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T3_HTML, css: T3_STARTER_CSS },
      checks: [
        // FIRST, deliberately: this is the check whose failure explains the bug.
        // "found color: rgb(119, 119, 119), which is the value this is meant to
        // change" names the symptom better than "should be crimson" does.
        {
          type: 'style',
          selector: '#menu .item',
          prop: 'color',
          not: '#777777',
          every: true,
          message:
            'The items are still grey, so your rule is still losing. Count the two selectors: #menu .item is an id plus a class, and .item is a class on its own. A class cannot beat an id plus a class, no matter how far down the file it sits — being last only decides a tie.',
        },
        {
          type: 'style',
          selector: '#menu .item',
          prop: 'color',
          value: 'crimson',
          every: true,
          message: 'Once your rule wins, both menu items should be crimson.',
        },
        {
          type: 'style',
          selector: '#menu .item',
          prop: 'font-weight',
          value: 'bold',
          every: true,
          message:
            'The bold has gone. It comes from the #menu .item rule, so that rule has to stay in the file — raise your own selector instead of removing its competition.',
        },
        {
          // The font-weight check above catches a DELETED house rule. This one
          // catches an EDITED one: changing #777777 to crimson in place makes
          // every other check pass without meeting the idea.
          type: 'cssRule',
          selector: '#menu .item',
          prop: 'color',
          value: '#777777',
          message:
            'The #menu .item rule no longer sets color: #777777. Changing that line to crimson does recolour the items, but it sidesteps the whole point — put it back and win the argument with a selector instead.',
        },
        {
          // The over-broad route: `p { color: crimson }` or a rule on `*`
          // recolours the paragraph outside the menu as well.
          type: 'style',
          selector: '#hours',
          prop: 'color',
          not: 'crimson',
          message:
            'The paragraph under the menu went crimson too, so your selector is reaching past the menu. Only the two items inside #menu should change.',
        },
      ],
      hint: [
        'This is the specificity bug from Section 2, wearing a different hat. Last time',
        'an id beat a class; this time the rule beating you is `#menu .item` — an id',
        '**and** a class together, which outranks a class on its own.',
        '',
        'Source order is the tiebreak, and this is not a tie. So stop fighting with a',
        'bare class and match what is beating you:',
        '',
        '```css',
        '#menu .item {',
        '  color: crimson;',
        '}',
        '```',
        '',
        'Now the two selectors are equally specific, and *that* is when being further',
        'down the file decides it. Leave the original rule alone — its `font-weight` is',
        'still doing its job, and a check is watching it.',
      ].join('\n'),
      solution: { html: T3_HTML, css: T3_SOLUTION_CSS },
    },

    // --- 4 -------------------------------------------------------------------
    {
      id: 'c4-fix-overflow',
      type: 'task',
      title: 'Task 4 — Fix the bug: the panel sticks out',
      prompt: [
        'The panel is supposed to sit inside the 320px column. Look at the preview: it',
        'sticks out of the right-hand side.',
        '',
        'And the numbers look right. The panel asks for `width: 100%`, which is all of',
        'the column — so why is it wider than the column?',
        '',
        'Four conditions, so that you fix the cause rather than the symptom:',
        '',
        '- The panel keeps `width: 100%`',
        '- The panel keeps its 12px of padding',
        '- The panel keeps its 2px border',
        '- The column stays 320px wide',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T4_HTML, css: T4_STARTER_CSS },
      checks: [
        {
          // The real rendered width, which is the only honest way to ask this:
          // 348px with content-box, 320px with border-box. A `style` check on
          // width would report the declared 100% either way.
          type: 'layout',
          selector: '.panel',
          box: 'width',
          approx: 320,
          tolerance: 1,
          message:
            'The panel still renders wider than the 320px column. Its 100% is being read as 100% of the column and applied to the content alone, and then 12px of padding and 2px of border are added on each side outside that — 320 plus 24 plus 4 is 348. Work out which property changes what the 100% is counted over.',
        },
        {
          type: 'style',
          selector: '.panel',
          prop: 'box-sizing',
          value: 'border-box',
          message:
            'The panel fits now, but not for the right reason. box-sizing: border-box; is the fix — it makes width include the padding and the border instead of excluding them.',
        },
        {
          // Without this, "delete the width" passes the measurement: an auto
          // width shrinks to leave room for the padding and border, so the
          // symptom goes away and the lesson goes with it.
          type: 'cssRule',
          selector: '.panel',
          prop: 'width',
          value: '100%',
          message:
            'The panel no longer asks for width: 100%. Deleting it or shrinking it does make the panel fit, because an auto width leaves room for the padding by itself — but the task is to keep the 100% and change how it is counted.',
        },
        {
          type: 'style',
          selector: '.panel',
          prop: 'padding-left',
          approx: 12,
          message:
            'The padding has gone. Deleting it does make the panel fit, and it also puts the text back against the edge — the panel is supposed to keep all 12px.',
        },
        {
          type: 'style',
          selector: '.panel',
          prop: 'border-left-width',
          approx: 2,
          message: 'The border has gone. The panel is supposed to keep its 2px border.',
        },
        {
          // The shortcut nobody expects to be caught: widen the column until
          // the panel fits.
          type: 'layout',
          selector: '#column',
          box: 'width',
          approx: 320,
          tolerance: 1,
          message:
            'The column is no longer 320px wide. Widening the column until the panel fits hides the problem rather than fixing it — put the column back and change the panel instead.',
        },
        {
          // The over-broad route: `div { padding: 12px }` pads the panel and
          // everything else, and the note underneath it is the tell.
          type: 'style',
          selector: '.note',
          prop: 'padding-left',
          not: '12px',
          message:
            'The note underneath got the padding as well, so your selector is div rather than .panel. Only the panel should be padded.',
        },
      ],
      hint: [
        'Count the panel up. `width: 100%` of a 320px column is 320. Then 12px of',
        'padding on each side, and 2px of border on each side: 320 + 24 + 4 = 348. The',
        'column is 320. That is the whole bug, and it is the one from Section 4 with',
        'a percentage in place of a pixel count.',
        '',
        'There are several ways to make 348 into 320, and only one of them is the fix:',
        '',
        '- Shrink the width, or delete it. The panel fits, and the next time the padding',
        '  changes you are doing the arithmetic again. The checks refuse both.',
        '- Tell the browser the 100% should *include* the padding and the border:',
        '',
        '```css',
        '.panel {',
        '  box-sizing: border-box;',
        '  width: 100%;',
        '  /* everything else stays exactly as it is */',
        '}',
        '```',
      ].join('\n'),
      solution: { html: T4_HTML, css: T4_SOLUTION_CSS },
    },

    // --- 5 -------------------------------------------------------------------
    {
      id: 'c5-navbar',
      type: 'task',
      title: 'Task 5 — Build the navbar with flexbox',
      prompt: [
        'The HTML is a `#navbar` div holding two things: a `.brand` link, and a',
        '`#nav-links` div with three `.nav-link` links inside it. The brand is already',
        'sized for you.',
        '',
        'Two containers to set up, because `#nav-links` is an item of one and a',
        'container of its own at the same time.',
        '',
        '**`#navbar`:**',
        '',
        '1. `display: flex`',
        '2. `justify-content: space-between`, so the brand goes left and the links right',
        '3. `align-items: center`, so the shorter links line up with the taller brand',
        '4. A `padding` of **14px** and a `background-color` of **#b5651d**',
        '',
        '**`#nav-links`:**',
        '',
        '5. `display: flex` and a `gap` of **18px**',
        '',
        'And because the bar is dark brown: give `.brand` and `.nav-link` a `color` of',
        '**#ffffff**.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T5_HTML, css: T5_STARTER_CSS },
      checks: [
        {
          // `cssRule`, never `style`: the probe element blockifies display.
          type: 'cssRule',
          selector: '#navbar',
          prop: 'display',
          value: 'flex',
          message:
            'There is no display: flex on #navbar. Nothing else in this task works until the bar is a flex container.',
        },
        {
          // Geometry, which is the honest question. Without flex on #navbar the
          // brand is an inline link and #nav-links is a block, so the links
          // block drops onto its own line underneath.
          type: 'layout',
          selector: '.brand, #nav-links',
          rel: 'sameRow',
          message:
            'The brand and the links block are stacked one above the other rather than side by side. That is what display: flex on #navbar does: it puts its direct children in a row.',
        },
        {
          type: 'style',
          selector: '#navbar',
          prop: 'justify-content',
          value: 'space-between',
          message:
            'The brand and the links are not pushed apart. justify-content: space-between; on #navbar puts the first item at the start and the last at the end.',
        },
        {
          type: 'style',
          selector: '#navbar',
          prop: 'align-items',
          value: 'center',
          message:
            'The links are not vertically centred against the brand. align-items: center; on #navbar — align-items is the cross-axis one, which for a row means vertically.',
        },
        {
          type: 'style',
          selector: '#navbar',
          prop: 'padding-top',
          approx: 14,
          message: '#navbar needs a padding of 14px, or the bar has no height to speak of.',
        },
        {
          type: 'style',
          selector: '#navbar',
          prop: 'background-color',
          value: '#b5651d',
          message: '#navbar needs a background-color of #b5651d.',
        },
        {
          type: 'cssRule',
          selector: '#nav-links',
          prop: 'display',
          value: 'flex',
          message:
            'There is no display: flex on #nav-links. A flex container arranges its direct children and stops there — it does not reach down inside them, so the links block needs its own declaration.',
        },
        {
          type: 'style',
          selector: '#nav-links',
          prop: 'column-gap',
          approx: 18,
          message:
            '#nav-links needs a gap of 18px between its three links. gap goes on the container, not on the items.',
        },
        {
          type: 'style',
          selector: '.nav-link',
          prop: 'color',
          value: '#ffffff',
          every: true,
          message:
            'All three links should be white, so they can be read on the dark bar. Group them with the brand: .brand, .nav-link { color: #ffffff; }.',
        },
        {
          // The container/item mix-up this task sets up: `justify-content` on
          // every div, or on #nav-links instead of #navbar, spreads the three
          // links across the whole bar.
          type: 'style',
          selector: '#nav-links',
          prop: 'justify-content',
          not: 'space-between',
          message:
            'The three nav links are spread apart as well, so space-between is on #nav-links too. It belongs on #navbar only — there it separates the brand from the links block, and the gap handles the links themselves.',
        },
      ],
      hint: [
        'Two containers, two rules — plus one for the white text:',
        '',
        '```css',
        '#navbar {',
        '  display: flex;',
        '  justify-content: space-between;',
        '  align-items: center;',
        '  padding: 14px;',
        '  background-color: #b5651d;',
        '}',
        '',
        '#nav-links {',
        '  display: flex;',
        '  gap: 18px;',
        '}',
        '',
        '.brand, .nav-link {',
        '  color: #ffffff;',
        '}',
        '```',
        '',
        'If the brand and the links are still on two lines, `#navbar` has not got its',
        '`display: flex`. If the three links are spread across the bar, you have given',
        '`#nav-links` the `justify-content` that belongs on `#navbar`.',
      ].join('\n'),
      solution: { html: T5_HTML, css: T5_SOLUTION_CSS },
    },

    // --- 6 -------------------------------------------------------------------
    {
      id: 'c6-responsive',
      type: 'task',
      title: 'Task 6 — A layout that changes, and a card that fades',
      prompt: [
        'Last one. Three cards that are a row on a laptop, a stack on a phone, and that',
        'react to the mouse.',
        '',
        '1. Give `#cards` `display: flex` and a `gap` of **16px** — that is the laptop',
        '   layout',
        '2. Add a media query for `(max-width: 600px)` and, inside it, give `#cards`',
        '   `flex-direction: column`',
        '3. Give `.card` a `padding` of **16px** and',
        '   `transition: background-color 0.2s` — name the property, not `all`',
        '4. Give `.card:hover` a `background-color` of **#ffe9c7**',
        '',
        'Write the condition exactly as `(max-width: 600px)` — one check looks for that',
        'one condition.',
        '',
        'About what you can see: the preview pane is narrower than 600px, so the preview',
        'shows you the **stacked** version. The checks grade the row at 1100px and the',
        'stack at 375px, so both halves are tested even though you can only watch one.',
        'The hover you can check yourself — move the mouse over a card.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: { html: T6_HTML, css: T6_STARTER_CSS },
      checks: [
        {
          // Graded at the default 1100. Listed first because "it is a column
          // everywhere" is the mistake, and this is the check that says so.
          type: 'layout',
          selector: '.card',
          rel: 'sameRow',
          message:
            'On a laptop-width screen the cards should be a row. If you have written flex-direction: column outside the media query, it applies at every width — move it inside the @media block.',
        },
        {
          type: 'style',
          selector: '#cards',
          prop: 'flex-direction',
          not: 'column',
          message:
            'At 1100px wide the container is still a column, so the phone rule is applying on a laptop. A declaration only applies below 600px if it is inside the @media (max-width: 600px) block — check your braces: a media query needs one pair for itself and one for each rule inside it.',
        },
        {
          type: 'layout',
          selector: '.card',
          rel: 'stacked',
          at: 375,
          message:
            'On a 375px-wide phone the cards should be stacked, not side by side. That is what the @media (max-width: 600px) block is for — 375 is less than 600, so the rules inside it apply.',
        },
        {
          // The only checker that can see WHERE a declaration was written.
          type: 'cssRule',
          selector: '#cards',
          prop: 'flex-direction',
          value: 'column',
          media: 'max-width: 600px',
          message:
            'There is no flex-direction: column inside an @media (max-width: 600px) block. Write the condition on its own, exactly like that — screen and (max-width: 600px) is valid CSS but this check looks for the plain condition.',
        },
        {
          type: 'cssRule',
          selector: '#cards',
          prop: 'display',
          value: 'flex',
          message:
            'There is no display: flex on #cards. Without it neither the row nor the flex-direction inside the media query can do anything.',
        },
        {
          type: 'style',
          selector: '#cards',
          prop: 'column-gap',
          approx: 16,
          message: '#cards needs a gap of 16px.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'padding-top',
          approx: 16,
          every: true,
          message: 'Each card needs a padding of 16px.',
        },
        {
          // A transition is a promise about a change that has not happened yet,
          // and nothing computed reports a promise.
          type: 'cssRule',
          selector: '.card',
          prop: 'transition',
          value: 'background-color',
          message:
            'There is no transition naming background-color on the .card rule. Check two things: that it is on .card and not inside .card:hover (where the colour would fade in and snap out), and that it names the property rather than saying all.',
        },
        {
          // :hover is a state the page is not in, so the source is the only
          // place the answer lives.
          type: 'cssRule',
          selector: '.card:hover',
          prop: 'background-color',
          value: '#ffe9c7',
          message:
            'There is no .card:hover rule setting a background colour of #ffe9c7. A hover state cannot be measured on a page that is not being hovered, so this check reads your stylesheet instead.',
        },
        {
          // The wrong-element route: padding on the container instead of the
          // cards looks almost right and is not.
          type: 'style',
          selector: '#cards',
          prop: 'padding-top',
          not: '16px',
          message:
            'The container got the padding as well, so your selector is div rather than .card. #cards arranges; .card is a box.',
        },
      ],
      hint: [
        'The laptop layout goes in the ordinary part of the stylesheet, and the phone',
        'layout goes in the query:',
        '',
        '```css',
        '.card {',
        '  border: 2px solid #b5651d;',
        '  background-color: #fff8e7;',
        '  padding: 16px;',
        '  transition: background-color 0.2s;',
        '}',
        '',
        '.card:hover {',
        '  background-color: #ffe9c7;',
        '}',
        '',
        '#cards {',
        '  display: flex;',
        '  gap: 16px;',
        '}',
        '',
        '@media (max-width: 600px) {',
        '  #cards {',
        '    flex-direction: column;',
        '  }',
        '}',
        '```',
        '',
        '`transition` describes the card, not the hovered state: "changes to my',
        'background colour take 0.2 seconds". Written there it applies in both',
        'directions. Written inside the hover rule it only exists while the mouse is',
        'there, so the colour fades in and snaps back out.',
      ].join('\n'),
      solution: { html: T6_HTML, css: T6_SOLUTION_CSS },
    },
  ],
};

export default wd2Challenge;
