// Module 3 — the Mini Project.
//
// "Reflow a fixed card": one page, written for a 900-pixel window and nothing
// else, taken apart over four milestones until it works at every width.
//
// Authoring notes for whoever edits this next:
//
//  - It is NOT a section, for the same reason the challenge is not: a section
//    counts as a lesson everywhere else in the app (sidebar, course progress,
//    `completedLessons`), and this is a project, recorded against `module103`
//    in `completedProjects`. See lib/webdev/project.js.
//  - Shape is otherwise exactly a section's, so `checkSection` validates it and
//    the engine's TaskPage renders its pages. ProjectPager adds the two rules a
//    section does not have: milestone N opens when N-1 passes, and every page
//    shares ONE draft key. All of that is Modules 1 and 2 unchanged.
//
//  - NO `continuesFrom`, and that is the one structural difference from Module
//    2's project. This project needs a page that is specifically BROKEN — a
//    900px fixed shell, an image with a size of its own, a six-column table —
//    and the page Module 2's project ends with is already responsive by its
//    milestone 5. So the starter is authored here, every page starts from it,
//    and WebDevProjectPage hands the project over untouched (it only calls
//    withStartingPage when `continuesFrom` is set).
//
//    The useful consequence: because the page is OURS, every check may name the
//    classes it needs. Module 2's project could not — it was grading a page the
//    student had written in Module 1, so it was limited to tags and to two
//    hooks it asked for by hand. Here the only hook a check names that is not
//    already in the starter is `.table-scroll`, which milestone 3 asks for in
//    its prompt before anything grades it.
//
//  - WHY THE STARTER IS BROKEN THE WAY IT IS. Four separate failures, one per
//    milestone, and each of them is a real thing that happens to real pages:
//      `width: 900px` with no box-sizing .... the shell cannot fit a phone, and
//                                             964px of it tries to
//      `font-size: 40px`, `padding: 32px` ... a size chosen for one window
//      an <img width="1200">  ............... 825 pixels of overflow
//      a six-column <table> ................. about 611px of it, minimum
//      `.card { width: 280px }` in a
//        non-wrapping flex row .............. four of them never fit anywhere
//    Nothing is subtly wrong: the student can see all five at 375px.
//
//  - CUMULATIVE SOLUTIONS. Milestone N's solution is the whole stylesheet as it
//    stands at the END of milestone N, because that is what the student's own
//    editor holds by then. They are assembled from one starter and a chain of
//    edits below, so the five of them cannot drift apart.
//
//  - EVERY WIDTH-DEPENDENT CHECK IN THIS FILE IS AT 375 OR AT THE DEFAULT 1100,
//    AND NOWHERE ELSE. That is a deliberate budget, not a coincidence: the
//    rubric re-grades all four milestones at once, and one measure frame per
//    distinct width plus the preview is what it costs. Two widths means THREE
//    FRAMES for the rubric, which is the same count Module 2's rubric ships and
//    comfortably inside what Chrome reports on reliably. A third width would
//    make it four, which is the edge. If a later milestone needs a width of its
//    own, give it one on the MILESTONE page and keep the rubric to these two.
//
//  - NO `style` CHECK ON `display`, anywhere. The sandbox resolves an authored
//    value through an absolutely positioned probe, and absolute positioning
//    blockifies display, so `flex` and `grid` both resolve to `block`.
//    `cssRule` asks what was written; `layout` with `rel`/`box` asks whether it
//    worked. A test enforces this.
//  - NO INHERITANCE. Nothing is set on `body` and read off a child, because no
//    section taught inheritance.
//  - NO background-image: url(...). A srcDoc frame has no base URL and the
//    sample images are wired to <img srcset>, never to CSS.
//  - Check messages are PLAIN TEXT. TaskPage drops `message` into a <span>;
//    only `prompt` and `hint` go through the Markdown block.
//
//  - EVERY NUMBER BELOW WAS MEASURED in a real measure frame, not worked out on
//    paper:
//
//                                      375px            1100px
//      .page, the starter .........    964 (overflow)   964
//      .page, milestone 1 .........    344              900
//      h1 font-size, milestone 2 ..    28               40
//      .page padding, milestone 2 .    16               32
//      .shot, milestone 3 .........    312 x 208        836 wide
//      .table-scroll / table ......    312 / 454        836 / 611
//      .card ......................    312              262.7 (three columns)
//      .cards height ..............    671.8            382.9 (two rows)
//
//    Note 344 rather than 359 at 375px: the page is tall, so the frame has a
//    vertical scrollbar, and a scrollbar takes about 15px off every width. Every
//    threshold measured against the VIEWPORT is therefore a floor or a ceiling
//    with room in it. The two tight ones (`.page` at 900, `.card` at 262.7) are
//    measured against the 900px ceiling instead, which no scrollbar can move —
//    at 1100px, 100% of the body is 1069 even with a scrollbar, so `min(100%,
//    900px)` is 900 either way.

