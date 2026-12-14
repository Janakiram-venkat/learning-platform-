// Module 4, Section 4 — Grid Plus Flex Utilities.
//
// Authoring notes for whoever edits this next:
//  - WHAT THIS SECTION MAY NOT DO. Module 2 Section 5 taught flexbox from zero
//    and graded display:flex, flex-wrap, gap, justify-content, align-items and
//    flex-grow. So this section is a VOCABULARY, not a lesson: each page says
//    which declaration a class is, in the terms the student already has, and
//    then shows the class. No page explains what justify-content does.
//  - EVERY VALUE CHECK HERE IS A COMPUTED STYLE, AND THAT IS LEGITIMATE.
//    `justify-content`, `align-items`, `flex-direction` and `order` all report
//    back the authored value from the real element — verified. The banned one is
//    still `display`, which the probe element blockifies, so `d-flex` is proved
//    by `rel` geometry plus a `dom` check on the class and never by a style
//    check.
//  - ORDER CANNOT BE GRADED BY POSITION, AND PAGE 7 SAYS SO. A `layout` check
//    measures a box and compares vertical overlap; it has no notion of "which
//    one is on the left". Swapping two columns changes neither width nor height
//    nor overlap, so there is no measurement that can see it. The task therefore
//    grades the computed `order` on each column plus the class names, and both
//    the page and the prompt admit the limitation rather than implying the
//    grader saw the layout. Verified exactly:
//      order-first .............. -1 at every width
//      order-md-last ............ 0 below 768, 6 from 768 up
//      order-first order-md-last  -1 at 375 and 6 at 992, so the pair is
//                                 gradable with tolerance 0 at both widths.
//  - EVERY NUMBER MEASURED, with this file's own fixtures:
//      the masthead with d-flex . h1 and nav side by side at 375 AND 992
//                                 (d-flex has no infix); container 960 at 992.
//      the same with no d-flex .. stacked at both widths.
//      d-flex flex-column flex-md-row gap-3
//                               . stacked at 375 with the panels 351 wide and
//                                 the block 191 tall; side by side at 992 with
//                                 the block 80 tall. row-gap and column-gap are
//                                 both 16 at both widths, because gap-3 sets
//                                 the shorthand.
//      the same with d-flex only  side by side at 375 too, with the first panel
//                                 232 wide — which is the starter, and the bug.
//      a card head with d-flex justify-content-between
//                               . the h3 and the span share a line at 375 and at
//                                 992; without it they stack at both.
//      the cards themselves ..... 375 at 375 and 320 at 992, from col-12
//                                 col-md-4 — the grid half, pinned rather than
//                                 taught.
//  - NO CSS TAB, NO cssRule, as everywhere in this module.

/** Page 3: the masthead, with whatever flex classes the page is teaching. */
const MASTHEAD = (cls) => [
  `<header id="masthead" class="container${cls ? ` ${cls}` : ''}">`,
  '  <h1>The Roxy</h1>',
  '  <nav id="links">',
  '    <a href="#">Now showing</a>',
  '    <a href="#">Tickets</a>',
  '  </nav>',
  '</header>',
].join('\n');

/** Page 6: two panels that should stack on a phone and sit in a row above it. */
const PANELS = (cls) => [
  '<main class="container">',
  `  <div id="panels" class="${cls}">`,
  '    <section id="synopsis">',
  '      <h3>The Third Man</h3>',
  '      <p>Vienna, 1948. A writer arrives to find his friend dead.</p>',
  '    </section>',
  '    <section id="times">',
  '      <h3>Times</h3>',
  '      <p>Friday 8pm, Saturday 7pm.</p>',
  '    </section>',
  '  </div>',
  '</main>',
].join('\n');

/** Page 8: a story and a poster, where the poster should come first on a phone. */
const ORDERED = (posterCls) => [
  '<main class="container">',
  '  <div class="row">',
  '    <section id="story" class="col-12 col-md-8">',
  '      <h3>The Third Man</h3>',
  '      <p>Vienna, 1948. A writer arrives to find his friend dead.</p>',
  '    </section>',
  `    <section id="poster" class="col-12 col-md-4${posterCls ? ` ${posterCls}` : ''}">`,
  '      <h3>Poster</h3>',
  '      <p>Original reissue print.</p>',
  '    </section>',
  '  </div>',
  '</main>',
].join('\n');

const FILMS = ['The Third Man', 'Rear Window', 'Brief Encounter'];
const SHOWN = ['Friday 8pm', 'Saturday 7pm', 'Sunday 3pm'];

/** Page 10: three grid columns, each with a flex head inside it. */
const CARDS = (headCls) => [
  '<main class="container">',
  '  <h2>This week</h2>',
  '  <div class="row">',
  ...FILMS.map((title, i) => [
    '    <div class="card col-12 col-md-4">',
    `      <div id="head${i + 1}" class="card-head${headCls ? ` ${headCls}` : ''}">`,
    `        <h3>${title}</h3>`,
    `        <span>${SHOWN[i]}</span>`,
    '      </div>',
    '      <p>One screening only.</p>',
    '    </div>',
  ].join('\n')),
  '  </div>',
  '</main>',
].join('\n');

