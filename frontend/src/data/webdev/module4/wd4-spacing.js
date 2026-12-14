// Module 4, Section 6 — Spacing and Sizing Utilities.
//
// Authoring notes for whoever edits this next:
//  - THE LAST SECTION OF THE MODULE. Page 11 closes it and points at the Module
//    Challenge, so a reshuffle that moves that page has to move the pointer too.
//  - WHAT IT MAY NOT DO. Module 2 Section 4 taught the box model, margin,
//    padding and `margin: 0 auto` centring, and graded all of them. So the
//    scale is presented as a translation table — class to declaration to
//    pixels — and no page explains what padding is.
//  - EVERY NUMBER MEASURED, with this file's own fixtures:
//      the scale .............. p-0 0, p-1 4, p-2 8, p-3 16, p-4 24, p-5 48.
//                               Identical for m-, and at both grading widths.
//      p-4 mb-5 on the notice . padding 24 on each side, margin-bottom 48, and
//                               the box goes from 86 tall to 134 at 992 with
//                               its paragraph from 934 wide to 886.
//      mt-3 mt-md-5 ........... margin-top 16 at 375 and 48 at 992, with the
//                               bordered panel 87.5 tall at 375 and 126 at 992.
//                               A FLAT mt-3 is 94 tall at 992 and a flat mt-5
//                               is 119.5 at 375, so a height range of 82-100 at
//                               375 and 110-145 at 992 separates all three.
//      ms-3 / me-5 ............ margin-left 16 / margin-right 48. Logical
//                               sides, so ms- is left in a left-to-right page.
//      the default row gutter . --bs-gutter-x 24, which is HALF ON EACH COLUMN:
//                               row margin-left -12 and column padding-left 12.
//                               The vertical gutter defaults to ZERO.
//      g-4 .................... horizontally identical to the default (-12 and
//                               12) and adds the vertical one: row margin-top
//                               -24, column margin-top 24. Column 320 at 992
//                               and 375 at 375.
//      g-0 .................... everything zero. Column 312 at 992 and 351 at
//                               375 — which is 8 and 24 pixels off the right
//                               answer, so the geometry separates them.
//      gx-5 / gy-2 ............ one axis each: gx-5 is row margin-left -24 and
//                               column padding-left 24 with margin-top 0; gy-2
//                               is row margin-top -8 and column margin-top 8.
//      w-25/50/75/100 ......... 234 / 468 / 702 / 936 at 992, and
//                               87.75 / 175.5 / 263.25 / 351 at 375.
//      mx-auto on a w-50 ...... margin-left AND margin-right resolve to real
//                               pixels — 234 at 992 and 87.75 at 375 — so the
//                               centring itself is gradable with a style check,
//                               which is unusual for an auto value.
//  - A WARNING ABOUT g-5. It sets the horizontal gutter to 48, so the row pulls
//    back 24 each side while its container only pads 12 — the row sticks out 12
//    pixels and the page scrolls sideways. Page 7 says so and no task asks for
//    it; g-4 is the largest gutter this section grades.
//  - NO CSS TAB, NO cssRule. Same as everywhere in this module.

/** Pages 2: a bordered notice, for the padding and margin task. */
const NOTICE = (cls) => [
  '<main class="container">',
  `  <div id="notice" class="border${cls ? ` ${cls}` : ''}">`,
  '    <h2>Opening times</h2>',
  '    <p id="times">Doors open half an hour before every screening.</p>',
  '  </div>',
  '</main>',
].join('\n');

/** Page 6: the same panel, where the PARAGRAPH carries the responsive margin. */
const PANEL = (cls) => [
  '<main class="container">',
  '  <div id="panel" class="border">',
  '    <h2>Opening times</h2>',
  `    <p id="times"${cls ? ` class="${cls}"` : ''}>Doors open half an hour before every screening.</p>`,
  '  </div>',
  '</main>',
].join('\n');

const FILMS = ['The Third Man', 'Rear Window', 'Brief Encounter', 'The Red Shoes', 'Kind Hearts', 'Whisky Galore'];

/** Page 8: six cards in a row whose gutters have been turned off. */
const ROW = (gutter) => [
  '<main class="container">',
  '  <h2>This week</h2>',
  `  <div id="films" class="row${gutter ? ` ${gutter}` : ''}">`,
  ...FILMS.map((title) => [
    '    <div class="film col-12 col-md-4">',
    `      <div class="border p-3"><p class="title">${title}</p></div>`,
    '    </div>',
  ].join('\n')),
  '  </div>',
  '</main>',
].join('\n');

/** Page 10: a box to be sized and centred. */
const BOX = (cls) => [
  '<main class="container">',
  `  <div id="box" class="border p-3${cls ? ` ${cls}` : ''}">`,
  '    <p>Tickets are available at the door for every screening.</p>',
  '  </div>',
  '</main>',
].join('\n');