// ---------------------------------------------------------------------------
// The page
//
// Authored here rather than inherited, per the note above. It is a whole
// document, with a <head> and a <title>, because that is what a page the
// student is handed should look like — buildSrcDoc splices the sandbox into a
// whole page rather than wrapping it.
// ---------------------------------------------------------------------------

/** One row of the price table: six cells, all of them real content. */
const row = (job, parts, labour, time, guarantee, price) => [
  '          <tr>',
  `            <td>${job}</td><td>${parts}</td><td>${labour}</td>`,
  `            <td>${time}</td><td>${guarantee}</td><td>${price}</td>`,
  '          </tr>',
].join('\n');

/** One card on the shop floor. */
const card = (name, note) => [
  '          <div class="card">',
  `            <h3>${name}</h3>`,
  `            <p>${note}</p>`,
  '          </div>',
].join('\n');

/**
 * The table, which is about 611px wide at its narrowest and cannot be made
 * narrower without losing a column. Milestone 3 wraps it rather than squashing
 * it, which is the one case where a scrollbar is the right answer.
 */
const TABLE = [
  '        <table>',
  '          <thead>',
  '            <tr>',
  '              <th>Job</th><th>Parts</th><th>Labour</th>',
  '              <th>Time</th><th>Guarantee</th><th>Price</th>',
  '            </tr>',
  '          </thead>',
  row('Winter service', 'Cables, pads', '2 hours', 'Same day', '3 months', '85.00'),
  row('Wheel rebuild', 'Spokes, rim', '3 hours', 'Two days', '6 months', '140.00'),
  row('Gear setup', 'Cable only', '40 minutes', 'While you wait', '1 month', '28.00'),
  '        </table>',
].join('\n');

/** The whole page, with the table either bare or inside its scrolling wrapper. */
const page = (table) => [
  '<!DOCTYPE html>',
  '<html lang="en">',
  '  <head>',
  '    <title>Harbour Cycles &mdash; winter service</title>',
  '  </head>',
  '  <body>',
  '    <header class="masthead">',
  '      <h1>Harbour Cycles</h1>',
  '      <p class="lede">Repairs, wheels and winter servicing on Quay Street.</p>',
  '    </header>',
  '',
  '    <main class="page">',
  '      <section class="intro">',
  '        <h2>Winter service</h2>',
  '        <img class="shot" src="mountain.jpg" alt="A back wheel on the truing stand"',
  '             width="1200" height="800">',
  '        <p>Everything comes off, everything gets cleaned, and anything worn gets',
  '        replaced. Book it before the salt goes down.</p>',
  '      </section>',
  '',
  '      <section class="prices">',
  '        <h2>What it costs</h2>',
  table,
  '      </section>',
  '',
  '      <section class="range">',
  '        <h2>Also on the floor</h2>',
  '        <div class="cards">',
  card('Town bikes', 'Three gears, a basket, and nothing to go wrong.'),
  card('Road bikes', 'Last year&rsquo;s frames, this year&rsquo;s prices.'),
  card('Trailers', 'For children, dogs and the weekly shop.'),
  card('Second-hand', 'Serviced, and guaranteed for a month.'),
  '        </div>',
  '      </section>',
  '    </main>',
  '',
  '    <footer>',
  '      <p>Quay Street, Harbour Cycles. Closed Mondays.</p>',
  '    </footer>',
  '  </body>',
  '</html>',
].join('\n');

const STARTER_PAGE = page(TABLE);

/** The same page with milestone 3's wrapper around the table. */
const SCROLLED_PAGE = page([
  '        <div class="table-scroll">',
  TABLE.split('\n').map((line) => `  ${line}`).join('\n'),
  '        </div>',
].join('\n'));

// ---------------------------------------------------------------------------
// The stylesheet, and the four edits that fix it
//
// Written as replacements on the starter rather than as separate blocks,
// because this project EDITS a stylesheet where Module 2's project GREW one.
// A chain of `.replace` calls is what keeps milestone 3's solution honestly
// equal to "the starter, with milestones 1, 2 and 3 done to it".
// ---------------------------------------------------------------------------

const STARTER_CSS = [
  '/* Harbour Cycles, written in an afternoon for the shop laptop. It has one',
  '   window size in it, and that window was 900 pixels wide. */',
  '',
  '.page {',
  '  width: 900px;',
  '  margin: 0 auto;',
  '  padding: 32px;',
  '  background-color: #fff8e7;',
  '}',
  '',
  '.masthead {',
  '  padding: 32px;',
  '  color: #ffffff;',
  '  background-color: #1f4d5a;',
  '}',
  '',
  'h1 {',
  '  font-size: 40px;',
  '}',
  '',
  '.lede {',
  '  font-size: 18px;',
  '}',
  '',
  'section {',
  '  margin-bottom: 32px;',
  '}',
  '',
  'table {',
  '  border-collapse: collapse;',
  '}',
  '',
  'th, td {',
  '  padding: 8px 12px;',
  '  border: 1px solid #c9bda6;',
  '  text-align: left;',
  '}',
  '',
  'th {',
  '  color: #ffffff;',
  '  background-color: #1f4d5a;',
  '}',
  '',
  '.cards {',
  '  display: flex;',
  '  gap: 24px;',
  '}',
  '',
  '.card {',
  '  width: 280px;',
  '  padding: 24px;',
  '  border: 2px solid #1f4d5a;',
  '  background-color: #ffffff;',
  '}',
  '',
  'footer {',
  '  padding: 24px;',
  '  background-color: #e9e3d5;',
  '}',
  '',
].join('\n');

