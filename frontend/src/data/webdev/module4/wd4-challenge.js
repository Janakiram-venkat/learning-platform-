// Module 4 — the Module Challenge.
//
// Six graded tasks, one per page, no reading in between. This is the checkpoint
// for everything Sections 1-6 taught: containers, rows and twelve columns,
// column sizing per breakpoint, the flex utilities, the visibility pair, and the
// spacing scale.
//
// Authoring notes for whoever edits this next:
//  - It is NOT a section. Like Modules 1-3 it is deliberately kept out of
//    SECTIONS in index.js: a section counts as a lesson everywhere in the app
//    (sidebar, course progress, unlock logic), and the challenge is an
//    assignment, recorded against `module104` in `completedAssignments`. See
//    lib/webdev/challenge.js.
//  - Shape is otherwise exactly a section's, so `checkSection` validates it and
//    the same TaskPage renders its pages. The result screen is NOT a page: it
//    lives in ChallengePager, after the last task.
//  - `passMark: 4` is declared HERE rather than taken from the global constant,
//    for the reason Modules 2 and 3 write it out: a later module can move its
//    own bar without touching anybody else's.
//  - Nothing here gates anything, and no task is `required`. A student can walk
//    past a failed task, reach the result screen, and come back.
//
//  - EVERY RULE THE SIX SECTIONS WERE WRITTEN TO IS IN FORCE HERE:
//      `libs: ['bootstrap']` on every task, and on every measure frame it
//        implies — a page that forgets looks exactly like a student who typed
//        the class names wrong.
//      `tabs: ['html']` only. No CSS tab, no starter CSS, no solution CSS: the
//        answer is a class name, not a declaration.
//      NO `cssRule` CHECK ANYWHERE. It asks "did you write this rule?", and in
//        this module the rules live in Bootstrap's stylesheet, which
//        `collectLibFreeCss` correctly hides from it.
//      DOM CHECKS ON THE CLASS NAMES **PLUS** GEOMETRY, on every task. A `dom`
//        check on `.col-md-6` proves a string is in an attribute; a `layout`
//        check proves it did something. Hand-written CSS in a `<style>` block
//        fails the class checks, and the wrong classes fail the geometry.
//      VISIBILITY IS GRADED BY GEOMETRY — 0 width when hidden, at least 1 when
//        shown — plus a `dom` check on the utility classes. Never a `style`
//        check on `display`, which the probe element blockifies.
//      375 AND 992, except task 6. Below-md is graded at 767 or lower and never
//        at 768, because a Bootstrap breakpoint is a min-width.
//
//  - TASK 6 IS THE DOCUMENTED FOUR-WIDTH EXCEPTION. It grades at 576, 768, 992
//    and 1200 — four measure frames on one page. Allowed in the Challenge only,
//    and only while the `lib-four-frames` fixture on /webdev-checks keeps
//    passing: re-run before touching that task. Re-run three consecutive times
//    on 2026-12-14 and it did not wobble — 4/4 frames reporting and 12/12
//    verdicts.
//
//  - IT IS A REVIEW. No new concepts: every class below has already been taught
//    and graded in Sections 1-6. What is deliberately NOT reused is the FIXTURE
//    or the BUG. Every task sets its section's question in a new scenario — none
//    of them is the Roxy — with a different mistake from the matching section
//    task, so a student who passed the sections recognises the family and still
//    has to think:
//
//      task 1  container/row/col    Section 1 p6 added a container to three
//                                   landmarks; Section 2 p2 added a row and
//                                   three cols. Here all three class names are
//                                   missing at once, which is the nesting as
//                                   one question.
//      task 2  the infix ladder     Section 3 p4's starter was `col-12` and the
//                                   two rungs above it were missing. Here the
//                                   starter is `col-6` — a half at EVERY width,
//                                   which is the slip the section's hint names
//                                   and never grades. Both the bottom and the
//                                   top rung are missing, and both widths can
//                                   tell.
//      task 3  past twelve          Section 2 p7's bug was columns with no row
//                                   around them, and the brief rules that bug
//                                   out here. This one is a PAIR THAT COMES TO
//                                   THIRTEEN: col-md-8 beside col-md-5, so the
//                                   sidebar drops onto its own line from 768 up
//                                   and the phone layout is perfect.
//      task 4  the visibility pair  Section 5 p8's bug was a `d-md-block` with
//                                   no `d-none`. Here the two navs have each
//                                   other's classes — every class is correct
//                                   and both are on the wrong element, so the
//                                   page is exactly backwards rather than
//                                   doubled.
//      task 5  flex utilities       Section 4 p3 was a two-child masthead with
//                                   no breakpoint; p6 was a two-panel block
//                                   with flex-column flex-md-row. Here it is
//                                   one toolbar with THREE children that needs
//                                   both halves at once.
//      task 6  four rungs           No section grades more than two widths. This
//                                   is the whole 576/768/992/1200 ladder in one
//                                   class list, which is the only place in the
//                                   course where all four numbers are measured.
//
//  - PREREQUISITES. HTML is Module 1's list plus the eight elements Module 3
//    introduces, and NOTHING NEW — a challenge has no lesson in which to teach
//    an element. No `img` anywhere, because the sample pictures have no bearing
//    on a grid.
//  - Check messages are PLAIN TEXT. TaskPage drops `message` into a <span>; only
//    `prompt` and `hint` go through the Markdown block, so a backtick in a
//    message shows up literally.
//
//  - EVERY NUMBER BELOW WAS MEASURED, not worked out on paper, in a real measure
//    frame with Bootstrap injected exactly as the lesson page injects it:
//
//      task 1  main.container ............ 960 at 992, 375 at 375
//              two col-6 sections ........ 480 / 187.5 — and 468 / 175.5 with no
//                                          row around them, or with a d-flex in
//                                          place of one. TWELVE PIXELS, which is
//                                          why the tolerance is 4.
//              the row ................... 80 tall at 992
//      task 2  col-6, the starter ........ 187.5 at 375 and 480 at 992
//              col-12 col-md-6 col-lg-4 .. 375 at 375 and 320 at 992, with the
//                                          row 227 tall at 375 and 80 at 992
//              col-12 col-md-6 (no lg) ... 480 at 992 and the row 160 tall
//      task 3  col-md-8 + col-md-5 ....... 640 + 400 at 992, row 168 tall
//              col-md-8 + col-md-4 ....... 640 + 320 at 992, row 84 tall
//              col-md-8 + col-md-3 ....... 640 + 240, row 84 — fits, and leaves
//                                          a twelfth of the row empty
//              both, at 375 .............. 375 each, stacked, row 179 tall
//      task 4  the inverted starter ...... small nav 0 at 375 and 936 at 992;
//                                          full nav 351 at 375 and 0 at 992
//              the fix ................... exactly the other way round
//      task 5  the bare toolbar .......... 92 tall at 992, 85 at 375
//              d-flex flex-column flex-md-row
//                justify-content-between align-items-center
//                                        . 44 tall at 992 and 85 at 375, with
//                                          justify-content space-between and
//                                          align-items center
//              d-flex with no flex-column  66 tall at 375 and the three children
//                                          side by side, which is the bug the
//                                          375 relation catches
//      task 6  col-12 ................... 540 / 720 / 960 / 1140, row ~310-326
//              col-12 col-sm-6 col-md-4 col-lg-3
//                                        . 270 / 240 / 240 / 285, row 154 / 157
//                                          / 80 / 82. The 768 and 992 WIDTHS ARE
//                                          THE SAME, so what separates those two
//                                          rungs is the row height: two lines of
//                                          two at 768, one line of four at 992.
//
//    One lesson from that table is baked into every tolerance here. The numbers
//    that separate a right answer from a plausible wrong one are 8 and 12 pixels
//    apart (320 against 312, 480 against 468), so a column width is always an
//    `approx` with a tolerance under 6 — never a floor, which would accept the
//    wrong answer. The pages are all short enough that the frame has no
//    scrollbar, which is what makes that safe; keep them short.