const section = {
  id: 'wd4-spacing',
  title: 'Spacing and Sizing Utilities',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-the-scale',
      type: 'content',
      title: 'The spacing scale, and how to read a class name',
      blocks: [
        {
          type: 'text',
          md: [
            'Module 2 Section 4 taught margin and padding, and you have been writing them',
            'in pixels ever since. Bootstrap has six of each, on a shared scale, and',
            'learning the six is most of this section.',
            '',
            '| Step | The value | In pixels |',
            '| --- | --- | --- |',
            '| `0` | 0 | **0** |',
            '| `1` | 0.25rem | **4** |',
            '| `2` | 0.5rem | **8** |',
            '| `3` | 1rem | **16** |',
            '| `4` | 1.5rem | **24** |',
            '| `5` | 3rem | **48** |',
            '',
            'Measured, in the real browser, and identical at every window width — these are',
            '`rem` values and nothing in this scale is responsive.',
            '',
            '**The numbers are not evenly spaced, and that is the point.** 4, 8, 16, 24, 48',
            'roughly doubles each time, because that is how spacing actually reads: the',
            'difference between 4 and 8 pixels is obvious and the difference between 40 and',
            '44 is not. A scale with eleven steps would have ten of them that nobody can',
            'tell apart.',
            '',
            'And **having a scale at all is the real benefit**, which is the thing worth',
            'taking from this page. Six values means a page has six gaps in it rather than',
            'eleven slightly different ones, and that is most of what makes a layout look',
            'deliberate rather than assembled.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**How a class name is built.** Three parts, in order:',
            '',
            '```',
            'p   t      -     3',
            '│   │            │',
            '│   │            └─ the step, 0 to 5',
            '│   └─ which side, optional',
            '└─ p for padding, m for margin',
            '```',
            '',
            'So `pt-3` is `padding-top: 1rem`. The side letters:',
            '',
            '| Letter | Side |',
            '| --- | --- |',
            '| *(none)* | all four |',
            '| `t` | top |',
            '| `b` | bottom |',
            '| `s` | start — the **left** in a left-to-right page |',
            '| `e` | end — the **right** |',
            '| `x` | left and right |',
            '| `y` | top and bottom |',
            '',
            'Which gives you, measured: `p-4` is 24 pixels of padding on all four sides,',
            '`mb-5` is a 48-pixel bottom margin, `px-2` is 8 pixels left and right, `mt-0`',
            'removes a top margin that something else put there.',
            '',
            'That last one comes up more than you would think. A `<h2>` arrives with a top',
            'margin from the browser, and `mt-0` is how you take it off without writing a',
            'rule.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**It is `ms-` and `me-`, not `ml-` and `mr-`.**',
            '',
            'Bootstrap 4 had `ml-` for margin-left and `mr-` for margin-right. Bootstrap 5',
            'replaced them with `ms-` (start) and `me-` (end), which follow the direction the',
            'page is written in — in a right-to-left language the start is the right-hand',
            'side, and the layout mirrors itself for free.',
            '',
            'In a left-to-right page `ms-3` is a 16-pixel left margin and that is all you',
            'need to remember. What matters is the other half: **`ml-3` is not a class**, it',
            'matches nothing, and it fails in total silence. It is the single most common',
            'thing to copy off the internet and have do nothing at all, and the `ml-`',
            'spelling in a tutorial is the quickest way to tell it was written for',
            'Bootstrap 4.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The scale, in one page',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <div class="border p-0"><p class="m-0">p-0 — no padding</p></div>',
              '  <div class="border p-1"><p class="m-0">p-1 — 4px</p></div>',
              '  <div class="border p-2"><p class="m-0">p-2 — 8px</p></div>',
              '  <div class="border p-3"><p class="m-0">p-3 — 16px</p></div>',
              '  <div class="border p-4"><p class="m-0">p-4 — 24px</p></div>',
              '  <div class="border p-5"><p class="m-0">p-5 — 48px</p></div>',
              '',
              '  <div class="border mt-4 ms-5"><p class="m-0">mt-4 above, ms-5 on the left</p></div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Six boxes, each one step further up the scale, and the jump from p-4 to p-5 is twice the jump from p-3 to p-4. The m-0 on each paragraph is doing real work: a paragraph arrives with a 16-pixel bottom margin from the browser, and without it every box would look 16 pixels taller than its padding says. Change the last box to use ml-5 instead of ms-5 and press Run — nothing happens at all, because ml- is Bootstrap 4 and matches nothing here.',
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-spacing-task',
      type: 'task',
      title: 'Give the notice some room',
      required: true,
      prompt: [
        'A bordered notice with its text pressed against the border on all four sides and',
        'nothing below it.',
        '',
        'Add two classes to `#notice`:',
        '',
        '1. **24 pixels of padding on all four sides**',
        '2. **48 pixels of margin below it**',
        '',
        'Work the steps out from the scale rather than guessing: 24 and 48 are two of the',
        'six values, and neither of them is step 3.',
        '',
        'Graded at **992px**, where the padding should measure **24px** on the top and the',
        'left, the bottom margin should be **48px**, and the paragraph inside should narrow',
        'from 934 to about **886** because the padding is now taking 24 from each side.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: NOTICE('') },
      checks: [
        {
          type: 'style',
          selector: '#notice',
          prop: 'padding-top',
          approx: 24,
          at: 992,
          message:
            'The notice has no 24px padding on top. 24 pixels is 1.5rem, which is step 4 of the scale — step 3 is 16 and step 5 is 48, and the steps roughly double rather than counting up evenly.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'padding-left',
          approx: 24,
          at: 992,
          message:
            'The notice has no 24px padding on its left. The task asks for all four sides, which is the class with no side letter in it at all — pt- is the top only and px- is left and right.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'margin-bottom',
          approx: 48,
          at: 992,
          message:
            'The notice has no 48px margin below it. 48 pixels is 3rem, the top of the scale, and the side letter for the bottom is b.',
        },
        {
          // Geometry, so that the padding is proved to have done something and
          // not merely to have been typed. 934 against 886 at 992.
          type: 'layout',
          selector: '#times',
          box: 'width',
          approx: 886,
          tolerance: 8,
          at: 992,
          message:
            'At 992px the paragraph inside the notice should be about 886px wide — the 934 it had, less 24 pixels of padding at each side. If it is still 934 the padding is not applying; if it is 838 there is 48 on each side, which is step 5 rather than step 4.',
        },
        {
          type: 'layout',
          selector: '#notice',
          box: 'height',
          min: 110,
          max: 165,
          at: 992,
          message:
            'At 992px the notice should be about 134px tall — the 86 it started at, plus 24 pixels of padding above and below. Much shorter means the padding is missing or is only on one axis; much taller means it is step 5.',
        },
        {
          type: 'dom',
          selector: '#notice.p-4',
          count: 1,
          message:
            'The notice does not carry the p-4 class. Writing the padding yourself reaches the same measurement and steps outside the scale, which is the thing the scale is for — six values across a whole site rather than eleven that nobody can tell apart.',
        },
        {
          type: 'dom',
          selector: '#notice.mb-5',
          count: 1,
          message:
            'The notice does not carry the mb-5 class.',
        },
        {
          type: 'dom',
          selector: '#notice.m-5, #notice.p-5, #notice.px-4, #notice.py-4',
          count: 0,
          message:
            'One of the classes is close but not right. m-5 puts 48 pixels on all four sides rather than only below; p-5 is 48 of padding rather than 24; px-4 and py-4 are each half of the padding this asks for.',
        },
        {
          type: 'dom',
          selector: '#notice',
          count: 1,
          message:
            'The notice has gone from the page.',
        },
      ],
      hint: [
        'Two classes:',
        '',
        '```html',
        '<div id="notice" class="border p-4 mb-5">',
        '```',
        '',
        'Read them back out of the grammar: `p` is padding, no side letter means all four,',
        'step 4 is 1.5rem which is 24 pixels. Then `m` is margin, `b` is the bottom, step 5',
        'is 3rem which is 48.',
        '',
        'The step numbers are the part worth memorising, because they are not a sequence:',
        '**0, 4, 8, 16, 24, 48**. If you want 24 pixels, that is step 4 and not step 24 —',
        'and `p-24` is not a class at all, so it would do nothing and say nothing.',
      ].join('\n'),
      solution: { html: NOTICE('p-4 mb-5') },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-responsive-spacing',
      type: 'content',
      title: 'Spacing per breakpoint: mt-md-4',
      blocks: [
        {
          type: 'text',
          md: [
            'Every spacing class takes an infix, in the place you would expect:',
            '',
            '```',
            'm t  -  md  -  4',
            '│ │     │      │',
            '│ │     │      └─ the step',
            '│ │     └─ from md up',
            '│ └─ the side',
            '└─ margin',
            '```',
            '',
            '`mt-md-4` is "a 24-pixel top margin from 768 up", and below 768 it says nothing',
            'at all. So the pair reads exactly like a column ladder:',
            '',
            '```html',
            '<p class="mt-3 mt-md-5">…</p>',
            '```',
            '',
            '**16 pixels of space above it on a phone and 48 from 768 up.** Measured: the',
            'computed `margin-top` is 16 at a 375px window and 48 at 992, and the bordered',
            'panel it sits in goes from 87 pixels tall to 126.',
            '',
            'Which is the one genuinely responsive thing about spacing, and it is worth',
            'having. Space that looks generous on a monitor is most of a phone screen:',
            '48 pixels is a seventh of a 375-pixel-wide view and a twentieth of a',
            '1200-pixel one. **Big gaps scale down badly, and the fix is one class.**',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And the usual mistake, which is the same one as everywhere else in this',
            'module:** `mt-md-5` on its own gives a phone **no** top margin, because there',
            'is nothing underneath it. Measured at 375: zero.',
            '',
            'Whether that is a bug depends on what you meant. `mt-md-4` alone is a perfectly',
            'good class if the answer at narrow widths really is "no gap" — which it',
            'sometimes is, because two stacked things often want to touch where two',
            'side-by-side things want room between them.',
            '',
            'The habit worth having is the one from Section 3: **write the phone value',
            'first, even when it is zero**, so the class list says what happens at every',
            'width rather than leaving a reader to work out the gap.',
            '',
            'One last thing, and it saves a confusing hour: **the scale itself is not',
            'responsive.** `p-4` is 24 pixels at 320 pixels wide and at 2560. The infix is',
            'the only way a spacing class changes with the window, and there is no',
            '`clamp()` anywhere in Bootstrap\'s spacers — unlike its heading sizes, which',
            'Section 1 page 3 measured moving on their own.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A gap that shrinks on a phone',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: PANEL('mt-3 mt-md-5'),
          },
          caption:
            'Press 375 and then 992, and watch the gap between the heading and the paragraph: 16 pixels on the phone and 48 on the laptop, from two classes and no stylesheet. Delete the mt-3 and press 375 again — the paragraph is now hard against the heading, because mt-md-5 has nothing to say below 768.',
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-logical-sides',
      type: 'content',
      title: 'ms, me, and the auto margin',
      blocks: [
        {
          type: 'text',
          md: [
            'Two things about the side letters that are worth their own page.',
            '',
            '**First: `s` and `e` are not `l` and `r`.** Page 1 said what they are; here is',
            'why it matters beyond the spelling. `ms-3` is "16 pixels at the start of the',
            'line", and in an Arabic or Hebrew page the start of the line is the right-hand',
            'side. The layout mirrors itself and your class names do not change.',
            '',
            'In a left-to-right page `ms-` is left and `me-` is right, and if that is all',
            'you ever need, it is all you need to know. The part that bites is that `ml-3`',
            'is **not a class in Bootstrap 5** — it matches nothing and fails silently.',
            '',
            '**Second: `auto` is a step too.**',
            '',
            '```html',
            '<div class="w-50 mx-auto">…</div>',
            '```',
            '',
            '`mx-auto` is `margin-left: auto; margin-right: auto` — the Module 2 Section 4',
            'centring trick, as a class. It needs a width to work on, exactly as it did',
            'then, and `w-50` is that width; page 9 is the sizing classes in full.',
            '',
            'Measured on a 468-pixel box in a 936-pixel container: **both margins resolve to',
            '234 pixels**. Which is unusual and useful — an `auto` margin reports back as a',
            'real number once the browser has worked it out, so "is this centred" is',
            'something you can actually measure.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And the auto margin on one side is the thing you will use most.**',
            '',
            '```html',
            '<header class="d-flex">',
            '  <h1>The Roxy</h1>',
            '  <nav class="ms-auto">…</nav>',
            '</header>',
            '```',
            '',
            '`ms-auto` on a flex item means "take all the leftover space on my start side",',
            'which pushes that item and everything after it to the end of the line. It does',
            'the same job as `justify-content-between` from Section 4 and it does it **per',
            'item**, which is the difference: with three children, `justify-content-between`',
            'spreads all three evenly and `ms-auto` on the last one pushes only that one',
            'away from the other two.',
            '',
            'And `mt-auto` is the vertical version, which is the card-footer trick from',
            'Section 4 page 9: inside a `d-flex flex-column`, it eats the leftover height',
            'and pushes everything after it to the bottom.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Auto margins, one side and both',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <header class="d-flex border mb-4">',
              '    <h2 class="m-0">The Roxy</h2>',
              '    <nav class="ms-auto"><a href="#">Tickets</a></nav>',
              '  </header>',
              '',
              '  <div class="border w-50 mx-auto p-3">',
              '    <p class="m-0">w-50 mx-auto — half the width, centred.</p>',
              '  </div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'The nav is pushed to the right by a margin rather than by an alignment, and the box below is half the width of the container with the leftover space split evenly either side. Press 992 and then 375: the box is 468 pixels and then 175.5, because w-50 is a percentage. Change ms-auto to me-auto and press Run — the nav stays put and the heading moves, because now the leftover space is on the other side of the nav.',
        },
      ],
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-spacing',
      type: 'quiz',
      title: 'Check-in: the spacing scale',
      required: true,
      questions: [
        {
          q: 'How many pixels is `p-4`?',
          options: ['4', '16', '24', '40'],
          answerIndex: 2,
          explanation:
            'The scale is 0, 4, 8, 16, 24, 48 pixels for steps 0 to 5 — so step 4 is 1.5rem, which is 24. The numbers roughly double rather than counting up evenly, because the difference between 4 and 8 pixels is visible and the difference between 40 and 44 is not. The step number is not the pixel count, and `p-24` is not a class at all.',
        },
        {
          q: 'What does `me-3` do in an ordinary English-language page?',
          options: [
            'A 16px margin on the right.',
            'A 16px margin on the left.',
            'A 16px margin at the end of the element.',
            'Nothing — it is the Bootstrap 4 spelling.',
          ],
          answerIndex: 0,
          explanation:
            'The `e` is for "end", which follows the direction the page is written in — the right-hand side in a left-to-right language, and the left in a right-to-left one, so the layout mirrors itself without the class names changing. The one to watch is the other direction: `mr-3` is Bootstrap 4, is not a class in Bootstrap 5, and fails in total silence.',
        },
        {
          q: 'A paragraph has `mt-md-5` and nothing else. What is its top margin on a phone?',
          options: ['48px', '16px', 'Zero', 'The browser default'],
          answerIndex: 2,
          explanation:
            'Measured at 375: zero. The infix means "from 768 up" and the class says nothing at all about anything below it — so a phone gets no top margin, which may well be what you wanted. If it is not, the fix is the plain `mt-3` or `mt-2` written beside it, and the habit worth having is writing the phone value even when it is zero.',
        },
        {
          q: 'Is `p-4` a different number of pixels on a phone?',
          options: [
            'Yes — the scale is responsive.',
            'No. The scale is in rem and never changes; the infix is the only way a spacing class responds.',
            'Yes, below 576 only.',
            'Only inside a container.',
          ],
          answerIndex: 1,
          explanation:
            'Measured identical at 375 and at 992. The spacers are rem values with no clamp() anywhere near them, which is different from Bootstrap\'s heading sizes — those really do scale with the viewport, as Section 1 page 3 measured. If you want spacing that changes, you write two classes with an infix between them.',
        },
        {
          q: 'What does `mx-auto` need in order to centre something?',
          options: [
            'A flex parent.',
            'A width — otherwise a block element already fills its parent.',
            'A container.',
            'Nothing; it centres anything.',
          ],
          answerIndex: 1,
          explanation:
            'It is the Module 2 Section 4 centring trick as a class, and it has the same precondition: auto margins split the LEFTOVER space, and a block element with no width has no leftover space because it already fills its parent. Pair it with w-50 or w-75 and the margins resolve to real numbers — measured at 234 pixels each side of a 468-pixel box in a 936-pixel container.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-responsive-task',
      type: 'task',
      title: 'A gap that is smaller on a phone',
      required: true,
      prompt: [
        'A heading and a paragraph inside a bordered panel, with the paragraph pressed',
        'against the heading.',
        '',
        'Give the paragraph **16 pixels** of space above it up to 767, and **48 pixels**',
        'from 768 up.',
        '',
        'Two classes on the `<p>`, one of them with an infix. Work the steps out from the',
        'scale.',
        '',
        'Graded at **375px**, where the computed top margin should be **16px** and the',
        'panel should be about **87px** tall, and at **992px**, where the margin should be',
        '**48px** and the panel about **126px**.',
        '',
        'Both widths matter here. A flat 16 gives the laptop too little and a flat 48 gives',
        'the phone a seventh of its screen as a gap, and each of those fails exactly one of',
        'the two height checks.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: PANEL('') },
      checks: [
        {
          type: 'style',
          selector: '#times',
          prop: 'margin-top',
          approx: 16,
          at: 375,
          message:
            'At 375px the paragraph has no 16px top margin. If it is 0, the only class on it has an infix and says nothing about a phone; if it is 48, the phone is getting the laptop value, which is a seventh of a 375-pixel screen.',
        },
        {
          type: 'style',
          selector: '#times',
          prop: 'margin-top',
          approx: 48,
          at: 992,
          message:
            'At 992px the paragraph has no 48px top margin. 48 is step 5, and the class that applies it from 768 up has md between the side letter and the step.',
        },
        {
          // Geometry, so the margins are proved to have moved something. The
          // panel has a border, which stops the margin collapsing out of it.
          type: 'layout',
          selector: '#panel',
          box: 'height',
          min: 82,
          max: 100,
          at: 375,
          message:
            'At 375px the panel should be about 87px tall — the 79 it started at plus a 16-pixel gap. At 79 there is no gap on a phone at all, and at 119 the phone is getting the 48-pixel one.',
        },
        {
          type: 'layout',
          selector: '#panel',
          box: 'height',
          min: 110,
          max: 145,
          at: 992,
          message:
            'At 992px the panel should be about 126px tall — the 86 it started at plus a 48-pixel gap. At 94 the laptop is getting the 16-pixel gap, which means the class with the infix is missing.',
        },
        {
          type: 'dom',
          selector: '#times.mt-3',
          count: 1,
          message:
            'The paragraph does not carry mt-3. That is the rung a phone sees: 16 pixels, from zero up, until something more specific about the width takes over.',
        },
        {
          type: 'dom',
          selector: '#times.mt-md-5',
          count: 1,
          message:
            'The paragraph does not carry mt-md-5. The infix goes between the side letter and the step, so it reads m, t, md, 5 — margin, top, from 768 up, 48 pixels.',
        },
        {
          type: 'dom',
          selector: '#times.mt-5, #times.mt-md-3, #times.mt-4',
          count: 0,
          message:
            'One of the classes is close and not right. mt-5 is 48 pixels at every width including a phone; mt-md-3 is 16 from 768 up, which is the two steps the wrong way round; mt-4 is 24, which is neither.',
        },
        {
          type: 'dom',
          selector: '#panel.border',
          count: 1,
          message:
            'The panel has lost its border class. It was in the starter and the checks measure the panel\'s height — a border is also what stops the paragraph\'s margin escaping out of the top of the panel instead of pushing it taller.',
        },
      ],
      hint: [
        'Two classes on the paragraph:',
        '',
        '```html',
        '<p id="times" class="mt-3 mt-md-5">',
        '```',
        '',
        'Step 3 is 16 pixels and step 5 is 48. The first class has no infix so it applies',
        'from zero up; the second takes over from 768 and stays.',
        '',
        'If the 375 check fails and the 992 one passes, the plain `mt-3` is missing —',
        '`mt-md-5` alone gives a phone no gap at all, measured at zero. If it is the other',
        'way round, you have a flat `mt-3` with nothing above it.',
      ].join('\n'),
      solution: { html: PANEL('mt-3 mt-md-5') },
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-gutters',
      type: 'content',
      title: 'Gutters: the space between columns',
      blocks: [
        {
          type: 'text',
          md: [
            'Section 2 page 6 took apart the gutter: a row pulls back 12 pixels on each',
            'side and every column pads 12 on each side, so the space between two columns',
            'is 24 and the space outside the first and last is nothing.',
            '',
            '**The `g` classes change that 24, on the same 0-to-5 scale.**',
            '',
            '| Class | Sets | Horizontal | Vertical |',
            '| --- | --- | --- | --- |',
            '| `g-0` | both to 0 | **no gap** | no gap |',
            '| `g-4` | both to 24 | 24 (the default) | **24** |',
            '| `gx-5` | horizontal to 48 | **48** | unchanged |',
            '| `gy-2` | vertical to 8 | unchanged | **8** |',
            '',
            'Two things in that table are worth stopping on.',
            '',
            '**The default horizontal gutter is already 24, which is step 4.** So `g-4` makes',
            'no horizontal difference at all — measured, the row still pulls back 12 and the',
            'columns still pad 12. What it changes is the other axis.',
            '',
            '**The default vertical gutter is zero.** Which is why a row that wraps has its',
            'second line of cards hard against the first, and why `g-4` or `gy-4` is one of',
            'the most useful classes in Bootstrap. Measured with it: the row takes a',
            '**-24 pixel top margin** and every column takes **24 of top margin**, which is',
            'the same cancelling trick one axis over.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And the measurements that make `g-0` worth knowing**, because it is the one',
            'you will reach for when something must be flush:',
            '',
            '| | Column at 992 | Column at 375 |',
            '| --- | --- | --- |',
            '| default | **320** | **375** |',
            '| `g-0` | **312** | **351** |',
            '',
            'The columns get *narrower* with the gutters off, which looks backwards until',
            'you remember where the 12 pixels went: with no negative margin the row no',
            'longer reaches past its container\'s padding, so the whole row is 24 pixels',
            'narrower and each third of it loses 8.',
            '',
            '`g-0` is right for a row of images that should touch, a table-like grid, a',
            'full-bleed band of colour. It is wrong almost everywhere else, and a layout',
            'that looks cramped is very often a `g-0` somebody added to fix a different',
            'problem.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**`g-5` on a row inside a container makes the page scroll sideways.**',
            '',
            'It sets the horizontal gutter to 48, so the row pulls back **24** on each side',
            '— and the container it is in only pads **12**. The row sticks out 12 pixels past',
            'its container on each side, and at a 992px window that is a row 1008 pixels',
            'wide inside a 992-pixel page.',
            '',
            'It is the Section 2 page 6 overflow again, from a class that looks like',
            'spacing. `g-4` is the largest gutter that is safe inside an ordinary container,',
            'which is one reason the default is already there. If you genuinely want 48',
            'pixels between columns, put the extra space inside them with `p-3` instead —',
            'padding never sticks out of anything.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Six cards, three gutters',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: ROW('g-4'),
          },
          caption:
            'Press 992: two lines of three cards with 24 pixels between them in both directions. Change g-4 to g-0 and press Run — everything is flush, and each card is 8 pixels narrower than it was. Then try gy-4 on its own, which gives you the vertical gap and leaves the horizontal one at its default, and the result is identical to g-4 because the default already is step 4.',
        },
      ],
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-gutter-task',
      type: 'task',
      title: 'Put the gutters back',
      required: true,
      prompt: [
        'Six film cards, three to a line from 768 up — and somebody has turned the gutters',
        'off, so every card is touching its neighbours and the second line is hard against',
        'the first.',
        '',
        'Give the row a gutter of **24 pixels in both directions**, using one class on the',
        'row. The class you want is the step-4 one, which is step 4 on the same scale as',
        'everything else in this section.',
        '',
        'Change the row only. Leave the column classes and the padding inside each card',
        'exactly as they are.',
        '',
        'Graded at **992px**, where each column should go from 312 back to **320px** wide',
        'with **12px** of padding on each side and **24px** of top margin, and at',
        '**375px**, where each column should be the full **375px**.',
        '',
        'The widths are the part worth watching: columns get **wider** when the gutters',
        'come back, because the row reaches past its container\'s padding again.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: ROW('g-0') },
      checks: [
        {
          // 320 against 312. Eight pixels, so the tolerance has to stay under 4.
          type: 'layout',
          selector: '.film',
          box: 'width',
          approx: 320,
          tolerance: 3,
          every: true,
          at: 992,
          message:
            'At 992px each column should be 320px wide. At 312 the gutters are still off: with no negative margin on the row, the row cannot reach past its container padding, so it is 24 pixels narrower and each third of it loses 8.',
        },
        {
          type: 'style',
          selector: '.film',
          prop: 'padding-left',
          approx: 12,
          every: true,
          at: 992,
          message:
            'The columns have no 12px padding. A gutter is half on each column, so a gutter of 24 is 12 pixels of padding on each side of every column — which is what makes the space between two of them add up to 24.',
        },
        {
          type: 'style',
          selector: '.film',
          prop: 'margin-top',
          approx: 24,
          every: true,
          at: 992,
          message:
            'The columns have no 24px top margin, so the second line of cards is still hard against the first. The vertical gutter defaults to zero, and it is the half of this that a g or gy class is usually added for.',
        },
        {
          type: 'style',
          selector: '#films',
          prop: 'margin-top',
          approx: -24,
          at: 992,
          message:
            'The row has no negative top margin. It cancels the top margin on the first line of columns, exactly as the negative side margins cancel their padding — without it the whole row would start 24 pixels lower than it should.',
        },
        {
          type: 'style',
          selector: '#films',
          prop: 'margin-left',
          approx: -12,
          at: 992,
          message:
            'The row has no negative left margin, so the leftmost column starts a gutter inside the container rather than flush with its edge. A gutter of 24 means the row pulls back 12 on each side.',
        },
        {
          type: 'layout',
          selector: '.film',
          box: 'width',
          min: 360,
          max: 390,
          every: true,
          at: 375,
          message:
            'At 375px each column should be the full 375px. At 351 the gutters are still off — the same 24 pixels, lost from a much smaller row.',
        },
        {
          type: 'dom',
          selector: '#films.g-4',
          count: 1,
          message:
            'The row does not carry g-4. A margin written on the cards themselves reaches a similar look and puts space outside the first and last ones too, which is exactly what the negative margin on a row exists to prevent.',
        },
        {
          type: 'dom',
          selector: '#films.g-0, #films.g-5, #films.gx-5',
          count: 0,
          message:
            'The row still carries g-0, or has been given g-5. g-0 is the bug. g-5 sets the horizontal gutter to 48, so the row pulls back 24 each side while its container only pads 12 — the row sticks out and the page scrolls sideways.',
        },
        {
          type: 'dom',
          selector: '.film.col-md-4',
          count: 6,
          message:
            'A column has lost its col-md-4. The grid was correct; only the gutter was turned off.',
        },
      ],
      hint: [
        'One class on the row:',
        '',
        '```html',
        '<div id="films" class="row g-4">',
        '```',
        '',
        'Step 4 is 24 pixels, and `g` with no axis letter sets both directions. Note what',
        'that means in practice: the horizontal half puts the row back to the default it',
        'should always have had, and the vertical half is the part you can actually see,',
        'because the vertical gutter starts at zero.',
        '',
        '`gy-4` would fix the visible problem and leave the horizontal gutters off, so the',
        'cards would still be touching sideways. And `g-5` is not "more of the same" — it',
        'makes the row wider than its container and the page scrolls sideways.',
      ].join('\n'),
      solution: { html: ROW('g-4') },
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-sizing',
      type: 'content',
      title: 'w and h: sizing by fraction',
      blocks: [
        {
          type: 'text',
          md: [
            'The last family, and the smallest. **`w-` and `h-` set a width or a height as a',
            'percentage of the parent**, and there are only four useful steps:',
            '',
            '| Class | Sets | Measured in a 936px container |',
            '| --- | --- | --- |',
            '| `w-25` | `width: 25%` | **234** |',
            '| `w-50` | `width: 50%` | **468** |',
            '| `w-75` | `width: 75%` | **702** |',
            '| `w-100` | `width: 100%` | **936** |',
            '',
            '`h-25` through `h-100` are the same for height, and `h-100` is the one that',
            'earns its place — it is what makes a card fill its grid column so that a row of',
            'cards all end up the same height.',
            '',
            '**These are percentages, not steps on the spacing scale.** The numbers look like',
            'the spacing numbers and mean something completely different: `w-50` is half, and',
            '`p-5` is 48 pixels. There is also `w-auto` and `h-auto`, which set the property',
            'back to `auto` — occasionally useful for undoing a `w-100` that a component put',
            'there.',
            '',
            'Measured at both grading widths, because the percentage is the point: a `w-50`',
            'box is **468 pixels at a 992px window and 175.5 at 375**. A fraction of the',
            'parent is right at every width, which a number of pixels never is.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**When to use these and when to use a column.** They overlap, and the line is',
            'clearer than it looks:',
            '',
            '- A **column class** is for something in a row, where the fractions have to',
            '  agree with their neighbours and the gutters matter. `col-6` is half of twelve',
            '  with padding and a gutter.',
            '- A **`w-` class** is for one element in isolation. `w-50` is half of its',
            '  parent, with no padding, no gutter, and nothing to agree with.',
            '',
            'So a card inside a grid gets `col-md-4`, and a search box that should be half',
            'the width of the panel it sits in gets `w-50`. Using `col-6` outside a row gets',
            'you Section 2 page 7 all over again; using `w-50` twice in a row gets you two',
            'half-width columns with no gutter between them.',
            '',
            '**And one real limitation:** `w-` has no infixes in Bootstrap 5. There is no',
            '`w-md-50`. If you need a width that changes at a breakpoint, that is what the',
            'column classes are for — which is a reasonable division, and worth knowing',
            'before you spend ten minutes looking for a class that does not exist.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Fractions of a parent',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <div class="border w-25 mb-2"><p class="m-0">w-25</p></div>',
              '  <div class="border w-50 mb-2"><p class="m-0">w-50</p></div>',
              '  <div class="border w-75 mb-2"><p class="m-0">w-75</p></div>',
              '  <div class="border w-100 mb-4"><p class="m-0">w-100</p></div>',
              '',
              '  <div class="border w-50 mx-auto p-3"><p class="m-0">w-50 mx-auto</p></div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Four fractions of the same container, and then the same half-width box centred with an auto margin on each side. Press 375 and every one of them shrinks in proportion, because these are percentages — at 992 the w-50 box is 468 pixels and at 375 it is 175.5. Try adding w-md-50 to anything and press Run: nothing happens, because the sizing classes take no infix.',
        },
      ],
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-sizing-task',
      type: 'task',
      title: 'Half the width, and centred',
      required: true,
      prompt: [
        'A bordered notice running the full width of the container.',
        '',
        'Make it **half the width of its parent** and **centred**, with two classes.',
        '',
        'Keep the `border` and the `p-3` it already has, and do not give it a width in',
        'pixels — the fraction is the point.',
        '',
        'Graded at **992px**, where the box should be **468px** wide with **234px** of',
        'margin on each side, and at **375px**, where it should be **175.5px** wide with',
        '**87.75px** either side. Those are the same two classes measured twice: a',
        'percentage is right at both widths and a pixel width can only be right at one.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: BOX('') },
      checks: [
        {
          type: 'layout',
          selector: '#box',
          box: 'width',
          approx: 468,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the box should be 468px wide, which is half of the 936px container. At 936 it is still full width; at 702 it is w-75, which is three quarters.',
        },
        {
          // An auto margin resolves to a real number once the browser has worked
          // it out, which is what makes "is it centred" measurable at all.
          type: 'style',
          selector: '#box',
          prop: 'margin-left',
          approx: 234,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the box has no 234px left margin, so it is not centred — it is half the width and sitting against the left edge. An auto margin on each side splits the leftover 468 pixels in two, and it reports back as a real number once the browser has worked it out.',
        },
        {
          type: 'style',
          selector: '#box',
          prop: 'margin-right',
          approx: 234,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the box has no 234px right margin. Centring needs an auto margin on BOTH sides: with one of them auto and the other zero, the box is pushed to one end instead of being centred.',
        },
        {
          // The narrow width is what refuses a pixel width: 468px would measure
          // 468 at both, and the container is only 351 wide at 375.
          type: 'layout',
          selector: '#box',
          box: 'width',
          approx: 175.5,
          tolerance: 6,
          at: 375,
          message:
            'At 375px the box should be 175.5px, which is half of the 351px container. A width of 468px gets the laptop right and is wider than the whole screen on a phone — a percentage is right at both widths and a pixel width can only be right at one.',
        },
        {
          type: 'style',
          selector: '#box',
          prop: 'margin-left',
          approx: 87.75,
          tolerance: 4,
          at: 375,
          message:
            'At 375px the box has no 87.75px left margin. The auto margins split whatever is left over at whatever width, which is why the same two classes work on a phone and on a monitor.',
        },
        {
          type: 'dom',
          selector: '#box.w-50',
          count: 1,
          message:
            'The box does not carry w-50. Note that this is a percentage rather than a step on the spacing scale: w-50 is half the parent, where p-5 is 48 pixels.',
        },
        {
          type: 'dom',
          selector: '#box.mx-auto',
          count: 1,
          message:
            'The box does not carry mx-auto. It is the Module 2 Section 4 centring trick as a class, and it needs the width to work on — auto margins split the leftover space, and a full-width block has none.',
        },
        {
          type: 'dom',
          selector: '#box.w-100, #box.w-75, #box.ms-auto, #box.me-auto, #box.col-6',
          count: 0,
          message:
            'One of the classes is close and not right. w-75 is three quarters and w-100 is the full width; ms-auto or me-auto on its own pushes the box to one end rather than centring it; and col-6 is a column class, which outside a row is just a block with padding.',
        },
        {
          type: 'dom',
          selector: '#box.p-3',
          count: 1,
          message:
            'The box has lost its p-3. It was in the starter and the task does not change it.',
        },
      ],
      hint: [
        'Two classes:',
        '',
        '```html',
        '<div id="box" class="border p-3 w-50 mx-auto">',
        '```',
        '',
        '`w-50` is `width: 50%`, and `mx-auto` is an auto margin on the left and the right.',
        'Neither works without the other: auto margins split the space that is left over,',
        'and a block element with no width has none left over because it already fills its',
        'parent.',
        '',
        'And not `col-6`. It is also half, and outside a row it is a block with 12 pixels',
        'of padding and no centring — the column classes belong inside a row and the',
        'sizing classes do not care where they are.',
      ].join('\n'),
      solution: { html: BOX('w-50 mx-auto') },
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-when-not-to',
      type: 'content',
      title: 'When to stop, and the end of the module',
      blocks: [
        {
          type: 'text',
          md: [
            'The utilities in this section are the ones it is easiest to overuse, because',
            'each one individually is so obviously harmless.',
            '',
            '```html',
            '<div class="d-flex justify-content-between align-items-center p-3 mb-4 mt-2 ms-3 me-3 w-75 mx-auto border rounded">',
            '```',
            '',
            'Eleven decisions in an attribute, and no name for any of them. Change the',
            'padding on all of these and it is a find-and-replace; work out why this one',
            'looks different from the one below it and it is a diff of two class lists.',
            '',
            '**The line, and it is a judgement rather than a rule: when the same long class',
            'list appears more than about three times, it wants a name.** At that point you',
            'write the CSS you have been writing since Module 2 — one `.notice` rule — and',
            'use it. A framework does not stop you doing that, and the best Bootstrap',
            'codebases are mostly grid and spacing utilities with a short stylesheet of',
            'their own for the things that repeat.',
            '',
            'Two smaller habits worth having:',
            '',
            '- **Prefer padding on the parent to margin on every child.** One `p-3` on a',
            '  container beats `m-3` on six things inside it, and it does not collapse.',
            '- **Pick one direction and stay in it.** Spacing everything with `mb-` reads',
            '  consistently; alternating `mb-` and `mt-` means two classes decide every gap',
            '  and you have to look at both.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**That is Module 4.** Six sections, and it is worth seeing what they add up to:',
            '',
            '1. **Loading a framework** — what one is, what it costs, the `<link>`, and',
            '   `container` against `container-fluid`.',
            '2. **Rows and twelve columns** — `row`, `col`, the twelve-twelfths rule, the',
            '   negative-margin gutter, and what happens past twelve.',
            '3. **Column sizing per breakpoint** — the infix, the 576/768/992/1200 ladder,',
            '   and `col-12 col-md-6 col-lg-4`.',
            '4. **Flex utilities** — `d-flex`, the alignment classes, `flex-md-row`,',
            '   `order-*`, and flex inside a grid column.',
            '5. **Visibility utilities** — `d-none d-md-block`, the nav swap, and the honest',
            '   reasons not to reach for either.',
            '6. **Spacing and sizing** — the 0-to-5 scale, the responsive variants, gutters,',
            '   and `w-`/`h-`.',
            '',
            'And the thread through all six: **none of it is a technique you did not already',
            'have.** Every class in this module is a declaration from Module 2 or Module 3',
            'with a short name, and the reason to learn the names is that the decisions',
            'behind them — how many columns, which breakpoints, which six spacing values —',
            'have already been made and agreed by everyone else using them.',
            '',
            'Next is the Module Challenge: six tasks in the sidebar that review the whole',
            'module, and four of the six passes it. After it comes the Mini Project, a',
            'responsive hero section built out of nothing but class names. Then Module 5,',
            'where the same page starts to look finished rather than merely correct.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The whole module in one page',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<header class="container-fluid border mb-4">',
              '  <div class="container d-flex justify-content-between align-items-center py-3">',
              '    <h1 class="m-0">The Roxy</h1>',
              '    <nav class="d-none d-md-block"><a href="#">Tickets</a></nav>',
              '    <nav class="d-md-none"><a href="#">Menu</a></nav>',
              '  </div>',
              '</header>',
              '',
              '<main class="container">',
              '  <div class="row g-4">',
              '    <section class="col-12 col-md-6 col-lg-8">',
              '      <div class="border p-4 h-100">',
              '        <h2 class="mt-0">This week</h2>',
              '        <p class="m-0">Four films, one screen.</p>',
              '      </div>',
              '    </section>',
              '    <section class="col-12 col-md-6 col-lg-4">',
              '      <div class="border p-4 h-100">',
              '        <h2 class="mt-0">Opening times</h2>',
              '        <p class="m-0">Doors open half an hour before every screening.</p>',
              '      </div>',
              '    </section>',
              '  </div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Every section of the module, in twenty lines and no stylesheet: a fluid band with a capped container inside it, a flex header with a nav swap, a row with a gutter, two columns on a three-rung ladder, padding from the scale and h-100 so the two panels match. Step through 375, 768, 992 and 1200 and watch all of it rearrange. This is roughly what the Mini Project asks you to build.',
        },
      ],
    },

    // ---------------------------------------------------------------- 12
    {
      id: 'p12-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: spacing and sizing',
      required: true,
      questions: [
        {
          q: 'What is the default vertical gutter between two lines of a wrapped row?',
          options: ['24px', '12px', 'Zero', 'The same as the horizontal one'],
          answerIndex: 2,
          explanation:
            'The horizontal gutter is 24 by default and the vertical one is zero, which is why a row that wraps has its second line of cards hard against the first. A g or gy class is usually added for exactly that: measured with g-4, the row takes a -24 pixel top margin and every column takes 24, which is the same cancelling trick one axis over.',
        },
        {
          q: 'Why does `g-0` make each column NARROWER rather than wider?',
          options: [
            'It does not; they get wider.',
            'With no negative margin the row cannot reach past its container padding, so it is 24px narrower overall.',
            'Because the padding is added to the outside.',
            'Because g-0 also removes the column classes.',
          ],
          answerIndex: 1,
          explanation:
            'Measured at 992: 320 per column by default and 312 with g-0. The negative margin is what lets a row reach past the 12 pixels of padding on each side of its container, and without it the whole row is 24 pixels narrower — so each third of it loses 8. It looks backwards until you remember where the 12 pixels went.',
        },
        {
          q: 'A row has `g-5` inside an ordinary container. What happens?',
          options: [
            'A 48-pixel gutter, as asked.',
            'The row sticks out 12 pixels each side and the page scrolls sideways.',
            'Nothing — g-5 does not exist.',
            'The columns stack.',
          ],
          answerIndex: 1,
          explanation:
            'g-5 sets the horizontal gutter to 48, so the row pulls back 24 on each side while its container only pads 12 — at a 992px window that is a row 1008 pixels wide inside a 992-pixel page. g-4 is the largest gutter that is safe inside an ordinary container, and if you really want 48 pixels between columns, put it inside them with padding, which never sticks out of anything.',
        },
        {
          q: 'How wide is a `w-50` box at a 375px window, inside a container?',
          options: ['50px', '175.5px', '468px', 'It needs an infix to work at 375'],
          answerIndex: 1,
          explanation:
            'The container is 351 pixels wide at 375, and half of that is 175.5 — measured. The sizing classes are percentages of the parent rather than steps on the spacing scale, which is the thing to keep straight: w-50 is half and p-5 is 48 pixels. There is no w-md-50 in Bootstrap 5; a width that changes at a breakpoint is what the column classes are for.',
        },
        {
          q: 'When is a long utility class list worth replacing with one named class?',
          options: [
            'Never — utilities are always better.',
            'When the same list appears more than about three times.',
            'As soon as it has more than three classes in it.',
            'Only if the design changes.',
          ],
          answerIndex: 1,
          explanation:
            'It is a judgement rather than a rule, and repetition is the signal: eleven decisions in an attribute with no name for any of them means changing the padding of all of them is a find-and-replace. At that point you write the one CSS rule you have been writing since Module 2 — the best Bootstrap codebases are mostly grid and spacing utilities with a short stylesheet of their own for the things that repeat.',
        },
      ],
    },
  ],
};

export default section;