const section = {
  id: 'wd4-flex-utils',
  title: 'Grid Plus Flex Utilities',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-d-flex',
      type: 'content',
      title: 'd-flex, and the rest of the display utilities',
      blocks: [
        {
          type: 'text',
          md: [
            'The grid handles the shape of a page: how many columns, how wide, at which',
            'widths. It has nothing at all to say about what happens **inside** a column —',
            'a brand on the left and links pushed to the right, a title and a time on one',
            'line, a button sitting at the bottom of a card.',
            '',
            'Those are flexbox questions, and you answered all of them with your own CSS in',
            'Module 2 Section 5. This section is the class names for the same thing, and',
            'nothing in it is a new idea.',
            '',
            '```html',
            '<header class="d-flex">…</header>',
            '```',
            '',
            '**`d-flex` is `display: flex`.** That is the whole of it. The `d` is for display,',
            'and the family it belongs to covers the values you already know:',
            '',
            '| Class | The declaration |',
            '| --- | --- |',
            '| `d-flex` | `display: flex` |',
            '| `d-block` | `display: block` |',
            '| `d-inline-block` | `display: inline-block` |',
            '| `d-none` | `display: none` |',
            '| `d-grid` | `display: grid` |',
            '',
            'Every one of those takes an infix, exactly as a column class does: `d-md-flex`',
            'is `display: flex` from 768 up. `d-none` and its infixed pairs are the whole of',
            'Section 5, so leave that row alone for now.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And the direction, which is the other half of a flex container:**',
            '',
            '| Class | The declaration |',
            '| --- | --- |',
            '| `flex-row` | `flex-direction: row` — the default |',
            '| `flex-column` | `flex-direction: column` |',
            '| `flex-wrap` | `flex-wrap: wrap` |',
            '| `flex-nowrap` | `flex-wrap: nowrap` |',
            '',
            'These take an infix too, and that is where they stop being a translation',
            'exercise and start being useful: **`flex-md-row` means "a column on a phone and',
            'a row from 768 up"**, which is three lines of media query you no longer write.',
            'Page 4 is about that.',
            '',
            'One thing to keep straight, because the names collide: **`flex-row` is a',
            'direction utility and `row` is a grid class, and they are not related.** A',
            '`.row` is a flex container with wrapping on and a negative margin, built to',
            'hold columns. A `.d-flex.flex-row` is a flex container and nothing else. Using',
            '`row` where you wanted `d-flex` gives you a mysterious 12-pixel overhang; using',
            '`d-flex` where you wanted `row` loses it.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A flex container, by class name',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: MASTHEAD('d-flex border'),
          },
          caption:
            'The heading and the nav are side by side, at 375 and at 992 alike, because d-flex has no breakpoint in it. There is no stylesheet in the file. Take the d-flex off and press Run: two block elements, stacked, which is what they were. Then add flex-column back on and they stack again by a different route.',
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-alignment',
      type: 'content',
      title: 'justify-content and align-items, as class names',
      blocks: [
        {
          type: 'text',
          md: [
            'Two properties, six values each, and you know what they do. Here are the names',
            'Bootstrap gives them.',
            '',
            '**Along the main axis** — left and right in a row, up and down in a column:',
            '',
            '| Class | The declaration |',
            '| --- | --- |',
            '| `justify-content-start` | `flex-start` — the default |',
            '| `justify-content-end` | `flex-end` |',
            '| `justify-content-center` | `center` |',
            '| `justify-content-between` | `space-between` |',
            '| `justify-content-around` | `space-around` |',
            '| `justify-content-evenly` | `space-evenly` |',
            '',
            '**Across the other axis:**',
            '',
            '| Class | The declaration |',
            '| --- | --- |',
            '| `align-items-start` | `flex-start` |',
            '| `align-items-end` | `flex-end` |',
            '| `align-items-center` | `center` |',
            '| `align-items-baseline` | `baseline` |',
            '| `align-items-stretch` | `stretch` — the default |',
            '',
            'Note the two abbreviations, because they are the ones people get wrong:',
            '**`between` is `space-between`** and **`start` is `flex-start`**. Bootstrap',
            'drops the prefix; the property it sets does not.',
            '',
            'All of them take an infix — `justify-content-md-between` — and almost nothing',
            'needs one. Alignment is usually the same decision at every width; it is the',
            '*direction* that changes.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**The one combination worth knowing by heart** is the page header, because it',
            'is on nearly every site there has ever been:',
            '',
            '```html',
            '<header class="container d-flex justify-content-between align-items-center">',
            '  <h1>The Roxy</h1>',
            '  <nav>…</nav>',
            '</header>',
            '```',
            '',
            'Three classes. A flex row, the two children pushed to opposite ends, and',
            'vertically centred against each other so the nav links line up with the middle',
            'of the heading rather than its top.',
            '',
            '`space-between` is doing something worth noticing here: **it puts all the',
            'leftover space between the items rather than around them**, so the first child',
            'starts at the left edge and the last ends at the right edge with no margin',
            'anywhere. With two children that is "one left, one right", and it keeps being',
            'that whatever the heading says and however many links there are.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The header, three classes deep',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: MASTHEAD('d-flex justify-content-between align-items-center border'),
          },
          caption:
            'Press 992: the brand at the left edge, the nav at the right, and the two lined up through their middles. Change justify-content-between to justify-content-center and press Run — both children bunch up in the middle with no gap. Then take align-items-center off and look at the nav, which jumps to the top of the header because stretch is the default and a nav has nothing to stretch to.',
        },
      ],
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-masthead-task',
      type: 'task',
      title: 'A brand on the left, the nav on the right',
      required: true,
      prompt: [
        'A masthead with a heading and a nav in it, stacked one above the other because a',
        'heading and a nav are both block elements.',
        '',
        'Add three classes to the `<header>`, keeping the `container` it already has:',
        '',
        '1. make it a flex container',
        '2. push the two children to opposite ends',
        '3. line them up through their middles',
        '',
        'Graded at **992px** and at **375px**, and the two should look the same: none of',
        'these three classes takes a breakpoint, so the header is a row on a phone as well',
        'as on a laptop. Breakpoints come back on page 6.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: MASTHEAD('') },
      checks: [
        {
          // `display` can never be checked as a style — the probe element
          // blockifies it — so the row itself is proved by geometry.
          type: 'layout',
          selector: '#masthead > *',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the heading and the nav are still one above the other. A heading and a nav are both block elements, so they fill the width they are given until something makes their parent a flex container. A row class will not do it either: a row gives every child a width of 100 percent, so the two wrap onto separate lines.',
        },
        {
          type: 'style',
          selector: '#masthead',
          prop: 'justify-content',
          value: 'space-between',
          at: 992,
          message:
            'The header is not set to space-between. Bootstrap drops the prefix in the class name and the property keeps it: justify-content-between sets justify-content: space-between, which puts all the leftover space between the two children rather than around them.',
        },
        {
          type: 'style',
          selector: '#masthead',
          prop: 'align-items',
          value: 'center',
          at: 992,
          message:
            'The header is not set to align-items: center. Without it the default is stretch, and the nav ends up flush with the top of the heading rather than lined up with its middle.',
        },
        {
          type: 'layout',
          selector: '#masthead > *',
          rel: 'sameRow',
          at: 375,
          message:
            'At 375px the heading and the nav are not side by side. None of the three classes this task asks for has an infix, so the header should be a row at every width — if it is a row at 992 and not at 375, something carries a breakpoint that was not asked for.',
        },
        {
          type: 'dom',
          selector: 'header.d-flex',
          count: 1,
          message:
            'The header does not carry the d-flex class. Writing display: flex yourself reaches the same layout, and the class is what this task is about — there is no CSS tab here for that reason.',
        },
        {
          type: 'dom',
          selector: 'header.justify-content-between',
          count: 1,
          message:
            'The header does not carry the justify-content-between class.',
        },
        {
          type: 'dom',
          selector: 'header.align-items-center',
          count: 1,
          message:
            'The header does not carry the align-items-center class.',
        },
        {
          type: 'dom',
          selector: 'header.container',
          count: 1,
          message:
            'The header has lost its container class. It was correct in the starter: without it the brand sits against the left edge of the window rather than lining up with the rest of the page.',
        },
        {
          type: 'dom',
          selector: 'header.flex-column, header.justify-content-center',
          count: 0,
          message:
            'The header carries flex-column or justify-content-center. Both are reasonable classes and neither is this layout: a column stacks the two children again, and centring bunches them together in the middle instead of pushing them apart.',
        },
        {
          type: 'layout',
          selector: '#masthead',
          box: 'width',
          approx: 960,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the header should still be 960px wide, which is what its container caps at. If it is 992 the container class has gone.',
        },
      ],
      hint: [
        'Three classes alongside the container:',
        '',
        '```html',
        '<header id="masthead" class="container d-flex justify-content-between align-items-center">',
        '```',
        '',
        'Read them as the three decisions they are: be a flex row, put the leftover space',
        'between the children, and centre them across the other axis.',
        '',
        'If the two are side by side but bunched in the middle, you have',
        '`justify-content-center`. If they are at opposite ends but the nav is sitting high,',
        'the `align-items-center` is missing — `stretch` is the default, and a nav has',
        'nothing to stretch to.',
      ].join('\n'),
      solution: { html: MASTHEAD('d-flex justify-content-between align-items-center') },
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-direction-per-breakpoint',
      type: 'content',
      title: 'flex-column, flex-md-row: direction per breakpoint',
      blocks: [
        {
          type: 'text',
          md: [
            'This is the class in the section that earns its keep, and it is the flex',
            'equivalent of `col-12 col-md-6`:',
            '',
            '```html',
            '<div class="d-flex flex-column flex-md-row gap-3">',
            '  <section>…</section>',
            '  <section>…</section>',
            '</div>',
            '```',
            '',
            '**A column up to 767, a row from 768 up.** Read it the same way as a column',
            'ladder: `flex-column` has no infix so it applies from zero, and `flex-md-row`',
            'takes over at 768 and stays.',
            '',
            'Measured on the two-panel block below: stacked at 375 with each panel 351',
            'pixels wide and the block 191 tall, side by side at 992 with the block 80 tall.',
            '',
            '**And `gap-3` is `gap: 1rem`.** The gap utilities are `gap-0` through `gap-5`,',
            'on the same spacing scale as everything else in Bootstrap — Section 6 is the',
            'scale in full, and the number to carry until then is that **`gap-3` is 16',
            'pixels.** It sets the shorthand, so it spaces the panels whichever direction',
            'they are running in: measured, both `row-gap` and `column-gap` are 16 at 375',
            'and at 992.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**When to reach for this instead of the grid.**',
            '',
            'They overlap, and the honest answer is that `col-12 col-md-6` would also stack',
            'these two panels on a phone. The difference is the same one Module 3 Section 6',
            'drew between grid and flexbox:',
            '',
            '| | `col-12 col-md-6` | `flex-column flex-md-row` |',
            '| --- | --- | --- |',
            '| Each panel is | a fixed fraction of twelve | as wide as its content needs |',
            '| Written on | every child | the parent only |',
            '| Needs a `.row` in a container | yes | no |',
            '',
            'So: **the grid when the widths are the point** — two thirds and a third, three',
            'equal cards. **Flex utilities when the arrangement is the point** — two things',
            'that should sit beside each other at whatever size they happen to be, a brand',
            'and a nav, a label and a value.',
            '',
            'And they nest, constantly. A `.row` of three `col-md-4` columns where each',
            'column is a `d-flex flex-column` is the single most common layout on the web,',
            'and it is both of them doing the thing they are good at. Page 9 is that.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A column on a phone and a row on a laptop',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: PANELS('d-flex flex-column flex-md-row gap-3 border'),
          },
          caption:
            'Press 375: two panels stacked with 16 pixels between them. Press 992: side by side, with the same 16 pixels between them, because gap-3 sets the shorthand and does not care which direction it is spacing. Now change flex-md-row to flex-lg-row and step through again — the switch moves from 768 to 992, and the tablet gets the stacked version.',
        },
      ],
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-flex',
      type: 'quiz',
      title: 'Check-in: the flex utilities',
      required: true,
      questions: [
        {
          q: 'What does `justify-content-between` set?',
          options: [
            '`justify-content: between`',
            '`justify-content: space-between`',
            '`justify-content: center`',
            '`align-items: space-between`',
          ],
          answerIndex: 1,
          explanation:
            'Bootstrap drops the `space-` prefix in the class name and the property keeps it, which is the single most common slip in this family. The same applies to `justify-content-start`, which sets `flex-start`. If a class looks like it should work and does not, the value Bootstrap abbreviated is usually why.',
        },
        {
          q: 'What does `d-flex flex-column flex-md-row` do?',
          options: [
            'A row at every width.',
            'A column up to 767, then a row from 768 up.',
            'A row up to 767, then a column.',
            'Nothing — the two direction classes cancel out.',
          ],
          answerIndex: 1,
          explanation:
            'It is a column ladder for a direction instead of a width: `flex-column` has no infix so it applies from zero up, and `flex-md-row` takes over at 768 and stays. Measured on two panels: stacked at 375 with the block 191 pixels tall, side by side at 992 with it 80 tall.',
        },
        {
          q: '`flex-row` and `row` — what is the relationship?',
          options: [
            'They are the same class with two names.',
            'None. `row` is a grid class with a negative margin; `flex-row` only sets flex-direction.',
            '`flex-row` must be used inside a `row`.',
            '`row` is the Bootstrap 4 spelling of `flex-row`.',
          ],
          answerIndex: 1,
          explanation:
            'A `.row` is a flex container with wrapping on AND a negative margin of 12 pixels each side, built specifically to hold columns inside a container. A `.flex-row` sets one declaration. Using `row` where you wanted `d-flex` gives a mysterious 12-pixel overhang; using `d-flex` where you wanted `row` loses the gutter alignment.',
        },
        {
          q: 'A header is `d-flex justify-content-between` and the nav sits flush with the top of the heading. What is missing?',
          options: [
            '`align-items-center`',
            '`flex-column`',
            '`justify-content-center`',
            'A container.',
          ],
          answerIndex: 0,
          explanation:
            'The default for align-items is stretch, and a nav that is shorter than the heading has nothing to stretch to, so it sits at the top of the line. `align-items-center` lines the two up through their middles. It is the third class in the header combination for exactly this reason, and it is the one people leave out.',
        },
        {
          q: 'How much space does `gap-3` put between flex children?',
          options: ['3 pixels', '8 pixels', '16 pixels', '30 pixels'],
          answerIndex: 2,
          explanation:
            'The Bootstrap spacing scale runs 0 to 5 and step 3 is 1rem, which is 16 pixels — Section 6 is the whole scale with its measurements. `gap-3` sets the shorthand rather than one axis, so it spaces the children whichever direction the container is running in: measured, both row-gap and column-gap are 16.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-direction-task',
      type: 'task',
      title: 'Stacked on a phone, side by side above it',
      required: true,
      prompt: [
        'Two panels — a synopsis and a list of times — currently side by side at every',
        'width. On a phone that leaves the synopsis 232 pixels wide, which is too narrow',
        'to read.',
        '',
        'Make the block **a column up to 767 and a row from 768 up**, with **16 pixels**',
        'between the two panels.',
        '',
        'Three classes to add, on the `#panels` div only. Keep the `d-flex` it already has.',
        '',
        'Graded at **375px**, where the two panels should be stacked and each about',
        '**351px** wide, and at **992px**, where they should be side by side. The gap is',
        'graded at both widths — the class you want sets the shorthand, so it works in',
        'whichever direction the block is running.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: PANELS('d-flex') },
      checks: [
        {
          type: 'layout',
          selector: '#panels > section',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the two panels are still side by side, which leaves the synopsis about 232px wide. A direction utility with no infix applies from zero up, so flex-column is the half of this that a phone sees.',
        },
        {
          type: 'layout',
          selector: '#panels > section',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the two panels should be side by side. If they are stacked at both widths, there is a flex-column with nothing taking over above it — flex-md-row is the rung that puts them back in a line from 768 up.',
        },
        {
          type: 'layout',
          selector: '#synopsis',
          box: 'width',
          min: 340,
          max: 380,
          at: 375,
          message:
            'At 375px the synopsis should be about 351px, which is the full width of the container. If it is narrower, the panels are sharing the line rather than taking one each.',
        },
        {
          type: 'style',
          selector: '#panels',
          prop: 'row-gap',
          approx: 16,
          at: 375,
          message:
            'At 375px there is no 16px gap between the stacked panels. The gap class sets the shorthand, which covers both axes — if the columns are spaced at 992 and the rows are not at 375, something has set one axis on its own.',
        },
        {
          type: 'style',
          selector: '#panels',
          prop: 'column-gap',
          approx: 16,
          at: 992,
          message:
            'At 992px there is no 16px gap between the two panels. gap-3 is step 3 of the spacing scale, which is 1rem.',
        },
        {
          type: 'dom',
          selector: '#panels.flex-column',
          count: 1,
          message:
            'The panels block does not carry flex-column. That is the rung a phone sees: with no infix in it, it applies from zero up until something more specific about the width takes over.',
        },
        {
          type: 'dom',
          selector: '#panels.flex-md-row',
          count: 1,
          message:
            'The panels block does not carry flex-md-row. Without it the block is a column at every width, including a monitor — which is a real layout and not this one.',
        },
        {
          type: 'dom',
          selector: '#panels.gap-3',
          count: 1,
          message:
            'The panels block does not carry gap-3. A margin on the panels themselves reaches a similar look and puts space outside the first and last ones too, which is what a gap exists not to do.',
        },
        {
          type: 'dom',
          selector: '#panels.d-flex',
          count: 1,
          message:
            'The d-flex has gone. It was correct in the starter, and without it the direction and gap classes have no flex container to describe.',
        },
        {
          type: 'dom',
          selector: '#panels.flex-row, #panels.flex-md-column',
          count: 0,
          message:
            'The block carries flex-row or flex-md-column. Both are the ladder the wrong way up: flex-row with no infix is a row on a phone, and flex-md-column makes the laptop the stacked one.',
        },
      ],
      hint: [
        'Three classes on the one div:',
        '',
        '```html',
        '<div id="panels" class="d-flex flex-column flex-md-row gap-3">',
        '```',
        '',
        'The pair reads as a ladder exactly like `col-12 col-md-6`: the plain class is what',
        'a phone gets, the infixed one takes over at its breakpoint.',
        '',
        'If the panels stack at both widths you have the first class and not the second.',
        'If they are in a row at both, you have `flex-row` where `flex-column` was meant —',
        'and `flex-row` is the default anyway, so it changes nothing.',
      ].join('\n'),
      solution: { html: PANELS('d-flex flex-column flex-md-row gap-3') },
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-order',
      type: 'content',
      title: 'order: changing the sequence without moving the markup',
      blocks: [
        {
          type: 'text',
          md: [
            'A flex container lays its children out in the order they appear in the HTML,',
            'and `order` overrides that:',
            '',
            '| Class | The declaration |',
            '| --- | --- |',
            '| `order-first` | `order: -1` |',
            '| `order-0` to `order-5` | `order: 0` … `order: 5` |',
            '| `order-last` | `order: 6` |',
            '',
            'Lower numbers come first; the default is 0, so `order-first` is anything less',
            'than nothing and `order-last` is anything more than five. And they take an',
            'infix, which is the only reason this class exists:',
            '',
            '```html',
            '<section class="col-12 col-md-8">The story</section>',
            '<section class="col-12 col-md-4 order-first order-md-last">The poster</section>',
            '```',
            '',
            '**The poster is written second and shown first on a phone, and second again',
            'from 768 up.** Measured: its computed `order` is **-1 at 375 and 6 at 992**,',
            'while the story stays at 0 throughout.',
            '',
            'Which is worth having because the alternative is bad. The markup order is the',
            'order a screen reader reads in and the order a keyboard tabs in, and it should',
            'be the order that makes sense as a document. When the *visual* order needs to',
            'differ at one screen size, `order` is how you say that without writing the',
            'page twice.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**Two honest warnings, and the second one is about this lesson rather than',
            'about CSS.**',
            '',
            'First: **`order` moves the picture and not the page.** A keyboard still tabs',
            'through the markup order, and a screen reader still reads it. Moving something',
            'visually to the top while it stays last in the document is a real accessibility',
            'problem, and Module 5 Section 6 comes back to it. Use `order` for layout that',
            'genuinely reads the same either way, not to paper over markup in the wrong',
            'order.',
            '',
            'Second: **the checks on the next page cannot see which column is on the left.**',
            'A check measures a box — how wide, how tall, whether two boxes overlap',
            'vertically — and swapping two columns changes none of those. So the task grades',
            'the computed `order` value on each column and the class names you wrote, which',
            'is honest about what it proves and is weaker than a measurement. Press the',
            'width presets and look at it yourself; that part is on you.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A poster that leads on a phone',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: ORDERED('order-first order-md-last'),
          },
          caption:
            'Press 375: the poster is above the story, even though it comes second in the file. Press 992: the story is on the left and the poster on the right, in markup order. Take order-md-last off and press 992 again — the poster is now on the left at every width, because order-first has no breakpoint to stop it.',
        },
      ],
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-order-task',
      type: 'task',
      title: 'Put the poster first on a phone only',
      required: true,
      prompt: [
        'A story and a poster, in that order in the HTML — which is the right order for a',
        'screen reader and for a keyboard, and should stay.',
        '',
        'On a **phone** the poster should appear **above** the story. From **768 up** it',
        'should go back to where the markup puts it, on the right of the story.',
        '',
        'Two classes on the poster. Leave the story and both column classes alone.',
        '',
        'Graded at **375px**, where the poster\'s computed order should be **-1**, and at',
        '**992px**, where it should be **6** — the story staying at **0** at both.',
        '',
        'A note on what that grading can and cannot do: a check measures boxes, and',
        'swapping two columns changes no box. So these checks read the computed `order`',
        'and your class names rather than the picture. Press 375 and 992 above the preview',
        'and look at the result yourself.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: ORDERED('') },
      checks: [
        {
          type: 'style',
          selector: '#poster',
          prop: 'order',
          approx: -1,
          tolerance: 0,
          at: 375,
          message:
            'At 375px the poster\'s order should be -1, which is what order-first sets. At 0 it has no order class at all and falls back to markup order, which puts it below the story.',
        },
        {
          type: 'style',
          selector: '#poster',
          prop: 'order',
          approx: 6,
          tolerance: 0,
          at: 992,
          message:
            'At 992px the poster\'s order should be 6, which is what order-md-last sets from 768 up. At -1 the order-first is still winning at this width, so the poster is on the LEFT of the story on a laptop — which is the half of this task that is easy to miss.',
        },
        {
          type: 'style',
          selector: '#story',
          prop: 'order',
          approx: 0,
          tolerance: 0,
          at: 375,
          message:
            'The story has an order class on it. Only one of the two needs one: order is relative, so moving the poster to -1 is enough to put it first, and giving both an order is two numbers that have to keep agreeing.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the two sections should still be one above the other. They were in the starter, from col-12 — order changes which one is on top and not whether they stack.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the two sections should still be side by side, from the col-md-8 and col-md-4 in the starter. If they have stacked, a column class has changed.',
        },
        {
          type: 'dom',
          selector: '#poster.order-first',
          count: 1,
          message:
            'The poster does not carry order-first. That is the rung a phone sees: order: -1, which is less than the 0 everything else defaults to.',
        },
        {
          type: 'dom',
          selector: '#poster.order-md-last',
          count: 1,
          message:
            'The poster does not carry order-md-last. Without it, order-first applies at every width and the poster is on the left of the story on a laptop too.',
        },
        {
          type: 'dom',
          selector: '#poster.col-md-4',
          count: 1,
          message:
            'The poster has lost its col-md-4. The column classes were correct in the starter; only the order is new.',
        },
        {
          type: 'dom',
          selector: '.row > section:first-child#poster',
          count: 0,
          message:
            'The poster has been moved to the top of the HTML. That does put it first on a phone, and it is the thing this class exists to avoid: the markup order is what a screen reader reads and a keyboard tabs through, and it should stay the order that makes sense as a document.',
        },
      ],
      hint: [
        'Two classes on the poster:',
        '',
        '```html',
        '<section id="poster" class="col-12 col-md-4 order-first order-md-last">',
        '```',
        '',
        '`order-first` is `order: -1`, which beats the 0 everything else has by default.',
        '`order-md-last` is `order: 6` from 768 up, which puts it back at the end.',
        '',
        'And do not move the `<section>` in the file. Reordering the markup gets the same',
        'picture on a phone and gets the laptop wrong, and it changes the order the page is',
        'read in — which is the whole reason `order` exists.',
      ].join('\n'),
      solution: { html: ORDERED('order-first order-md-last') },
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-grid-plus-flex',
      type: 'content',
      title: 'The two together: flex inside a column',
      blocks: [
        {
          type: 'text',
          md: [
            'Here is the layout the whole module has been building towards, and it is the',
            'most common one on the web:',
            '',
            '```html',
            '<div class="row">',
            '  <div class="col-12 col-md-4">',
            '    <div class="d-flex justify-content-between">',
            '      <h3>The Third Man</h3>',
            '      <span>8pm</span>',
            '    </div>',
            '    <p>One screening only.</p>',
            '  </div>',
            '  <!-- two more like it -->',
            '</div>',
            '```',
            '',
            '**The grid decides the shape of the page and flex decides the inside of a',
            'cell.** The row says "three cards, stacked on a phone and three across from 768',
            'up"; the `d-flex` inside each card says "the title and the time share a line,',
            'pushed apart". Neither knows the other exists, and that is what makes them',
            'compose.',
            '',
            'Measured on the cards below: each card is **375** wide at 375 and **320** at',
            '992, and the title and the time share a line at both — because the `d-flex`',
            'inside has no breakpoint and does not need one. The card got narrower and its',
            'contents did not need rearranging.',
            '',
            'That is the division worth taking away from this section: **the breakpoints',
            'usually belong to the grid, and the inside of a cell usually works at any',
            'width.** When every element in a page has four infixes on it, something is',
            'being decided at the wrong level.',
          ].join('\n'),
        },
        {
          type: 'tip',
          md: [
            '**The other half of this pattern needs one class from Section 6, so here it is',
            'early.** A card whose button should sit at the bottom however long the text is:',
            '',
            '```html',
            '<div class="col-12 col-md-4">',
            '  <div class="d-flex flex-column h-100">',
            '    <h3>The Third Man</h3>',
            '    <p>…</p>',
            '    <a class="mt-auto" href="#">Book</a>',
            '  </div>',
            '</div>',
            '```',
            '',
            '`h-100` is `height: 100%` and `mt-auto` is `margin-top: auto`, which in a flex',
            'column eats all the leftover space and pushes everything after it to the',
            'bottom. It is the Module 2 Section 4 auto-margin trick on the other axis.',
            '',
            'Both of those are Section 6 classes and this page is not grading them. It is',
            'here because the pattern is genuinely useful and you will meet it in every',
            'Bootstrap codebase you ever open.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Three cards, each with a flex head',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: CARDS('d-flex justify-content-between'),
          },
          caption:
            'Press 375 and then 992. The cards go from one per line to three across, and inside each card the title and the time stay on one line pushed to opposite ends at both widths. Take the justify-content-between off and press Run — the two bunch up at the left of the line. Take the d-flex off as well and they stack inside each card.',
        },
      ],
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-cards-task',
      type: 'task',
      title: 'A flex head inside every grid column',
      required: true,
      prompt: [
        'Three film cards, already laid out by the grid: one per line on a phone, three',
        'across from 768 up. Inside each card the title and the time are stacked, because',
        'a heading and a span in a block are two lines.',
        '',
        'Put the title and the time **on one line, pushed to opposite ends**, in all three',
        'cards. Two classes on each `card-head` div.',
        '',
        'Do not touch the column classes — the grid half is already right, and the point of',
        'this task is that the two are independent.',
        '',
        'Graded at **992px**, where each card should still be **320px** wide and the head',
        'should be one line, and at **375px**, where the cards are full width and the head',
        'should still be one line. Neither class needs a breakpoint: the inside of a cell',
        'usually works at any width.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: CARDS('') },
      checks: [
        {
          type: 'layout',
          selector: '#head1 > *',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the title and the time in the first card are still one above the other. A heading and a span inside a block element are two lines until something makes their parent a flex container — and a row class is not that something, because a row gives every child a width of 100 percent and they wrap.',
        },
        {
          type: 'style',
          selector: '.card-head',
          prop: 'justify-content',
          value: 'space-between',
          every: true,
          at: 992,
          message:
            'Not every card head is set to space-between. All three need both classes — if one card looks right and the others do not, the pair has only been added once.',
        },
        {
          type: 'layout',
          selector: '#head1 > *',
          rel: 'sameRow',
          at: 375,
          message:
            'At 375px the title and the time should still share a line. Neither class this task asks for has an infix, so the head is a row at every width — the card gets narrower and its contents do not need rearranging.',
        },
        {
          type: 'layout',
          selector: '.card',
          box: 'width',
          approx: 320,
          tolerance: 4,
          every: true,
          at: 992,
          message:
            'At 992px each card should still be 320px wide, from the col-md-4 in the starter. The grid half was already correct, and the flex classes go on the head inside the card rather than on the column itself.',
        },
        {
          type: 'dom',
          selector: '.card-head.d-flex',
          count: 3,
          message:
            'The three card heads do not all carry d-flex.',
        },
        {
          type: 'dom',
          selector: '.card-head.justify-content-between',
          count: 3,
          message:
            'The three card heads do not all carry justify-content-between. Without it the title and the time sit together at the left of the line, which is a flex row and not this layout.',
        },
        {
          type: 'dom',
          selector: '.card.col-md-4',
          count: 3,
          message:
            'A card has lost its col-md-4. The column classes were correct in the starter.',
        },
        {
          type: 'dom',
          selector: '.card.d-flex, .card-head.flex-column, .card-head.row',
          count: 0,
          message:
            'The flex classes have landed on the card itself, or the head has been made a column or a row. The d-flex goes on the head: on the card it puts the head and the paragraph side by side, and a row class would add a negative margin the card has no padding to cancel.',
        },
        {
          type: 'dom',
          selector: '.card-head > span',
          count: 3,
          message:
            'A card head has lost its span. Each head holds a heading and a time, and both of them stay.',
        },
      ],
      hint: [
        'Two classes on each of the three heads:',
        '',
        '```html',
        '<div id="head1" class="card-head d-flex justify-content-between">',
        '```',
        '',
        'All three, not just the first. The classes go on the **head** rather than on the',
        'card: the card holds a head and a paragraph, and making the card a flex row would',
        'put those two side by side instead.',
        '',
        'Nothing here needs a breakpoint. The grid already decided that the card is full',
        'width on a phone and 320 pixels on a laptop, and a title beside a time works at',
        'either — which is the division this page is about.',
      ].join('\n'),
      solution: { html: CARDS('d-flex justify-content-between') },
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: flex utilities',
      required: true,
      questions: [
        {
          q: 'Why does `order-first order-md-last` need two classes rather than one?',
          options: [
            'Bootstrap requires a plain class beside every infixed one.',
            'Because an infix means "from here up": without the second class, order-first applies at every width.',
            'Because order-first does not work on its own.',
            'It does not — one is enough.',
          ],
          answerIndex: 1,
          explanation:
            'Every Bootstrap breakpoint is min-width, so `order-first` on its own is order: -1 for ever, which puts the poster on the left of the story on a laptop too. The second class is what hands it back at 768. Measured: -1 at 375 and 6 at 992, with the other column staying at 0 throughout.',
        },
        {
          q: 'What is the accessibility problem with `order`?',
          options: [
            'Screen readers do not support flexbox.',
            'It moves the picture and not the document: a keyboard still tabs through markup order.',
            'It removes the element from the accessibility tree.',
            'There is not one.',
          ],
          answerIndex: 1,
          explanation:
            'The visual order and the reading order come apart, and the reading order is the markup. Someone tabbing through the page or hearing it read gets the HTML sequence whatever `order` says. That is fine when the layout genuinely reads the same either way and a real problem when `order` is being used to paper over markup in the wrong order. Module 5 Section 6 comes back to it.',
        },
        {
          q: 'When should the grid do the job rather than the flex utilities?',
          options: [
            'Always — the grid is newer.',
            'When the widths are the point: two thirds and a third, three equal cards.',
            'When the arrangement is the point: a brand beside a nav.',
            'Only inside a container-fluid.',
          ],
          answerIndex: 1,
          explanation:
            'A column class is a fixed fraction of twelve, so the grid is the right tool when the proportions are the decision. A flex child is as wide as its content needs, so the flex utilities are right when "these two sit beside each other" is the decision and the sizes follow from what is in them. Both stack a pair of panels on a phone; they differ in what the widths mean.',
        },
        {
          q: 'A `.row` of `col-md-4` columns, each containing a `d-flex`. How many breakpoints does the inner flex usually need?',
          options: [
            'The same ones as the column.',
            'None — the inside of a cell usually works at any width.',
            'One more than the column.',
            'All five.',
          ],
          answerIndex: 1,
          explanation:
            'The grid decided the card is full width on a phone and 320 pixels on a laptop, and a title beside a time works at either — measured on one line at both widths with no infix anywhere inside the card. The breakpoints usually belong to the grid; when every element in a page has four infixes, something is being decided at the wrong level.',
        },
        {
          q: 'Which of these cannot be checked with a `style` check on its computed value?',
          options: [
            '`justify-content`',
            '`align-items`',
            '`display`',
            '`order`',
          ],
          answerIndex: 2,
          explanation:
            'The grader resolves an authored value through a probe element it positions absolutely, and absolute positioning blockifies display — so flex and inline-block both come back as block, and the check would fail a correct answer and pass a wrong one. That is why `d-flex` is proved here by geometry, which asks the better question anyway: not "did you type it" but "are the two children actually on one line".',
        },
      ],
    },
  ],
};

export default section;
