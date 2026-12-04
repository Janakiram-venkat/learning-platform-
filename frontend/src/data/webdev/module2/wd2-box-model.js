// Module 2, Section 4 — The Box Model.
//
// Authoring notes for whoever edits this next:
//  - PREREQUISITES. HTML: Module 1's list only (no <nav>, <section>, <header>,
//    <span>) — see sections.test.mjs, which enforces it. CSS: Section 2 gave
//    element/class/id selectors, grouping, descendant/child, :hover and the
//    cascade; Section 3 gave color, font-*, line-height, text-align, px/rem/%,
//    and backgrounds including linear-gradient. This section adds padding,
//    border, margin, width, height, box-sizing and display, and nothing else.
//  - NO FLEXBOX. display: flex is Section 5, and `display` is introduced here
//    with block/inline/inline-block only. The pill row on page 8 is a row
//    because inline-block keeps it in one, which is the point — do not be
//    tempted to "fix" it with flex.
//  - NO INHERITANCE, same as Section 3: nothing in this module teaches it, so
//    grouped selectors do the work a body rule would otherwise do.
//  - PAGE 5 IS THE BUG TASK the brief asks for, and its checks are load
//    bearing in both directions. `box: 'width'` measures the real rendered
//    width (344px with content-box), and a `cssRule` check pins `width: 300px`
//    so "just shrink the number to 256" is not a fix. Two more checks keep the
//    padding and the border alive, so "delete the padding" is not one either.
//  - PAGE 10's first check is `margin-left not 0px`, deliberately. "I wrote
//    margin: 0 auto and nothing happened" is the failure students actually
//    hit, and it happens when the box has no width — auto then resolves to 0.
//    That check's failure is the sentence that explains it, so it goes first.
//  - MARGIN COLLAPSING is taught on page 9 and examined in the page 11 quiz.
//    It is deliberately not graded by a task: no checker can measure the gap
//    between two boxes, and a check that pretends to would be worse than none.

/** The page most examples and tasks in this section are built from. */
const NOTICE_HTML = [
  '<div id="notice">',
  '  <h2>Opening hours</h2>',
  '  <p>Open 7am to 4pm, every day of the week.</p>',
  '</div>',
  '',
  '<div id="footer">',
  '  <p>Sunrise Cafe, 12 Mill Lane.</p>',
  '</div>',
].join('\n');

/** Page 5's broken page: a 300px card that does not fit a 300px column. */
const COLUMN_HTML = [
  '<div id="column">',
  '  <div class="card">',
  '    <h2>Soup of the day</h2>',
  '    <p>Leek and potato, with bread.</p>',
  '  </div>',
  '</div>',
].join('\n');

/** Page 8's row of links. Plain <a> elements, which are inline by default. */
const PILLS_HTML = [
  '<div id="links">',
  '  <a class="pill" href="#menu">Menu</a>',
  '  <a class="pill" href="#hours">Hours</a>',
  '  <a class="pill" href="#find">Find us</a>',
  '</div>',
].join('\n');