/** Milestone 1: the shell stops insisting on 900 pixels. */
const CSS_1 = STARTER_CSS.replace(
  [
    '.page {',
    '  width: 900px;',
  ].join('\n'),
  [
    '.page {',
    '  /* All the room there is, up to 900px. One declaration, two jobs. */',
    '  width: min(100%, 900px);',
    '  box-sizing: border-box;',
  ].join('\n'),
);

/** Milestone 2: the type and the spacing stop being one number. */
const CSS_2 = CSS_1
  .replace(
    '.page {\n  /* All the room there is, up to 900px. One declaration, two jobs. */\n  width: min(100%, 900px);\n  box-sizing: border-box;\n  margin: 0 auto;\n  padding: 32px;',
    '.page {\n  /* All the room there is, up to 900px. One declaration, two jobs. */\n  width: min(100%, 900px);\n  box-sizing: border-box;\n  margin: 0 auto;\n  padding: clamp(16px, 4vw, 32px);',
  )
  .replace('.masthead {\n  padding: 32px;', '.masthead {\n  padding: clamp(16px, 4vw, 32px);')
  .replace('h1 {\n  font-size: 40px;', 'h1 {\n  /* 28px on a phone, 40 on a laptop, and every size in between. */\n  font-size: clamp(1.75rem, 5vw, 2.5rem);');

/** Milestone 3: the picture and the table stop pushing the page sideways. */
const CSS_3 = `${CSS_2}
/* Never wider than the room it has, and work the height out from that. */
img {
  max-width: 100%;
  height: auto;
}

/* The one case where a scrollbar is the right answer: six columns of
   figures cannot be made narrower without losing one of them. */
.table-scroll {
  overflow-x: auto;
}
`;

/** Milestone 4: the card row wraps, and then becomes a grid. */
const CSS_4 = `${CSS_3
  .replace('.cards {\n  display: flex;\n  gap: 24px;', '.cards {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 24px;')
  .replace('.card {\n  width: 280px;', '.card {\n  flex: 1 1 260px;')}
/* From 600px up there is room for more than one card, and a grid counts
   how many rather than being told. */
@media (min-width: 600px) {
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  }
}

/* And once there is plenty of room, the cards get some of it. */
@media (min-width: 992px) {
  .card {
    padding: 32px;
  }
}
`;

/** The starter every milestone shows: the broken page, and its stylesheet. */
const STARTER = { html: STARTER_PAGE, css: STARTER_CSS };

// ---------------------------------------------------------------------------
// Checks shared between a milestone and the rubric
//
// Written once and spread into both, because the rubric's job is to re-grade
// every milestone over the finished page and two copies of a threshold is two
// numbers that can disagree. The rubric's own copies get a "Milestone N:"
// message, which is what makes a failure there point at the right milestone.
// ---------------------------------------------------------------------------

/** Milestone 1 — the fluid shell. */
const M1_CHECKS = [
  {
    // FIRST: this is the failure the student can see, and 964 in a 375px
    // window is the whole of milestone 1.
    type: 'layout',
    selector: '.page',
    box: 'width',
    max: 365,
    at: 375,
    message:
      'At 375px the page is still 964 pixels wide, so it hangs most of the way off the screen. A width in pixels is a promise about a window you cannot see — give it min(100%, 900px) instead and it takes all the room there is, up to 900.',
  },
  {
    // Measured against the 900px ceiling, which a scrollbar cannot move, so a
    // tight tolerance is honest here.
    type: 'layout',
    selector: '.page',
    box: 'width',
    approx: 900,
    tolerance: 2,
    message:
      'At 1100px the page should be exactly 900 pixels wide, border included. If it is 964 the padding is still being added on the outside, which is what box-sizing: border-box changes; if it is 1084 the ceiling has gone altogether.',
  },
  {
    type: 'cssRule',
    selector: '.page',
    prop: 'width',
    value: 'min(',
    message:
      'There is no min() in the width of .page. The width: 100% with max-width: 900px pair gives the same result and is not what this milestone is about — min(100%, 900px) is one declaration that reads as what it means.',
  },
  {
    type: 'style',
    selector: '.page',
    prop: 'box-sizing',
    value: 'border-box',
    message:
      'The page has no box-sizing: border-box. Without it the 32px of padding is added outside the 900, so the shell is really 964 — and on a phone the same arithmetic puts 64px of padding outside a full-width box and pushes the page sideways again.',
  },
  {
    type: 'style',
    selector: '.page',
    prop: 'margin-left',
    not: '0px',
    message:
      'The page is no longer centred at 1100px: its left margin worked out to 0. The margin: 0 auto was already in the stylesheet, so if it has gone, put it back — auto margins split the space left over once the width stops growing.',
  },
];