// --- The pages the tasks are built from -------------------------------------
// Each task owns its own markup, kept up here so a starter and a solution can
// never drift apart: a task where the two differ in anything but the class
// attributes grades one page and shows another.

/** Task 1: a garden centre with two panels and no Bootstrap classes at all. */
const T1 = ({ site = '', panels = '', cell = '' }) => [
  `<main id="site"${site ? ` class="${site}"` : ''}>`,
  '  <h2>Open this weekend</h2>',
  `  <div id="panels"${panels ? ` class="${panels}"` : ''}>`,
  `    <section id="plants"${cell ? ` class="${cell}"` : ''}>`,
  '      <h3>Bare-root roses</h3>',
  '      <p>Twenty varieties, lifted this week.</p>',
  '    </section>',
  `    <section id="tools"${cell ? ` class="${cell}"` : ''}>`,
  '      <h3>Tool sharpening</h3>',
  '      <p>Bring your secateurs on Saturday.</p>',
  '    </section>',
  '  </div>',
  '</main>',
].join('\n');

/** Task 2: three radio programmes, each carrying the same class list. */
const SHOWS = [
  ['Dawn Chorus', 'Weekdays, 6am'],
  ['The Long Player', 'Thursdays, 9pm'],
  ['Harbour Report', 'Fridays, 1pm'],
];

const T2 = (cls) => [
  '<main class="container">',
  '  <h2>This week on air</h2>',
  '  <div id="schedule" class="row">',
  ...SHOWS.map(([name, when]) => [
    `    <div class="show ${cls}">`,
    `      <h3>${name}</h3>`,
    `      <p>${when}</p>`,
    '    </div>',
  ].join('\n')),
  '  </div>',
  '</main>',
].join('\n');

/** Task 3: a notice board and a bookings panel, whose numbers do not add up. */
const T3 = (asideCls) => [
  '<main class="container">',
  '  <div id="board" class="row">',
  '    <section id="notices" class="col-12 col-md-8">',
  '      <h2>This month</h2>',
  '      <p>Whist on Tuesdays, yoga on Thursdays, and the jumble sale on the 14th.</p>',
  '    </section>',
  `    <section id="aside" class="col-12 ${asideCls}">`,
  '      <h2>Bookings</h2>',
  '      <p>Ring the warden.</p>',
  '    </section>',
  '  </div>',
  '</main>',
].join('\n');

/** Task 4: a museum header with two navs, and one class list each. */
const T4 = (smallCls, largeCls) => [
  '<header class="container">',
  '  <h1>Lantern Hill Museum</h1>',
  `  <nav id="small-nav"${smallCls ? ` class="${smallCls}"` : ''}>`,
  '    <a href="#">Menu</a>',
  '  </nav>',
  `  <nav id="large-nav"${largeCls ? ` class="${largeCls}"` : ''}>`,
  '    <a href="#">Collections</a>',
  '    <a href="#">Visit</a>',
  '    <a href="#">Schools</a>',
  '  </nav>',
  '</header>',
].join('\n');

/** Task 5: a bakery toolbar with three children, stacked because they are blocks. */
const T5 = (cls) => [
  '<main class="container">',
  `  <div id="bar"${cls ? ` class="${cls}"` : ''}>`,
  '    <h2>Saturday bake list</h2>',
  '    <span id="cutoff">Orders close Thursday 6pm</span>',
  '    <nav id="bar-nav"><a href="#">Order form</a></nav>',
  '  </div>',
  '  <p>Everything is baked the morning you collect it.</p>',
  '</main>',
].join('\n');

/** Task 6: four shelves, for the whole four-rung ladder. */
const GENRES = [
  ['Fiction', 'Ground floor, by the window.'],
  ['History', 'First floor, left.'],
  ['Nature', 'First floor, right.'],
  ['Childrens', 'The back room.'],
];

