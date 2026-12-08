// Module 3, Section 6 — CSS Grid for Responsive Layout.
//
// Authoring notes for whoever edits this next:
//  - WHY GRID IS HERE AT ALL. CLAUDEwd2.md deferred it out of Module 2 with
//    "could go in a later module", and the Module 3 re-angle (see
//    CLAUDEwd3-5.md) freed a slot for it. So this is the first grid anybody in
//    this course has seen, and page 1 has to introduce the whole idea rather
//    than extend something.
//  - NO `style` CHECK ON `display`, as everywhere else: the probe element
//    blockifies it. `cssRule` for "did you write display: grid" and geometry
//    for "did it work".
//  - COMPUTED grid-template-columns IS A RESOLVED TRACK LIST, not what was
//    written: `repeat(3, 1fr)` reports back as "304px 304px 304px" at a 992px
//    frame. So it is useless as a `value` check, and worse than useless as a
//    `not` — resolving an authored track list through an absolutely positioned
//    probe element has the same problem `display` does. Every "which track
//    definition is this" question in this file is therefore answered by
//    `cssRule` on the source plus geometry on the result.
//  - EVERY NUMBER MEASURED, in a 16px-padded main (content 327 at a 375px
//    frame, 736 at 768, 944 at 992), six cells, 16px gap:
//      repeat(3, 1fr) ........... #grid 275px tall at 375 AND at 768 AND at
//                                 992 — it never reflows. Cell 107.5 at 375,
//                                 304 at 992.
//      repeat(auto-fit, minmax(240px, 1fr))
//                               . #grid 857 / 420 / 420 / 275 at
//                                 375 / 620 / 768 / 992. Cell 312 / 352 / 304.
//      the same with auto-fill .. IDENTICAL, with six items. The two can only
//                                 be told apart when there are fewer items
//                                 than tracks, which is page 7 and 8's whole
//                                 subject.
//      TWO cells at 992:
//        auto-fit ............... cell 464, tracks "464px 464px 0px" — the
//                                 empty track collapsed to zero.
//        auto-fill .............. cell 304, tracks "304px 304px 304px" — the
//                                 empty track kept.
//      first cell with grid-column: span 2, auto-fit
//                               . 363.5 at 375, 720 at 768, 624 at 992.
//  - THE 363.5 IS A REAL BUG AND PAGE 9 TEACHES IT. At 375 an auto-fit grid
//    has ONE column, so `span 2` makes the grid create a second implicit
//    column and the whole grid becomes wider than its container. The fix is to
//    reset the span at narrow widths, which page 10 grades — using the range
//    syntax from Section 4, and `(width < 600px)` rather than
//    `(max-width: 600px)` so it is not a condition Module 2 already graded.
//  - PAGE 8'S GUARDS ARE MOSTLY PINS. Its wrong routes are "you wrote the wrong
//    track definition", and `not` needs a value to exclude — which a resolved
//    track list cannot safely provide (see above). The gap `not` is a genuine
//    guard; the rest of the work is done by `cssRule` on `auto-fit` plus the
//    375 and 992 measurements, and the browser harness confirms each wrong
//    route fails with the message that names it.

/** A gallery cell. */
const cell = (n, piece) => [
  '    <div class="cell">',
  `      <h3>${piece}</h3>`,
  `      <p>Stoneware, piece ${n}.</p>`,
  '    </div>',
].join('\n');

const PIECES = ['Soup bowl', 'Tall mug', 'Platter', 'Jug', 'Tumbler', 'Teapot'];

const gallery = (count) => [
  '<main>',
  '  <h2>Gallery</h2>',
  '  <div id="grid">',
  ...PIECES.slice(0, count).map((piece, i) => cell(i + 1, piece)),
  '  </div>',
  '</main>',
].join('\n');

/** Pages 1 to 6 and 9 to 10: six pieces. */
const GRID_HTML = gallery(6);

/** Pages 7 and 8: two pieces, which is where auto-fit and auto-fill differ. */
const TWO_HTML = gallery(2);

/** The cell decoration, which no task here changes. */
const CELL_CSS = [
  'main {',
  '  padding: 16px;',
  '}',
  '',
  '.cell {',
  '  box-sizing: border-box;',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
].join('\n');

/** Page 10's gallery, with one piece marked as the feature. */
const FEATURE_HTML = [
  '<main>',
  '  <h2>Gallery</h2>',
  '  <div id="grid">',
  '    <div class="cell feature">',
  '      <h3>Soup bowl</h3>',
  '      <p>Stoneware, tenmoku glaze. This month\'s piece.</p>',
  '    </div>',
  ...PIECES.slice(1, 6).map((piece, i) => cell(i + 2, piece)),
  '  </div>',
  '</main>',
].join('\n');