/** Milestone 2 — fluid type and spacing. */
const M2_CHECKS = [
  {
    type: 'style',
    selector: 'h1',
    prop: 'font-size',
    approx: 28,
    tolerance: 0.5,
    at: 375,
    message:
      'At 375px the heading is not 28px. 5vw of 375 is 18.75, which is below the 1.75rem floor, so the floor should win. If it is still 40 nothing has changed; if it is 18.75 the clamp has no first value.',
  },
  {
    type: 'style',
    selector: 'h1',
    prop: 'font-size',
    approx: 40,
    tolerance: 0.5,
    message:
      'At 1100px the heading is not 40px. 5vw of 1100 is 55, which is above the 2.5rem ceiling, so the ceiling should win — a heading with no third value in its clamp keeps growing for ever.',
  },
  {
    type: 'cssRule',
    selector: 'h1',
    prop: 'font-size',
    value: 'clamp(',
    message:
      'There is no clamp() on the h1. Two sizes in two media queries can hit both of the measured numbers and will still jump between them; clamp(minimum, preferred, maximum) is right at every width in between as well.',
  },
  {
    type: 'style',
    selector: '.page',
    prop: 'padding-top',
    approx: 16,
    at: 375,
    message:
      'At 375px the page padding should drop to 16px. 32px on each side of a 375px screen is a sixth of it given over to nothing, and clamp(16px, 4vw, 32px) is what moves it.',
  },
  {
    type: 'style',
    selector: '.page',
    prop: 'padding-top',
    approx: 32,
    message:
      'At 1100px the page padding should still be 32px, which is the ceiling of the clamp. If it is 16 the three values are the wrong way round: the smallest goes first.',
  },
  {
    type: 'cssRule',
    selector: '.page',
    prop: 'padding',
    value: 'clamp(',
    message:
      'There is no clamp() in the padding of .page. A media query would do it in two steps; one clamp does it continuously, and it is the same shape of declaration you just used on the heading.',
  },
  {
    type: 'style',
    selector: '.masthead',
    prop: 'padding-top',
    approx: 16,
    at: 375,
    message:
      'At 375px the masthead padding should drop to 16px as well. It has the same 32px problem the page had, and the same clamp fixes it.',
  },
  {
    type: 'cssRule',
    selector: '.masthead',
    prop: 'padding',
    value: 'clamp(',
    message:
      'There is no clamp() in the padding of .masthead.',
  },
  {
    type: 'style',
    selector: '.lede',
    prop: 'font-size',
    approx: 18,
    tolerance: 0.5,
    at: 375,
    message:
      'The strapline under the heading is no longer 18px at phone width, so the fluid type has reached further than the h1. Body text wants a fixed size: a clamp with a vw in it has the same problem a plain vw does at the small end, and a paragraph has no room to spare.',
  },
];

/** Milestone 3 — the picture and the table stop overflowing. */
const M3_CHECKS = [
  {
    type: 'layout',
    selector: '.shot',
    box: 'width',
    max: 340,
    at: 375,
    message:
      'At 375px the photograph is still 1200 pixels wide. The width="1200" attribute is in force until some CSS says otherwise, and max-width: 100% is what says otherwise — never wider than the room it has.',
  },
  {
    type: 'layout',
    selector: '.shot',
    box: 'height',
    min: 150,
    max: 300,
    at: 375,
    message:
      'The photograph is the right width now and still 800 pixels tall, so it has been squeezed into a tower. height: auto is what tells the browser to work the height out from the width and the real proportions instead.',
  },
  {
    type: 'cssRule',
    selector: 'img',
    prop: 'max-width',
    value: '100%',
    message:
      'There is no max-width: 100% on img. Write it for the img element rather than for the one class: there is almost never a reason to want an image wider than its container.',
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
    type: 'dom',
    selector: '.table-scroll table',
    count: 1,
    message:
      'The table is not inside a div with class table-scroll. The wrapper goes around the outside of the whole table, opening before the table tag and closing after it — a table will not scroll its own contents and will not tell you so.',
  },
  {
    type: 'style',
    selector: '.table-scroll',
    prop: 'overflow-x',
    value: 'auto',
    at: 375,
    message:
      'The table-scroll wrapper has no overflow-x: auto, so it is just a div and the table still pushes the page sideways. Write it as auto: a scrollbar when one is needed, and none when it is not.',
  },
  {
    type: 'layout',
    selector: '.table-scroll',
    box: 'width',
    max: 340,
    at: 375,
    message:
      'At 375px the wrapper is wider than the screen, so it is not the part that fits. The wrapper is an ordinary block and should be as wide as the column; the table inside it is the thing that is allowed to be wider.',
  },
  {
    // What this really guards is "you did not make the table smaller to make it
    // fit", and the only way to do that to THIS table is to take a column out:
    // a table will not go below its own min-content width, so `width: 100%` on
    // it is a harmless no-op here rather than the squash it is on a narrower
    // table. Measured: 454px at 375, with or without that declaration.
    type: 'layout',
    selector: 'table',
    box: 'width',
    min: 400,
    at: 375,
    message:
      'At 375px the table is narrower than its six columns of figures need, which means a column has gone. It should keep its natural width, about 454px, and slide sideways inside the wrapper — making the table smaller is the one fix that loses the reader their data, and it is exactly what the scrolling wrapper is there to avoid.',
  },
];