const T6 = (cls) => [
  '<main class="container">',
  '  <h2>Upstairs and down</h2>',
  '  <div id="shelves" class="row">',
  ...GENRES.map(([name, where]) => [
    `    <div class="genre ${cls}">`,
    `      <h3>${name}</h3>`,
    `      <p>${where}</p>`,
    '    </div>',
  ].join('\n')),
  '  </div>',
  '</main>',
].join('\n');

/**
 * The Module 4 Challenge.
 *
 * Same shape as a lesson section (id / title / pages), so `checkSection`
 * validates it and the lesson engine's TaskPage renders its pages. Every page is
 * a task; there is no reading and no quiz.
 */
const wd4Challenge = {
  id: 'wd4-challenge',
  title: 'Module 4 Challenge',
  // Declared per challenge rather than inherited from CHALLENGE_PASS_MARK. Four
  // of the six, and the two bug-fix tasks are the two most likely to be missed.
  passMark: 4,
  pages: [
    // --- 1 -------------------------------------------------------------------
    {
      id: 'c1-grid',
      type: 'task',
      title: 'Task 1 — A container, a row, and two columns',
      prompt: [
        'A warm-up, and it is the whole nesting in one go. Two panels on a garden centre',
        'page, with no Bootstrap classes anywhere: the text runs edge to edge on a wide',
        'screen and the panels are stacked.',
        '',
        'Three class names, one per level:',
        '',
        '1. `container` on the `<main>`',
        '2. `row` on the `#panels` div',
        '3. `col-6` on **each** of the two sections',
        '',
        'The `<h2>` stays outside the row — a heading is not a column.',
        '',
        'Graded at **992px**, where the main element should measure **960px** and the two',
        'sections should be **480px** each and side by side, and at **375px**, where the',
        'main element should still be the full width of the screen.',
        '',
        'That 480 is worth knowing before you start: a `d-flex` in place of the row, or no',
        'row at all, gives you **468** instead. Twelve pixels, and the checks can tell —',
        'only a row has the negative margin that lets the outer columns reach the',
        'container edge.',
        '',
        'Use the width switcher above the preview. In the 470-pixel pane a container looks',
        'exactly like no container.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: T1({}) },
      checks: [
        {
          // FIRST: the measurement that separates a real row from everything
          // that looks like one — 480 against 468 against 936. Selected through
          // #panels rather than through .row, deliberately: a `.row > section`
          // selector reports "nothing on the page matches" on the single most
          // likely wrong answer, which is the one page a diagnostic most has to
          // describe.
          type: 'layout',
          selector: '#panels > section',
          box: 'width',
          approx: 480,
          tolerance: 4,
          every: true,
          at: 992,
          message:
            'At 992px each section should be 480px wide, which is half of the 960px row. Around 936 or 992 they have no column class yet. At 468 they have one and there is no row around them — a plain div, or a d-flex, has no negative margin, so the outer columns start a gutter inside the container instead of flush with its edge.',
        },
        {
          type: 'layout',
          selector: '#panels > section',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the two sections are still one above the other. A col is a flex item and it needs a flex container around it, which is what the row class is.',
        },
        {
          // The container, at the only width where it is visible.
          type: 'layout',
          selector: '#site',
          box: 'width',
          approx: 960,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the main element should measure 960px wide, which is what a container caps at from 992 up. If it is 992 there is no container on it; if it is 936 there is a container around it as well as on it, which pays the gutter twice.',
        },
        {
          // ...and the same at the narrow end, which is what refuses a
          // hard-coded width. A container has no maximum below 576.
          type: 'layout',
          selector: '#site',
          box: 'width',
          min: 340,
          max: 380,
          at: 375,
          message:
            'At 375px the main element should still be the full width of the screen. A container has no maximum below 576px, so a width of 960px of your own gets the laptop measurement right and gives a phone a page that scrolls sideways.',
        },
        {
          type: 'layout',
          selector: '#panels',
          box: 'height',
          max: 110,
          at: 992,
          message:
            'At 992px the row should be about 80px tall, which is one line. A taller row means something else is sharing it: two sixes come to exactly twelve, so a third column — the heading, if it has ended up inside the row — pushes one of them onto a second line.',
        },
        {
          // The class names themselves. Geometry alone would accept a <style>
          // block in the HTML doing the same arithmetic by hand.
          type: 'dom',
          selector: 'main#site.container',
          count: 1,
          message:
            'The main element does not carry the container class. A width and a pair of auto margins of your own reach the same 960px at one window size, and the class is five maximum widths with the media queries already written.',
        },
        {
          type: 'dom',
          selector: '#panels.row',
          count: 1,
          message:
            'The panels div does not carry the row class. Writing the flex rules yourself reaches the same arrangement and misses the negative margin, which is the part that makes a column line up with the edge of the container.',
        },
        {
          type: 'dom',
          selector: '.row > section.col-6',
          count: 2,
          message:
            'The two sections do not both carry col-6 inside the row. Each cell needs it: the row says these are side by side and the col says this is one of them.',
        },
        {
          type: 'dom',
          selector: '.container .container, .row .row',
          count: 0,
          message:
            'There is a container inside a container, or a row inside a row. Each level of the nesting appears once: container, then row, then the columns.',
        },
        {
          type: 'dom',
          selector: '.container-fluid',
          count: 0,
          message:
            'Something on the page is a container-fluid. That is the full window width at every size, so it never produces the 960px this task measures.',
        },
        {
          type: 'dom',
          selector: '#panels > section',
          count: 2,
          message:
            'The two sections are no longer directly inside the panels div. Both stay where they are — a section is the right element for a block of a page, and only the class attributes change.',
        },
        {
          type: 'dom',
          selector: '#panels h2',
          count: 0,
          message:
            'The heading has ended up inside the row, where it becomes a column of its own and sits beside the panels. The row goes around the two sections only.',
        },
      ],
      hint: [
        'Three attributes, one per level of the nesting:',
        '',
        '```html',
        '<main id="site" class="container">',
        '  <h2>Open this weekend</h2>',
        '  <div id="panels" class="row">',
        '    <section id="plants" class="col-6">…</section>',
        '    <section id="tools" class="col-6">…</section>',
        '  </div>',
        '</main>',
        '```',
        '',
        'An element can carry an `id` and a `class` at the same time; the ids are there',
        'because the checks use them, and you should leave them alone.',
        '',
        'If nothing appears to change, look at the preview width. The pane is about 470',
        'pixels and a container has no maximum below 576 — press **992** above the preview',
        'and the gutter down each side appears.',
      ].join('\n'),
      solution: { html: T1({ site: 'container', panels: 'row', cell: 'col-6' }) },
    },

    // --- 2 -------------------------------------------------------------------
    {
      id: 'c2-ladder',
      type: 'task',
      title: 'Task 2 — One per line, then two, then three',
      prompt: [
        'Three programmes on a community radio schedule. Each one carries `col-6`, so each',
        'one is **half the row at every width** — two of them side by side on a phone at',
        '188 pixels each, and two of them side by side on a monitor at 480.',
        '',
        'Replace that with a three-rung ladder:',
        '',
        '1. the full row up to 767',
        '2. **half** the row from 768 up',
        '3. **a third** of the row from 992 up',
        '',
        'Three classes on each of the three cells, the same three on each, and the `col-6`',
        'goes — it is a flat rule where the task wants a rung.',
        '',
        'Graded at **375px**, where each programme should be the full **375** and the three',
        'should be stacked, and at **992px**, where each should be **320** and the row',
        'should be one line, about **80px** tall.',
        '',
        'Both widths can tell this time, and they fail for different reasons. At 375 a',
        'missing bottom rung leaves you with halves on a phone; at 992 a missing top rung',
        'leaves the cards at 480 and the row 160 tall, because the tablet layout never',
        'stops applying — it is simply overruled by anything more specific about the',
        'width.',
        '',
        'Step through 375, 768 and 992 with the switcher above the preview as you go.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: T2('col-6') },
      checks: [
        {
          // FIRST: the top rung, which is the one that goes missing. 320
          // against 480 against 936.
          type: 'layout',
          selector: '.show',
          box: 'width',
          approx: 320,
          tolerance: 4,
          every: true,
          at: 992,
          message:
            'At 992px each programme should be 320px, a third of the 960px row. At 480 the top rung is missing and the half-width layout is still what you see; at 936 there is no column class at all.',
        },
        {
          type: 'layout',
          selector: '#schedule',
          box: 'height',
          max: 110,
          at: 992,
          message:
            'At 992px all three programmes should be on one line, which makes the row about 80px tall. About 160 means two of them share the first line and the third is underneath, so the widths at this size come to more than twelve twelfths.',
        },
        {
          // ...and the bottom rung, which the starter fails.
          type: 'layout',
          selector: '.show',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the three programmes should be one above another. They are still side by side, which is what an unqualified column class does at every width — col-12 is the rung that says what a phone gets, and col-6 is a half on a phone as well as on a laptop.',
        },
        {
          type: 'layout',
          selector: '.show',
          box: 'width',
          min: 340,
          max: 380,
          every: true,
          at: 375,
          message:
            'At 375px each programme should be the full width of the screen. If they are about 188 they are still halves at this width, and if they are about 125 something is a third of a phone screen, which is a word per line.',
        },
        {
          type: 'dom',
          selector: '.show.col-12',
          count: 3,
          message:
            'The three cells do not all carry col-12. That is the bottom rung: with no breakpoint in it, it is in force at every width until something more specific takes over.',
        },
        {
          type: 'dom',
          selector: '.show.col-md-6',
          count: 3,
          message:
            'The three cells do not all carry col-md-6. The md is the infix and it means from 768 up, which is the middle rung — two across on a tablet.',
        },
        {
          type: 'dom',
          selector: '.show.col-lg-4',
          count: 3,
          message:
            'The three cells do not all carry col-lg-4. That is the laptop rung: three across from 992 up. If you reached for col-xl-4 instead, the layout changes at 1200 rather than 992 and a 992px window still shows two across.',
        },
        {
          // The guard that stops one infix standing in for the ladder: an
          // unqualified class anywhere is a flat rule rather than a rung.
          type: 'dom',
          selector: '.show.col-6, .show.col-4, .show.col-3, .show.col',
          count: 0,
          message:
            'One of the classes on a cell has no breakpoint in it. col-6 and col-4 apply from zero up, so they are a half and a third on a phone too — the infix is the whole difference between a rung and a flat rule, and a ladder needs one on every rung above the first.',
        },
        {
          type: 'dom',
          selector: '.show',
          count: 3,
          message:
            'There are no longer three programmes. Dropping one does make the others easier to fit on a line.',
        },
        {
          type: 'dom',
          selector: '#schedule.row > .show',
          count: 3,
          message:
            'The three cells are not all directly inside the row. A wrapper around some of them makes that wrapper the column, and the cells inside it stop being columns at all.',
        },
      ],
      hint: [
        'Three classes, on each of the three cells:',
        '',
        '```html',
        '<div class="show col-12 col-md-6 col-lg-4">',
        '```',
        '',
        'And no `col-6`. Read the list as a ladder from the left: the full row from 0, a',
        'half from 768, a third from 992. Each rung overrules the one before it because it',
        'is more specific about the width, and none of them switches off — at 1400 pixels',
        'all three are still applying and `col-lg-4` is simply the one that wins.',
        '',
        'If the 375 check passes and the 992 one does not, you have the bottom two rungs',
        'and no top one. If it is the other way round, something in the list still has no',
        'infix.',
      ].join('\n'),
      solution: { html: T2('col-12 col-md-6 col-lg-4') },
    },

    // --- 3 -------------------------------------------------------------------
    {
      id: 'c3-fix-twelve',
      type: 'task',
      title: 'Task 3 — Fix the bug: the sidebar that drops',
      prompt: [
        'A village hall notice board with a bookings panel beside it. On a **phone it is',
        'perfect** — both full width, one above the other. From **768 up** the bookings',
        'panel is supposed to sit beside the notices, and instead it is underneath them,',
        'the full width of nothing in particular.',
        '',
        'Nothing is missing. Every class is spelled correctly, both sections carry the',
        '`col-12` they should, and the `row` and the `container` are where they belong.',
        '',
        '**Add the two numbers up.**',
        '',
        'Three things that will not pass, and each one has a check:',
        '',
        '1. **Changing the notices.** `col-md-8` is right — the notices get two thirds',
        '2. **A second row.** One row holds both sections; putting the panel in a row of',
        '   its own gives it a line of its own, which is what it has now',
        '3. **Deleting the panel.** The bookings have to be on the page',
        '',
        'Graded at **992px**, where the notices should be **640px**, the panel **320px**,',
        'the two side by side, and the row about **84px** tall — one line. Also graded at',
        '**375px**, where both should still be the full width of the screen and stacked,',
        'which is the half that is already right.',
        '',
        'At 992 the panel is 400 wide and the row is 168 tall at the moment, which is the',
        'bug, measured.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: T3('col-md-5') },
      checks: [
        {
          // FIRST: the wrap itself, which is what the student can see. 84
          // against 168 is one line against two.
          type: 'layout',
          selector: '#board',
          box: 'height',
          max: 120,
          at: 992,
          message:
            'At 992px the row should be about 84px tall, which is one line. It is about 168, which is two: eight twelfths and five twelfths come to thirteen, that does not fit, and a row is a flex container with wrapping on — so the one that does not fit goes onto the next line at its full width. Nothing is squashed and nothing complains.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the two sections should be side by side. If one is below the other, the two numbers at this breakpoint come to more than twelve.',
        },
        {
          type: 'layout',
          selector: '#aside',
          box: 'width',
          approx: 320,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the bookings panel should be 320px, which is four twelfths of the 960px row. At 400 it is still five twelfths; at 240 it is three, which does fit and leaves a twelfth of the row empty — the pair has to come to exactly twelve.',
        },
        {
          type: 'layout',
          selector: '#notices',
          box: 'width',
          approx: 640,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the notices should still be 640px, which is eight twelfths. That half was correct in the starter: the fix is one number, and it is not this one.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the two sections should be one above the other. They were in the starter, from the col-12 on each — a 160-pixel bookings panel beside a 215-pixel notice board is not a layout anybody wants.',
        },
        {
          type: 'layout',
          selector: '#aside',
          box: 'width',
          min: 340,
          max: 380,
          at: 375,
          message:
            'At 375px the bookings panel should be the full width of the screen. If it is narrower, a class has lost its infix and the tablet split is applying on a phone too.',
        },
        {
          type: 'dom',
          selector: 'section#aside.col-md-4',
          count: 1,
          message:
            'The bookings panel does not carry col-md-4. Four twelfths is the third that pairs with the notices eight, and the md holds it back until 768 — where there is room for two columns at all.',
        },
        {
          type: 'dom',
          selector: 'section#aside.col-md-5',
          count: 0,
          message:
            'The bookings panel still carries col-md-5. Five twelfths beside eight twelfths is thirteen, which is the whole of this bug: it is one number too many, and it only shows above 768.',
        },
        {
          type: 'dom',
          selector: 'section#notices.col-md-8',
          count: 1,
          message:
            'The notices have lost their col-md-8. Narrowing them to col-md-7 also makes the pair fit, and it is the other half of the layout: two thirds for the notices is the decision this page already made.',
        },
        {
          type: 'dom',
          selector: '.row > section.col-12',
          count: 2,
          message:
            'Both sections should still carry col-12. It was in the starter and it is the rung that keeps them stacked on a phone, which is the part that was never broken.',
        },
        {
          type: 'dom',
          selector: '.row',
          count: 1,
          message:
            'There is more than one row on the page. A second row does put the panel on a line of its own, which is exactly what it is doing now — one row holds both sections, and the fix is a number rather than a wrapper.',
        },
        {
          type: 'dom',
          selector: '.row > section',
          count: 2,
          message:
            'There are no longer two sections inside the row. Deleting the bookings panel certainly stops it dropping onto its own line.',
        },
      ],
      hint: [
        'Write the two rungs out and add them up:',
        '',
        '```text',
        '            notices   bookings   total',
        '0 up          12         12      each takes a line of its own',
        '768 up         8          5      THIRTEEN',
        '```',
        '',
        'Twelve plus twelve is the bottom rung working as designed — that is why the phone',
        'layout stacks. Eight plus five is one twelfth too many, so the second column does',
        'not fit on the line and the row wraps it, silently.',
        '',
        '```html',
        '<section id="aside" class="col-12 col-md-4">',
        '```',
        '',
        'Eight and four. The twelve-twelfths rule applies once per breakpoint, which is the',
        'thing this bug is really about: a layout can be perfectly correct at 375 and wrong',
        'only from 768 up, and nothing in the file looks wrong at all.',
      ].join('\n'),
      solution: { html: T3('col-md-4') },
    },

    // --- 4 -------------------------------------------------------------------
    {
      id: 'c4-fix-visibility',
      type: 'task',
      title: 'Task 4 — Fix the bug: the navs are the wrong way round',
      prompt: [
        'A museum header with two navs: a compact one with a single Menu link, and a full',
        'one with three. Exactly one of them should ever be visible, and that part works.',
        '',
        'It is the wrong one. **On a phone you get the three links, and on a laptop you get',
        'the Menu link** — the page is precisely backwards.',
        '',
        'Every class on this page is spelled correctly and both of them do what they say.',
        'They are on the wrong elements. **Swap them over.**',
        '',
        'Two things that will not pass:',
        '',
        '1. **Deleting a nav.** That does leave one visible at every width, and it leaves',
        '   that width with the wrong one',
        '2. **`invisible`.** It is visibility: hidden, which keeps the element box and just',
        '   stops painting it — so the header would have a nav-shaped gap in it as well as',
        '   the nav that is showing',
        '',
        'Graded at **375px**, where the compact nav should have a box and the full one',
        'should have **none at all** — a width of zero — and at **992px**, where it is the',
        'other way round.',
        '',
        'That is how visibility is graded all through this module: by whether the element',
        'still takes up a line of the page, rather than by reading its `display`. An',
        'element hidden with `display: none` has no box, which is why the heading below it',
        'moves up to close the gap.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: T4('d-none d-md-block', 'd-md-none') },
      checks: [
        {
          // FIRST: the phone, where the bug is most visible. 0 against 351.
          type: 'layout',
          selector: '#large-nav',
          box: 'width',
          max: 0,
          at: 375,
          message:
            'At 375px the full nav should have no box at all, and it measures 351px wide — so a phone is being given the three links. The pair that hides something up to 767 and shows it from 768 is d-none plus d-md-block, and on this page it is on the other nav. If the detail says nothing matches, the nav has been deleted rather than hidden.',
        },
        {
          type: 'layout',
          selector: '#small-nav',
          box: 'width',
          min: 100,
          at: 375,
          message:
            'At 375px the compact nav should have a box of its own. If it has none, it is still carrying the d-none that belongs on the other nav — and a header with no navigation at all on a phone is worse than the bug you started with.',
        },
        {
          type: 'layout',
          selector: '#small-nav',
          box: 'width',
          max: 0,
          at: 992,
          message:
            'At 992px the compact nav still has a box 936px wide, so a laptop is being given the Menu link. d-md-none is what takes it away from 768 up, and it needs no partner class: below 768 a nav is visible anyway.',
        },
        {
          type: 'layout',
          selector: '#large-nav',
          box: 'width',
          min: 100,
          at: 992,
          message:
            'At 992px the full nav should have a box. If it has none, the d-none is applying at every width with nothing overriding it above 768, which is a long way of deleting the three links.',
        },
        {
          type: 'dom',
          selector: 'nav#small-nav.d-md-none',
          count: 1,
          message:
            'The compact nav does not carry d-md-none. Hiding it with a style block of your own reaches the same picture, and the class is the lesson — there is no CSS tab here for that reason.',
        },
        {
          type: 'dom',
          selector: 'nav#large-nav.d-none',
          count: 1,
          message:
            'The full nav does not carry d-none. That is the half of the pair a phone sees: it hides the three links from zero up, and the d-md-block hands them back at 768.',
        },
        {
          type: 'dom',
          selector: 'nav#large-nav.d-md-block',
          count: 1,
          message:
            'The full nav does not carry d-md-block. Without it the d-none applies for ever and the three links are never seen at any width.',
        },
        {
          // The bug itself, named as a state the page must not be left in.
          type: 'dom',
          selector: '#small-nav.d-none, #large-nav.d-md-none',
          count: 0,
          message:
            'The two navs still have each other\'s classes. d-none hides from zero up and d-md-none hides from 768 up, so this way round a phone gets the full nav and a laptop gets the compact one, which is the bug rather than the fix.',
        },
        {
          type: 'dom',
          selector: '.invisible',
          count: 0,
          message:
            'Something carries the invisible class. visibility: hidden keeps the element box and stops painting it, so the header ends up with a nav-shaped gap in it at both widths, as well as the nav that is showing.',
        },
        {
          type: 'dom',
          selector: 'nav',
          count: 2,
          message:
            'There are no longer two navs. Deleting one does leave exactly one visible at every width, and it leaves one of the two widths with the wrong nav.',
        },
        {
          type: 'dom',
          selector: '#large-nav a',
          count: 3,
          message:
            'The full nav no longer has its three links. Both navs keep their contents — only the two class attributes change.',
        },
      ],
      hint: [
        'Take each class list off and put it on the other nav:',
        '',
        '```html',
        '<nav id="small-nav" class="d-md-none">',
        '<nav id="large-nav" class="d-none d-md-block">',
        '```',
        '',
        'The asymmetry is the part worth understanding rather than memorising, and it is',
        'what makes the swap easy to get wrong. A `<nav>` is visible by default, so "hidden',
        'from 768 up" needs nothing underneath it — `d-md-none` is complete on its own.',
        '"Hidden up to 767" has to actually hide it first, which is `d-none`, and then hand',
        'it back, which is `d-md-block`.',
        '',
        'So the one-class list belongs on the nav a phone should keep, and the two-class',
        'list belongs on the nav a phone should not see.',
      ].join('\n'),
      solution: { html: T4('d-md-none', 'd-none d-md-block') },
    },

    // --- 5 -------------------------------------------------------------------
    {
      id: 'c5-toolbar',
      type: 'task',
      title: 'Task 5 — A toolbar that is a column on a phone',
      prompt: [
        'A bakery order toolbar with three things in it: a heading, an order cut-off, and',
        'a link to the form. They are stacked, because a heading, a span and a nav inside',
        'a plain div are three lines.',
        '',
        'On a phone, stacked is right. From **768 up** they should share one line, pushed',
        'to opposite ends and lined up through their middles.',
        '',
        'Four classes on the `#bar` div, and no breakpoint on two of them:',
        '',
        '1. make it a flex container',
        '2. a **column** up to 767, and a **row** from 768 up — two classes, which is the',
        '   ladder from Section 4',
        '3. push the children to opposite ends',
        '4. line them up through their middles',
        '',
        'Graded at **375px**, where the three should still be one above another, and at',
        '**992px**, where they should be side by side, the toolbar should be about **44px**',
        'tall rather than the 92 it is now, and the computed `justify-content` and',
        '`align-items` should be the values those two classes set.',
        '',
        'The 375 check is the one that catches the common half-answer. A bare `d-flex`',
        'puts the three children in a row at **every** width, including a 375-pixel phone',
        'where the cut-off line ends up 144 pixels wide — so the stacked half of the ladder',
        'is a class of its own and not a default.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: T5('') },
      checks: [
        {
          // FIRST: the row at laptop width, which is what the task is for.
          type: 'layout',
          selector: '#bar > *',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the heading, the cut-off and the link are still one above another. A heading, a span and a nav are laid out as blocks until something makes their parent a flex container — and a row class will not do it either, because a row gives every child a width of 100 percent and the three wrap onto separate lines.',
        },
        {
          // The same thing measured, so "a row" is not just an overlap: three
          // stacked children are 92 tall and one line is 44.
          type: 'layout',
          selector: '#bar',
          box: 'height',
          max: 60,
          at: 992,
          message:
            'At 992px the toolbar should be about 44px tall, which is one line. At 92 the three children are still taking a line each.',
        },
        {
          type: 'style',
          selector: '#bar',
          prop: 'justify-content',
          value: 'space-between',
          at: 992,
          message:
            'The toolbar is not set to space-between. Bootstrap drops the prefix in the class name and the property keeps it: justify-content-between sets justify-content: space-between, which puts all the leftover space between the children rather than around them.',
        },
        {
          type: 'style',
          selector: '#bar',
          prop: 'align-items',
          value: 'center',
          at: 992,
          message:
            'The toolbar is not set to align-items: center. Without it the default is stretch, and the cut-off line and the link sit flush with the top of the heading rather than lined up with its middle.',
        },
        {
          // ...and the phone, which is the half a bare d-flex gets wrong.
          type: 'layout',
          selector: '#bar > *',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the three children should be one above another. They are side by side, which is what a d-flex with no direction class does at every width — flex-column is the rung a phone sees, and flex-md-row is what takes over at 768.',
        },
        {
          type: 'layout',
          selector: '#bar',
          box: 'width',
          approx: 936,
          tolerance: 8,
          at: 992,
          message:
            'At 992px the toolbar should be 936px wide, which is the 960px container less its gutter down each side. If it is 960 the container class has gone from the main element; if it is much narrower the toolbar has a width of its own.',
        },
        {
          type: 'dom',
          selector: '#bar.d-flex',
          count: 1,
          message:
            'The toolbar does not carry d-flex. Writing display: flex yourself reaches the same layout, and the class is what this task is about — which is why there is no CSS tab on it.',
        },
        {
          type: 'dom',
          selector: '#bar.flex-column',
          count: 1,
          message:
            'The toolbar does not carry flex-column. That is the rung a phone sees: with no infix in it, it applies from zero up until something more specific about the width takes over.',
        },
        {
          type: 'dom',
          selector: '#bar.flex-md-row',
          count: 1,
          message:
            'The toolbar does not carry flex-md-row. Without it the toolbar is a column at every width, including a monitor — which is a real layout and not this one.',
        },
        {
          type: 'dom',
          selector: '#bar.justify-content-between',
          count: 1,
          message:
            'The toolbar does not carry justify-content-between.',
        },
        {
          type: 'dom',
          selector: '#bar.align-items-center',
          count: 1,
          message:
            'The toolbar does not carry align-items-center.',
        },
        {
          // The ladder upside down, and the alignment that looks close.
          type: 'dom',
          selector: '#bar.flex-row, #bar.flex-md-column, #bar.justify-content-center',
          count: 0,
          message:
            'The toolbar carries flex-row, flex-md-column or justify-content-center. The first two are the ladder the wrong way up — flex-row with no infix is a row on a phone, and flex-md-column makes the laptop the stacked one. The third bunches the three children together in the middle instead of pushing them apart.',
        },
        {
          type: 'dom',
          selector: '#bar > *',
          count: 3,
          message:
            'The toolbar no longer has its three children. The heading, the cut-off and the link all stay, and only the class attribute on the div changes.',
        },
        {
          type: 'dom',
          selector: 'main.container',
          count: 1,
          message:
            'The main element has lost its container class. It was correct in the starter: without it the toolbar runs to both edges of the window instead of lining up with the rest of the page.',
        },
      ],
      hint: [
        'Four classes on the one div:',
        '',
        '```html',
        '<div id="bar" class="d-flex flex-column flex-md-row justify-content-between align-items-center">',
        '```',
        '',
        'Read them as the four decisions they are: be a flex container, run as a column',
        'until 768 and a row after it, put the leftover space between the children, and',
        'centre them across the other axis.',
        '',
        'If the three are side by side at both widths you have `d-flex` and no',
        '`flex-column`. If they are stacked at both, you have `flex-column` and no',
        '`flex-md-row`. If they are at opposite ends but the link sits high, the',
        '`align-items-center` is missing — `stretch` is the default, and a nav has nothing',
        'to stretch to.',
      ].join('\n'),
      solution: {
        html: T5('d-flex flex-column flex-md-row justify-content-between align-items-center'),
      },
    },

    // --- 6 -------------------------------------------------------------------
    {
      id: 'c6-four-rungs',
      type: 'task',
      title: 'Task 6 — All four breakpoints at once',
      prompt: [
        'Last one, and it is the only task in the course graded at **four** widths. Four',
        'shelves in a bookshop, all full width because `col-12` is all they carry.',
        '',
        'Build the whole ladder, one rung per breakpoint:',
        '',
        '| From | Each shelf should be | Which is |',
        '| --- | --- | --- |',
        '| 0 | the full row | `col-12`, already there |',
        '| **576** | **a half** | two across |',
        '| **768** | **a third** | three across |',
        '| **992** | **a quarter** | four across |',
        '',
        'Four classes on each of the four cells, and the same four on each. The infixes',
        'are `sm`, `md` and `lg` — 576, 768 and 992, in that order.',
        '',
        'Graded at **576px**, **768px**, **992px** and **1200px**, which are the four',
        'Bootstrap breakpoints. Every one is a min-width, so each number is the first',
        'pixel at which its rung applies:',
        '',
        '| Width | Container | Each shelf | The row |',
        '| --- | --- | --- | --- |',
        '| **576px** | 540 | **270** | two lines |',
        '| **768px** | 720 | **240** | two lines |',
        '| **992px** | 960 | **240** | **one line** |',
        '| **1200px** | 1140 | **285** | one line |',
        '',
        'Read the middle two rows carefully, because they are the interesting part of this',
        'task: **240 pixels at 768 and 240 pixels at 992 are two different layouts.** Three',
        'shelves across in a 720-pixel container is 240 each with the fourth wrapping;',
        'four across in a 960-pixel one is 240 each with nothing wrapping. The widths',
        'cannot tell those apart and the **height of the row** can — about 157 at 768,',
        'about 80 at 992 — so that is what the two checks measure.',
        '',
        'The width switcher above the preview has all four of these as presets. Use it.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: T6('col-12') },
      checks: [
        {
          // FIRST: the top rung, measured where it is the only thing that can
          // produce one line of four.
          type: 'layout',
          selector: '#shelves',
          box: 'height',
          max: 110,
          at: 992,
          message:
            'At 992px all four shelves should be on one line, which makes the row about 80px tall. A taller row means fewer than four fit: the top rung of the ladder is a quarter, and three twelfths is what makes four of them come to exactly twelve.',
        },
        {
          type: 'layout',
          selector: '.genre',
          box: 'width',
          approx: 240,
          tolerance: 4,
          every: true,
          at: 992,
          message:
            'At 992px each shelf should be 240px, a quarter of the 960px row. At 320 the lg rung is missing and the md one is still what you see; at 480 both the md and the lg rungs are missing; at 960 there is no column class but col-12.',
        },
        {
          // The md rung, which is the one the 992 width cannot see.
          type: 'layout',
          selector: '.genre',
          box: 'width',
          approx: 240,
          tolerance: 4,
          every: true,
          at: 768,
          message:
            'At 768px each shelf should be 240px, a third of the 720px container. At 360 the md rung is missing and the sm one is still applying; at 720 neither of them is there.',
        },
        {
          type: 'layout',
          selector: '#shelves',
          box: 'height',
          min: 120,
          at: 768,
          message:
            'At 768px the row should be about 157px tall, which is two lines: three shelves across and the fourth underneath. If it is about 80 then either the md rung is a quarter rather than a third — the quarter belongs at 992 — or there are no longer four shelves to wrap.',
        },
        {
          // The sm rung, which only the 576 frame can see.
          type: 'layout',
          selector: '.genre',
          box: 'width',
          approx: 270,
          tolerance: 4,
          every: true,
          at: 576,
          message:
            'At 576px each shelf should be 270px, which is half of the 540px container. At 540 the sm rung is missing and the phone layout is still running; at 180 the md rung has been written with an sm infix, so a large phone is getting three columns. A width in pixels of your own measures the same at all four of these widths, and this is the one that catches it.',
        },
        {
          // ...and the top of the ladder, where nothing new applies: 285 proves
          // the quarter is still a fraction rather than a number of pixels.
          type: 'layout',
          selector: '.genre',
          box: 'width',
          approx: 285,
          tolerance: 4,
          every: true,
          at: 1200,
          message:
            'At 1200px each shelf should be 285px, which is a quarter of the 1140px container. Nothing new applies at 1200 — the lg rung is still the most specific one — so a shelf stuck at 240 here has been given a width in pixels rather than a fraction of its row.',
        },
        {
          type: 'dom',
          selector: '.genre.col-12',
          count: 4,
          message:
            'The four shelves do not all still carry col-12. It was correct in the starter and it is the rung that says what a phone does: one shelf per line, from zero up.',
        },
        {
          type: 'dom',
          selector: '.genre.col-sm-6',
          count: 4,
          message:
            'The four shelves do not all carry col-sm-6. That is the 576 rung — two across from a large phone up, which is the one width in this task that nothing else can grade.',
        },
        {
          type: 'dom',
          selector: '.genre.col-md-4',
          count: 4,
          message:
            'The four shelves do not all carry col-md-4. That is the 768 rung: three across from a tablet up.',
        },
        {
          type: 'dom',
          selector: '.genre.col-lg-3',
          count: 4,
          message:
            'The four shelves do not all carry col-lg-3. That is the 992 rung: four across, which is three twelfths each.',
        },
        {
          type: 'dom',
          selector: '.genre.col-6, .genre.col-4, .genre.col-3, .genre.col',
          count: 0,
          message:
            'One of the new classes has no breakpoint in it. A class with no infix applies from zero up, so a col-3 is a quarter on a 375-pixel phone — four columns of 94 pixels, which is not a column at all.',
        },
        {
          type: 'dom',
          selector: '.genre.col-xl-3, .genre.col-xxl-3, .genre.col-sm-4, .genre.col-md-6',
          count: 0,
          message:
            'One rung is attached to the wrong breakpoint. The ladder runs sm, md, lg for 576, 768 and 992 — an xl rung changes the layout at 1200 instead of 992, and swapping the sm and md numbers gives a large phone three columns and a tablet two.',
        },
        {
          type: 'dom',
          selector: '.genre',
          count: 4,
          message:
            'There are no longer four shelves. Four is what makes this ladder worth writing: it is the number that divides evenly at two of the four rungs and wraps at the other two.',
        },
        {
          type: 'dom',
          selector: '#shelves.row > .genre',
          count: 4,
          message:
            'The four shelves are not all directly inside the row. A wrapper around some of them makes that wrapper the column, and the shelves inside it stop being columns at all.',
        },
      ],
      hint: [
        'Four classes, on each of the four cells:',
        '',
        '```html',
        '<div class="genre col-12 col-sm-6 col-md-4 col-lg-3">',
        '```',
        '',
        'Twelve twelfths, then six, then four, then three — and each number is twelve',
        'divided by how many you want across. Written in that order the list reads as the',
        'ladder it is, narrow to wide.',
        '',
        'The four numbers to have straight: **576 is sm, 768 is md, 992 is lg, 1200 is xl.**',
        'There is no rung for 1200 in this task, which is the point of grading there — the',
        '`lg` rung is still the most specific one that applies at 1200, so the shelves go',
        'from 240 to 285 without any class changing, because a column class is a fraction',
        'of its row rather than a size.',
      ].join('\n'),
      solution: { html: T6('col-12 col-sm-6 col-md-4 col-lg-3') },
    },
  ],
};

export default wd4Challenge;
