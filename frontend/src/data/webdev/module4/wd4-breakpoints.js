// Module 4, Section 3 — Column Sizing per Breakpoint.
//
// Authoring notes for whoever edits this next:
//  - THIS IS THE SECTION SECTION 2 KEPT PROMISING. Everything there was the
//    same fraction at every width, and said so. Here the infix arrives and the
//    columns finally reflow.
//  - WHAT IT MAY NOT DO. Module 3 Section 4 taught breakpoint ladders, source
//    order and the min-width rule, and GRADED two media conditions. So this
//    section states the min-width rule in one sentence, points at Module 3
//    Section 4 for why the ladder goes narrow-to-wide, and spends its pages on
//    the thing that is new: the infix, and the four numbers.
//  - NO MEDIA QUERY ANYWHERE. There is no CSS tab to write one in, and a task
//    that wanted one would be Module 3 again.
//  - THE 767/768 EXCEPTION. Decision 7 in CLAUDEwd3-5.md standardises on 375
//    and 992. Page 7 is the single documented exception, because its lesson IS
//    the boundary: `col-sm-6` and `col-md-6` are INDISTINGUISHABLE at 375 (both
//    inactive) and at 992 (both active), so the only widths that can tell them
//    apart are the ones between 576 and 767. Measured below. The exception is
//    recorded in WIDTH_EXCEPTIONS in sections.test.mjs, which is what keeps it
//    from spreading.
//  - EVERY NUMBER MEASURED, in the real frame, with this file's own fixtures:
//      col-12 col-md-6, two cells
//                               . 375 wide and stacked at 375 (row 151 tall);
//                                 480 each and one row at 992 (row 80 tall).
//      col-12 col-md-6 col-lg-4, three cells
//                               . 375 wide, three lines, row 227 tall at 375;
//                                 320 each, ONE line, row 80 tall at 992.
//                                 (At 768 it is 360 each on two lines, which is
//                                 the middle rung — taught, not graded.)
//      col-12 col-md-4, three cells
//                               . 540 each and stacked at 767; 240 each and one
//                                 line at 768. That one pixel is the whole of
//                                 page 6.
//      col-12 col-sm-6 against col-12 col-md-6, two cells
//                               . at 767: 270 each (sm is active) against 540
//                                 each (md is not). At 768: 360 each, IDENTICAL.
//                                 At 375 and at 992: identical as well.
//      col-12 col-md-8 col-lg-9 beside col-12 col-md-4 col-lg-3
//                               . both 375 and stacked at 375; 720 and 240 at
//                                 992.
//      col-md-6 with NO col-12 .. identical to col-12 col-md-6 at 375, 767, 768
//                                 and 992, because Bootstrap's `.row > *` already
//                                 sets width: 100%. Taught on page 10 as a
//                                 nuance and deliberately not graded: there is
//                                 no measurement that could tell them apart.

const FILMS = ['The Third Man', 'Rear Window', 'Brief Encounter'];
const TIMES = ['Friday, 8pm', 'Saturday, 7pm', 'Sunday, 3pm'];

const film = (i, cls) => [
  `    <div class="${cls}">`,
  `      <h3>${FILMS[i]}</h3>`,
  `      <p>${TIMES[i]}</p>`,
  '    </div>',
].join('\n');

/** n film cells in a row, each carrying the same classes. */
const listing = (n, cls) => [
  '<main class="container">',
  '  <h2>This week</h2>',
  '  <div id="films" class="row">',
  ...Array.from({ length: n }, (_, i) => film(i, cls)),
  '  </div>',
  '</main>',
].join('\n');

/** Page 9: a listing and a column of extras, each with its own ladder. */
const SIDEBAR = (mainCls, sideCls) => [
  '<main class="container">',
  '  <h2>This week</h2>',
  '  <div class="row">',
  `    <section id="listing" class="${mainCls}">`,
  '      <h3>Four films</h3>',
  '      <p>One screen, four nights, and a projector older than the car park.</p>',
  '    </section>',
  `    <section id="extras" class="${sideCls}">`,
  '      <h3>Also on</h3>',
  '      <p>Saturday matinee for members.</p>',
  '    </section>',
  '  </div>',
  '</main>',
].join('\n');