const section = {
  id: 'wd2-box-model',
  title: 'The Box Model',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-four-layers',
      type: 'content',
      title: 'Every element is a box',
      blocks: [
        {
          type: 'text',
          md: [
            'Here is the single most useful idea in CSS layout, and it is not complicated:',
            '**every element on a page is a rectangle.** Headings, paragraphs, links,',
            'images, divs — all of them. Even the ones that do not look like it.',
            '',
            'Each of those rectangles is built from four layers, and they nest inside each',
            'other like an unfashionable picture frame:',
            '',
            '| Layer | What it is |',
            '| --- | --- |',
            '| **Content** | The text or image itself |',
            '| **Padding** | Space *inside* the box, between the content and the edge |',
            '| **Border** | The edge itself — a line you can see |',
            '| **Margin** | Space *outside* the box, pushing other boxes away |',
            '',
            'That is the **box model**. Almost every "why is there a gap there" and "why is',
            'this touching the edge" question in CSS is a question about which of those four',
            'layers you reached for.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'The one distinction to get straight now, because everything else follows from',
            'it:',
            '',
            '- **Padding is inside the border. Margin is outside it.**',
            '',
            'So a background colour covers the content *and the padding*, and stops at the',
            'border. It never covers the margin — margin is empty space, and you can see',
            'straight through it to whatever is behind.',
            '',
            'That gives you a reliable way to tell which one you want:',
            '',
            '- Want the text to stop touching the edge of its coloured box? **Padding.**',
            '- Want two boxes to stop touching each other? **Margin.**',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'All three take a size, and all three have the same shorthand shape:',
            '',
            '```css',
            '#notice {',
            '  padding: 20px;             /* all four sides */',
            '  margin: 24px;              /* all four sides */',
            '  border: 2px solid #b5651d; /* width, style, colour */',
            '}',
            '```',
            '',
            '`border` is the odd one out: it needs three things, because a line with no',
            'style is not drawn at all. `solid` is the one you will use; `dashed` and',
            '`dotted` also exist.',
            '',
            'You can also set one side at a time, and the names are exactly what you would',
            'guess:',
            '',
            '```css',
            '#notice {',
            '  padding-top: 20px;',
            '  margin-bottom: 40px;',
            '  border-bottom: 2px solid #b5651d;',
            '}',
            '```',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The four layers, made visible',
          tabs: ['html', 'css'],
          files: {
            html: NOTICE_HTML,
            css: [
              '/* The background shows you where the padding is: it covers the',
              '   content and the padding, and stops at the border. */',
              '#notice {',
              '  background-color: #fff8e7;',
              '  border: 2px solid #b5651d;',
              '  padding: 20px;',
              '  margin: 24px;',
              '}',
              '',
              '#footer {',
              '  background-color: #e9e3d5;',
              '  padding: 20px;',
              '}',
            ].join('\n'),
          },
          caption:
            'The cream box has all four layers. The grey one below it has no border and no margin, so it spans the full width while the cream box is pulled in by 24px on every side. Set the padding to 0 and watch the text hit the border. Then set the margin to 0 and watch the whole box widen out to match the grey one. That is the difference between the two in one experiment.',
        },
        {
          type: 'tip',
          md: [
            'The shorthand also takes two or four values, which you will meet constantly in',
            'other people\'s CSS:',
            '',
            '```css',
            'padding: 10px 20px;             /* top and bottom, then left and right */',
            'padding: 10px 20px 30px 40px;   /* top, right, bottom, left - clockwise */',
            '```',
            '',
            'The two-value form is the one worth remembering. "A bit of room above and',
            'below, more at the sides" is what most boxes want.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-padding-border-task',
      type: 'task',
      title: 'Give the notice some room',
      required: true,
      prompt: [
        'The page has two divs: `#notice` and `#footer`. Only the notice is being styled',
        'here — the footer stays exactly as it is.',
        '',
        'In **style.css**, give `#notice`:',
        '',
        '1. A `background-color` of **#fff8e7**',
        '2. A `padding` of **20px**, so the text stops touching the edges',
        '3. A `border` of **2px solid #b5651d**',
        '4. A `margin` of **24px**, so the box stops touching the page edge',
        '',
        'All four in one rule. Check the preview between each one — you should be able to',
        'see every single change.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: NOTICE_HTML,
        css: '/* One rule for #notice, with four declarations in it. */\n',
      },
      checks: [
        {
          type: 'style',
          selector: '#notice',
          prop: 'background-color',
          value: '#fff8e7',
          message:
            'The notice has no background yet. Without one you cannot see where the padding is, so start with `background-color: #fff8e7;`.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'padding-top',
          approx: 20,
          message:
            'The notice has no padding. `padding: 20px;` sets all four sides at once — that is space inside the box, between the text and the edge.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'padding-left',
          approx: 20,
          message:
            'The padding is not on all four sides. A single value in the shorthand — `padding: 20px;` — covers top, right, bottom and left.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'border-left-width',
          approx: 2,
          message:
            'The notice has no border. The shorthand needs all three parts: `border: 2px solid #b5651d;`.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'border-left-style',
          value: 'solid',
          message:
            'The border has a width but no style, so nothing is drawn. Add `solid` to the declaration: `border: 2px solid #b5651d;`.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'border-left-color',
          value: '#b5651d',
          message: 'The border should be #b5651d.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'margin-top',
          approx: 24,
          message:
            'The notice has no margin. That is the space *outside* the border — `margin: 24px;` — and it is what stops the box touching the page edge.',
        },
        {
          // The over-broad route: `div { ... }` styles the footer too, which
          // satisfies every check above while changing a box the task said to
          // leave alone.
          type: 'style',
          selector: '#footer',
          prop: 'padding-top',
          not: '20px',
          message:
            'The footer got the padding as well, so your selector is `div` rather than `#notice`. Only the notice should change.',
        },
      ],
      hint: [
        'One rule, four declarations, in any order:',
        '',
        '```css',
        '#notice {',
        '  background-color: #fff8e7;',
        '  padding: 20px;',
        '  border: 2px solid #b5651d;',
        '  margin: 24px;',
        '}',
        '```',
        '',
        'If the border does not appear, check you have all three parts — a width, the',
        'word `solid`, and a colour. A border with no style is not drawn.',
        '',
        'If the footer changed too, your selector is `div`, which means "every div on the',
        'page". `#notice` means this one.',
      ].join('\n'),
      solution: {
        html: NOTICE_HTML,
        css: [
          '#notice {',
          '  background-color: #fff8e7;',
          '  padding: 20px;',
          '  border: 2px solid #b5651d;',
          '  margin: 24px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-width-height',
      type: 'content',
      title: 'width and height',
      blocks: [
        {
          type: 'text',
          md: [
            'By default a `<div>`, an `<h1>` and a `<p>` are all **as wide as the space they',
            'are in** and **as tall as their content**. That is why every box you have made',
            'so far has run the full width of the page and hugged its text vertically.',
            '',
            '`width` and `height` override that:',
            '',
            '```css',
            '#notice {',
            '  width: 400px;',
            '  height: 200px;',
            '}',
            '```',
            '',
            'You will set `width` often. You should set `height` rarely, and here is why:',
            'content changes. A box with a fixed height is a box that will one day have more',
            'text in it than fits, and the text will simply spill out of the bottom. Letting',
            'the height follow the content is almost always right — use padding when you',
            'want a box to feel taller.',
            '',
            'Both accept the units from the last section. `width: 400px` is a fixed size;',
            '`width: 50%` is half of the space the box is sitting in, which is the first',
            'genuinely useful thing percentages do.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A fixed width, and a relative one',
          tabs: ['html', 'css'],
          files: {
            html: NOTICE_HTML,
            css: [
              '/* Fixed: 400px, whatever the page is doing. */',
              '#notice {',
              '  width: 400px;',
              '  background-color: #fff8e7;',
              '  padding: 20px;',
              '}',
              '',
              '/* Relative: half of whatever space it has. */',
              '#footer {',
              '  width: 50%;',
              '  background-color: #e9e3d5;',
              '  padding: 20px;',
              '}',
            ].join('\n'),
          },
          caption:
            'The cream box is 400px no matter what. The grey one is always exactly half the width of the preview, which is what a percentage is for — change the 50% to 25% and then to 100% to see it follow. Both boxes are still only as tall as their contents, because neither one has a height.',
        },
        {
          type: 'warning',
          md: [
            'Now look at those two boxes again and ask the question this page has been',
            'setting up.',
            '',
            '`#notice` has `width: 400px` and `padding: 20px`. **How wide is it on screen?**',
            '',
            'Not 400. It is 440 — the 400 you asked for, plus 20 of padding on each side.',
            'And if it had a 2px border it would be 444.',
            '',
            'That is not a bug, it is the original definition of `width`, and it is the',
            'single most confusing thing in CSS. The next page is about fixing it.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-box-sizing',
      type: 'content',
      title: 'box-sizing: the fix everybody uses',
      blocks: [
        {
          type: 'text',
          md: [
            'By default, `width` sets the width of the **content** only. Padding and border',
            'are then added on the outside, so the box you get is bigger than the number you',
            'wrote.',
            '',
            '```css',
            '.card {',
            '  width: 300px;',
            '  padding: 20px;',
            '  border: 2px solid #b5651d;',
            '}',
            '```',
            '',
            'That card is **344px** wide on screen: 300 + 20 + 20 + 2 + 2.',
            '',
            'This behaviour has a name, `content-box`, and it is the default everywhere. It',
            'is also almost never what anyone wants, because the question you are actually',
            'asking is "make this box 300 pixels wide", not "make the writeable area inside',
            'this box 300 pixels wide".',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'One property changes the question:',
            '',
            '```css',
            '.card {',
            '  box-sizing: border-box;',
            '  width: 300px;',
            '  padding: 20px;',
            '  border: 2px solid #b5651d;',
            '}',
            '```',
            '',
            '`border-box` means **width includes the padding and the border**. That card is',
            'now exactly 300px wide on screen, and the padding has been taken out of the',
            'inside — the content area shrinks to 256px instead of the box growing to 344.',
            '',
            'Nothing else about the box changes. Same padding, same border, same colours.',
            'The only difference is which part the 300 refers to.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same card, both ways',
          tabs: ['html', 'css'],
          files: {
            html: [
              '<div class="card">',
              '  <p>content-box: this is 344px wide.</p>',
              '</div>',
              '',
              '<div class="card fixed">',
              '  <p>border-box: this is 300px wide.</p>',
              '</div>',
            ].join('\n'),
            css: [
              '.card {',
              '  width: 300px;',
              '  padding: 20px;',
              '  border: 2px solid #b5651d;',
              '  background-color: #fff8e7;',
              '  margin-bottom: 16px;',
              '}',
              '',
              '/* Both classes apply to the second div, and this one comes later,',
              '   so its box-sizing wins. */',
              '.fixed {',
              '  box-sizing: border-box;',
              '}',
            ].join('\n'),
          },
          caption:
            'Identical declarations apart from one line, and the top box is visibly wider. Notice the second div carries two classes separated by a space — that is allowed, and both rules apply to it. Try deleting the box-sizing line and the two boxes become the same size again.',
        },
        {
          type: 'tip',
          md: [
            'In real projects people turn this on once, for everything, and never think',
            'about it again:',
            '',
            '```css',
            '* {',
            '  box-sizing: border-box;',
            '}',
            '```',
            '',
            'The `*` selector means "every element on the page". It is the first thing in a',
            'great many stylesheets, and now you know what it is for. The tasks in this',
            'section ask for `box-sizing` on specific elements instead, so that you can see',
            'what it changes.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-overflow-bug',
      type: 'task',
      title: 'Fix the card that does not fit',
      required: true,
      prompt: [
        'The card is supposed to sit exactly inside the 300px column. Look at the',
        'preview: it sticks out of the right-hand side by 44 pixels.',
        '',
        'Both numbers are already correct — the column is 300px and the card is 300px.',
        'Work out why they do not match, and fix it.',
        '',
        'Three conditions, so that you fix it rather than paper over it:',
        '',
        '- The card keeps `width: 300px`',
        '- The card keeps its 20px of padding',
        '- The card keeps its 2px border',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: COLUMN_HTML,
        css: [
          '#column {',
          '  width: 300px;',
          '  background-color: #e9e3d5;',
          '}',
          '',
          '.card {',
          '  width: 300px;',
          '  padding: 20px;',
          '  border: 2px solid #b5651d;',
          '  background-color: #ffffff;',
          '}',
        ].join('\n'),
      },
      checks: [
        {
          // The real rendered width, which is the only honest way to ask this:
          // 344px with content-box, 300px with border-box.
          type: 'layout',
          selector: '.card',
          box: 'width',
          approx: 300,
          tolerance: 1,
          message:
            'The card is still wider than 300px on screen. Its `width: 300px` is being applied to the content only, and then the padding and border are added on the outside — so work out which property changes what the 300 refers to.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'box-sizing',
          value: 'border-box',
          message:
            'The card is the right size now, but not for the right reason. `box-sizing: border-box;` is the fix — it makes `width` include the padding and the border instead of excluding them.',
        },
        {
          // Without this, "change 300 to 256" passes the measurement and misses
          // the entire idea.
          type: 'cssRule',
          selector: '.card',
          prop: 'width',
          value: '300px',
          message:
            'The card no longer asks for 300px. Shrinking the number makes the symptom go away without fixing the cause — put `width: 300px` back and change how that 300 is counted instead.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'padding-left',
          approx: 20,
          message:
            'The padding has gone. Deleting it does make the card fit, but it also puts the text back against the edge — the card is supposed to keep all 20px.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'border-left-width',
          approx: 2,
          message: 'The border has gone. The card is supposed to keep its 2px border.',
        },
        {
          // The third shortcut, and the one nobody expects to be caught: widen
          // the column until the card fits.
          type: 'layout',
          selector: '#column',
          box: 'width',
          approx: 300,
          tolerance: 1,
          message:
            'The column is no longer 300px wide. Widening the column until the card fits hides the problem rather than fixing it — put the column back to 300px and change the card instead.',
        },
      ],
      hint: [
        'Count the card up: 300 of width, 20 of padding on each side, 2 of border on',
        'each side. 300 + 40 + 4 = 344, and the column is 300. That is the whole bug.',
        '',
        'There are two ways to make 344 into 300, and only one of them is the fix:',
        '',
        '- Shrink the width to 256. The card fits, and you have to redo that arithmetic',
        '  every time the padding changes. The checks refuse this one.',
        '- Tell the browser the 300 should *include* the padding and the border:',
        '',
        '```css',
        '.card {',
        '  box-sizing: border-box;',
        '  width: 300px;',
        '  /* everything else stays exactly as it is */',
        '}',
        '```',
      ].join('\n'),
      solution: {
        html: COLUMN_HTML,
        css: [
          '#column {',
          '  width: 300px;',
          '  background-color: #e9e3d5;',
          '}',
          '',
          '.card {',
          '  box-sizing: border-box;',
          '  width: 300px;',
          '  padding: 20px;',
          '  border: 2px solid #b5651d;',
          '  background-color: #ffffff;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-quiz-box',
      type: 'quiz',
      title: 'Check-in: the box model',
      required: true,
      questions: [
        {
          q: 'You want the text inside a coloured box to stop touching its edges. Which property?',
          options: ['`margin`', '`padding`', '`border`', '`height`'],
          answerIndex: 1,
          explanation:
            'Padding is the space inside the box. Margin would push the whole box away from its neighbours and leave the text exactly where it is — the quickest way to tell them apart is that the background colour covers padding and not margin.',
        },
        {
          q: 'A div has `width: 300px`, `padding: 20px` and a `2px` border, with the default box-sizing. How wide is it on screen?',
          options: ['300px', '322px', '344px', '360px'],
          answerIndex: 2,
          explanation:
            '344px: 300 of content, plus 20 of padding on each side, plus 2 of border on each side. By default `width` describes the content only, and everything else is added outside it. This is the arithmetic `box-sizing: border-box` exists to spare you.',
        },
        {
          q: 'What does `box-sizing: border-box` change?',
          options: [
            'It removes the padding and the border.',
            'It makes `width` include the padding and the border.',
            'It adds a border to the box.',
            'It makes the box as wide as its content.',
          ],
          answerIndex: 1,
          explanation:
            'It changes what the number means, and nothing else. Same padding, same border, same colours — but `width: 300px` now describes the whole box, so the content area shrinks instead of the box growing.',
        },
        {
          q: 'Why is setting a fixed `height` on a box usually a bad idea?',
          options: [
            'Heights are measured in different units from widths.',
            'Content that grows will spill out of the bottom.',
            '`height` is ignored on most elements.',
            'It stops the background colour from showing.',
          ],
          answerIndex: 1,
          explanation:
            'Text is not a fixed quantity. A box tall enough today overflows the day somebody adds a sentence, and nothing warns you. Let the height follow the content, and use padding when you want the box to feel taller.',
        },
      ],
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-display',
      type: 'content',
      title: 'display: block, inline and inline-block',
      blocks: [
        {
          type: 'text',
          md: [
            'You have probably noticed that some elements take a whole line to themselves',
            'and others sit happily in the middle of a sentence. That is not a property of',
            'the tag you chose — it is a CSS value the browser set for you, and you can',
            'change it.',
            '',
            '**`display: block`** — takes a line of its own, and is as wide as the space',
            'available. `<div>`, `<p>`, `<h1>` and `<ul>` are all block by default. Two',
            'blocks always stack, one above the other, however much room is left over.',
            '',
            '**`display: inline`** — flows along inside a line of text, and is only as wide',
            'as its content. `<a>`, `<strong>` and `<em>` are inline by default, which is',
            'exactly right for a link in the middle of a sentence.',
            '',
            'Inline has a catch, and it is the reason this page exists:',
            '',
            '- `width` and `height` are **ignored** on an inline element.',
            '- Top and bottom padding is drawn but **pushes nothing out of the way**, so it',
            '  overlaps the lines above and below.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'So you cannot turn an inline link into a button. Which brings us to the third',
            'value, which exists precisely for that job:',
            '',
            '**`display: inline-block`** — sits in a line like an inline element, but',
            'behaves like a block on the inside. It accepts `width`, `height` and padding on',
            'all four sides.',
            '',
            '```css',
            '.pill {',
            '  display: inline-block;',
            '  width: 120px;',
            '  padding: 10px;',
            '}',
            '```',
            '',
            'That is how a row of links becomes a row of buttons, and until Section 5 gives',
            'you flexbox it is the simplest way to put several boxes side by side at all.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same three links, three ways',
          tabs: ['html', 'css'],
          files: {
            html: [
              '<p>Inline, the default for a link:</p>',
              '<div>',
              '  <a class="one" href="#menu">Menu</a>',
              '  <a class="one" href="#hours">Hours</a>',
              '</div>',
              '',
              '<p>display: block - each one takes a whole line:</p>',
              '<div>',
              '  <a class="two" href="#menu">Menu</a>',
              '  <a class="two" href="#hours">Hours</a>',
              '</div>',
              '',
              '<p>display: inline-block - a row, but each one sized:</p>',
              '<div>',
              '  <a class="three" href="#menu">Menu</a>',
              '  <a class="three" href="#hours">Hours</a>',
              '</div>',
            ].join('\n'),
            css: [
              '/* The same decoration on all three, so only display differs. */',
              '.one, .two, .three {',
              '  background-color: #fff8e7;',
              '  border: 2px solid #b5651d;',
              '  box-sizing: border-box;',
              '  width: 120px;',
              '  padding: 10px;',
              '}',
              '',
              '.two {',
              '  display: block;',
              '}',
              '',
              '.three {',
              '  display: inline-block;',
              '}',
            ].join('\n'),
          },
          caption:
            'Three identical pairs of links. The first pair ignores the width completely and its padding overlaps the text above, because they are inline. The second pair takes the width but stacks, because they are block. Only the third pair is a row of 120px buttons. Try swapping inline-block for inline-flex or for block and watch the row collapse.',
        },
        {
          type: 'warning',
          md: [
            'There is a fourth value worth knowing the name of: `display: none` removes the',
            'element from the page entirely — not hidden, not transparent, gone, with no gap',
            'left behind. It comes back in Section 6, where it is how you hide something on',
            'a small screen.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-display-task',
      type: 'task',
      title: 'Turn three links into three buttons',
      required: true,
      prompt: [
        'The page has three `.pill` links inside a `#links` div. Right now they are',
        'ordinary inline links, so a width means nothing to them.',
        '',
        'Make them a row of equal-sized buttons. Give `.pill`:',
        '',
        '1. `display: inline-block`, so a width applies at all',
        '2. `box-sizing: border-box` and a `width` of **120px**, so each one measures 120',
        '   on screen',
        '3. A `padding` of **10px** and a `border` of **2px solid #b5651d**',
        '4. A `background-color` of **#fff8e7**',
        '',
        'When it works you should have three equal boxes, side by side on one line.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: PILLS_HTML,
        css: '/* One rule for .pill. The first declaration is the one that unlocks the rest. */\n',
      },
      checks: [
        {
          // `cssRule`, not `style`, and not by choice: the sandbox resolves an
          // authored value through an absolutely positioned probe element, and
          // absolute positioning blockifies display — so `inline-block` comes
          // back as `block` and a style check on this property can never pass.
          // The two layout checks below are what prove the value actually took
          // effect, which is the better question anyway.
          type: 'cssRule',
          selector: '.pill',
          prop: 'display',
          value: 'inline-block',
          message:
            'There is no `display: inline-block` on `.pill` yet. An inline element ignores `width` altogether, so this is the declaration that has to come first — everything else depends on it.',
        },
        {
          // The honest question: are they actually in a row? `display` tells
          // you what was typed; only real geometry tells you what happened.
          type: 'layout',
          selector: '.pill',
          rel: 'sameRow',
          message:
            'The three pills are not on one line. `display: block` would stack them — inline-block is the value that keeps them in a row while still letting them take a width.',
        },
        {
          type: 'layout',
          selector: '.pill',
          box: 'width',
          approx: 120,
          tolerance: 1,
          every: true,
          message:
            'Each pill should measure 120px on screen. With `box-sizing: border-box` the 120 includes the padding and the border; without it they are added on top and each pill comes out at 144.',
        },
        {
          type: 'style',
          selector: '.pill',
          prop: 'box-sizing',
          value: 'border-box',
          every: true,
          message:
            'The pills need `box-sizing: border-box`, so that `width: 120px` counts the padding and border rather than adding them.',
        },
        {
          type: 'style',
          selector: '.pill',
          prop: 'padding-top',
          approx: 10,
          every: true,
          message:
            'The pills need `padding: 10px`. Note that the top and bottom padding only pushes the line apart once they are inline-block — on an inline element it overlaps the text instead.',
        },
        {
          type: 'style',
          selector: '.pill',
          prop: 'border-left-width',
          approx: 2,
          every: true,
          message: 'The pills need a `2px solid #b5651d` border.',
        },
        {
          type: 'style',
          selector: '.pill',
          prop: 'background-color',
          value: '#fff8e7',
          every: true,
          message: 'The pills need a `background-color` of #fff8e7.',
        },
        {
          // The lazy route: `* { display: inline-block }` makes the pills work
          // and quietly rearranges the whole page. Measured rather than read,
          // for the blockification reason given on the first check: a wrapper
          // that stops being a block shrinks to fit its contents, so its width
          // is the tell.
          type: 'layout',
          selector: '#links',
          box: 'width',
          min: 600,
          message:
            'The `#links` div has shrunk to fit its contents, so your `display` rule is reaching past the pills — `* { display: inline-block }` would do this. Only `.pill` should change; a wrapper that stops being a block takes the rest of the page with it.',
        },
      ],
      hint: [
        'One rule does all of it:',
        '',
        '```css',
        '.pill {',
        '  display: inline-block;',
        '  box-sizing: border-box;',
        '  width: 120px;',
        '  padding: 10px;',
        '  border: 2px solid #b5651d;',
        '  background-color: #fff8e7;',
        '}',
        '```',
        '',
        'Add the first line on its own and press Run: nothing visible happens, because',
        'there is no width yet. Add the width next and the boxes appear. That order is',
        'worth seeing, because "my width is being ignored" almost always means "this',
        'element is inline".',
      ].join('\n'),
      solution: {
        html: PILLS_HTML,
        css: [
          '.pill {',
          '  display: inline-block;',
          '  box-sizing: border-box;',
          '  width: 120px;',
          '  padding: 10px;',
          '  border: 2px solid #b5651d;',
          '  background-color: #fff8e7;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-collapse-and-auto',
      type: 'content',
      title: 'Two things margins do that surprise everybody',
      blocks: [
        {
          type: 'text',
          md: [
            'Margins have two behaviours that look like bugs the first time you meet them,',
            'and are worth meeting deliberately rather than at 1am.',
            '',
            '**1. Vertical margins collapse.**',
            '',
            'Put two boxes one above the other. Give the top one `margin-bottom: 24px` and',
            'the bottom one `margin-top: 40px`. How big is the gap?',
            '',
            'Not 64. It is **40** — the larger of the two. Touching vertical margins merge',
            'into one, and the bigger one wins. This is called **margin collapsing**.',
            '',
            'It only happens vertically. Two boxes side by side with horizontal margins get',
            'the sum, as you would expect.',
            '',
            'It is deliberate, and once you see why you stop resenting it: it means a page of',
            'paragraphs that each carry a bottom margin has even gaps between them, instead',
            'of double gaps everywhere two paragraphs meet.',
          ].join('\n'),
        },
        {
          type: 'tip',
          md: [
            'The practical consequence: when a gap is "the wrong size" and the numbers say',
            'it should be right, you are probably looking at a collapse. The usual answer is',
            'to stop setting the margin from both sides — pick one direction, normally',
            '`margin-bottom`, and use it consistently.',
            '',
            'Padding never collapses. If you need a gap that is definitely the size you',
            'asked for, padding on the container is the reliable way to get it.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**2. `margin: auto` centres a box.**',
            '',
            '`auto` means "work it out". On a left or right margin, the browser works it out',
            'as "all the leftover space, split evenly" — which centres the box:',
            '',
            '```css',
            '#notice {',
            '  width: 400px;',
            '  margin: 0 auto;',
            '}',
            '```',
            '',
            'Read the shorthand: `0` top and bottom, `auto` left and right. This is *the*',
            'way to centre a block element horizontally, and you will write it a hundred',
            'times.',
            '',
            'It has one condition, and it is the whole reason people get stuck on it:',
            '',
            '- **The box must have a width.** A block element with no width is already as',
            '  wide as the space it is in, so there is no leftover space to split, `auto`',
            '  works out to 0, and nothing moves. No error, no clue.',
            '',
            'And note what it does **not** do: `margin: 0 auto` centres the *box*.',
            '`text-align: center` centres the *text inside* the box. They are different jobs',
            'and you often want both.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A collapsed gap and a centred box',
          tabs: ['html', 'css'],
          files: {
            html: NOTICE_HTML,
            css: [
              '#notice {',
              '  width: 400px;',
              '  margin: 0 auto 24px auto; /* top, right, bottom, left */',
              '  padding: 20px;',
              '  background-color: #fff8e7;',
              '  text-align: center;',
              '}',
              '',
              '/* 40 against the notice\'s 24. The gap is 40, not 64. */',
              '#footer {',
              '  margin-top: 40px;',
              '  padding: 20px;',
              '  background-color: #e9e3d5;',
              '}',
            ].join('\n'),
          },
          caption:
            'The notice is centred because it has a width and auto side margins, and its text is centred because of the separate text-align line. Delete the width and press Run: the box goes full width and the centring silently stops working, which is the single most common auto margin mistake. Then set the footer margin-top to 10px and watch the gap become 24, because the notice bottom margin is now the larger of the two.',
        },
      ],
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-centering-task',
      type: 'task',
      title: 'Centre the notice',
      required: true,
      prompt: [
        'Put the notice in the middle of the page and push the footer away from it.',
        '',
        '1. Give `#notice` a `width` of **400px** and centre it with `margin: 0 auto`',
        '2. Give `#notice` a `padding` of **20px**, a `background-color` of **#fff8e7**, and',
        '   `box-sizing: border-box` so that it really measures 400px and not 440',
        '3. Give `#footer` a `margin-top` of **40px**',
        '',
        'Centre the box itself, not the text inside it — `text-align` is a different job',
        'and will not move the box.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: NOTICE_HTML,
        css: '/* A width and auto side margins for the notice. A top margin for the footer. */\n',
      },
      checks: [
        {
          // FIRST, deliberately. "I wrote margin: 0 auto and nothing happened"
          // is the failure students actually hit, and this is the check whose
          // message explains it: with no width, auto resolves to 0.
          type: 'style',
          selector: '#notice',
          prop: 'margin-left',
          not: '0px',
          message:
            'The notice is not centred: its left margin worked out to 0. `auto` means "split the leftover space", and a block element with no width has no leftover space — so give it `width: 400px` as well, and the auto margins have something to share.',
        },
        {
          type: 'layout',
          selector: '#notice',
          box: 'width',
          approx: 400,
          tolerance: 1,
          message:
            'The notice should measure 400px on screen. Give it `width: 400px` — and if it is coming out at 440, the 20px of padding is being added on the outside, which is what `box-sizing: border-box` fixes.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'box-sizing',
          value: 'border-box',
          message:
            'The notice needs `box-sizing: border-box`, so that its `width: 400px` counts the padding rather than adding it on top.',
        },
        {
          // Without this, a hard-coded `margin-left: 342px` would pass the two
          // checks above and break the moment the window changed size.
          type: 'cssRule',
          selector: '#notice',
          prop: 'margin',
          value: 'auto',
          message:
            'The notice is in the middle, but not because of an `auto` margin. A hard-coded number only looks centred at one window size, so this task wants the shorthand itself: `margin: 0 auto;`, with the word auto in it, and the browser does the arithmetic.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'padding-top',
          approx: 20,
          message: 'The notice needs a `padding` of 20px.',
        },
        {
          type: 'style',
          selector: '#notice',
          prop: 'background-color',
          value: '#fff8e7',
          message:
            'The notice needs a `background-color` of #fff8e7 — without it you cannot see where the box ends and the centring is hard to judge.',
        },
        {
          type: 'style',
          selector: '#footer',
          prop: 'margin-top',
          approx: 40,
          message: 'The footer needs a `margin-top` of 40px.',
        },
        {
          // The over-broad route: `div { width: 400px; margin: 0 auto }`
          // centres the footer too, which the task did not ask for.
          type: 'style',
          selector: '#footer',
          prop: 'width',
          not: '400px',
          message:
            'The footer is 400px wide as well, so your width is on `div` rather than on `#notice`. Only the notice should be sized and centred.',
        },
      ],
      hint: [
        'Two rules:',
        '',
        '```css',
        '#notice {',
        '  box-sizing: border-box;',
        '  width: 400px;',
        '  margin: 0 auto;',
        '  padding: 20px;',
        '  background-color: #fff8e7;',
        '}',
        '',
        '#footer {',
        '  margin-top: 40px;',
        '}',
        '```',
        '',
        'The width and the auto margins are a pair — neither one centres anything on its',
        'own. If the box is still against the left edge, check that it has both.',
        '',
        'Once it works, look at the gap between the two boxes. The notice has no bottom',
        'margin and the footer has 40px, so the gap is 40. Add `margin-bottom: 24px` to',
        'the notice and the gap stays 40, because vertical margins collapse to the larger',
        'of the two.',
      ].join('\n'),
      solution: {
        html: NOTICE_HTML,
        css: [
          '#notice {',
          '  box-sizing: border-box;',
          '  width: 400px;',
          '  margin: 0 auto;',
          '  padding: 20px;',
          '  background-color: #fff8e7;',
          '}',
          '',
          '#footer {',
          '  margin-top: 40px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: boxes, display and margins',
      required: true,
      questions: [
        {
          q: 'The top box has `margin-bottom: 24px`. The box below it has `margin-top: 40px`. How big is the gap between them?',
          options: ['64px', '40px', '24px', '32px'],
          answerIndex: 1,
          explanation:
            '40px. Touching vertical margins collapse into one, and the larger wins. It is why a page of paragraphs with bottom margins has even gaps rather than double ones — and why a gap that is "the wrong size" when the arithmetic says otherwise is usually a collapse.',
        },
        {
          q: 'You write `width: 120px` on a link and nothing changes. Why?',
          options: [
            'Links cannot be resized.',
            'A link is inline by default, and inline elements ignore width.',
            'The width needs to be in rem.',
            'You need to set a height as well.',
          ],
          answerIndex: 1,
          explanation:
            'An inline element is only ever as wide as its content, so `width` is ignored. `display: inline-block` is the usual fix: it keeps the element in the line of text but lets it take a width, a height and padding on all four sides.',
        },
        {
          q: 'Which pair centres a block element horizontally?',
          options: [
            '`text-align: center` on the element.',
            '`margin: 0 auto` with no width set.',
            'A `width` plus `margin: 0 auto`.',
            '`padding: 0 auto` with a width.',
          ],
          answerIndex: 2,
          explanation:
            'Both halves are needed. `auto` splits the leftover space, and a block element with no width has none to split — so the margin works out to 0 and nothing moves. `text-align: center` is a different job: it centres the text inside the box, not the box.',
        },
        {
          q: 'Which layer does a background colour NOT cover?',
          options: ['The content', 'The padding', 'The margin', 'It covers all three'],
          answerIndex: 2,
          explanation:
            'Margin is empty space outside the border, and you see straight through it. That is the quickest way to tell padding and margin apart in a preview: colour the box, and whatever is tinted is padding.',
        },
        {
          q: 'A card has `box-sizing: border-box`, `width: 300px` and `padding: 20px`. How wide is the content area inside it?',
          options: ['300px', '340px', '260px', '280px'],
          answerIndex: 2,
          explanation:
            '260px. With `border-box` the 300 is the whole box, so the 20px of padding on each side is taken out of the inside — the box stays 300 on screen and the content area shrinks to 260. With the default `content-box` it would be the other way round: 300 of content, and a box 340px wide on screen.',
        },
      ],
    },
  ],
};

export default section;
