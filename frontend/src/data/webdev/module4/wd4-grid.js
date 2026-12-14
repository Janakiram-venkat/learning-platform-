// Module 4, Section 2 — Rows and Twelve Columns.
//
// Authoring notes for whoever edits this next:
//  - WHAT THIS SECTION MAY NOT DO. Module 2 Section 5 taught flexbox and
//    Module 3 Section 6 taught CSS Grid, both graded. So `row` is introduced as
//    "a flex row that wraps, which you can already write" in ONE sentence, and
//    then the section is about the twelve columns — which is the part that is
//    genuinely Bootstrap's and not a restatement. No example, starter or
//    solution in this file writes `display: flex` or `display: grid`.
//  - NO BREAKPOINT CLASSES HERE. `col-md-6` is Section 3. Everything in this
//    file is side by side at EVERY width, including a 375px phone where a third
//    of the screen is 122 pixels — which is a real problem and is named as one
//    on page 3 and page 12, pointing at Section 3 as the fix. Teaching the
//    unqualified columns first is deliberate: `col-md-6` makes no sense until
//    `col-6` does.
//  - EVERY NUMBER MEASURED, in the real frame, with the fixtures this file
//    actually ships (a container, a row, and cells holding an h3 and a p):
//      three .col ............... 320 each at 992; 122.6 each at 375. One row,
//                                 80px tall at 992.
//      col-8 + col-4 ............ 640 + 320 at 992; 250 + 125 at 375.
//      col-3 x4 ................. 240 at 992, 93.75 at 375, one row.
//      col-6 x3 ................. 480 at 992, and the row is 80 tall because
//                                 the third one wrapped to a second line.
//      col-4 x6 ................. 320 at 992 and the row is 160 tall — two
//                                 lines of three. 125 at 375.
//      col-6 + col + col ........ 480 + 240 + 240 at 992, one row.
//      the same cells with NO col class
//                               . full width and stacked: 936 at 992, 351 at
//                                 375.
//      the same cells with no ROW around them
//                               . col-4 becomes 312 rather than 320, and they
//                                 stack: 464px of height instead of 160.
//      a .row with no container around it
//                               . 1016 wide inside a 992px window — the
//                                 negative margin with no padding to cancel it,
//                                 which is page 6's whole subject.
//      d-flex in place of row ... 312 at 992 rather than 320, because there is
//                                 no negative margin. This is why every width
//                                 check here is an approx rather than a floor:
//                                 8 pixels is the difference between the right
//                                 answer and a plausible wrong one.
//  - WHY 375 WIDTHS ARE RANGES WHERE .col IS INVOLVED. An equal-width `.col` has
//    a flex-basis of 0, so its width is decided by what is left over — and at
//    375 the longest word in the cell can hold it open. Measured 122.6 with the
//    titles this file ships and 125 with short ones, so a tight approx would be
//    grading the font. `col-4` is a straight 33.333% and is exact at both
//    widths; equal-width `.col` gets a range at 375 and an exact approx at 992,
//    where there is plenty of room.
//  - NO CSS TAB, NO cssRule. Same as every task in this module: the answer is a
//    class name, every task carries `dom` checks on the class names themselves,
//    and the geometry proves they worked.

const FILMS = ['The Third Man', 'Rear Window', 'Brief Encounter', 'The Red Shoes', 'Kind Hearts', 'Whisky Galore'];
const TIMES = ['Friday, 8pm', 'Saturday, 7pm', 'Sunday, 3pm', 'Monday, 8pm', 'Tuesday, 8pm', 'Wednesday, 7pm'];

/** One film cell, with whatever classes the page is teaching. */
const film = (i, cls) => [
  `    <div class="${cls}">`,
  `      <h3>${FILMS[i]}</h3>`,
  `      <p>${TIMES[i]}</p>`,
  '    </div>',
].join('\n');

/**
 * The listing page: a container, a heading, and n film cells in a wrapper.
 *
 * @param {number} n        How many films.
 * @param {string} cellCls  The class on each cell.
 * @param {string|null} rowCls The class on the wrapper, or null for none.
 */
const listing = (n, cellCls, rowCls) => [
  '<main class="container">',
  '  <h2>This week</h2>',
  `  <div id="films"${rowCls ? ` class="${rowCls}"` : ''}>`,
  ...Array.from({ length: n }, (_, i) => film(i, cellCls)),
  '  </div>',
  '</main>',
].join('\n');

/** Page 7: the cells are columns, and there is no row anywhere. */
const NO_ROW = [
  '<main class="container">',
  '  <h2>This week</h2>',
  ...Array.from({ length: 3 }, (_, i) => film(i, 'film col')),
  '</main>',
].join('\n');

const NO_ROW_FIXED = [
  '<main class="container">',
  '  <h2>This week</h2>',
  '  <div class="row">',
  ...Array.from({ length: 3 }, (_, i) => film(i, 'film col')),
  '  </div>',
  '</main>',
].join('\n');

/** Pages 4: a wide listing and a narrow column of extras. */
const SIDEBAR = (listCls, sideCls) => [
  '<main class="container">',
  '  <h2>This week</h2>',
  '  <div class="row">',
  `    <section id="listing"${listCls ? ` class="${listCls}"` : ''}>`,
  '      <h3>Four films</h3>',
  '      <p>One screen, four nights, and a projector older than the car park.</p>',
  '    </section>',
  `    <section id="extras"${sideCls ? ` class="${sideCls}"` : ''}>`,
  '      <h3>Also on</h3>',
  '      <p>Saturday matinee for members.</p>',
  '    </section>',
  '  </div>',
  '</main>',
].join('\n');