const section = {
  id: 'wd4-breakpoints',
  title: 'Column Sizing per Breakpoint',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-the-infix',
      type: 'content',
      title: 'The infix: one element, several widths',
      blocks: [
        {
          type: 'text',
          md: [
            'Every column in Section 2 was the same fraction of its row at every window',
            'size, and the section kept saying so. Here is the missing piece, and it is two',
            'letters:',
            '',
            '```html',
            '<div class="col-12 col-md-6">…</div>',
            '```',
            '',
            '**Full width up to a point, and half the row from that point on.** Read it as',
            'two statements about the same element:',
            '',
            '- `col-12` — twelve twelfths, which is the whole row. **No breakpoint in it, so',
            '  it applies at every width.**',
            '- `col-md-6` — six twelfths, **from the `md` breakpoint upwards**. The `md` is',
            '  the infix, and it means "from here up", never "at this size only".',
            '',
            'So on a phone the element is full width because only the first class applies.',
            'From 768 pixels up the second one applies too, it is more specific about the',
            'size, and it wins. Measured on this section\'s two-card fixture: **375 pixels',
            'wide and stacked at a 375px window, 480 each and side by side at 992.**',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**This is mobile-first, and it is the same idea Module 2 Section 6 taught** —',
            'write the narrow layout as the plain rule, and let a `min-width` query add the',
            'wide one on top. Bootstrap has simply pre-written the queries and given each',
            'one a two-letter name.',
            '',
            'Which means the reading order matters. A class list is a ladder:',
            '',
            '```html',
            '<div class="col-12 col-md-6 col-lg-4">…</div>',
            '```',
            '',
            '| From | Which class applies | Each cell is |',
            '| --- | --- | --- |',
            '| 0 up | `col-12` | the full row |',
            '| 768 up | `col-md-6` | a half |',
            '| 992 up | `col-lg-4` | a third |',
            '',
            '**Each one takes over from the one before and none of them turns off.** At 1400',
            'pixels all three classes are still applying; the `lg` one is just the most',
            'specific about the width, so it is the one you see.',
            '',
            'That is why the list is written narrow-to-wide, and why `col-12` comes first.',
            'Not because the order of class names in an attribute matters — it does not,',
            'HTML attributes are unordered — but because that is the order the ladder runs',
            'in, and reading it any other way makes it look like three fights rather than',
            'three steps.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Two cards, two layouts',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: listing(2, 'film col-12 col-md-6 border'),
          },
          caption:
            'Press 375 above the preview: two cards stacked, each the full width of the screen. Press 992: two cards side by side at 480 each. One class list, no stylesheet, and nothing in the file knows which of the two it is doing. Now change col-md-6 to col-md-4 and press Run — from 768 up each card is a third of the row and the right-hand third of the line is empty, because two thirds is all you asked for.',
        },
        {
          type: 'tip',
          md: [
            '**You cannot see any of this without the width switcher, and that is not a',
            'figure of speech.** The preview pane is about 470 pixels wide, which sits',
            'below `md`, `lg`, `xl` and `xxl` — so every breakpoint class in this section',
            'does exactly nothing in the pane as it sits, and a correct answer looks',
            'identical to an empty one.',
            '',
            'The presets above the preview are 375, 768, 992 and 1200. Use them constantly',
            'in this section. They are presentation only and can never change a verdict —',
            'the checks are graded in their own hidden frames at the widths the prompt names.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-md-task',
      type: 'task',
      title: 'Stacked on a phone, side by side on a laptop',
      required: true,
      prompt: [
        'Two film cards, currently a third of the row each at every width — which on a',
        'phone is about 123 pixels and unreadable.',
        '',
        'Give each card a class list that makes it **full width up to 767** and **half the',
        'row from 768 up**.',
        '',
        'Two classes per card. Keep the `film` class they already have, and drop the plain',
        '`col`: a column is either an equal share or a numbered fraction, and this task',
        'wants the fraction.',
        '',
        'Graded at **375px**, where each card should be the full **375** and the two should',
        'be stacked, and at **992px**, where they should be **480** each and side by side.',
        '',
        'Press 375 and 992 above the preview as you go — in the 470-pixel pane a',
        '`col-md-6` layout is invisible.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: listing(2, 'film col') },
      checks: [
        {
          type: 'layout',
          selector: '.film',
          box: 'width',
          min: 340,
          max: 380,
          every: true,
          at: 375,
          message:
            'At 375px each card should be the full width of the screen. If they are about 187 they are still halves at this width, which means the class has no md in it — a plain col-6 is a half on a phone as well as on a laptop.',
        },
        {
          type: 'layout',
          selector: '.film',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the two cards should be one above another. They are still side by side, which is what an unqualified column class does at every width — col-12 is the half of this that applies to a phone.',
        },
        {
          type: 'layout',
          selector: '.film',
          box: 'width',
          approx: 480,
          tolerance: 6,
          every: true,
          at: 992,
          message:
            'At 992px each card should be 480px, which is half of the 960px row. At 375 they are still full width, so no class is taking over above 768; at 320 they are thirds.',
        },
        {
          type: 'layout',
          selector: '.film',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the two cards should be side by side. If they are still stacked, the wide half of the ladder is missing — col-12 on its own is full width at every size, including a monitor.',
        },
        {
          type: 'dom',
          selector: '.film.col-12',
          count: 2,
          message:
            'The cards do not both carry col-12. That is the rung that applies on a phone: with no breakpoint in it, it is in force at every width until something more specific takes over.',
        },
        {
          type: 'dom',
          selector: '.film.col-md-6',
          count: 2,
          message:
            'The cards do not both carry col-md-6. The md is the infix and it means "from 768 up" — writing the media query yourself would reach the same layout, and there is no CSS tab here because the class is the lesson.',
        },
        {
          type: 'dom',
          selector: '.film.col',
          count: 0,
          message:
            'A card still carries the plain col from the starter. It is an equal share of the row at every width, which is exactly the behaviour this task is replacing.',
        },
        {
          type: 'dom',
          selector: '.film',
          count: 2,
          message:
            'There are no longer two cards.',
        },
      ],
      hint: [
        'Two classes on each card:',
        '',
        '```html',
        '<div class="film col-12 col-md-6">',
        '```',
        '',
        'And no `col`. The three are alternatives: `col` is an equal share, `col-12` is the',
        'whole row, `col-md-6` is a half from 768 up.',
        '',
        'If the 375 check passes and the 992 one does not, you have the narrow rung and no',
        'wide one. If it is the other way round, you have `col-6` where `col-md-6` was',
        'meant — a half at every width, phone included.',
      ].join('\n'),
      solution: { html: listing(2, 'film col-12 col-md-6') },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-the-four',
      type: 'content',
      title: 'The four breakpoints, and their numbers',
      blocks: [
        {
          type: 'text',
          md: [
            'There are five infixes, and four of them are numbers you have already seen:',
            '',
            '| Infix | Applies from | Called | A container is |',
            '| --- | --- | --- | --- |',
            '| *(none)* | 0 | extra small | the full window |',
            '| `sm` | **576** | small | 540 |',
            '| `md` | **768** | medium | 720 |',
            '| `lg` | **992** | large | 960 |',
            '| `xl` | **1200** | extra large | 1140 |',
            '| `xxl` | 1400 | extra extra large | 1320 |',
            '',
            '**There is no `xs` infix**, and that is the mobile-first rule in the naming:',
            'the unqualified class *is* the extra-small case. `col-12` is "twelve twelfths',
            'from zero up", and there is nothing narrower than zero to need a name.',
            '',
            'Module 3 Section 4 built a ladder on 992 and 1200 as ordinary `min-width`',
            'queries, which is where those two came from and why they should look familiar.',
            'The other two, 576 and 768, are the phone-to-tablet and tablet-to-laptop steps.',
            'None of the four is a real device size — nothing is exactly 768 pixels wide —',
            'and that is fine, because the number has to be *somewhere* and a shared',
            'somewhere is worth more than a precise one.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Which ones to use: as few as you can manage.**',
            '',
            'A class list with all five in it is almost always a mistake. Most layouts have',
            'two states — stacked and not stacked — and that is one infix:',
            '',
            '```html',
            '<div class="col-12 col-md-6">…</div>',
            '```',
            '',
            'Three states is a reasonable maximum, and it is the shape worth learning:',
            '',
            '```html',
            '<div class="col-12 col-md-6 col-lg-4">…</div>',
            '```',
            '',
            'One per line on a phone, two across on a tablet, three across on a laptop.',
            'Measured on three cards: **375 wide and three lines at 375, 360 each and two',
            'lines at 768, 320 each and one line at 992.**',
            '',
            'That middle rung is the thing the two-class version cannot do, and it is the',
            'reason to reach for a third: going from one column straight to three leaves a',
            'tablet with either very wide cards or very narrow ones.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Three cards, three rungs',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: listing(3, 'film col-12 col-md-6 col-lg-4 border'),
          },
          caption:
            'Step through all four presets. At 375 the three cards are stacked; at 768 they are 360 each, two on the first line and one on the second; at 992 they are 320 each on one line; at 1200 they are 380 each. One class list, four layouts, and the only thing in the file is three class names. Try deleting col-lg-4 and stepping through again: the tablet layout now continues all the way up.',
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-ladder-task',
      type: 'task',
      title: 'One per line, then two, then three',
      required: true,
      prompt: [
        'Three film cards, full width at every size because `col-12` is all they carry.',
        '',
        'Add the two rungs above it:',
        '',
        '1. **half the row from 768 up**',
        '2. **a third of the row from 992 up**',
        '',
        'Keep the `col-12`. Three classes per card, and the same three on each.',
        '',
        'Graded at **375px**, where each card should still be the full **375** and the',
        'three should be stacked, and at **992px**, where each should be **320** and all',
        'three on one line.',
        '',
        'The middle rung is not graded, because it is between this module\'s two grading',
        'widths — but it is the one worth looking at. Press **768** above the preview and',
        'you should see two cards of 360 on the first line and one on the second.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: listing(3, 'film col-12') },
      checks: [
        {
          // 320 is the top rung, and it is the one that goes missing: a student
          // who writes col-12 col-md-6 and stops has a correct-looking page at
          // 375 and at 768 and a two-across layout on a monitor.
          type: 'layout',
          selector: '.film',
          box: 'width',
          approx: 320,
          tolerance: 4,
          every: true,
          at: 992,
          message:
            'At 992px each card should be 320px, a third of the 960px row. At 480 the top rung is missing and the tablet layout is still running — col-md-6 does not stop applying at 992, it is simply overruled by anything more specific.',
        },
        {
          // ...and the row is one line. Three thirds is exactly twelve, so a
          // second line means the numbers do not come to twelve.
          type: 'layout',
          selector: '#films',
          box: 'height',
          max: 120,
          at: 992,
          message:
            'At 992px all three cards should be on one line, which makes the row about 80px tall. A taller row means the three widths come to more than twelve twelfths at this size.',
        },
        {
          type: 'layout',
          selector: '.film',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the three cards should all be on one line, side by side. If any of them is below another, the widths at this size come to more than twelve twelfths.',
        },
        {
          type: 'layout',
          selector: '.film',
          box: 'width',
          min: 340,
          max: 380,
          every: true,
          at: 375,
          message:
            'At 375px each card should still be the full width of the screen. If they are narrower, one of the new classes has no infix in it — col-6 and col-4 are a half and a third on a phone as well.',
        },
        {
          type: 'layout',
          selector: '.film',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the three cards should be one above another. They are side by side, which means something unqualified is overruling the col-12.',
        },
        {
          type: 'dom',
          selector: '.film.col-12',
          count: 3,
          message:
            'The cards do not all still carry col-12. It is the bottom rung and it stays — without it a phone falls back to whatever the row does with a child that has no column class.',
        },
        {
          type: 'dom',
          selector: '.film.col-md-6',
          count: 3,
          message:
            'The cards do not all carry col-md-6. That is the tablet rung: two across from 768 up.',
        },
        {
          type: 'dom',
          selector: '.film.col-lg-4',
          count: 3,
          message:
            'The cards do not all carry col-lg-4. That is the laptop rung: three across from 992 up. If you reached for col-xl-4 instead, the layout changes at 1200 rather than 992 and a 992px window still shows two cards across.',
        },
        {
          type: 'dom',
          selector: '.film.col-6, .film.col-4, .film.col',
          count: 0,
          message:
            'One of the new classes has no breakpoint in it. col-6 and col-4 apply from zero up, so they are a half and a third on a phone too — the infix is the whole difference between a rung and a flat rule.',
        },
      ],
      hint: [
        'Three classes, on each of the three cards:',
        '',
        '```html',
        '<div class="film col-12 col-md-6 col-lg-4">',
        '```',
        '',
        'Read it as a ladder from the left: full width from 0, a half from 768, a third',
        'from 992. Each rung overrules the one before it because it is more specific about',
        'the width, and none of them switches off — at 1400 pixels all three are still',
        'applying and `col-lg-4` is simply the one that wins.',
        '',
        'The most common slip here is `col-md-6 col-lg-4` with the `col-12` deleted,',
        'which looks tidier and loses nothing — and the second most common is writing',
        '`col-4` where `col-lg-4` was meant, which gives you three 125-pixel columns on a',
        'phone.',
      ].join('\n'),
      solution: { html: listing(3, 'film col-12 col-md-6 col-lg-4') },
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-breakpoints',
      type: 'quiz',
      title: 'Check-in: the infix',
      required: true,
      questions: [
        {
          q: 'What does `col-md-6` mean?',
          options: [
            'Six twelfths, on medium screens only.',
            'Six twelfths, from 768 pixels upwards.',
            'Six twelfths, up to 768 pixels.',
            'The sixth column of a medium grid.',
          ],
          answerIndex: 1,
          explanation:
            'Every Bootstrap breakpoint is min-width based, so an infix means "from here up" and never "at this size only". `col-md-6` is in force at 768, at 1200 and at 2000 — it stops being what you see only when something more specific about the width, like `col-lg-4`, takes over.',
        },
        {
          q: 'Why is there no `col-xs-6`?',
          options: [
            'It was removed in Bootstrap 5 and has no replacement.',
            'Because the unqualified class is the extra-small case: `col-6` applies from zero up.',
            'Because phones do not support the grid.',
            'It exists, but only inside a container-fluid.',
          ],
          answerIndex: 1,
          explanation:
            'Mobile-first means the plain rule is the narrow one, so `col-6` already is "a half from zero up" and there is nothing narrower than zero for an infix to point at. Bootstrap 4 did have `col-xs-*` and renamed it to exactly this; the class you write for a phone is the one with no breakpoint in it.',
        },
        {
          q: 'A card has `col-12 col-md-6 col-lg-4`. How wide is it at a 1400px window?',
          options: [
            'The full row — col-12 is listed first.',
            'A third of the row — col-lg-4 is the most specific width that applies.',
            'A half — col-md-6 is the middle value.',
            'It depends on the order of the class names.',
          ],
          answerIndex: 1,
          explanation:
            'All three classes are applying at 1400: 1400 is above 0, above 768 and above 992. The one you see is the one whose media query is most specific about the width, which is `col-lg-4`. The order of class names in the attribute makes no difference at all — HTML attributes are unordered — and the convention of writing them narrow-to-wide is for the reader.',
        },
        {
          q: 'Which breakpoint number goes with `lg`?',
          options: ['768', '992', '1200', '1400'],
          answerIndex: 1,
          explanation:
            'The four to know are 576 for sm, 768 for md, 992 for lg and 1200 for xl, with 1400 for xxl above them. Two of those you met in Module 3 Section 4 as ordinary min-width queries, which is the point — a Bootstrap breakpoint is a media query somebody else wrote and gave a two-letter name.',
        },
        {
          q: 'How many infixes does a typical layout need?',
          options: [
            'All five, so every screen is covered.',
            'One or two — most layouts have two or three states, not six.',
            'None; the grid reflows on its own.',
            'One per column in the row.',
          ],
          answerIndex: 1,
          explanation:
            'Most layouts are stacked or not stacked, which is one infix: `col-12 col-md-6`. Three states is a reasonable maximum, and the usual third rung exists because going straight from one column to three leaves a tablet with cards that are either too wide or too narrow. A list with all five in it is almost always a layout nobody actually asked for.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-min-width',
      type: 'content',
      title: '"From here up", and the pixel it turns on',
      blocks: [
        {
          type: 'text',
          md: [
            'One rule, and every mistake in this section comes from forgetting it:',
            '',
            '**Every Bootstrap breakpoint is `min-width`. An infix means "from this width',
            'up", for ever.**',
            '',
            'Which has a consequence worth stating in numbers. `col-md-6` turns on at',
            'exactly **768**, so:',
            '',
            '| Window | `col-12 col-md-6` gives | Measured |',
            '| --- | --- | --- |',
            '| 767 | full width, stacked | **540** each, in a 540 container |',
            '| 768 | half the row, side by side | **360** each, in a 720 container |',
            '',
            'One pixel apart, and the layout is a different layout. So **"below md" means',
            '767 and less**, and if you want to check that a phone layout is right, 767 is',
            'the width to look at — not 768, which is already showing you the other branch.',
            '',
            'That is the same thing Module 3 Section 4 said about a `min-width` ladder; the',
            'only new part is that the number is now attached to a two-letter name.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And this is what makes `sm` and `md` worth being careful about.**',
            '',
            'They are one step apart in the name and 192 pixels apart in effect, and a page',
            'using the wrong one looks completely correct on the two sizes most people check:',
            '',
            '| Window | `col-12 col-sm-6` | `col-12 col-md-6` |',
            '| --- | --- | --- |',
            '| 375 | full width | full width |',
            '| **620** | **halves** | full width |',
            '| **767** | **270 each** | **540 each** |',
            '| 768 | 360 each | 360 each |',
            '| 992 | 480 each | 480 each |',
            '',
            'Identical at the top, identical at the bottom, and different only in the band',
            'between 576 and 767 — large phones held sideways, and small tablets. Measured',
            'at 767: **270 pixels each with `sm`, where `md` gives 540.**',
            '',
            'Two cards at 270 pixels is not obviously wrong, which is exactly the problem.',
            'It is the kind of bug that ships, and the only way to find it is to look at a',
            'width in the middle.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**There is no "up to this width" class.** Bootstrap has no `col-md-down-12` and',
            'no maximum-width infix at all.',
            '',
            'If you want "two across on a phone and one on a laptop" — which is unusual and',
            'occasionally right — you get it by making the narrow case the plain class and',
            'the wide case the infixed one: `col-6 col-md-12`. The ladder always runs',
            'upwards; what changes is which rung is which.',
            '',
            'That is also why `col-12` is worth writing even where it changes nothing. It',
            'says out loud what the phone does, in a list that otherwise only talks about',
            'laptops.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'sm against md, at the width that tells them apart',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <!-- Press 768 and these two rows look identical.',
              '       Press 375 and they look identical. Now resize to about 700. -->',
              '  <div class="row">',
              '    <div class="col-12 col-sm-6 border"><p>col-sm-6</p></div>',
              '    <div class="col-12 col-sm-6 border"><p>col-sm-6</p></div>',
              '  </div>',
              '',
              '  <div class="row">',
              '    <div class="col-12 col-md-6 border"><p>col-md-6</p></div>',
              '    <div class="col-12 col-md-6 border"><p>col-md-6</p></div>',
              '  </div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'The presets above the preview are 375, 768, 992 and 1200, and at every one of them these two rows are the same. Drag the browser window itself to about 700 pixels and they separate: the sm pair goes side by side at 576 and the md pair waits until 768. That band is where a wrong infix lives, and nothing in the file looks wrong.',
        },
      ],
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-boundary-task',
      type: 'task',
      title: 'Fix the breakpoint that is one step too early',
      required: true,
      prompt: [
        'These two cards are meant to be full width on anything smaller than a tablet and',
        'half the row from a tablet up. On a phone they are right and on a laptop they are',
        'right, and somewhere in the middle they are not: at 700 pixels they are two',
        'narrow columns.',
        '',
        'One infix is wrong. Change it.',
        '',
        '**This is the one task in the module graded at 767 and 768**, and the reason is',
        'the whole lesson: `col-sm-6` and `col-md-6` are indistinguishable at 375 (neither',
        'applies) and at 992 (both do). The only widths that can tell them apart are the',
        'ones between 576 and 767.',
        '',
        '| Width | Each card should be |',
        '| --- | --- |',
        '| **767px** | **540** — the full width of the container, stacked |',
        '| **768px** | **360** — half the row, side by side |',
        '',
        'At 767 the cards are 270 each at the moment, which is the bug, measured.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: listing(2, 'film col-12 col-sm-6') },
      checks: [
        {
          // 767 is the only width that can see this. 540 against 270 is a
          // factor of two, so the range is generous either side.
          type: 'layout',
          selector: '.film',
          box: 'width',
          min: 450,
          every: true,
          at: 767,
          message:
            'At 767px each card should be 540px — the full width of the container, because 767 is below md. At 270 they are halves already, which means the infix is sm: that one turns on at 576, so everything from a large phone upwards is getting the tablet layout.',
        },
        {
          type: 'layout',
          selector: '.film',
          rel: 'stacked',
          at: 767,
          message:
            'At 767px the two cards should be one above another. 767 is one pixel below the md breakpoint, and that is the last width at which the phone layout should be what you see.',
        },
        {
          // ...and 768, which both the bug and the fix pass. It is here so the
          // task cannot be passed by taking the wide rung off altogether.
          type: 'layout',
          selector: '.film',
          box: 'width',
          approx: 360,
          tolerance: 6,
          every: true,
          at: 768,
          message:
            'At 768px each card should be 360px — half of the 720px container. If they are 720 the wide rung has gone altogether, which does fix the 767 measurement and leaves you with a page that never goes two across.',
        },
        {
          type: 'layout',
          selector: '.film',
          rel: 'sameRow',
          at: 768,
          message:
            'At 768px the two cards should be side by side. That is the first width at which md applies, and the layout has to change there rather than later.',
        },
        {
          type: 'dom',
          selector: '.film.col-md-6',
          count: 2,
          message:
            'The cards do not carry col-md-6. The 6 was right and the sm was not: md is 768 and sm is 576, which is 192 pixels of large phones getting a layout meant for tablets.',
        },
        {
          type: 'dom',
          selector: '.film.col-sm-6',
          count: 0,
          message:
            'A card still carries col-sm-6. Leaving it on beside col-md-6 changes nothing above 768 and keeps the bug below it, because sm still turns on at 576.',
        },
        {
          type: 'dom',
          selector: '.film.col-12',
          count: 2,
          message:
            'The cards have lost their col-12. It was correct in the starter — it is the rung that says what a phone does, and only the infix on the other class was wrong.',
        },
        {
          type: 'dom',
          selector: '.film',
          count: 2,
          message:
            'There are no longer two cards.',
        },
      ],
      hint: [
        'One letter pair:',
        '',
        '```html',
        '<div class="film col-12 col-md-6">',
        '```',
        '',
        '`sm` is 576 and `md` is 768. The cards were going two-across from 576 up, so',
        'every window between 576 and 767 — a large phone held sideways, a small tablet —',
        'was getting a layout meant for something wider.',
        '',
        'Do not simply delete the `col-sm-6`. That makes the 767 check pass and breaks the',
        '768 one: the cards would then be full width at every size, including a monitor.',
        'The rung is right and its breakpoint was wrong.',
      ].join('\n'),
      solution: { html: listing(2, 'film col-12 col-md-6') },
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-pairing',
      type: 'content',
      title: 'Two columns, two ladders, and the numbers that have to agree',
      blocks: [
        {
          type: 'text',
          md: [
            'Everything so far has used the same class list on every cell. A real layout',
            'usually has two different things in the row — a listing and a sidebar, a form',
            'and a preview — and then each one needs its own ladder.',
            '',
            '```html',
            '<div class="row">',
            '  <section class="col-12 col-md-8 col-lg-9">The listing</section>',
            '  <section class="col-12 col-md-4 col-lg-3">The extras</section>',
            '</div>',
            '```',
            '',
            '**Read it down the columns rather than along the rows.** At each rung the two',
            'numbers have to come to twelve:',
            '',
            '| From | Listing | Extras | Total |',
            '| --- | --- | --- | --- |',
            '| 0 | 12 | 12 | each takes a line of its own |',
            '| 768 | 8 | 4 | **12** |',
            '| 992 | 9 | 3 | **12** |',
            '',
            'Which is Section 2\'s rule once per breakpoint. Get one of the pairs wrong and',
            'the layout is correct at every other width and wrapped at that one — `col-md-8`',
            'beside `col-md-6` comes to fourteen, so the sidebar drops below the listing',
            'between 768 and 991 and reappears beside it at 992.',
            '',
            'Measured on the fixture below: both full width and stacked at 375, and **720',
            'and 240** at 992.',
          ].join('\n'),
        },
        {
          type: 'tip',
          md: [
            '**The twelve-twelfths rule has one deliberate exception: `col-12` on both.**',
            '',
            'Twelve and twelve comes to twenty-four, which is why they stack — and that is',
            'the whole point of the bottom rung. A row wrapping is not a failure; it is the',
            'mechanism. The only thing that makes a wrap a bug is when you did not mean it.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A listing and a sidebar, down three rungs',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: SIDEBAR('col-12 col-md-8 col-lg-9 border', 'col-12 col-md-4 col-lg-3 border'),
          },
          caption:
            'At 375 the extras sit below the listing and both are full width. At 768 they are 480 and 240. At 992 they are 720 and 240 — the sidebar stays about the same and the listing takes the extra room, which is usually what you want. Change the col-md-4 to col-md-6 and press 768: the pair comes to fourteen and the sidebar drops onto its own line at that width only.',
        },
      ],
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-sidebar-task',
      type: 'task',
      title: 'A sidebar that only exists on a laptop',
      required: true,
      prompt: [
        'A listing and a column of extras, both full width at every size.',
        '',
        'Give each of them a ladder, so that:',
        '',
        '- up to 767 both are full width, one above the other;',
        '- from 992 up the listing takes **three quarters** of the row and the extras take',
        '  **one quarter**, side by side.',
        '',
        'Two classes each, on top of the `col-12` they already have. Use the `lg` infix,',
        'so the change happens at 992 — and remember the pair has to come to twelve.',
        '',
        'Graded at **375px**, where both should be the full **375** and stacked, and at',
        '**992px**, where the listing should be **720** and the extras **240**.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: SIDEBAR('col-12', 'col-12') },
      checks: [
        {
          type: 'layout',
          selector: '#listing',
          box: 'width',
          approx: 720,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the listing should be 720px, which is nine twelfths of the 960px row. At 960 it has no wide rung yet; at 640 it is a col-lg-8, which is two thirds rather than three quarters.',
        },
        {
          type: 'layout',
          selector: '#extras',
          box: 'width',
          approx: 240,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the extras should be 240px, which is three twelfths. Nine and three come to twelve: if the extras are 320 the pair comes to twelve plus one and the sidebar drops onto its own line.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the two sections should be side by side. If they are still stacked, either one of them has no lg rung or the two numbers come to more than twelve.',
        },
        {
          type: 'layout',
          selector: '#listing',
          box: 'width',
          min: 340,
          max: 380,
          at: 375,
          message:
            'At 375px the listing should still be the full width of the screen. If it is 281 the quarter-and-three-quarters split is applying on a phone too, which means a class is missing its infix.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the two sections should be one above another. A sidebar 94 pixels wide is not a sidebar, which is why the bottom rung of both ladders is col-12.',
        },
        {
          type: 'dom',
          selector: 'section#listing.col-lg-9',
          count: 1,
          message:
            'The listing does not carry col-lg-9. Nine twelfths is three quarters, and the lg infix is what holds it back until 992 — col-9 on its own would be three quarters on a phone as well.',
        },
        {
          type: 'dom',
          selector: 'section#extras.col-lg-3',
          count: 1,
          message:
            'The extras section does not carry col-lg-3. Three twelfths is the quarter that pairs with the listing\'s nine.',
        },
        {
          type: 'dom',
          selector: '.row > section.col-12',
          count: 2,
          message:
            'Both sections should still carry col-12. It was in the starter and it is the rung that keeps them stacked on a phone.',
        },
        {
          type: 'dom',
          selector: '.row > section',
          count: 2,
          message:
            'There are no longer two sections directly inside the row.',
        },
        {
          type: 'dom',
          selector: '.row > section.col-9, .row > section.col-3',
          count: 0,
          message:
            'One of the new classes has no infix in it. col-9 and col-3 apply from zero up, so the phone gets a 94-pixel sidebar beside a 281-pixel listing — the lg is what holds the split back until there is room for it.',
        },
      ],
      hint: [
        'One class on each, added to the `col-12` already there:',
        '',
        '```html',
        '<section id="listing" class="col-12 col-lg-9">',
        '<section id="extras" class="col-12 col-lg-3">',
        '```',
        '',
        'Nine twelfths and three twelfths: three quarters and one quarter, and nine plus',
        'three is twelve.',
        '',
        'If the two sections are still stacked at 992, add your two numbers up. Anything',
        'over twelve wraps, and it wraps silently — `col-lg-9` beside `col-lg-4` comes to',
        'thirteen and looks exactly like a missing class.',
      ].join('\n'),
      solution: { html: SIDEBAR('col-12 col-lg-9', 'col-12 col-lg-3') },
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-leaving-things-out',
      type: 'content',
      title: 'What you can leave out, and what you cannot',
      blocks: [
        {
          type: 'text',
          md: [
            'Two loose ends, and one of them will save you an argument.',
            '',
            '**`col-12` can be left out, and you should write it anyway.**',
            '',
            '```html',
            '<div class="col-md-6">…</div>        <!-- works -->',
            '<div class="col-12 col-md-6">…</div> <!-- the same thing -->',
            '```',
            '',
            'Measured at 375, 767, 768 and 992: **identical at every one.** The reason is',
            'that Bootstrap already gives every direct child of a row `width: 100%`, so a',
            'cell with no unqualified column class is full width regardless.',
            '',
            'Write it anyway. The class list is the only place a reader can find out what',
            'the layout does on a phone, and "nothing is said about it" and "it is full',
            'width" are not the same sentence even when they render the same.',
            '',
            '**And `col-md` with no number is a real thing.**',
            '',
            '```html',
            '<div class="col-12 col-md">…</div>',
            '```',
            '',
            '"Full width up to 767, then an equal share of the row." It is the plain `col`',
            'from Section 2 with a breakpoint attached, and it is useful for the same',
            'reason: you do not have to know how many siblings there will be.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**That is the grid.** Container, row, columns, and a breakpoint on any column',
            'that needs one. There is genuinely not much more of it, and it is worth saying',
            'what you can now build:',
            '',
            '- any number of equal cards that go from one per line to two to three;',
            '- a listing with a sidebar that becomes a stack on a phone;',
            '- a gallery that wraps by itself;',
            '- all of it without a stylesheet.',
            '',
            'What the grid still cannot do is anything *inside* a column: a header with a',
            'brand on the left and links pushed to the right, a card whose button sits at',
            'the bottom, two things centred against each other. Those are flexbox questions',
            '— which you answered with your own CSS in Module 2 — and Section 4 is the',
            'class names for them.',
            '',
            'And there is one more thing a column cannot do, which is **not exist**. A',
            '`col-lg-3` sidebar is 240 pixels on a laptop and a full-width block on a phone,',
            'and sometimes what you want on the phone is for it to be gone — which is',
            'Section 5, the visibility utilities.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'col-md with no number',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: listing(3, 'film col-12 col-md border'),
          },
          caption:
            'Stacked at 375 and three equal columns of 320 from 768 up, with no number anywhere in the class list. Add a fourth card with the same classes and press Run: four columns of 240, and nothing else in the file changed. That is the Section 2 argument for a plain col, with a breakpoint on it so a phone still gets one per line.',
        },
      ],
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: columns per breakpoint',
      required: true,
      questions: [
        {
          q: 'A layout uses `col-12 col-sm-6` where `col-12 col-md-6` was meant. At which window width would you notice?',
          options: [
            '375',
            '700',
            '992',
            '1200',
          ],
          answerIndex: 1,
          explanation:
            'The two are identical below 576 (neither applies) and identical from 768 up (both do). They differ only in the band between, so a check at 375 and 992 — the two sizes most people look at — finds nothing. Measured at 767: 270 pixels each with sm against 540 with md. That band is large phones held sideways and small tablets, and it is where this kind of bug ships from.',
        },
        {
          q: 'Why is "below md" 767 rather than 768?',
          options: [
            'A rounding error in Bootstrap.',
            'Because md is a min-width of 768, so 768 itself is already the wide branch.',
            'Because browsers count from zero.',
            'It is 768; 767 is a myth.',
          ],
          answerIndex: 1,
          explanation:
            'Every Bootstrap breakpoint is min-width, so `col-md-6` is in force at exactly 768 and above. Measured one pixel apart: 540 per card at 767 and 360 at 768. If you want to check a phone layout, 767 is the width to look at — 768 is showing you the other layout and will tell you the phone case is fine when it is not.',
        },
        {
          q: 'A row has a `col-lg-9` and a `col-lg-4`. What happens at a 992px window?',
          options: [
            'They share the row, 9 to 4.',
            'The second drops onto its own line, because nine and four come to thirteen.',
            'The second is shrunk to three twelfths.',
            'Nothing — the lg infix prevents wrapping.',
          ],
          answerIndex: 1,
          explanation:
            'The twelve-twelfths rule applies once per breakpoint, so the pair at each rung has to add up. Thirteen does not fit and a row wraps, so the sidebar drops below the listing at 992 and above — and because the bug is per-rung, a layout can be perfectly correct at 375 and 768 and wrong only from 992 up.',
        },
        {
          q: 'What does `col-12 col-md` do?',
          options: [
            'Nothing — `col-md` needs a number.',
            'Full width up to 767, then an equal share of the row from 768 up.',
            'Full width at every size.',
            'Twelve columns on medium screens.',
          ],
          answerIndex: 1,
          explanation:
            'It is the plain `col` from Section 2 with a breakpoint attached: an equal share of whatever is left, but only from md up. Three of them are thirds from 768 and a fourth makes them quarters, with no other edit — and on a phone each one is still a line of its own, which is what the col-12 is for.',
        },
        {
          q: 'Is `col-md-6` on its own, with no `col-12`, broken?',
          options: [
            'Yes — the phone case is undefined.',
            'No. Bootstrap already gives a row child width: 100%, so it is identical at every width; writing col-12 is for the reader.',
            'Yes, below 576 only.',
            'No, and writing col-12 is always a mistake.',
          ],
          answerIndex: 1,
          explanation:
            'Measured at 375, 767, 768 and 992: identical both ways, because `.row > *` already sets width: 100%. It is still worth writing, for the same reason you write anything twice in a class list — the attribute is the only place a reader finds out what the layout does on a phone, and "nothing is said about it" reads differently from "it is full width".',
        },
      ],
    },
  ],
};

export default section;