/** Milestone 4 — the card row wraps, then becomes a grid. */
const M4_CHECKS = [
  {
    type: 'layout',
    selector: '.card',
    rel: 'stacked',
    at: 375,
    message:
      'At 375px the four cards are still side by side, squeezed to about 60 pixels each. Two things are missing: flex-wrap: wrap on .cards, so the row is allowed to break, and a basis on .card big enough that four of them do not fit.',
  },
  {
    type: 'layout',
    selector: '.card',
    box: 'width',
    min: 290,
    every: true,
    at: 375,
    message:
      'At 375px each card should fill the width of the column, about 312px. If they are 260px wide the cards are not growing — check the first value of the shorthand, which is flex-grow.',
  },
  {
    type: 'style',
    selector: '.cards',
    prop: 'flex-wrap',
    value: 'wrap',
    at: 375,
    message:
      'There is no flex-wrap: wrap on .cards. Without it the row cannot break however much the cards ask for, so four cards share one line at every width.',
  },
  {
    type: 'style',
    selector: '.card',
    prop: 'flex-basis',
    approx: 260,
    every: true,
    at: 375,
    message:
      'The cards have no flex-basis of 260px. A width of 280px lays out the same way in a row and reports a flex-basis of auto, which is what this check can see — and if the computed basis is 0 you have written flex: 1, which resets the basis to nothing.',
  },
  {
    type: 'cssRule',
    selector: '.card',
    prop: 'flex',
    value: '260px',
    message:
      'There is no flex shorthand naming 260px on .card. Write all three values together — flex: 1 1 260px — so the basis is visible instead of being whatever an earlier rule left it as.',
  },
  {
    type: 'cssRule',
    selector: '.cards',
    prop: 'display',
    value: 'grid',
    media: 'min-width: 600px',
    message:
      'There is no display: grid on .cards inside an @media (min-width: 600px) block. Write the condition on its own, exactly like that.',
  },
  {
    type: 'cssRule',
    selector: '.cards',
    prop: 'grid-template-columns',
    value: 'auto-fit',
    media: 'min-width: 600px',
    message:
      'There is no auto-fit in the grid-template-columns inside the @media (min-width: 600px) block. A fixed number of columns would be a claim about how many cards there are; auto-fit asks how many fit.',
  },
  {
    type: 'cssRule',
    selector: '.cards',
    prop: 'grid-template-columns',
    value: 'minmax(240px',
    message:
      'There is no minmax(240px, 1fr) in the track list. auto-fit on its own has nothing to count: it needs to know how wide a column has to be before it can work out how many fit.',
  },
  {
    // Measured against the 900px shell rather than the viewport, so a
    // scrollbar cannot move it: 836px of content, three columns, two 24px gaps.
    type: 'layout',
    selector: '.card',
    box: 'width',
    approx: 263,
    tolerance: 8,
    every: true,
    message:
      'At 1100px there should be three columns, which makes each card about 263px wide — the 836px content box with two 24px gaps taken out. If the cards are about 400 there are two columns; if they are 836 there is one.',
  },
  {
    type: 'layout',
    selector: '.cards',
    box: 'height',
    min: 330,
    max: 440,
    message:
      'At 1100px the four cards should be three across and one underneath, which makes the row about 383px tall. Much shorter means all four are on one line; much taller means fewer than three fit.',
  },
  {
    type: 'style',
    selector: '.card',
    prop: 'padding-top',
    approx: 32,
    message:
      'At 1100px the cards should have 32px of padding, from the @media (min-width: 992px) block. If they still have 24, that block is either missing or written above the plain .card rule — a rule outside a query still wins if it comes later in the file.',
  },
  {
    type: 'style',
    selector: '.card',
    prop: 'padding-top',
    approx: 24,
    at: 375,
    message:
      'At 375px the cards should still have their original 24px of padding. The 992 block is meant to add a roomier laptop layout, not to replace the phone one — check that the 32px is inside the query and the 24px is outside it.',
  },
  {
    // The one thing no measurement can see. A forced declaration renders
    // correctly at both widths, and the source-order mistake it papers over is
    // still there. See the `forbid` note in lib/webdev/sandbox.js.
    type: 'cssRule',
    selector: '.card',
    prop: 'padding',
    forbid: '!important',
    message:
      'One of the .card paddings is written with !important. That forces it past every other rule and makes both measured widths look right, and whatever was out of order in your stylesheet is still out of order — the next rule you add walks into it. Take it out and put the 992 block after the plain .card rule instead.',
  },
];