/** Page 11: one film is the feature and gets half the row. */
const FEATURE = (featureCls) => [
  '<main class="container">',
  '  <h2>This week</h2>',
  '  <div id="films" class="row">',
  film(0, `film feature ${featureCls}`),
  film(1, 'film col'),
  film(2, 'film col'),
  '  </div>',
  '</main>',
].join('\n');

const section = {
  id: 'wd4-grid',
  title: 'Rows and Twelve Columns',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-row-and-col',
      type: 'content',
      title: 'row, and col',
      blocks: [
        {
          type: 'text',
          md: [
            'Two class names, and between them they are most of why anybody uses',
            'Bootstrap.',
            '',
            '```html',
            '<div class="container">',
            '  <div class="row">',
            '    <div class="col">One</div>',
            '    <div class="col">Two</div>',
            '    <div class="col">Three</div>',
            '  </div>',
            '</div>',
            '```',
            '',
            'Three things side by side, equally wide, with a gap between them. Here is what',
            'each class is, in terms you already have:',
            '',
            '- **`row` is a flex container that wraps.** `display: flex` and',
            '  `flex-wrap: wrap`, which is Module 2 Section 5 and Module 3 Section 5, plus',
            '  one more declaration that page 6 is about.',
            '- **`col` is a flex item with a basis of zero that grows.** `flex: 1 0 0%`,',
            '  which is the Module 3 Section 5 shorthand. A basis of zero and a grow of one',
            '  is exactly "divide the space equally", however many of them there are.',
            '',
            'So nothing new is happening. What is new is that **you do not write it, and you',
            'do not count anything** — four `col` divs are quarters, five are fifths, and',
            'adding one does not change any other class in the file.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**The nesting is not optional, and it is the first thing to get right:**',
            '',
            '```',
            'container  →  row  →  col  →  your content',
            '```',
            '',
            'Each of those expects to be directly inside the one before it:',
            '',
            '- a **`col` outside a `row`** is a flex item with no flex container, so it is',
            '  just a block: full width, stacked, and the gutters wrong. Measured, the cells',
            '  on this page go from 320 pixels wide and side by side to 312 and stacked.',
            '  That is page 7\'s bug.',
            '- a **`row` outside a container** overflows. Measured at a 992px window, the',
            '  row comes out **1016 pixels wide** and the page scrolls sideways. That is',
            '  page 6.',
            '',
            'And the content goes inside the `col`, never on it. A `col` is a cell; whatever',
            'is in it — a heading, a paragraph, a card, another whole row — is your business',
            'and Bootstrap does not touch it.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Three equal columns',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: listing(3, 'film col border', 'row'),
          },
          caption:
            'Press 992 above the preview: three cells of 320 pixels with a gutter between them, and there is no stylesheet in this file at all. Add a fourth film cell with the same classes and they become quarters of 240 — no other class in the file changes, which is the thing worth noticing. Then take the row class off the wrapper and press Run: the cells stack, because a col with no row around it is a flex item with no flex container.',
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-row-task',
      type: 'task',
      title: 'Put the films in a row',
      required: true,
      prompt: [
        'Three films, stacked down the page. Put them side by side.',
        '',
        '1. Add `class="row"` to the `#films` wrapper',
        '2. Add `col` to each of the three film cells, keeping the `film` class they',
        '   already have',
        '',
        'The `<h2>` stays outside the row — a heading is not a column.',
        '',
        'Graded at **992px**, where the three cells should be **320px** each, and at',
        '**375px**, where they should be a third of the screen rather than the full width',
        'of it. They are side by side at both: an unqualified `col` has no breakpoint in',
        'it, which is the problem Section 3 solves.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: listing(3, 'film', null) },
      checks: [
        {
          // 320 is 960 divided three ways, and it is the number that separates
          // a real row from d-flex (312) and from no row at all (936).
          type: 'layout',
          selector: '.film',
          box: 'width',
          approx: 320,
          tolerance: 4,
          every: true,
          at: 992,
          message:
            'At 992px each film cell should be 320px wide, which is the 960px row divided three ways. At 936 they are still full width, and at 312 they are in something that is not a row — only a row has the negative margin that lets a column reach the container edge.',
        },
        {
          type: 'layout',
          selector: '.film',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the three cells are still stacked one above another. A col is a flex item, and a flex item needs a flex container around it — which is what the row class is.',
        },
        {
          // A range, not an approx: an equal-width col has a flex-basis of 0,
          // so at 375 the longest word in a cell can hold it open. Measured
          // 122.6 with these titles and 125 with short ones.
          type: 'layout',
          selector: '.film',
          box: 'width',
          min: 90,
          max: 170,
          every: true,
          at: 375,
          message:
            'At 375px each cell should be about a third of the screen, which is roughly 123 pixels. If they are 351 they are still full width; if one of them is much wider than the others, it has a width of its own rather than a col class.',
        },
        {
          type: 'dom',
          selector: '#films.row',
          count: 1,
          message:
            'The films wrapper does not carry the row class. Writing the flex rules yourself reaches the same arrangement and misses the negative margin, which is the part that makes a column line up with the edge of the container.',
        },
        {
          type: 'dom',
          selector: '.film.col',
          count: 3,
          message:
            'The three film cells do not all carry the col class. Each cell needs it: the row says "these are side by side" and the col says "this is one of them".',
        },
        {
          type: 'dom',
          selector: '.film',
          count: 3,
          message:
            'There are no longer three film cells. Three columns of a twelve-column grid is three cells, and removing one does make the other two wider.',
        },
        {
          type: 'dom',
          selector: '#films h2',
          count: 0,
          message:
            'The heading has ended up inside the row, where it becomes a column of its own and sits beside the films. The row goes around the cells only.',
        },
        {
          type: 'dom',
          selector: '.row .row',
          count: 0,
          message:
            'There is a row inside a row. One row holds all three columns — a row per cell gives each one a line to itself, which is the stacked layout you started with.',
        },
      ],
      hint: [
        'Two edits:',
        '',
        '```html',
        '<div id="films" class="row">',
        '  <div class="film col">',
        '```',
        '',
        '...and the same `col` on the other two cells.',
        '',
        'The `film` class stays. An element can carry as many class names as it likes,',
        'separated by spaces, and they do not interfere with each other — `film` is yours',
        'and `col` is Bootstrap\'s.',
        '',
        'If nothing changes, check the preview width: the pane is about 470 pixels wide',
        'and three columns in it are 150 pixels each, which is easy to miss. Press **992**',
        'above the preview.',
      ].join('\n'),
      solution: { html: listing(3, 'film col', 'row') },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-twelve',
      type: 'content',
      title: 'Twelve columns, and the arithmetic',
      blocks: [
        {
          type: 'text',
          md: [
            'Equal columns only get you so far. Most layouts are not equal: a listing with a',
            'narrow column of extras beside it, a form with a label and a field, a photo',
            'with a caption down the side.',
            '',
            '**So a row is twelve units wide, and you say how many each column takes.**',
            '',
            '```html',
            '<div class="row">',
            '  <div class="col-8">The listing</div>',
            '  <div class="col-4">The extras</div>',
            '</div>',
            '```',
            '',
            'Eight twelfths and four twelfths. The number after the dash is a count of',
            'twelve, not a pixel width and not a percentage — and the rule that follows from',
            'it is the only thing to memorise in this section:',
            '',
            '**The numbers in one row should add up to twelve.**',
            '',
            'Twelve because it divides well: halves, thirds, quarters and sixths are all',
            'whole numbers of twelfths, which ten would not give you.',
            '',
            '| You want | The classes | Measured at 992 |',
            '| --- | --- | --- |',
            '| two halves | `col-6` + `col-6` | 480 + 480 |',
            '| three thirds | `col-4` three times | 320 each |',
            '| four quarters | `col-3` four times | 240 each |',
            '| two thirds and a third | `col-8` + `col-4` | 640 + 320 |',
            '| a sidebar | `col-9` + `col-3` | 720 + 240 |',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`col-6` and `col` are not the same thing, and the difference matters.**',
            '',
            '- `col-6` is **half, always.** Bootstrap sets `width: 50%` on it.',
            '- `col` is **a share of whatever is left.** Bootstrap sets `flex: 1 0 0%` on',
            '  it, so it does not know or care how many siblings it has until the browser',
            '  lays the row out.',
            '',
            'Which is why they combine usefully: `col-6` next to two plain `col` divs gives',
            'you 480, 240 and 240 at a 992px window — the sized one takes its half and the',
            'two flexible ones divide the rest. That is page 11.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**Everything in this section is side by side at every width, and that includes',
            'a phone.**',
            '',
            '`col-4` is a third of the row at 375 pixels just as it is at 1400. Measured, a',
            'third of a 375px screen is **125 pixels** — which is not a column, it is a',
            'word per line.',
            '',
            'That is not a flaw in the grid; it is this section being deliberately',
            'incomplete. The real spelling is `col-12 col-md-4` — full width on a phone,',
            'a third from 768 up — and it is the whole of Section 3. `col-4` has to make',
            'sense before `col-md-4` can.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same row, five ways',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <!-- Change the numbers and press Run. They should total twelve. -->',
              '  <div class="row">',
              '    <div class="col-8 border"><p>col-8 — 640px at 992</p></div>',
              '    <div class="col-4 border"><p>col-4 — 320px</p></div>',
              '  </div>',
              '',
              '  <div class="row">',
              '    <div class="col-3 border"><p>col-3</p></div>',
              '    <div class="col-3 border"><p>col-3</p></div>',
              '    <div class="col-3 border"><p>col-3</p></div>',
              '    <div class="col-3 border"><p>col-3</p></div>',
              '  </div>',
              '',
              '  <div class="row">',
              '    <div class="col-6 border"><p>col-6</p></div>',
              '    <div class="col border"><p>col — takes what is left</p></div>',
              '    <div class="col border"><p>col</p></div>',
              '  </div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Three rows, at 992. The first is 640 and 320; the second is four 240s; the third is 480 and then two 240s, because a plain col divides whatever the sized one left behind. Change the 8 and the 4 in the first row to 9 and 3 and press Run — 720 and 240. Then try 8 and 6, which comes to fourteen, and watch the second one drop onto a line of its own.',
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-sidebar-task',
      type: 'task',
      title: 'A listing and a column of extras',
      required: true,
      prompt: [
        'Two sections inside a row, both full width because neither has a column class',
        'yet.',
        '',
        'Make the listing **two thirds** of the row and the extras **one third**, using',
        'the twelve-column numbers.',
        '',
        'The two numbers should add up to twelve. Nothing else changes — leave the row,',
        'the container and the headings alone.',
        '',
        'Graded at **992px**, where the listing should be **640px** and the extras',
        '**320px**, and at **375px**, where they should be **250px** and **125px** — the',
        'same two thirds and one third of a much smaller row, which is exactly the problem',
        'Section 3 is about.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: SIDEBAR(null, null) },
      checks: [
        {
          type: 'layout',
          selector: '#listing',
          box: 'width',
          approx: 640,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the listing should be 640px wide, which is eight twelfths of the 960px row. At 960 it has no column class yet; at 480 it is a col-6, which is a half rather than two thirds.',
        },
        {
          type: 'layout',
          selector: '#extras',
          box: 'width',
          approx: 320,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the extras should be 320px wide, which is four twelfths of the 960px row. Eight and four come to twelve, and the pair of numbers has to agree — a col-8 beside a col-6 comes to fourteen and the second one drops to a line of its own.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the two sections are still one above the other. Each needs a column class of its own: a row child with no col class is full width, which is why they stack.',
        },
        {
          type: 'layout',
          selector: '#listing',
          box: 'width',
          approx: 250,
          tolerance: 8,
          at: 375,
          message:
            'At 375px the listing should be 250px, which is two thirds of the screen. A width of 640px gets the laptop right and runs off the side of a phone — a column class is a fraction, never a number of pixels.',
        },
        {
          type: 'dom',
          selector: 'section#listing.col-8',
          count: 1,
          message:
            'The listing does not carry the col-8 class. Setting a width of 66 percent yourself reaches the same measurement and leaves out the padding that lines a column up with its neighbours.',
        },
        {
          type: 'dom',
          selector: 'section#extras.col-4',
          count: 1,
          message:
            'The extras section does not carry the col-4 class.',
        },
        {
          type: 'dom',
          selector: '.row > section',
          count: 2,
          message:
            'There are no longer two sections directly inside the row. Both stay, and both stay where they are — a section is the right element for a block of a page, and only the class attribute changes.',
        },
        {
          type: 'dom',
          selector: '.row .row',
          count: 0,
          message:
            'There is a row inside a row. Two columns in one row is the whole layout here, and a second row puts the extras on a line of their own.',
        },
      ],
      hint: [
        'Two class attributes:',
        '',
        '```html',
        '<section id="listing" class="col-8">',
        '<section id="extras" class="col-4">',
        '```',
        '',
        'Eight twelfths and four twelfths, which is two thirds and one third. The check',
        'on the pair is really a check on the arithmetic: `col-8` and `col-3` would leave',
        'a twelfth of the row empty, and `col-8` and `col-6` come to fourteen, which does',
        'not fit, so the second one wraps onto its own line.',
        '',
        'If you cannot see the difference, press **992** above the preview. In the',
        '470-pixel pane two thirds is 310 pixels and looks much like anything else.',
      ].join('\n'),
      solution: { html: SIDEBAR('col-8', 'col-4') },
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-grid',
      type: 'quiz',
      title: 'Check-in: rows and columns',
      required: true,
      questions: [
        {
          q: 'What does `col-4` mean?',
          options: [
            'Four pixels wide.',
            'Four twelfths of the row it is in.',
            'The fourth column.',
            'Four columns side by side.',
          ],
          answerIndex: 1,
          explanation:
            'The number is a count of twelve, so `col-4` is a third of the row — 320 pixels inside a 960px row, and 125 inside a 375px one. It is a fraction rather than a size, which is what makes the same class work at every window width. Twelve is the total because halves, thirds, quarters and sixths are all whole numbers of twelfths.',
        },
        {
          q: 'A row contains a `col-8` and a `col-6`. What happens?',
          options: [
            'They share the row, 8 to 6.',
            'The col-6 drops onto a line of its own, because the two come to fourteen.',
            'The col-6 is shrunk to fit.',
            'Bootstrap reports an error.',
          ],
          answerIndex: 1,
          explanation:
            'Eight twelfths and six twelfths come to fourteen twelfths, which does not fit — and a row is a flex container with wrapping on, so the one that does not fit goes onto the next line at its full six twelfths. Nothing is shrunk and nothing complains, which is why "the numbers add up to twelve" is the rule worth holding on to.',
        },
        {
          q: 'What is the difference between `col` and `col-6`?',
          options: [
            'None — `col` is shorthand for `col-6`.',
            '`col-6` is always half the row; `col` takes an equal share of whatever is left.',
            '`col` only works on phones.',
            '`col-6` only works inside a container-fluid.',
          ],
          answerIndex: 1,
          explanation:
            '`col-6` sets a width of 50 percent, so it is a half however many siblings it has. `col` sets flex: 1 0 0%, so three of them are thirds and four are quarters, and adding one changes no other class in the file. They combine: a col-6 beside two plain cols gives 480, 240 and 240 at a 992px window.',
        },
        {
          q: 'Why does a column need to be inside a row?',
          options: [
            'For the gutters to be right, and because a col is a flex item and a row is its flex container.',
            'Bootstrap requires one wrapper per page.',
            'So the column can be centred.',
            'It does not — a row is optional.',
          ],
          answerIndex: 0,
          explanation:
            'A col is a flex item with a basis of zero, and a flex item with no flex container around it is just a block: measured, the cells on page 1 go from 320 pixels wide and side by side to 312 and stacked. The gutters go wrong at the same time, because the padding a column carries is only cancelled by the negative margin a row has.',
        },
        {
          q: 'Three `col-4` cells at a 375px window give you what?',
          options: [
            'Three stacked cells, because Bootstrap is mobile-first.',
            'Three cells about 125px wide, side by side.',
            'One cell per row.',
            'An overflowing row.',
          ],
          answerIndex: 1,
          explanation:
            'An unqualified `col-4` is a third of the row at every width, so a 375px phone gets three 125-pixel columns, which is about one word per line. That is not a flaw in the grid — it is this section being deliberately incomplete. The real spelling is `col-12 col-md-4`, which is full width on a phone and a third from 768 up, and it is the whole of Section 3.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-gutters',
      type: 'content',
      title: 'The negative margin, and why a row needs a container',
      blocks: [
        {
          type: 'text',
          md: [
            'Here is the third declaration on a `row`, and it is the one that looks like a',
            'mistake:',
            '',
            '```css',
            '.row {',
            '  display: flex;',
            '  flex-wrap: wrap;',
            '  margin-left: -12px;',
            '  margin-right: -12px;',
            '}',
            '```',
            '',
            '**A negative margin pulls an edge outwards.** The row deliberately sticks out',
            '12 pixels past its parent on each side. And every column carries the opposite:',
            '',
            '```css',
            '.col {',
            '  padding-left: 12px;',
            '  padding-right: 12px;',
            '}',
            '```',
            '',
            'Put the three together and the arithmetic cancels. The **gap between** two',
            'columns is 12 plus 12, which is the 24-pixel gutter you can see. The gap',
            '**outside** the first and last columns is 12 of padding minus 12 of negative',
            'margin, which is nothing — so the leftmost column starts exactly where the',
            'container\'s content starts, and the rightmost ends exactly where it ends.',
            '',
            'That is the entire trick, and it is why a container has 12 pixels of padding',
            'down each side: Section 1 page 7 said the padding was there to meet something,',
            'and the negative margin is the something.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**So a `row` with no container around it overflows, and nothing warns you.**',
            '',
            'The negative margin is still there and there is no padding to cancel it.',
            'Measured at a 992px window: a bare row comes out **1016 pixels wide** inside a',
            '992-pixel page — 12 pixels off each side — and the page scrolls sideways.',
            '',
            'Which is Module 3 Section 1 all over again, from a direction nobody expects.',
            'If a Bootstrap page has a horizontal scrollbar and you cannot find the thing',
            'causing it, the answer is almost always a row that is not inside a container.',
            '',
            'The fix is the nesting from page 1: `container` → `row` → `col`. A row may',
            'also sit inside a **column** of another row, which is the nesting page 10 is',
            'about — because a column carries the same 12 pixels of padding a container',
            'does, and that is not a coincidence either.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A row outside a container',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<!-- No container. The row sticks out 12 pixels each side. -->',
              '<div class="row">',
              '  <div class="col border"><p>One</p></div>',
              '  <div class="col border"><p>Two</p></div>',
              '</div>',
              '',
              '<!-- The same row, inside a container. -->',
              '<main class="container">',
              '  <div class="row">',
              '    <div class="col border"><p>One</p></div>',
              '    <div class="col border"><p>Two</p></div>',
              '  </div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Look at the bottom of the preview: there is a horizontal scrollbar, and it is the first row causing it. At 992 that row measures 1016 inside a 992-pixel page. The second row looks identical and is not overflowing, because the container padding it sits in cancels the negative margin exactly. Scroll sideways and you can see the first row keeps going.',
        },
      ],
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-no-row-task',
      type: 'task',
      title: 'Fix the columns with no row',
      required: true,
      prompt: [
        'Three film cells, each carrying `col`, and they are stacked down the page instead',
        'of sitting side by side.',
        '',
        'The classes on the cells are right. Something is missing around them — add it.',
        '',
        'Keep all three cells and their classes exactly as they are, and keep everything',
        'inside the container.',
        '',
        'Graded at **992px**, where the three cells should end up **320px** each and in a',
        'row, and at **375px**, where they should be about a third of the screen each.',
        'The 320 is worth knowing: a `d-flex` in the wrong place puts them side by side at',
        '**312**, because only a row has the negative margin.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: NO_ROW },
      checks: [
        {
          type: 'layout',
          selector: '.film',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the three cells are still stacked. A col is a flex item with a basis of zero, and outside a flex container that means nothing at all — so each one falls back to being an ordinary full-width block.',
        },
        {
          // 320 against 312 is the whole difference between a row and any other
          // flex container, so the tolerance has to stay under 8.
          type: 'layout',
          selector: '.film',
          box: 'width',
          approx: 320,
          tolerance: 4,
          every: true,
          at: 992,
          message:
            'At 992px each cell should be 320px — the 960px row divided three ways. At 312 they are side by side inside something that is not a row: a d-flex has no negative margin, so the columns lose 8 pixels each to a gutter that is never cancelled.',
        },
        {
          type: 'layout',
          selector: '.film',
          box: 'width',
          min: 90,
          max: 170,
          every: true,
          at: 375,
          message:
            'At 375px each cell should be about a third of the screen. If they are 351 they are still full-width blocks; if one is much wider than the others it has been given a width of its own.',
        },
        {
          type: 'dom',
          selector: '.row > .film',
          count: 3,
          message:
            'The three cells are not inside a row. A row around them is what this task needs — putting a row somewhere else on the page, or one row per cell, leaves each cell as the only column on its line.',
        },
        {
          type: 'dom',
          selector: '.row',
          count: 1,
          message:
            'There should be exactly one row on this page, holding all three cells. Three rows of one column each look like progress and give you the stacked layout you started with.',
        },
        {
          type: 'dom',
          selector: '.container > .row',
          count: 1,
          message:
            'The row is not directly inside the container. A row with no container around it keeps its negative margin and has no padding to cancel it, so it sticks out 12 pixels each side and the page scrolls sideways.',
        },
        {
          type: 'dom',
          selector: '.film.col',
          count: 3,
          message:
            'The cells have lost their col class. They were correct in the starter — the columns were never the problem.',
        },
        {
          type: 'dom',
          selector: '.d-flex',
          count: 0,
          message:
            'Something on the page is a d-flex. It does put the cells side by side, at 312 pixels rather than 320, and it leaves out the negative margin — so the first column starts 12 pixels inside the container instead of flush with its edge.',
        },
      ],
      hint: [
        'Wrap the three cells in a row:',
        '',
        '```html',
        '<main class="container">',
        '  <h2>This week</h2>',
        '  <div class="row">',
        '    <div class="film col">…</div>',
        '    <div class="film col">…</div>',
        '    <div class="film col">…</div>',
        '  </div>',
        '</main>',
        '```',
        '',
        'One row around all three, not one each. The `container` → `row` → `col` nesting',
        'is the shape to recognise, and each step expects to be directly inside the one',
        'before it.',
        '',
        'A `d-flex` on the container would also put them in a line, and it is the wrong',
        'answer for a reason you can measure: the cells come out 312 pixels instead of',
        '320, because a row\'s negative margin is what lets the outer columns reach the',
        'container\'s edges.',
      ].join('\n'),
      solution: { html: NO_ROW_FIXED },
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-past-twelve',
      type: 'content',
      title: 'What happens past twelve',
      blocks: [
        {
          type: 'text',
          md: [
            'A row is a flex container with `flex-wrap: wrap`, which means the answer to',
            '"what if I put thirteen twelfths in it" is already decided: **the column that',
            'does not fit goes onto the next line, at its full width.**',
            '',
            'Nothing is squashed, nothing is dropped, and nothing tells you. Measured, three',
            '`col-6` cells in one row give you two of 480 and then a third of 480 on a line',
            'of its own, and the row ends up 80 pixels tall instead of 40.',
            '',
            '**Which is a bug half the time and the whole point the other half.**',
            '',
            'The bug version is page 5\'s quiz question: `col-8` and `col-6`, because you',
            'changed one number and forgot the other. The page renders, the second column',
            'is suddenly below the first, and nothing in the stylesheet explains why.',
            '',
            'The deliberate version is a gallery:',
            '',
            '```html',
            '<div class="row">',
            '  <div class="col-4">…</div>  <!-- six of these -->',
            '</div>',
            '```',
            '',
            'Six thirds in one row. Twelve twelfths fit on the first line and the other six',
            'wrap to the second, so you get **two lines of three** out of one row and one',
            'class name — measured at 320 pixels each and a row 160 tall at 992.',
            '',
            'And when a seventh film is added, it goes on a third line and you change',
            'nothing. That is the same argument Module 3 Section 5 made for a wrapping flex',
            'row, with the arithmetic already done.',
          ].join('\n'),
        },
        {
          type: 'tip',
          md: [
            '**Reading a wrapped row.** A row that has wrapped does not announce itself —',
            'the columns look fine and there are simply more lines than you expected.',
            '',
            'Two habits that save time. **Add the numbers up**; if the total is not twelve',
            'or a multiple of it, that is your answer. And if the columns are plain `col`',
            'rather than `col-N`, they cannot overflow at all, because each one takes a',
            'share of what is left rather than a fixed fraction — six of them are sixths.',
            '',
            'Measured: six plain `col` cells in one row are **160 pixels each** at 992 and',
            'stay on one line. Six `col-4` cells are 320 each on two lines. Both are',
            'reasonable layouts and they are different ones, which is the clearest case for',
            'knowing which class you reached for.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Six films, two ways',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: listing(6, 'film col-4 border', 'row'),
          },
          caption:
            'Press 992: two lines of three, out of one row and one class name, because six thirds is twice twelve twelfths. Now change every col-4 to col and press Run — one line of six cells at 160 pixels each, because a plain col takes a share of what is left rather than a fixed third. Then try col-6 and you get three lines of two.',
        },
      ],
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-wrap-task',
      type: 'task',
      title: 'Six films, three to a line',
      required: true,
      prompt: [
        'Six films in one row, each one full width because none of them has a column class',
        'yet.',
        '',
        'Make them **three to a line**, using one class name per cell and one row. Do not',
        'add a second row — let the row wrap.',
        '',
        'Graded at **992px**, where each cell should be **320px** wide and the row should',
        'end up about **160px** tall, which is two lines of three. Also graded at',
        '**375px**, where each cell should be **125px** — the same third of a much smaller',
        'row.',
        '',
        'A plain `col` would put all six on one line at 160 pixels each, which is a',
        'different layout and not this one.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: listing(6, 'film', 'row') },
      checks: [
        {
          // 320 separates col-4 (right) from col (160) and from col-6 (480) and
          // from no class at all (936).
          type: 'layout',
          selector: '.film',
          box: 'width',
          approx: 320,
          tolerance: 4,
          every: true,
          at: 992,
          message:
            'At 992px each cell should be 320px, a third of the 960px row. At 160 all six are on one line, which is what a plain col gives you; at 480 they are halves; at 936 they have no column class at all.',
        },
        {
          // The wrap itself: one line of six is 80 tall and three lines of two
          // is 240, so a window round 160 says "two lines" and nothing else.
          type: 'layout',
          selector: '#films',
          box: 'height',
          min: 120,
          max: 220,
          at: 992,
          message:
            'At 992px the row should be about 160px tall, which is two lines of three. About 80 means all six ended up on one line, and about 240 means three lines of two.',
        },
        {
          type: 'layout',
          selector: '.film',
          box: 'width',
          approx: 125,
          tolerance: 4,
          every: true,
          at: 375,
          message:
            'At 375px each cell should be 125px, which is a third of the screen. A column class is a fraction of its row rather than a size, so the same class gives 320 on a laptop and 125 on a phone — Section 3 is where that stops being the only option.',
        },
        {
          type: 'dom',
          selector: '.film.col-4',
          count: 6,
          message:
            'The six cells do not all carry the col-4 class. Four twelfths each, six times over, is two full lines of twelve — the wrap does the rest.',
        },
        {
          type: 'dom',
          selector: '.row',
          count: 1,
          message:
            'There is more than one row on the page. Two rows of three cells reaches the same picture and says something different: with one wrapping row, a seventh film goes onto a third line on its own, and with two fixed rows you have to decide where it goes.',
        },
        {
          type: 'dom',
          selector: '.film',
          count: 6,
          message:
            'There are no longer six film cells. Dropping one to make the rest fit on fewer lines is not the same layout.',
        },
        {
          type: 'dom',
          selector: '.row > .film',
          count: 6,
          message:
            'The six cells are not all directly inside the row. A wrapper around some of them makes that wrapper the column, and the cells inside it stop being columns at all.',
        },
        {
          type: 'dom',
          selector: '.film.col',
          count: 0,
          message:
            'The cells carry a plain col as well as a sized one. They answer the same question two ways: col-4 is a fixed third and col is a share of what is left, and six shares means one line of six.',
        },
      ],
      hint: [
        'One class on each of the six cells:',
        '',
        '```html',
        '<div class="film col-4">',
        '```',
        '',
        'Four twelfths each. Three of them fill the first line exactly, and the other',
        'three have nowhere to go but a second line — which is the row\'s `flex-wrap: wrap`',
        'doing exactly what Module 3 Section 5 taught, with the arithmetic already done.',
        '',
        'Resist adding a second row. One wrapping row means a seventh film lands on a',
        'third line without you touching anything, and that is the difference between a',
        'layout and a list of decisions.',
      ].join('\n'),
      solution: { html: listing(6, 'film col-4', 'row') },
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-nesting',
      type: 'content',
      title: 'Mixing the two, and rows inside columns',
      blocks: [
        {
          type: 'text',
          md: [
            'Two things that fall out of what you already have, and both are worth seeing',
            'once.',
            '',
            '**Sized and flexible columns mix.**',
            '',
            '```html',
            '<div class="row">',
            '  <div class="col-6">The feature</div>',
            '  <div class="col">Also on</div>',
            '  <div class="col">And</div>',
            '</div>',
            '```',
            '',
            'The `col-6` takes its half and the two plain `col` divs divide what is left —',
            'measured at 480, 240 and 240 in a 960px row. The useful part is that you have',
            'named the one thing you cared about and let the rest sort itself out, which is',
            'usually how a layout actually is: one feature, and then however many others',
            'there happen to be.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And a row can go inside a column.**',
            '',
            '```html',
            '<div class="row">',
            '  <div class="col-8">',
            '    <div class="row">',
            '      <div class="col-6">Half of the two thirds</div>',
            '      <div class="col-6">The other half</div>',
            '    </div>',
            '  </div>',
            '  <div class="col-4">The extras</div>',
            '</div>',
            '```',
            '',
            '**The inner row\'s twelve units are the column it is in, not the page.** So a',
            '`col-6` inside a `col-8` is half of two thirds — measured at 320 pixels inside',
            'a 640-pixel column at 992. Every row starts its count again from twelve, which',
            'is what makes this composable to any depth you can stand to read.',
            '',
            'And it works for the same reason page 6 gave: a column carries 12 pixels of',
            'padding down each side, exactly as a container does, so the inner row\'s',
            'negative margin has something to cancel against. That is not luck — the',
            'numbers were chosen so that a column is a valid parent for a row.',
            '',
            'The nesting that does **not** work is the one from Section 1: a `container`',
            'inside a `container`. A column is a container\'s equal here; another container',
            'is a second gutter.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A row inside a column',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <div class="row">',
              '    <div class="col-8 border">',
              '      <!-- This row\'s twelve units are the 640px column, not the page. -->',
              '      <div class="row">',
              '        <div class="col-6 border"><p>320 wide</p></div>',
              '        <div class="col-6 border"><p>320 wide</p></div>',
              '      </div>',
              '    </div>',
              '    <div class="col-4 border"><p>The extras — 320 wide</p></div>',
              '  </div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Three boxes of 320 pixels at a 992px window, and two of them got there by being halves of a 640-pixel column while the third is a third of the page. Change the outer col-8 to col-6 and press Run: the inner halves become 240 each, because they are halves of whatever they are inside. The count starts again from twelve in every row.',
        },
      ],
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-feature-task',
      type: 'task',
      title: 'One feature and two others',
      required: true,
      prompt: [
        'Three films in a row, equally wide because all three carry a plain `col`.',
        '',
        'The first one is the feature — it already has a `feature` class. Give it **half',
        'the row**, and leave the other two to divide what is left between them.',
        '',
        'Change the feature only. The other two keep their `col` exactly as it is, and',
        'that is the point of the exercise: you name the one column you care about and the',
        'rest sort themselves out.',
        '',
        'Graded at **992px**, where the feature should be **480px** and the other two',
        '**240px** each, all on one line. Also graded at **375px**, where the feature',
        'should be about **188px** — half of a much smaller row rather than a',
        'hard-coded 480.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: FEATURE('col') },
      checks: [
        {
          type: 'layout',
          selector: '.feature',
          box: 'width',
          approx: 480,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the feature should be 480px wide, which is half of the 960px row. At 320 it is still an equal third; at 640 it is a col-8, which is two thirds rather than a half.',
        },
        {
          type: 'layout',
          selector: '.film.col',
          box: 'width',
          approx: 240,
          tolerance: 6,
          every: true,
          at: 992,
          message:
            'At 992px the two remaining films should be 240px each — half the row is gone, and a plain col divides whatever is left. If they are 320 the feature has not taken its half yet; if one of them is 480 the class landed on the wrong cell.',
        },
        {
          type: 'layout',
          selector: '#films',
          box: 'height',
          max: 120,
          at: 992,
          message:
            'At 992px all three films should be on one line, which makes the row about 80px tall. A taller row means the widths come to more than twelve twelfths and something has wrapped — six plus a half, for instance, if a col-6 was added without the plain cols being changed.',
        },
        {
          type: 'layout',
          selector: '.feature',
          box: 'width',
          max: 220,
          at: 375,
          message:
            'At 375px the feature should be about 188px, which is half the screen. A width of 480px is right on a laptop and wider than a phone, and a column class is a fraction of its row rather than a number of pixels.',
        },
        {
          type: 'dom',
          selector: '.feature.col-6',
          count: 1,
          message:
            'The feature does not carry the col-6 class. Half of twelve is six, and a width of 50 percent written by hand reaches the same measurement without the padding that keeps the gutter even.',
        },
        {
          type: 'dom',
          selector: '.feature.col',
          count: 0,
          message:
            'The feature carries a plain col as well as col-6. The two answer the same question differently — col-6 is a fixed half and col is a share of what is left — and leaving both on means the row is being told two things at once.',
        },
        {
          type: 'dom',
          selector: '.film.col',
          count: 2,
          message:
            'The other two films should still carry a plain col, and only those two. Sizing them as well works and misses the lesson: col-6 plus two col divs is one decision, and col-6 plus col-3 plus col-3 is three that have to keep agreeing.',
        },
        {
          type: 'dom',
          selector: '.film',
          count: 3,
          message:
            'There are no longer three films. Removing one does make the other two wider.',
        },
      ],
      hint: [
        'One class attribute:',
        '',
        '```html',
        '<div class="film feature col-6">',
        '```',
        '',
        'Note what is **not** there: no `col`. The feature was an equal share and is now a',
        'fixed half, which are two answers to the same question — keeping both leaves the',
        'row being told two things at once.',
        '',
        'The other two cells are untouched. `col` means "an equal share of what is left",',
        'and what is left is the other half of the row, so they come out 240 each without',
        'anybody working it out. Add a fourth film with a plain `col` and the three of',
        'them become 160 each, still with no edit to the feature.',
      ].join('\n'),
      solution: { html: FEATURE('col-6') },
    },

    // ---------------------------------------------------------------- 12
    {
      id: 'p12-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: the twelve-column grid',
      required: true,
      questions: [
        {
          q: 'Why does a `row` have a negative margin on each side?',
          options: [
            'To pull it closer to the heading above it.',
            'To cancel the padding its columns carry, so the outer columns line up with the container edge.',
            'It is a bug in Bootstrap.',
            'To make the row wider than the page on purpose.',
          ],
          answerIndex: 1,
          explanation:
            'Every column has 12 pixels of padding down each side. Between two columns that makes the 24-pixel gutter you can see; outside the first and last it would make a gap nobody asked for, so the row pulls back by exactly the same 12. That is also why a container has 12 pixels of padding — it is there for the negative margin to cancel against.',
        },
        {
          q: 'A `row` with no container around it. What goes wrong?',
          options: [
            'Nothing.',
            'It overflows by 12 pixels each side and the page scrolls sideways.',
            'The columns stack.',
            'The gutters disappear.',
          ],
          answerIndex: 1,
          explanation:
            'The negative margin is still there and there is nothing to cancel it: measured at a 992px window, a bare row comes out 1016 pixels wide and the page scrolls sideways. It is the most common cause of a mystery horizontal scrollbar on a Bootstrap page, and the fix is the container the row should always have had — or a column of another row, which carries the same padding.',
        },
        {
          q: 'Six `col-4` cells in one row, at a 992px window. What do you get?',
          options: [
            'Six cells of 160px on one line.',
            'Two lines of three cells, 320px each.',
            'One line of three and three cells that are dropped.',
            'Six cells squashed to fit.',
          ],
          answerIndex: 1,
          explanation:
            'Four twelfths each means three fill the first line exactly, and a row wraps — so the other three go onto a second line at their full third. Measured at 320 pixels each with the row 160 tall. Six of them at 160 each on one line is what six plain `col` cells give you, because a share of what is left can never overflow.',
        },
        {
          q: 'A `col-6` inside a `col-8`. How wide is it at a 992px window?',
          options: [
            '480px — half the page.',
            '320px — half of the 640px column it is in.',
            '640px — the same as its parent.',
            'It does not work; rows cannot nest.',
          ],
          answerIndex: 1,
          explanation:
            'Every row counts its own twelve units from the column it is inside, not from the page — so a col-6 in a col-8 is half of two thirds, measured at 320 inside 640. That nesting works because a column carries the same 12 pixels of padding a container does, which gives the inner row\'s negative margin something to cancel against.',
        },
        {
          q: 'What is wrong with building a phone layout out of `col-4`?',
          options: [
            'Nothing — Bootstrap is mobile-first.',
            'It is a third of the row at every width, so a 375px screen gets three 125-pixel columns.',
            '`col-4` only works above 768px.',
            'It needs a container-fluid to work on a phone.',
          ],
          answerIndex: 1,
          explanation:
            'An unqualified column class has no breakpoint in it, so it is the same fraction on a phone as on a monitor — measured at 125 pixels on a 375px screen, which is about a word per line. Everything in this section is deliberately incomplete in that way, because `col-4` has to make sense before `col-12 col-md-4` can, and that is Section 3.',
        },
      ],
    },
  ],
};

export default section;