const section = {
  id: 'wd3-grid',
  title: 'CSS Grid for Responsive Layout',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-grid-basics',
      type: 'content',
      title: 'display: grid, and columns you name in advance',
      blocks: [
        {
          type: 'text',
          md: [
            'Flexbox arranges things **along a line**. You say "put these in a row", and',
            'the browser works out where each one goes from how big it is and what you',
            'said about growing and wrapping. It is very good at that and it has one',
            'blind spot: you never actually said how many columns there are.',
            '',
            '**CSS Grid is the other way round. You describe the columns, and the items',
            'fall into them.**',
            '',
            '```css',
            '#grid {',
            '  display: grid;',
            '  grid-template-columns: 1fr 1fr 1fr;',
            '  gap: 16px;',
            '}',
            '```',
            '',
            'Three declarations and the shapes are all familiar. `display: grid` goes on',
            'the container, exactly as `display: flex` does. `gap` works exactly as it did',
            'in flexbox, and it spaces rows as well as columns. The new one is in the',
            'middle, and it is the whole of grid to start with:',
            '',
            '**`grid-template-columns` lists the columns, one value each.**',
            '',
            'So `1fr 1fr 1fr` is three columns. `200px 1fr` is two: one of 200 pixels and',
            'one taking the rest. `1fr 2fr` is two columns where the second is twice the',
            'width of the first. The number of values is the number of columns, which is',
            'the thing to hold on to.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**What `fr` is.** It is a unit that only exists inside a grid, and it means **a',
            'share of the space left over**.',
            '',
            'If that sounds like `flex-grow`, it is the same idea with a tidier spelling.',
            '`1fr 1fr 1fr` is "three equal shares". `2fr 1fr` is "two shares and one share",',
            'so the first column is two-thirds of the space. The browser takes the',
            'container, subtracts the gaps, and divides what is left in those proportions.',
            '',
            'Which is why `fr` is nearly always what you want for a column, and why',
            'percentages are nearly always what you do not: `33.333%` three times over',
            'does not account for the gaps and overflows by exactly two gaps\' worth. `1fr`',
            'does the arithmetic for you, including the gaps.',
            '',
            'Two more things that come free, and they are the reason grid is worth the',
            'section:',
            '',
            '**The rows happen by themselves.** You listed three columns and the grid has',
            'six items in it, so there are two rows. You never said so. Add a seventh item',
            'and there are three rows. This is why a gallery is so much shorter in grid',
            'than in anything else.',
            '',
            '**Everything lines up in both directions.** In a wrapping flex row, each row',
            'works out its own heights, so the second row of cards need not line up with',
            'the first. In a grid, a row is a row across the whole thing. That is the one',
            'thing flexbox genuinely cannot do.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Six pieces in three columns',
          tabs: ['html', 'css'],
          files: {
            html: GRID_HTML,
            css: [
              CELL_CSS,
              '',
              '#grid {',
              '  display: grid;',
              '  grid-template-columns: 1fr 1fr 1fr;',
              '  gap: 16px;',
              '}',
            ].join('\n'),
          },
          caption:
            'Three columns and two rows, and the CSS only mentions the columns. Change the track list to 1fr 1fr and you get two columns and three rows, with no other edit. Then try 200px 1fr to see a fixed column next to a flexible one, and 2fr 1fr for a two-thirds split. Now press 375 above the preview and look at what happens, because the next three pages are about that.',
        },
        {
          type: 'warning',
          md: [
            'Press 375 on that example before you go on, because it is the limitation this',
            'whole section is working towards.',
            '',
            '`grid-template-columns: 1fr 1fr 1fr` means **three columns, always**. On a',
            '375-pixel phone you get three columns about 107 pixels wide, which is not a',
            'layout — and unlike a wrapping flex row, a grid does not reflow on its own,',
            'because you told it exactly how many columns to have.',
            '',
            'Measured: the grid is 275 pixels tall at 375, at 768 and at 992. Identical. It',
            'is not responsive in the slightest, and that is not grid being bad at this —',
            'it is you having been too specific. Page 4 is the fix, and it is one',
            'declaration.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-grid-task',
      type: 'task',
      title: 'Three columns and two rows',
      required: true,
      prompt: [
        'Six pieces in a gallery. Lay them out in a grid.',
        '',
        '1. Make `#grid` a grid with `display: grid`',
        '2. Give it a `grid-template-columns` of **1fr 1fr 1fr** — three equal columns',
        '3. Give it a `gap` of **16px**',
        '',
        'You never say anything about rows. Six items in three columns makes two rows,',
        'and the grid works that out.',
        '',
        'Use `1fr` rather than `33%`. Three columns of 33% do not account for the two',
        'gaps between them and overflow by 32 pixels; `1fr` divides what is left after',
        'the gaps, which is what you actually meant. One of the checks reads your',
        'stylesheet for it.',
        '',
        'Graded at **992px**, where the three columns should come out **304px** each.',
        'This layout is deliberately not responsive yet — at 375 you will get three very',
        'narrow columns, which is the problem pages 3 and 4 solve.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: GRID_HTML,
        css: `${CELL_CSS}\n\n/* Three declarations on #grid. */\n`,
      },
      checks: [
        {
          // Geometry first: 304 is three equal columns of a 944px content box
          // once the two 16px gaps are taken out.
          type: 'layout',
          selector: '.cell',
          box: 'width',
          approx: 304,
          tolerance: 2,
          every: true,
          at: 992,
          message:
            'At 992px each cell should be 304px wide, which is the 944px column divided three ways with two 16px gaps taken out. If they are full width the container is not a grid yet; if they are 314 the gap is missing.',
        },
        {
          // ...and the rows, which nobody declared.
          type: 'layout',
          selector: '#grid',
          box: 'height',
          min: 220,
          max: 330,
          at: 992,
          message:
            'At 992px the grid should be about 275px tall, which is two rows of cells plus one gap. If it is much shorter the six cells are all on one row, and if it is much taller they are in a single column.',
        },
        {
          // `display` is read from the source, never compared as a computed
          // value: the probe element blockifies it.
          type: 'cssRule',
          selector: '#grid',
          prop: 'display',
          value: 'grid',
          message:
            'There is no display: grid on #grid. It goes on the container, exactly as display: flex does, and nothing else in this task works until it is there.',
        },
        {
          // The track list in the SOURCE. The computed value is a resolved
          // list of pixels — "304px 304px 304px" — so it cannot tell 1fr from
          // 33% from 304px.
          type: 'cssRule',
          selector: '#grid',
          prop: 'grid-template-columns',
          value: '1fr',
          message:
            'There is no 1fr in the grid-template-columns on #grid. Three columns of 33% come out 304 wide too and then overflow by the two gaps, and three columns of 304px stop being right the moment the window changes — fr is the unit that divides what is left after the gaps.',
        },
        {
          type: 'style',
          selector: '#grid',
          prop: 'column-gap',
          approx: 16,
          at: 992,
          message:
            '#grid needs a gap of 16px. It works exactly as it did in flexbox, and in a grid it spaces the rows as well as the columns.',
        },
        {
          type: 'style',
          selector: '#grid',
          prop: 'row-gap',
          approx: 16,
          at: 992,
          message:
            'There is no gap between the two rows. One gap declaration does both directions, so if the columns are spaced and the rows are not, something has set column-gap on its own.',
        },
        {
          // The container/item mix-up: a track list on a cell does nothing,
          // because a cell has no columns.
          type: 'style',
          selector: '.cell',
          prop: 'padding-top',
          approx: 16,
          every: true,
          at: 992,
          message:
            'The cells have lost their padding. The decoration in the starter was correct — only the three declarations on the container are new.',
        },
        {
          type: 'style',
          selector: '.cell',
          prop: 'column-gap',
          not: '16px',
          at: 992,
          message:
            'The gap has landed on .cell as well, where it does nothing: gap spaces out a grid container\'s children, and a cell is not arranging anything. It belongs on #grid.',
        },
      ],
      hint: [
        'One rule, three declarations:',
        '',
        '```css',
        '#grid {',
        '  display: grid;',
        '  grid-template-columns: 1fr 1fr 1fr;',
        '  gap: 16px;',
        '}',
        '```',
        '',
        'All three go on the container, which is the same split flexbox had: the thing',
        'doing the arranging owns the arrangement.',
        '',
        'Count the values in the track list and you have counted the columns. `1fr 1fr',
        '1fr` is three; `1fr 1fr` would be two and you would get three rows instead. And',
        'the rows are never mentioned at all — six items in three columns is two rows,',
        'and the grid knows that without being told.',
      ].join('\n'),
      solution: {
        html: GRID_HTML,
        css: [
          CELL_CSS,
          '',
          '#grid {',
          '  display: grid;',
          '  grid-template-columns: 1fr 1fr 1fr;',
          '  gap: 16px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-repeat',
      type: 'content',
      title: 'repeat(), and minmax()',
      blocks: [
        {
          type: 'text',
          md: [
            'Two functions before the one that makes a grid responsive, because that one',
            'is built out of both.',
            '',
            '**`repeat()` saves you typing the same track over and over.**',
            '',
            '```css',
            '/* These two are identical. */',
            'grid-template-columns: 1fr 1fr 1fr 1fr;',
            'grid-template-columns: repeat(4, 1fr);',
            '```',
            '',
            'Two arguments: how many, and what. It is purely a shorthand for three columns',
            'and a genuine necessity for twelve — and a twelve-column grid is exactly what',
            'Module 4 is about, so this is worth being comfortable with.',
            '',
            'It composes, too: `repeat(2, 200px 1fr)` is four columns, 200px, 1fr, 200px,',
            '1fr. You will not need that often and it explains what the function actually',
            'does, which is repeat a *pattern* rather than a track.',
            '',
            '**`minmax()` gives one track a floor and a ceiling.**',
            '',
            '```css',
            'grid-template-columns: minmax(200px, 1fr) 2fr;',
            '```',
            '',
            'Two arguments, a minimum and a maximum, and that first column is now "a share',
            'of the space, but never less than 200 pixels". If the window gets narrow',
            'enough that its share would be 150, it stays 200 and something else gives.',
            '',
            'The shape should look familiar: it is `clamp()` from Section 2 with one fewer',
            'argument, applied to a grid track. The pairing you will use most is',
            '`minmax(240px, 1fr)` — "at least 240, otherwise share" — and the next page is',
            'about why.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'A note on `minmax()` that saves an afternoon: **`1fr` as the minimum does not',
            'work the way you expect, and `auto` is usually what you meant.**',
            '',
            '`minmax(1fr, 2fr)` is invalid — `fr` is not allowed as a minimum, because a',
            'minimum has to be a definite size and a share of the leftover space is not one',
            'until the leftover space is known. `minmax(auto, 1fr)` is legal and means',
            '"never smaller than the content, otherwise share", which is what a plain `1fr`',
            'already does.',
            '',
            'So in practice `minmax()` takes a real length as its minimum — `240px`,',
            '`20ch`, `auto` — and `1fr` as its maximum. Written any other way round it is',
            'either illegal or the same as something simpler.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'repeat and minmax, side by side',
          tabs: ['html', 'css'],
          files: {
            html: GRID_HTML,
            css: [
              CELL_CSS,
              '',
              '/* Identical to 1fr 1fr 1fr, and it scales to twelve. */',
              '#grid {',
              '  display: grid;',
              '  grid-template-columns: repeat(3, 1fr);',
              '  gap: 16px;',
              '}',
              '',
              '/* Try this instead: a sidebar that never gets too narrow. */',
              '/*',
              '#grid {',
              '  grid-template-columns: minmax(200px, 1fr) 2fr;',
              '}',
              '*/',
            ].join('\n'),
          },
          caption:
            'The first version is the three columns from page 1, written shorter. Swap to the second and you get two columns, the first never narrower than 200 pixels and the second twice its share — step down through the widths and watch the first column stop shrinking while the second keeps going. Note that both versions still have a fixed number of columns at every width, which is the thing the next page fixes.',
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-auto-fit',
      type: 'content',
      title: 'repeat(auto-fit, minmax(240px, 1fr))',
      blocks: [
        {
          type: 'text',
          md: [
            'Here is the line. It is the single most useful thing in CSS Grid and it is',
            'worth learning by heart:',
            '',
            '```css',
            '#grid {',
            '  display: grid;',
            '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
            '  gap: 16px;',
            '}',
            '```',
            '',
            'Read it from the inside out and every piece is something you already know:',
            '',
            '- `minmax(240px, 1fr)` — a column at least 240 pixels wide, otherwise a share',
            '  of the space. That is page 3.',
            '- `repeat(..., ...)` — several of those. Also page 3.',
            '- **`auto-fit` instead of a number** — "as many as fit". That is the new part,',
            '  and it is one word.',
            '',
            'So the whole declaration says: **fit in as many columns as you can, each at',
            'least 240 pixels wide, and share out whatever is left over.**',
            '',
            'There is no number of columns in it, and there is no media query. The browser',
            'counts the columns itself, from the container it is actually in, at every',
            'width.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'What that gives you, measured on the six-piece gallery in this section:',
            '',
            '| Window | Columns | The grid is |',
            '| --- | --- | --- |',
            '| 375px | one | 857px tall, six rows |',
            '| 620px | two | 420px tall, three rows |',
            '| 768px | two | 420px tall, three rows |',
            '| 992px | three | 275px tall, two rows |',
            '',
            'And the arithmetic is worth doing once, because it is the same arithmetic as',
            'the wrapping row in Section 5: at 992 the content box is 944 pixels, three',
            'columns of 240 plus two 16px gaps come to 752, four would need 1008 — so three',
            'fit and each one grows to 304.',
            '',
            '**This is the same idea as Section 5\'s `flex: 1 1 300px`, and the comparison',
            'is worth making because the difference is real:**',
            '',
            '| | `flex: 1 1 300px` with wrap | `repeat(auto-fit, minmax(240px, 1fr))` |',
            '| --- | --- | --- |',
            '| Written on | the items | the container |',
            '| Rows line up | no — each row is independent | **yes, across the whole grid** |',
            '| A short last row | items stretch to fill it | columns stay put |',
            '',
            'That middle row is the one that matters. In a wrapping flex row, three cards',
            'on the first line and one on the second gives you a lonely full-width card at',
            'the bottom, because it grows to fill its row. In a grid it stays one column',
            'wide and the rest of the row is empty — which is almost always what a gallery',
            'should look like.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A gallery with no media query in it',
          tabs: ['html', 'css'],
          files: {
            html: GRID_HTML,
            css: [
              CELL_CSS,
              '',
              '/* One declaration does all of it. */',
              '#grid {',
              '  display: grid;',
              '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
              '  gap: 16px;',
              '}',
            ].join('\n'),
          },
          caption:
            'Step through 375, 620, 768 and 992 above the preview: one column, then two, then two, then three, and the rows always line up. There is no media query in the file and no number of columns either. Then change the 240px to 160px and step through again — now you get two columns on a phone, because you have said a cell needs less room. The number is a statement about your content.',
        },
        {
          type: 'tip',
          md: [
            'The `240px` is the only number you have to choose, and the way to choose it is',
            'the way Section 4 said to choose a breakpoint: **make the window narrower until',
            'a cell looks too cramped to read, and use that width.**',
            '',
            'It is a far better number to have to pick than a breakpoint, for one reason:',
            'it is a fact about your content rather than about a screen. "A card of this',
            'kind needs 240 pixels" stays true on a phone, in a sidebar, in a modal, and on',
            'a screen size nobody has built yet.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-grid',
      type: 'quiz',
      title: 'Check-in: tracks and auto-fit',
      required: true,
      questions: [
        {
          q: 'How many columns does `grid-template-columns: 200px 1fr 1fr` make?',
          options: ['One', 'Two', 'Three', 'As many as fit'],
          answerIndex: 2,
          explanation:
            'Three — the number of values is the number of columns. The first is 200 pixels and the other two share what is left equally. Counting the values is the single most useful habit when reading somebody else\'s grid.',
        },
        {
          q: 'Why is `1fr 1fr 1fr` better than `33.333% 33.333% 33.333%`?',
          options: [
            'It is shorter to type.',
            '`fr` divides what is left after the gaps, so it does not overflow.',
            'Percentages are not allowed in a track list.',
            'They are identical.',
          ],
          answerIndex: 1,
          explanation:
            'Three columns of 33.333% come to 100% of the container and then the two gaps are added on top, so the grid overflows by 32 pixels. `fr` is a share of the space *left over* once the gaps are taken out, so the arithmetic always works — and it keeps working when you change the gap.',
        },
        {
          q: 'What does `auto-fit` replace in `repeat(auto-fit, minmax(240px, 1fr))`?',
          options: [
            'The minimum width.',
            'The number of columns.',
            'The gap.',
            'The `1fr`.',
          ],
          answerIndex: 1,
          explanation:
            '`repeat()` normally takes a count — `repeat(3, 1fr)`. `auto-fit` is that count replaced by "as many as fit", so the browser counts the columns itself from the container it is actually in. That is what makes the declaration responsive with no media query and no number of columns in it anywhere.',
        },
        {
          q: 'A `grid-template-columns: repeat(3, 1fr)` grid on a 375px phone gives you what?',
          options: [
            'One column, because grid reflows automatically.',
            'Three columns about 107 pixels wide.',
            'Three columns that overflow the screen.',
            'An error.',
          ],
          answerIndex: 1,
          explanation:
            'Three columns, always — that is what you asked for. Grid does not reflow on its own the way a wrapping flex row does, because you told it exactly how many columns to have. Measured: the grid is 275 pixels tall at 375, at 768 and at 992, which is identical. `auto-fit` is what hands the counting back to the browser.',
        },
        {
          q: 'What can a grid do that a wrapping flex row cannot?',
          options: [
            'Have a gap between items.',
            'Make the rows line up with each other across the whole layout.',
            'Reflow without a media query.',
            'Have items of different widths.',
          ],
          answerIndex: 1,
          explanation:
            'A row in a grid is a row across the whole grid, so the second row of cells lines up with the first. In a wrapping flex row each line works out its own heights independently, and nothing connects them. Both can reflow without a query and both can have gaps, so that is the difference that actually decides which to reach for.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-auto-fit-task',
      type: 'task',
      title: 'A gallery that counts its own columns',
      required: true,
      prompt: [
        'The same six pieces. Lay them out so that the number of columns is decided by',
        'how much room there is, with no media query anywhere.',
        '',
        '1. Make `#grid` a grid with `display: grid`',
        '2. Give it `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))`',
        '3. Give it a `gap` of **16px**',
        '',
        'Graded at **375px**, **768px** and **992px**, by how tall the grid ends up:',
        '',
        '| Width | Columns | Grid height |',
        '| --- | --- | --- |',
        '| **375px** | one | about **857** |',
        '| **768px** | two | about **420** |',
        '| **992px** | three | about **275** |',
        '',
        'A fixed `repeat(3, 1fr)` is 275 tall at all three, so the 375 check is the one',
        'that tells them apart. Step through the widths with the switcher above the',
        'preview to watch the columns appear.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: GRID_HTML,
        css: `${CELL_CSS}\n\n/* Three declarations on #grid, and one of them is the whole lesson. */\n`,
      },
      checks: [
        {
          // The narrow end leads: it is the only width at which a fixed
          // three-column grid and an auto-fit one differ, measured.
          type: 'layout',
          selector: '#grid',
          box: 'height',
          min: 700,
          at: 375,
          message:
            'At 375px the six cells should be in a single column, which makes the grid about 857px tall. If it is about 275 you have a fixed number of columns — three columns of 107 pixels on a phone — and a grid only counts its own columns if you let it with auto-fit.',
        },
        {
          type: 'layout',
          selector: '#grid',
          box: 'height',
          min: 360,
          max: 520,
          at: 768,
          message:
            'At 768px there should be two columns and three rows, which makes the grid about 420px tall. Two columns of 240 plus the gap need 496px and three would need 752, so 736 fits exactly two.',
        },
        {
          type: 'layout',
          selector: '#grid',
          box: 'height',
          min: 220,
          max: 330,
          at: 992,
          message:
            'At 992px there should be three columns and two rows, which makes the grid about 275px tall. Three columns of 240 plus two gaps come to 752 and four would need 1008, so 944 fits three.',
        },
        {
          type: 'layout',
          selector: '.cell',
          box: 'width',
          approx: 304,
          tolerance: 3,
          every: true,
          at: 992,
          message:
            'At 992px each cell should be 304px wide — three columns sharing the 944px content box with two 16px gaps taken out. The minmax minimum is 240 and the 1fr maximum is what makes them grow past it to fill the row.',
        },
        {
          type: 'cssRule',
          selector: '#grid',
          prop: 'display',
          value: 'grid',
          message:
            'There is no display: grid on #grid.',
        },
        {
          // The computed track list is a resolved list of pixels, so only the
          // source can say whether this was auto-fit or a hard-coded count.
          type: 'cssRule',
          selector: '#grid',
          prop: 'grid-template-columns',
          value: 'auto-fit',
          message:
            'There is no auto-fit in the grid-template-columns on #grid. A hard-coded count plus two media queries reaches the same three layouts and is not what this task is about: auto-fit hands the counting to the browser, so it works in a sidebar and at widths nobody thought about.',
        },
        {
          type: 'cssRule',
          selector: '#grid',
          prop: 'grid-template-columns',
          value: 'minmax(240px',
          message:
            'There is no minmax(240px, 1fr) in the track list. auto-fit on its own has nothing to count — it needs to know how wide a column has to be before it can work out how many fit, and that minimum is the one number you choose.',
        },
        {
          type: 'style',
          selector: '#grid',
          prop: 'column-gap',
          approx: 16,
          at: 992,
          message:
            '#grid needs a gap of 16px. It also changes the arithmetic: the gaps come out of the space before the columns divide what is left.',
        },
        {
          type: 'style',
          selector: '#grid',
          prop: 'padding-top',
          not: '16px',
          at: 992,
          message:
            'The 16px has landed on #grid as padding rather than as a gap. A gap goes between the cells and a padding goes around the outside of the grid, and the cells already have padding of their own.',
        },
      ],
      hint: [
        'One rule:',
        '',
        '```css',
        '#grid {',
        '  display: grid;',
        '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
        '  gap: 16px;',
        '}',
        '```',
        '',
        'Build the middle line from the inside out if it looks like a lot at once.',
        '`minmax(240px, 1fr)` is one column: at least 240 wide, otherwise a share.',
        '`repeat(auto-fit, ...)` is as many of those as fit. There is no number of columns',
        'anywhere in it, which is the point.',
        '',
        'If the 375 check is the only one failing, look for a count in your `repeat()`.',
        '`repeat(3, ...)` is three columns on a phone as well as on a laptop — measured',
        'at 275 pixels tall at every width, which is the same grid three times over.',
      ].join('\n'),
      solution: {
        html: GRID_HTML,
        css: [
          CELL_CSS,
          '',
          '#grid {',
          '  display: grid;',
          '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
          '  gap: 16px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-auto-fill',
      type: 'content',
      title: 'auto-fit against auto-fill',
      blocks: [
        {
          type: 'text',
          md: [
            'There is a second keyword that looks interchangeable with `auto-fit` and is',
            'not, and the difference is invisible until one specific thing happens.',
            '',
            '```css',
            'grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));',
            'grid-template-columns: repeat(auto-fit,  minmax(240px, 1fr));',
            '```',
            '',
            'Both work out how many 240-pixel columns fit. They differ in what they do',
            'about **columns with nothing in them**:',
            '',
            '- **`auto-fill` keeps the empty tracks.** Room for three columns and two',
            '  items? You get three columns and the third is empty.',
            '- **`auto-fit` collapses them.** Room for three and two items? The third',
            '  column collapses to zero width, and the two remaining columns share all the',
            '  space between them.',
            '',
            'Measured, at a 992-pixel window with two cells and room for three columns:',
            '',
            '| | Each cell comes out | The track list resolves to |',
            '| --- | --- | --- |',
            '| `auto-fill` | **304px** | `304px 304px 304px` |',
            '| `auto-fit` | **464px** | `464px 464px 0px` |',
            '',
            'That `0px` at the end of the second row is the collapse, visible. The two',
            'cells then grow into the space it gave up, because their maximum is `1fr`.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And with six items in room for three columns, the two are identical** —',
            'measured, at every width. There are no empty tracks, so there is nothing to',
            'keep or collapse.',
            '',
            'Which is why this catches people: you write `auto-fill`, it works perfectly for',
            'months, and then the gallery has two items in it one day and they are huddled',
            'at the left of a three-column row with a third of the width empty. Nothing',
            'changed except the data.',
            '',
            '**So which?**',
            '',
            '`auto-fit` is the right default. "Make the items I have fill the space" is',
            'nearly always what you mean, and it is what makes a gallery look deliberate',
            'with four items and with forty.',
            '',
            '`auto-fill` is right when the empty columns are **meaningful** — a calendar',
            'where the 29th, 30th and 31st are missing and the grid still has to line up, a',
            'seating plan, a form laid out on a fixed set of columns. In those cases the',
            'gap is the information.',
            '',
            'The names are, honestly, the wrong way round for how most people think about',
            'it. One way to keep them straight: **`auto-fill` fills the row with tracks,',
            'and `auto-fit` fits the row to your items.**',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Two pieces, two keywords',
          tabs: ['html', 'css'],
          files: {
            html: TWO_HTML,
            css: [
              CELL_CSS,
              '',
              '/* There is room for three columns and there are two pieces. */',
              '#grid {',
              '  display: grid;',
              '  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));',
              '  gap: 16px;',
              '}',
            ].join('\n'),
          },
          caption:
            'Press 992 above the preview: two cells at 304 pixels each and a third of the row standing empty, because auto-fill kept the track it had no item for. Change auto-fill to auto-fit and press Run, and the two cells grow to 464 each and fill the row. Then press 375 and notice the two keywords look identical again, because at one column wide there is no empty track to argue about.',
        },
      ],
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-fix-the-gallery',
      type: 'task',
      title: 'Fix the gallery with two pieces in it',
      required: true,
      prompt: [
        'The gallery is down to two pieces. On a laptop they sit at the left of the row',
        'at 304 pixels each, with a third of the width standing empty.',
        '',
        'There is one word wrong in the stylesheet. Change it so the two cells fill the',
        'row.',
        '',
        'Everything else is correct — leave the `minmax(240px, 1fr)`, the `gap` and the',
        'cell decoration exactly as they are.',
        '',
        'Two things that will not pass:',
        '',
        '1. `repeat(2, 1fr)`. It makes these two cells fill the row and it is a claim',
        '   about how many pieces there are — a third piece would break it, and on a',
        '   phone it gives you two columns of 155 pixels.',
        '2. Removing the gap to make the cells wider.',
        '',
        'Graded at **992px** and **375px**. At 992 each cell should be about **464px**',
        'wide; at 375 they should be in a single column, about **312** wide each.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: TWO_HTML,
        css: [
          CELL_CSS,
          '',
          '#grid {',
          '  display: grid;',
          '  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));',
          '  gap: 16px;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The symptom, measured: 304 against the 464 they should be.
          type: 'layout',
          selector: '.cell',
          box: 'width',
          min: 430,
          every: true,
          at: 992,
          message:
            'At 992px each cell is still about 304px wide, so a third of the row is empty. auto-fill keeps a column it has no item for; auto-fit collapses it to zero width and lets the two cells grow into the space.',
        },
        {
          // The source, which is the only place the keyword exists: the
          // computed track list is a resolved list of pixels.
          type: 'cssRule',
          selector: '#grid',
          prop: 'grid-template-columns',
          value: 'auto-fit',
          message:
            'There is no auto-fit in the track list. One word changes: auto-fill fills the row with tracks, and auto-fit fits the row to the items you actually have.',
        },
        {
          // The hard-coded count, which fixes 992 and breaks 375.
          type: 'layout',
          selector: '.cell',
          box: 'width',
          min: 290,
          every: true,
          at: 375,
          message:
            'At 375px the cells are about 155px wide, which means the number of columns is hard-coded. repeat(2, 1fr) does make these two cells fill a laptop row, and it is a claim about how many pieces there are — on a phone it gives two unreadable columns, and a third piece would break it.',
        },
        {
          type: 'cssRule',
          selector: '#grid',
          prop: 'grid-template-columns',
          value: 'minmax(240px',
          message:
            'The minmax(240px, 1fr) has gone from the track list. It was correct: it is what tells auto-fit how wide a column has to be before it can work out how many fit.',
        },
        {
          type: 'style',
          selector: '#grid',
          prop: 'column-gap',
          not: '0px',
          at: 992,
          message:
            'The gap has gone. Taking it out does make the cells wider, by 8 pixels each, and it is not the problem — the empty third column was.',
        },
        {
          type: 'style',
          selector: '#grid',
          prop: 'column-gap',
          approx: 16,
          at: 992,
          message:
            'The gap is no longer 16px. It was correct in the starter; only one word in the track list was wrong.',
        },
        {
          type: 'dom',
          selector: '.cell',
          count: 2,
          message:
            'There are no longer two cells. Adding a third piece does fill the row, and the gallery has two pieces in it — the layout has to work with the items it has.',
        },
        {
          type: 'style',
          selector: '.cell',
          prop: 'padding-top',
          approx: 16,
          every: true,
          at: 992,
          message:
            'The cells have lost their padding. The decoration was correct.',
        },
      ],
      hint: [
        'One word:',
        '',
        '```css',
        '#grid {',
        '  display: grid;',
        '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
        '  gap: 16px;',
        '}',
        '```',
        '',
        '`auto-fill` worked out that three columns fit and made three, leaving the last',
        'one empty. `auto-fit` works out the same three and then collapses the ones with',
        'nothing in them to zero width — so the two cells you do have divide the whole',
        'row between them and come out 464 pixels each.',
        '',
        'The mnemonic from the last page, if the names keep swapping themselves over:',
        '`auto-fill` fills the row with **tracks**, and `auto-fit` fits the row to your',
        '**items**.',
      ].join('\n'),
      solution: {
        html: TWO_HTML,
        css: [
          CELL_CSS,
          '',
          '#grid {',
          '  display: grid;',
          '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
          '  gap: 16px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-spans',
      type: 'content',
      title: 'grid-column: making one item wider',
      blocks: [
        {
          type: 'text',
          md: [
            'Everything so far has treated the items as interchangeable. Usually one of',
            'them is not — a featured piece, the first article, the one that should be',
            'twice the size of the rest.',
            '',
            'That is the first property in this section that goes on an **item** rather',
            'than on the container:',
            '',
            '```css',
            '.feature {',
            '  grid-column: span 2;',
            '}',
            '```',
            '',
            '"Take two columns instead of one." The rest of the grid flows around it',
            'without being told anything: the items after it carry on filling the',
            'remaining cells, and a new row appears if one is needed.',
            '',
            'Measured on the six-piece gallery, with `auto-fit` and a 240px minimum: at a',
            '992px window there are three columns of 304, and a cell spanning two comes out',
            '**624** — two columns plus the 16px gap that is now inside it. That last part',
            'is worth noticing, because it is why spans do not break your gaps.',
            '',
            '`grid-row: span 2` is the same thing downwards, and `grid-column: span 3` and',
            'so on do what you would guess. There is a much larger syntax here — named',
            'lines, explicit start and end positions, `grid-area` — and `span` is the part',
            'that earns its keep in ordinary layouts.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And here is the trap, which is specific to combining a span with',
            '`auto-fit`.**',
            '',
            'At 375 pixels the gallery has **one** column. An item asking to span two',
            'columns in a one-column grid does not get clamped — the grid creates a second',
            'column to satisfy it, and that column is outside the track list you defined.',
            'The grid becomes wider than its container and the page scrolls sideways.',
            '',
            'Measured: the spanning cell comes out **363 pixels** wide in a 327-pixel',
            'container. Which is Section 1 all over again, from a direction nobody expects.',
            '',
            'The fix is to stop asking, at the widths where there is only one column:',
            '',
            '```css',
            '.feature {',
            '  grid-column: span 2;',
            '}',
            '',
            '@media (width < 600px) {',
            '  .feature {',
            '    grid-column: span 1;',
            '  }',
            '}',
            '```',
            '',
            'And note what that is: **the first media query this section has needed.** Five',
            'pages of responsive grid with none at all, and then one for the thing that',
            'genuinely is a structural change — "on a phone, the feature is not special" —',
            'which is exactly the division Section 4 page 6 and Section 5 page 6 both',
            'argued for. The range syntax is from Section 4 as well; `(max-width: 599px)`',
            'is the same query spelled the older way.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A featured piece, and the width where it stops being one',
          tabs: ['html', 'css'],
          files: {
            html: FEATURE_HTML,
            css: [
              CELL_CSS,
              '',
              '#grid {',
              '  display: grid;',
              '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
              '  gap: 16px;',
              '}',
              '',
              '.feature {',
              '  grid-column: span 2;',
              '}',
              '',
              '/* Without this, the span overflows a phone. Try deleting it. */',
              '@media (width < 600px) {',
              '  .feature {',
              '    grid-column: span 1;',
              '  }',
              '}',
            ].join('\n'),
          },
          caption:
            'At 992 the first piece is 624 pixels wide, across two of the three columns, and the other five flow around it. At 768 it takes both columns and the row to itself. Press 375 and it is an ordinary cell again. Now delete the media query and press 375 once more: the grid invents a second column to satisfy the span, becomes wider than the page, and scrolls sideways.',
        },
      ],
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-span-task',
      type: 'task',
      title: 'Feature one piece, without breaking the phone',
      required: true,
      prompt: [
        'The first piece in the gallery carries a `feature` class as well as `cell`.',
        'Make it twice the width of the others — and make sure that does not overflow a',
        'phone.',
        '',
        '1. Give `.feature` a `grid-column` of **span 2**',
        '2. Add a media query for `(width < 600px)` and, inside it, give `.feature` a',
        '   `grid-column` of **span 1**',
        '',
        'Both parts. Without the second one, an item asking for two columns in a',
        'one-column grid makes the grid create an extra column and run off the side of',
        'the page — measured at 363 pixels wide inside a 327-pixel container.',
        '',
        'Write the condition as `(width < 600px)`, the range spelling from Section 4.',
        'The spacing around the `<` is up to you.',
        '',
        'Graded at **992px**, **768px** and **375px**:',
        '',
        '| Width | Columns | The feature should be |',
        '| --- | --- | --- |',
        '| **992px** | three | about **624** — two columns plus the gap |',
        '| **768px** | two | about **720** — the whole row |',
        '| **375px** | one | about **312** — an ordinary cell, and fitting |',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: FEATURE_HTML,
        css: [
          CELL_CSS,
          '',
          '/* The grid is done. The feature needs a span, and a limit. */',
          '#grid {',
          '  display: grid;',
          '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
          '  gap: 16px;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The overflow leads: it is the half everybody forgets, and the
          // number it produces (363 in a 327 container) is the one that needs
          // explaining.
          type: 'layout',
          selector: '.feature',
          box: 'width',
          max: 340,
          at: 375,
          message:
            'At 375px the featured cell is wider than the page. There is only one column at that width, so an item asking to span two makes the grid invent a second column outside the track list and the whole grid becomes wider than its container. The media query is what stops it asking.',
        },
        {
          type: 'layout',
          selector: '.feature',
          box: 'width',
          approx: 624,
          tolerance: 8,
          at: 992,
          message:
            'At 992px the featured cell should be about 624px wide: two of the three 304px columns plus the 16px gap that is now inside it. If it is 304 the span is missing; if it is 944 it is spanning all three.',
        },
        {
          type: 'layout',
          selector: '.feature',
          box: 'width',
          min: 650,
          at: 768,
          message:
            'At 768px there are two columns, so the featured cell should span both and take the whole row — about 720px. If it is about 360 the span is not applying at this width, which usually means the media query condition is catching more than it should.',
        },
        {
          // The ordinary cells must stay ordinary, which is what makes the
          // feature a feature.
          type: 'layout',
          selector: '.cell:last-child',
          box: 'width',
          approx: 304,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the last cell should still be one column wide, 304px. If it is 624 as well, the span is on .cell rather than on .feature and every piece is now featured.',
        },
        {
          type: 'cssRule',
          selector: '.feature',
          prop: 'grid-column',
          value: 'span 2',
          message:
            'There is no grid-column: span 2 on .feature. It is the first property in this section that goes on an item rather than on the container — a span is a fact about one cell.',
        },
        {
          type: 'cssRule',
          selector: '.feature',
          prop: 'grid-column',
          value: 'span 1',
          media: 'width < 600px',
          message:
            'There is no grid-column: span 1 inside an @media (width < 600px) block. That is the half that keeps the span from overflowing a one-column grid, and it is the first media query this section has needed — because "on a phone the feature is not special" is a structural change rather than a number that should move.',
        },
        {
          type: 'cssRule',
          selector: '#grid',
          prop: 'grid-template-columns',
          value: 'auto-fit',
          message:
            'The auto-fit has gone from the track list. The grid in the starter was correct; only the feature is new. A fixed number of columns would make the span safe by making the gallery stop responding, which is a worse trade.',
        },
        {
          type: 'style',
          selector: '#grid',
          prop: 'column-gap',
          approx: 16,
          at: 992,
          message:
            'The gap is no longer 16px. It was correct in the starter — and the arithmetic of the span depends on it, because the 624 is two columns plus one gap.',
        },
        {
          type: 'style',
          selector: '.cell',
          prop: 'grid-column-end',
          not: 'span 2',
          every: true,
          at: 992,
          message:
            'Every cell is spanning two columns, so the rule names .cell instead of .feature. Only the first piece carries the feature class, and only it should be wider.',
        },
      ],
      hint: [
        'Two blocks:',
        '',
        '```css',
        '.feature {',
        '  grid-column: span 2;',
        '}',
        '',
        '@media (width < 600px) {',
        '  .feature {',
        '    grid-column: span 1;',
        '  }',
        '}',
        '```',
        '',
        'Why the second one is needed, since it looks like belt and braces: at 375 pixels',
        'the `auto-fit` grid has worked out that exactly one column fits. An item asking',
        'for two columns is not clamped to what exists — the grid creates a second column',
        'to satisfy it, that column is outside the track list, and the grid ends up wider',
        'than the page.',
        '',
        '`span 1` is the ordinary state, so the query is saying "below 600, this is not a',
        'feature". Which is a real layout decision as well as a bug fix: a featured piece',
        'in a one-column gallery is not featured, it is just first.',
      ].join('\n'),
      solution: {
        html: FEATURE_HTML,
        css: [
          CELL_CSS,
          '',
          '#grid {',
          '  display: grid;',
          '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
          '  gap: 16px;',
          '}',
          '',
          '.feature {',
          '  grid-column: span 2;',
          '}',
          '',
          '@media (width < 600px) {',
          '  .feature {',
          '    grid-column: span 1;',
          '  }',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-grid-vs-flex',
      type: 'content',
      title: 'Grid or flexbox, and the end of the module',
      blocks: [
        {
          type: 'text',
          md: [
            'You now have two tools that overlap heavily, which is a genuinely confusing',
            'place to be left. Here is the short version.',
            '',
            '**Reach for flexbox when you are arranging things along a line.** A navbar. A',
            'row of buttons. An icon next to a label. A card with a footer pushed to the',
            'bottom. Anything where the question is "what order, how far apart, and who',
            'takes the leftover space".',
            '',
            '**Reach for grid when you are placing things into a shape.** A gallery. A page',
            'with a sidebar. A dashboard. Anything where the question is "what are the',
            'columns, and which cells does this thing occupy".',
            '',
            'The one-line test that resolves most cases: **does the layout have columns you',
            'could point at?** If yes, grid. If the items are just a sequence that needs',
            'spacing, flexbox.',
            '',
            '| | Flexbox | Grid |',
            '| --- | --- | --- |',
            '| You describe | the items | the container |',
            '| Good at | one direction at a time | both at once |',
            '| Rows line up | no | yes |',
            '| Item of a different size | `flex-basis` on it | `grid-column: span 2` |',
            '| Reflows without a query | `flex-wrap` with a basis | `auto-fit` with `minmax` |',
            '',
            'And they nest, constantly. A grid of cards where each card is a flex column',
            'with its button pushed to the bottom is the single most common layout on the',
            'web, and it is both of them doing the thing they are good at.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**That is Module 3.** Six sections, and it is worth seeing what they add up',
            'to, because the order was not arbitrary.',
            '',
            '1. **What actually breaks** — the overflow hunt, long words, tables, images,',
            '   `min-width: 0`, and the semantic elements the rest of the course needs.',
            '2. **Units for fluid layout** — `em` against `rem`, the viewport units, `ch`,',
            '   and `clamp()` for a number that should simply move.',
            '3. **Responsive images** — `max-width: 100%` with `height: auto`,',
            '   `object-fit`, `aspect-ratio`, `srcset` and `<picture>`.',
            '4. **Breakpoint systems** — a ladder that does not fight itself, source order,',
            '   the range syntax, and the queries that are not about width.',
            '5. **Responsive without media queries** — `flex-basis`, the shorthand, and',
            '   wrap as a strategy.',
            '6. **Grid** — tracks, `auto-fit` with `minmax`, and spans.',
            '',
            'The thread running through sections 2, 5 and 6 is the one worth taking away:',
            '**most responsive design is not media queries.** A fluid unit, a wrapping row',
            'and an `auto-fit` grid are all right at every width, including the ones nobody',
            'thought about — and each one is shorter than the ladder it replaces. Keep the',
            'breakpoints for the structural changes that genuinely need them, which is what',
            'Section 4 is for and why it comes before the two sections that undercut it.',
            '',
            'Next is the Module Challenge, and then the Mini Project — a page built at one',
            'fixed width, for you to make work at every width. After that, Module 4 picks',
            'up the twelve-column grid again with Bootstrap doing the arithmetic, on the',
            '992 and 1200 breakpoints Section 4 introduced.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A grid of flex cards',
          tabs: ['html', 'css'],
          files: {
            html: GRID_HTML,
            css: [
              'main {',
              '  padding: clamp(16px, 4vw, 32px);',
              '}',
              '',
              '/* GRID: the shape of the page. */',
              '#grid {',
              '  display: grid;',
              '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
              '  gap: 16px;',
              '}',
              '',
              '/* FLEX: the inside of one card, arranged down a line. */',
              '.cell {',
              '  display: flex;',
              '  flex-direction: column;',
              '  justify-content: space-between;',
              '  box-sizing: border-box;',
              '  min-height: 160px;',
              '  padding: 16px;',
              '  border: 2px solid #b5651d;',
              '  background-color: #fff8e7;',
              '}',
              '',
              '.cell h3 {',
              '  font-size: clamp(1rem, 2vw, 1.25rem);',
              '}',
            ].join('\n'),
          },
          caption:
            'Both tools, each doing what it is good at, plus two clamps from Section 2. The grid decides how many columns there are and keeps the rows lined up; the flex column inside each card pushes the description to the bottom so every card reads the same way whatever length its text is. Step through the widths: there is not one media query in the file.',
        },
      ],
    },

    // ---------------------------------------------------------------- 12
    {
      id: 'p12-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: CSS Grid',
      required: true,
      questions: [
        {
          q: 'What is the difference between `auto-fill` and `auto-fit`?',
          options: [
            '`auto-fit` allows more columns.',
            '`auto-fill` keeps empty tracks; `auto-fit` collapses them so the items you have fill the space.',
            '`auto-fit` only works with `minmax()`.',
            'They are identical.',
          ],
          answerIndex: 1,
          explanation:
            'With room for three columns and two items, `auto-fill` gives you three columns and an empty one, and `auto-fit` collapses the third to zero so the two cells grow to fill the row — measured at 304px each against 464px each. With six items and three columns the two are identical, which is why the difference only shows up the day the data changes.',
        },
        {
          q: 'What does `repeat(auto-fit, minmax(240px, 1fr))` say?',
          options: [
            'Three columns, each at least 240 pixels.',
            'As many columns as fit, each at least 240 pixels wide, sharing what is left.',
            'One column that grows from 240 pixels to the full width.',
            'A column every 240 pixels, with a media query at 240.',
          ],
          answerIndex: 1,
          explanation:
            'Read it from the inside out: `minmax(240px, 1fr)` is one column with a floor and a share as its ceiling, and `auto-fit` replaces the count `repeat()` would normally take with "as many as fit". There is no number of columns in it and no media query, so the browser counts them from the container it is actually in.',
        },
        {
          q: 'A `grid-column: span 2` item in an `auto-fit` grid breaks the page on a phone. Why?',
          options: [
            'Spans do not work with `auto-fit`.',
            'At one column wide the grid creates an extra column to satisfy the span, so it becomes wider than its container.',
            'The span needs a `grid-row` as well.',
            'The minimum in `minmax()` is too small.',
          ],
          answerIndex: 1,
          explanation:
            'An item asking for two columns is not clamped to the number that exist — the grid invents a second column outside the track list, and the whole grid ends up wider than the page. Measured at 363 pixels inside a 327-pixel container. The fix is a media query resetting the span to 1 at narrow widths, which is a real layout decision too: a featured item in a one-column gallery is not featured.',
        },
        {
          q: 'Which layout genuinely needs grid rather than a wrapping flex row?',
          options: [
            'A navbar with a brand on the left and links on the right.',
            'A gallery where the second row of cards has to line up with the first.',
            'A row of buttons.',
            'A card with its footer pushed to the bottom.',
          ],
          answerIndex: 1,
          explanation:
            'Rows lining up is the one thing a wrapping flex row cannot do: each line works out its own heights independently and nothing connects them. The other three are all sequences along a line, which is exactly what flexbox is for — and the most common real layout is both, a grid of cards each of which is a flex column.',
        },
        {
          q: 'Three columns written as `33.333%` each overflow their container. Why does `1fr` not?',
          options: [
            '`fr` rounds down.',
            '`fr` is a share of the space left after the gaps are taken out.',
            'Percentages are relative to the window rather than to the container.',
            'It does overflow — the gap has to be removed either way.',
          ],
          answerIndex: 1,
          explanation:
            'Three columns of 33.333% come to the full width of the container and the gaps are then added on top, so it overflows by exactly two gaps. `fr` divides what is left over once the gaps are subtracted, so the arithmetic works — and keeps working when you change the gap, which the percentages would not.',
        },
      ],
    },
  ],
};

export default section;