/** The guard every page carries: do not hide the overflow, fix it. */
const NO_HIDING = {
  type: 'style',
  selector: 'body',
  prop: 'overflow-x',
  not: 'hidden',
  at: 375,
  message:
    'There is an overflow-x: hidden on the body. That stops the page scrolling sideways without making anything narrower: whatever is too wide is still too wide, and the part hanging off the screen is now simply cut off where no reader can reach it.',
};

/** The same check, re-messaged for the rubric. */
const asRubric = (check, label) => ({ ...check, message: `${label} ${check.message}` });

// ---------------------------------------------------------------------------
// The project
// ---------------------------------------------------------------------------

/**
 * The Module 3 Mini Project.
 *
 * Same shape as a lesson section (id / title / pages), so `checkSection`
 * validates it and TaskPage renders its pages. The last page carries
 * `role: 'rubric'`, which tells ProjectPager it is the final checklist rather
 * than a fifth milestone. No `continuesFrom` — see the note at the top.
 */
const wd3Project = {
  id: 'wd3-project',
  title: 'Reflow a fixed card',
  // Shown on the rubric page once the whole project passes. Authored here
  // rather than inside ProjectPager, because what becomes of the page is a fact
  // about the module: Module 1's page is picked up by Module 2 and styled, and
  // this one is not picked up by anybody.
  completeNote:
    'This page works at every width now, and nothing about it is pinned to a number '
    + 'somebody guessed. Keep editing if you like: the checklist re-runs every time you '
    + 'press Run.',
  pages: [
    // --- Milestone 1 ---------------------------------------------------------
    {
      id: 'm1-fluid-shell',
      type: 'task',
      required: true,
      title: 'Milestone 1 — Let the shell breathe',
      prompt: [
        'This is the Harbour Cycles page, written in an afternoon for the shop laptop.',
        'On that laptop it looks fine. Switch the preview to **375** and look at it on a',
        'phone: you can scroll sideways, and there is quite a lot out there.',
        '',
        'Over four milestones you are going to make it work at every width, and every',
        'change you make stays in the editor from one milestone to the next.',
        '',
        'Start with the shell. `.page` asks for **900 pixels** and 32 of padding on each',
        'side, and because nothing has told it otherwise the padding goes *outside* the',
        '900 — so the box is really 964, on a screen that is 375.',
        '',
        '1. Change the `width` of `.page` to **min(100%, 900px)** — "all the room there',
        '   is, up to 900"',
        '2. Give `.page` `box-sizing: border-box`, so the padding counts inside the width',
        '   rather than outside it',
        '',
        'Write it with `min()` rather than as the `width: 100%` plus `max-width: 900px`',
        'pair. Both are correct CSS; this is the one-declaration version from Section 2,',
        'and one of the checks reads your stylesheet for it.',
        '',
        'Leave the `margin: 0 auto` and the `padding: 32px` where they are. The margin is',
        'what centres the page once it stops growing, and the padding is milestone 2.',
        '',
        'Two things to know before you start. The **↺ Reset** button above the editor',
        'empties this project back to the page as it arrived, and because the whole',
        'project is one document that throws away work from every milestone. And every',
        'width-dependent check in this project is graded at **375px** and **1100px** —',
        'never at the width of the preview pane, which is neither.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [...M1_CHECKS, NO_HIDING],
      hint: [
        '- `min()` returns the smaller of its arguments, which is what makes it a ceiling:',
        '  `min(100%, 900px)` is 900 on a monitor and 100% on a phone, because on a phone',
        '  100% is the smaller number. `max()` is the other way round and would insist on',
        '  900 everywhere.',
        '- `box-sizing: border-box` is the box-model fix from Module 2, and it is doing',
        '  real work here rather than being tidy: without it a full-width page is 100%',
        '  *plus* 64px of padding, which is 64px wider than the screen whatever the screen',
        '  is.',
      ].join('\n'),
      solution: { html: STARTER_PAGE, css: CSS_1 },
    },

    // --- Milestone 2 ---------------------------------------------------------
    {
      id: 'm2-fluid-type',
      type: 'task',
      required: true,
      title: 'Milestone 2 — Type and space that move',
      prompt: [
        'The shell fits now, and everything inside it is still sized for one window. A',
        '40-pixel heading is most of a phone screen, and 32px of padding on each side of',
        'a 375px page is a sixth of it given over to nothing.',
        '',
        'Three declarations, all of them the same shape:',
        '',
        '1. Give `h1` a `font-size` of **clamp(1.75rem, 5vw, 2.5rem)** — a floor of 28px,',
        '   5% of the window in between, and a ceiling of 40px',
        '2. Change the `padding` of `.page` to **clamp(16px, 4vw, 32px)**',
        '3. Change the `padding` of `.masthead` to the same **clamp(16px, 4vw, 32px)**',
        '',
        'Leave `.lede` at its fixed 18px. Body text in a viewport unit is the mistake',
        'Section 2 warned about — at 375px a 4vw paragraph is 15 pixels, and a reader who',
        'has turned their browser font size up gets no larger text, because `vw` knows',
        'nothing about font settings. A check watches for it.',
        '',
        'Graded at **375px** and **1100px**:',
        '',
        '| | 375px | 1100px |',
        '| --- | --- | --- |',
        '| `h1` | **28px** — the floor | **40px** — the ceiling |',
        '| padding | **16px** | **32px** |',
        '',
        'Use the width switcher above the preview to watch both move.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [...M2_CHECKS, NO_HIDING],
      hint: [
        '- The three values go minimum, preferred, maximum, and the middle one has to be',
        '  something that *grows* — a `vw` or a percentage. A fixed length in the middle is',
        '  just that length with extra words around it.',
        '- `clamp()` is not only for type. A padding, a width, a gap: anywhere a length',
        '  goes, a clamp goes, which is why the same declaration shape fixes the heading',
        '  and both paddings.',
      ].join('\n'),
      solution: { html: STARTER_PAGE, css: CSS_2 },
    },

    // --- Milestone 3 ---------------------------------------------------------
    {
      id: 'm3-media',
      type: 'task',
      required: true,
      title: 'Milestone 3 — The picture and the table',
      prompt: [
        'The page still scrolls sideways at 375, and now there are two reasons rather',
        'than one. Both of them are content with a size of its own.',
        '',
        '**The photograph** carries `width="1200"`, so it is 1200 pixels wide until some',
        'CSS says otherwise. In the **style.css** tab:',
        '',
        '1. `img { max-width: 100%; height: auto; }`',
        '',
        'Both declarations. `max-width` alone leaves the picture at the right width and',
        'still 800 pixels tall, which is a tower, and a check measures exactly that.',
        '',
        '**The table** is six columns of figures. It is about 611 pixels wide at its',
        'narrowest, and it cannot be made narrower without losing a column — so this is',
        'the one case where a scrollbar is the right answer rather than a cop-out. In the',
        '**index.html** tab:',
        '',
        '2. Wrap the whole `<table>` in a `<div class="table-scroll">`',
        '',
        '...and in the CSS:',
        '',
        '3. `.table-scroll { overflow-x: auto; }`',
        '',
        'Leave the table itself alone. All six columns stay and the table keeps its',
        'natural width — the **wrapper** is what fits the phone. `width: 100%` on the',
        'table squashes the columns and still overflows, and a check says so.',
        '',
        'And no `overflow-x: hidden` on the body, here or anywhere: that stops the',
        'scrolling and leaves the content out there where nobody can reach it.',
        '',
        'Graded at **375px**, where the picture should be about 312 wide and 208 tall, the',
        'wrapper should fit the screen, and the table should still be over 400 wide inside',
        'it.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [...M3_CHECKS, NO_HIDING],
      hint: [
        '- The HTML gains two lines, one above the table and one below it. Indentation does',
        '  not matter; what matters is that the `<div>` opens before `<table>` and closes',
        '  after `</table>`, so the table is *inside* it.',
        '- The two halves of the img rule do different jobs: `max-width: 100%` is "never',
        '  wider than the room you have", and `height: auto` is "and work your height out',
        '  from that". With only the first you get a 312-by-800 tower.',
      ].join('\n'),
      solution: { html: SCROLLED_PAGE, css: CSS_3 },
    },

    // --- Milestone 4 ---------------------------------------------------------
    {
      id: 'm4-cards',
      type: 'task',
      required: true,
      title: 'Milestone 4 — The card row, wrapping and then a grid',
      prompt: [
        'Last milestone, and it is the card row at the bottom. Four cards, 280 pixels',
        'each, in a flex row that cannot break: on a phone they are squeezed to about 60',
        'pixels each, which is one word per line.',
        '',
        'Two steps, and they are deliberately different techniques for different widths.',
        '',
        '**First, make the row wrap** — no media query, because this part does not need',
        'one:',
        '',
        '1. Add `flex-wrap: wrap` to `.cards`',
        '2. Replace the `width: 280px` on `.card` with `flex: 1 1 260px` — grow, shrink,',
        '   basis',
        '',
        'That alone gives you one card per row on a phone and as many as fit on anything',
        'wider, which is most of the job.',
        '',
        '**Then write two breakpoints by hand.** No framework, no library — the whole',
        'module has been building up to the point where you do not need one:',
        '',
        '3. `@media (min-width: 600px)`: give `.cards` `display: grid` and a',
        '   `grid-template-columns` of **repeat(auto-fit, minmax(240px, 1fr))**',
        '4. `@media (min-width: 992px)`: give `.card` a `padding` of **32px**',
        '',
        'The grid is not a replacement for the wrapping row — it is what the row becomes',
        'once there is room for more than one card. A wrapping flex row leaves a ragged',
        'last line; a grid keeps the columns lined up, which is what you want the moment',
        'there are columns at all.',
        '',
        'Two things that will not pass:',
        '',
        '- **`!important`.** If the 992 padding does not seem to apply, the problem is',
        '  almost certainly where you put the block: a plain `.card` rule written *after*',
        '  a media query still wins, because at equal specificity the later rule does. Move',
        '  the query down rather than forcing it — a check reads your stylesheet for it',
        '- **The shorthand on `.cards`.** `flex` describes a flex *item*; `.cards` is the',
        '  container',
        '',
        'Graded at **375px** and **1100px**: one card per row and 24px of padding at 375,',
        'three columns of about 263px and 32px of padding at 1100.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [
        ...M4_CHECKS,
        {
          type: 'style',
          selector: '.cards',
          prop: 'flex-basis',
          not: '260px',
          at: 375,
          message:
            'The shorthand has landed on .cards, where the basis does nothing: flex describes a flex ITEM, and .cards is the container. It belongs on .card.',
        },
        NO_HIDING,
      ],
      hint: [
        '- `flex: 1 1 260px` reads as a sentence: "take a share of what is left over, give',
        '  space up when there is not enough, and start from 260 pixels". The basis is the',
        '  one doing the work — a row only wraps when the things in it ask for more room',
        '  than there is, and `flex: 1` resets the basis to 0, which asks for nothing.',
        '- Put the two media queries at the BOTTOM of the stylesheet, narrower first. A',
        '  query has no extra power: `@media (min-width: 992px) { .card { padding: 32px } }`',
        '  loses to a plain `.card { padding: 24px }` written underneath it, because they',
        '  are equally specific and the later one wins.',
      ].join('\n'),
      solution: { html: SCROLLED_PAGE, css: CSS_4 },
    },

    // --- The rubric ----------------------------------------------------------
    //
    // Every item re-checks the finished page. A milestone's checks grade only
    // what that milestone added; these grade the whole stylesheet at once, so a
    // rule deleted while writing the media queries is caught here, by name and
    // by milestone. The content checks are here for the same reason: the page
    // is what is being reflowed, and a table deleted on the way to milestone 4
    // would leave half the stylesheet selecting nothing.
    {
      id: 'rubric',
      role: 'rubric',
      type: 'task',
      required: true,
      title: 'Your reflowed page, checked',
      prompt: [
        'This is the whole page and the whole stylesheet, checked against everything the',
        'project asked for — not just the last milestone. It runs the moment you open it,',
        'and again every time you press **Run**.',
        '',
        'Any item below that has not ticked names what is missing. An item from an earlier',
        'milestone failing here means a rule got deleted or overridden on the way to the',
        'end — the editor beside it is your page, so fix it right there and run it again.',
        '',
        'As on every milestone, the layout items are graded at **375px** and **1100px**,',
        'not at the width of the preview pane.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [
        // --- The page is still the page -------------------------------------
        {
          type: 'dom',
          selector: 'h1',
          count: 1,
          textNonEmpty: true,
          message: 'The page still has exactly one h1, and it is not empty.',
        },
        {
          type: 'dom',
          selector: 'main h2',
          minCount: 3,
          textNonEmpty: true,
          message: 'All three section headings are still there as h2 elements inside the main.',
        },
        {
          type: 'every',
          selector: 'img',
          attr: 'alt',
          attrNonEmpty: true,
          minCount: 1,
          message: 'The photograph is still on the page, and still has its alt text.',
        },
        {
          type: 'dom',
          selector: 'img',
          attr: 'width',
          attrValue: '1200',
          message:
            'The photograph still carries its width="1200" attribute. Real pages have those, and removing it would be dodging milestone 3 rather than doing it.',
        },
        {
          type: 'dom',
          selector: 'table thead th',
          count: 6,
          textNonEmpty: true,
          message: 'The price table still has all six of its column headings.',
        },
        {
          type: 'dom',
          selector: 'table td',
          minCount: 18,
          textNonEmpty: true,
          message: 'The table still has its three rows of six cells.',
        },
        {
          type: 'dom',
          selector: '.cards .card',
          count: 4,
          textNonEmpty: true,
          message: 'All four cards are still in the row.',
        },
        {
          type: 'dom',
          selector: 'footer p',
          minCount: 1,
          textNonEmpty: true,
          message: 'The footer is still there, with the address in it.',
        },
        // --- The four milestones, re-graded ---------------------------------
        ...M1_CHECKS.map((c) => asRubric(c, 'Milestone 1:')),
        ...M2_CHECKS.map((c) => asRubric(c, 'Milestone 2:')),
        ...M3_CHECKS.map((c) => asRubric(c, 'Milestone 3:')),
        ...M4_CHECKS.map((c) => asRubric(c, 'Milestone 4:')),
        asRubric(NO_HIDING, 'The whole project:'),
      ],
      hint: [
        '- Read the failing item and find that rule in your stylesheet. The items are in',
        '  milestone order and each one says which milestone it came from, so a run of',
        '  failures in one block usually means one deleted rule rather than five.',
        '- If several items fail at once, check your braces. A rule or a media query',
        '  missing its closing brace swallows everything written after it, and the symptom',
        '  is that the end of your stylesheet stops working.',
      ].join('\n'),
      solution: { html: SCROLLED_PAGE, css: CSS_4 },
    },
  ],
};

export default wd3Project;
