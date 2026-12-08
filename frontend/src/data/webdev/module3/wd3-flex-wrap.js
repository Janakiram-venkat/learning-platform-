// Module 3, Section 5 — Responsive Without Media Queries.
//
// Authoring notes for whoever edits this next:
//  - WHAT MODULE 2 ALREADY DID. wd2-flexbox taught display:flex,
//    flex-direction, flex-wrap, justify-content, align-items, gap and
//    flex-grow, and GRADED all of them. wd3-audit then introduced flex-shrink
//    in a tip, because the min-width: 0 example needed it. So the genuinely new
//    material here is flex-basis, the `flex` shorthand, align-content, and the
//    idea of wrap as a deliberate layout strategy rather than an overflow
//    fallback. Nothing re-grades flex-grow on its own or flex-wrap on its own.
//  - min-width: 0 IS CONTENT HERE AND NOT A TASK. wd3-audit page 9 already
//    grades it. Page 7 revisits it where it interacts with flex-basis, which is
//    new, and the quiz examines that interaction — re-grading the same
//    declaration would be the internal repetition this module was re-angled to
//    avoid.
//  - THE RELIABLE SIGNAL FOR "HOW MANY PER ROW" IS THE CONTAINER'S HEIGHT, not
//    the cards' widths. `rel` can only say "all in one row" or "none in a row",
//    which is useless for a wrapped grid of two rows; and the card widths at
//    the three interesting widths come out 327 / 352 / 304, which are too close
//    together to grade safely. The container's height is crisp. Measured, with
//    three cards at `flex: 1 1 300px` and a 16px gap inside a 16px-padded main:
//      375px wide -> #cards is 420px tall (three rows), card 327 wide
//      620px wide -> 420px tall (three rows), card 572 wide
//      768px wide -> 275px tall (two rows), card 352 wide
//      985px wide -> 129px tall (one row), card 302 wide
//      992px wide -> 129px tall (one row), card 304 wide
//     1200px wide -> 129px tall (one row)
//  - WHY 620 IS ONE OF PAGE 4'S GRADING WIDTHS, and it is the most interesting
//    decision in this file. With a 300px basis and a 16px gap, two cards need
//    616px of content box, which is a 664px window — so a wrapping row reflows
//    at 664 and 980, where the CONTENT runs out of room. A 600/992 media-query
//    ladder reflows at 600 and 992. At 620 the two therefore disagree: wrap
//    gives one card per row (420px tall) and the ladder gives two (275px).
//    Measured both ways. That is what makes the 620 check able to refuse a
//    media-query answer to a no-media-query task, which no other check here
//    can do.
//  - align-content IS ONLY MEASURABLE AS "DID THE ROWS STOP STRETCHING". In a
//    420px-tall container the default stretches the two rows to 202px each;
//    `flex-start`, `center` and `space-between` all leave them at 129px, and no
//    checker can see WHERE a row ended up because `layout` measures a box and
//    not a position. So geometry separates stretch from not-stretch, and the
//    computed value separates the other three. Note that Chrome reports
//    `flex-start` back as `flow-start`; the sandbox's resolveStyle puts the
//    authored value through a probe element, so `value: 'flex-start'` still
//    compares equal, and the browser harness confirms it.
//  - COMPUTED flex-basis IS WHAT SEPARATES A BASIS FROM A WIDTH. Measured:
//    `width: 300px` with `flex-grow: 1` lays out identically to
//    `flex: 1 1 300px` in a row — same container heights, same card widths —
//    and reports `flex-basis: auto`. So the two are told apart by the computed
//    basis and by `cssRule`, never by geometry, and page 1 says so.

/** Every page: three cards with roughly equal amounts of text. */
const CARDS_HTML = [
  '<main>',
  '  <h2>On the shelf</h2>',
  '  <div id="cards">',
  '    <div class="card"><h3>Soup bowl</h3><p>Stoneware, tenmoku glaze.</p></div>',
  '    <div class="card"><h3>Tall mug</h3><p>Porcelain, celadon glaze.</p></div>',
  '    <div class="card"><h3>Platter</h3><p>Stoneware, shino glaze.</p></div>',
  '  </div>',
  '</main>',
].join('\n');

/** The decoration, which every task here starts from and none of them changes. */
const CARDS_BASE = [
  'main {',
  '  padding: 16px;',
  '}',
  '',
  '#cards {',
  '  display: flex;',
  '  flex-wrap: wrap;',
  '  gap: 16px;',
  '}',
  '',
  '.card {',
  '  box-sizing: border-box;',
  '  padding: 16px;',
  '  border: 2px solid #b5651d;',
  '  background-color: #fff8e7;',
  '}',
].join('\n');

/** Pages 7 and 8: the same row with something unbreakable in one card. */
const LONG_WORD = 'FERNHILLSPRINGKILNOPENINGSTONEWAREBREAKFASTBOWLSETOFFOUR';

const STUBBORN_HTML = [
  '<main>',
  '  <h2>On the shelf</h2>',
  '  <div id="cards">',
  '    <div class="card"><h3>Soup bowl</h3><p>Stoneware, tenmoku glaze.</p></div>',
  '    <div class="card"><h3>Tall mug</h3><p class="ref">' + LONG_WORD + '</p></div>',
  '    <div class="card"><h3>Platter</h3><p>Stoneware, shino glaze.</p></div>',
  '  </div>',
  '</main>',
].join('\n');

const section = {
  id: 'wd3-flex-wrap',
  title: 'Responsive Without Media Queries',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-flex-basis',
      type: 'content',
      title: 'flex-basis: the size an item starts from',
      blocks: [
        {
          type: 'text',
          md: [
            'Module 2 gave you `flex-grow` — "do I take a share of the leftover space" —',
            'and Section 1 of this module added its mirror image in a tip, `flex-shrink`:',
            '"do I give space up when there is not enough". There is a third property in',
            'the family and it is the one that makes the other two make sense.',
            '',
            '**`flex-basis` is the size an item starts from, before any growing or',
            'shrinking happens.**',
            '',
            '```css',
            '.card {',
            '  flex-basis: 300px;',
            '}',
            '```',
            '',
            'So the three of them are one sentence, in order: *start at 300 pixels, then',
            'grow if there is room to spare, then shrink if there is not enough.* Every',
            'flex layout you have written has been doing exactly that, with a basis of',
            '`auto` — "start at whatever size my content wants" — which is why it was',
            'invisible.',
            '',
            '| Property | The question | Default |',
            '| --- | --- | --- |',
            '| `flex-basis` | What size do I start from? | `auto` |',
            '| `flex-grow` | Do I take a share of the extra? | `0` |',
            '| `flex-shrink` | Do I give space up when short? | `1` |',
            '',
            'Those defaults explain the thing that puzzled everybody in Module 2: a flex',
            'item ignores the width you gave it and comes out narrower. Shrink is `1` and',
            'grow is `0`, so an item will happily give space up and will never take it.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**How is `flex-basis: 300px` different from `width: 300px`?**',
            '',
            'In a row, honestly, hardly at all. Both say "start at 300 and negotiate from',
            'there", and a layout written either way comes out the same — that is measured,',
            'not guessed. Two real differences:',
            '',
            '**`flex-basis` follows the direction and `width` does not.** `flex-basis` is',
            'the size along the **main axis**, so in a `column` it sets the *height*.',
            '`width` is always the width. If you ever change a container\'s direction, a',
            'layout built on `flex-basis` follows and one built on `width` does not.',
            '',
            '**`flex-basis` wins.** If an item has both, the basis is used and the width is',
            'ignored. So a stray `width` further up a stylesheet quietly does nothing,',
            'which is pleasant when you want it and confusing when you do not.',
            '',
            'The practical advice: **use `flex-basis` for the starting size of a flex',
            'item,** because it is the property that means that, and keep `width` for',
            'things that are not flex items. It also reads better — "basis" says "starting',
            'point" in a way "width" does not.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'And here is what the pair of `flex-basis` and `flex-wrap` does together,',
            'which is the whole point of this section:',
            '',
            '```css',
            '#cards {',
            '  display: flex;',
            '  flex-wrap: wrap;',
            '  gap: 16px;',
            '}',
            '',
            '.card {',
            '  flex-basis: 300px;',
            '}',
            '```',
            '',
            'Each card asks for 300 pixels. The container fits in as many as it can and',
            'wraps the rest onto the next line. So on a phone you get one card per row, on',
            'a tablet two, on a laptop three — **and there is not one media query in that',
            'stylesheet.**',
            '',
            'Read that again, because it is genuinely a different way of thinking about',
            'responsive layout. You have not described any screen. You have said how much',
            'room a card needs, and let the browser work out how many fit.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'One declaration, three layouts',
          tabs: ['html', 'css'],
          files: {
            html: CARDS_HTML,
            css: [
              CARDS_BASE,
              '',
              '/* Ask for 300px each, and let the browser do the arithmetic. */',
              '.card {',
              '  flex-basis: 300px;',
              '}',
            ].join('\n'),
          },
          caption:
            'Step through 375, 768 and 1200 above the preview: one card per row, then two, then three. Nothing in the stylesheet mentions a width of a screen. Then change the basis to 200px and step through again — now you get two per row on a phone, because you have said the cards need less room. The number is a statement about your content rather than about anybody device.',
        },
        {
          type: 'tip',
          md: [
            'The cards in that example stay exactly 300 pixels wide and leave a gap on the',
            'right, because `flex-grow` is still `0`. They start at 300 and never take the',
            'leftover space.',
            '',
            'Adding `flex-grow: 1` makes each row fill its width, which is almost always',
            'what you want — and the next page is about the shorthand that sets all three',
            'properties in one line, because this pair is so common it has its own',
            'spelling.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-basis-task',
      type: 'task',
      title: 'Give the cards a starting size',
      required: true,
      prompt: [
        'Three cards in a container that is already a wrapping flex row. They are',
        'currently as wide as their own text, which is not a layout.',
        '',
        '1. Give `.card` a `flex-basis` of **300px**',
        '',
        'That is the whole change. Do not add `flex-grow` yet — the next page is about',
        'that, and one of the checks here measures the cards at exactly 300 to show you',
        'what growing does when you add it.',
        '',
        'Use `flex-basis` rather than `width`. The two lay out identically in a row, so',
        'the checks read your stylesheet and the computed basis to tell them apart; page',
        '1 says why the basis is the better habit.',
        '',
        'Graded at **375px**, **768px** and **992px**, by measuring how tall `#cards`',
        'ends up. One card per row makes it about **420** tall, two per row about **275**,',
        'and three per row about **129**. Step through the widths with the switcher above',
        'the preview to watch it reflow.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CARDS_HTML,
        css: `${CARDS_BASE}\n\n/* One declaration on .card. */\n`,
      },
      checks: [
        {
          // The widest width first: three per row is the layout the basis is
          // for, and "one tall column everywhere" is the state the student is
          // looking at.
          type: 'layout',
          selector: '#cards',
          box: 'height',
          max: 200,
          at: 992,
          message:
            'At 992px the three cards should sit in one row, which makes the container about 129px tall. If it is much taller they are not in a row — a card with no basis is only as wide as its own text, so three of them never fill the space and never wrap into a useful shape.',
        },
        {
          type: 'layout',
          selector: '#cards',
          box: 'height',
          min: 220,
          max: 330,
          at: 768,
          message:
            'At 768px there should be two cards on the first row and one on the second, which makes the container about 275px tall. Two cards at 300px plus the 16px gap need 616px of room, and 768 gives 736 — so two fit and the third wraps.',
        },
        {
          type: 'layout',
          selector: '#cards',
          box: 'height',
          min: 360,
          at: 375,
          message:
            'At 375px each card should be on its own row, which makes the container about 420px tall. One card at 300px fits in the 327px available and two do not, so they wrap — with no media query telling them to.',
        },
        {
          // The basis is 300 and stays 300, because grow is still 0. This is
          // also the check that catches `flex: 1 1 300px` being written early.
          type: 'layout',
          selector: '.card',
          box: 'width',
          approx: 300,
          tolerance: 2,
          every: true,
          at: 992,
          message:
            'At 992px each card should be exactly 300px wide, leaving a gap on the right of the row. flex-grow is still 0, so the cards start at their basis and never take the leftover space. If they are wider than 300, a flex-grow has been added as well — that is the next page.',
        },
        {
          // Computed flex-basis is `auto` for a `width`, so this is what tells
          // the two apart. Measured: they lay out identically otherwise.
          type: 'style',
          selector: '.card',
          prop: 'flex-basis',
          approx: 300,
          every: true,
          at: 992,
          message:
            'The cards have no flex-basis of 300px. A width of 300px lays out the same way in a row and reports a flex-basis of auto, which is what this check can see — flex-basis is the property that means "the size I start from", and in a column it would set the height instead.',
        },
        {
          type: 'cssRule',
          selector: '.card',
          prop: 'flex-basis',
          value: '300px',
          message:
            'There is no flex-basis: 300px on .card. Write it as the basis rather than as a width: it is the size along the main axis, so it follows the container direction, and it wins over a width if both are set.',
        },
        {
          // The container/item mix-up, again: a basis on the container does
          // nothing, because the container is not a flex item.
          type: 'style',
          selector: '#cards',
          prop: 'flex-basis',
          not: '300px',
          at: 992,
          message:
            'The 300px basis has landed on #cards, where it does nothing: flex-basis describes a flex ITEM, and #cards is the container. It belongs on .card.',
        },
        {
          type: 'style',
          selector: '#cards',
          prop: 'flex-wrap',
          value: 'wrap',
          at: 992,
          message:
            'The flex-wrap: wrap has gone from #cards. Without it the cards squash onto one line instead of reflowing, and the basis has nothing to do.',
        },
      ],
      hint: [
        'One rule, one declaration:',
        '',
        '```css',
        '.card {',
        '  flex-basis: 300px;',
        '}',
        '```',
        '',
        'It goes on the items, not on the container. `flex-basis` answers "what size do',
        '*I* start from", which is a question about one card — the same split as',
        '`flex-grow` in Module 2, and the opposite of `flex-wrap` and `gap`, which',
        'describe an arrangement and belong to the container.',
        '',
        'If the container is the same height at every width, check that the',
        '`flex-wrap: wrap` in the starter is still there. A basis with no wrap just gets',
        'squashed.',
      ].join('\n'),
      solution: {
        html: CARDS_HTML,
        css: [
          CARDS_BASE,
          '',
          '.card {',
          '  flex-basis: 300px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-shorthand',
      type: 'content',
      title: 'The flex shorthand',
      blocks: [
        {
          type: 'text',
          md: [
            'Setting all three properties separately is three lines you will write together',
            'every single time, so there is a shorthand:',
            '',
            '```css',
            '.card {',
            '  flex: 1 1 300px;',
            '}',
            '```',
            '',
            'The order is **grow, shrink, basis**, and it is worth saying out loud the',
            'first few times: *take a share of the extra, give space up when short, start',
            'at 300 pixels.*',
            '',
            'That one line is the workhorse of flexbox layout, and you will see it',
            'everywhere. It means "a card wants 300 pixels, more if there is room, fewer if',
            'there is not" — which is the whole of a responsive card row in six words.',
            '',
            'Four forms are worth recognising, because people write all of them:',
            '',
            '| Written | Means | Read as |',
            '| --- | --- | --- |',
            '| `flex: 1 1 300px` | grow 1, shrink 1, basis 300px | the card row |',
            '| `flex: 1` | grow 1, shrink 1, **basis 0** | share everything equally |',
            '| `flex: 0 0 auto` | grow 0, shrink 0, basis auto | never resize me |',
            '| `flex: none` | the same as `0 0 auto` | never resize me |',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`flex: 1` has a trap in it,** and it is worth a paragraph because it catches',
            'everybody exactly once.',
            '',
            'You would expect `flex: 1` to mean "grow 1 and leave the rest alone". It does',
            'not: the shorthand resets every property it does not mention, and the basis it',
            'resets to is **`0`**, not `auto`. So `flex: 1` means "start from nothing and',
            'then take an equal share of everything".',
            '',
            'In a row that will not wrap, that is often exactly right — three items with',
            '`flex: 1` come out exactly equal, which is tidy. **In a wrapping row it is a',
            'bug.** An item whose basis is 0 never asks for enough room to be worth',
            'wrapping, so the row never wraps and you get three ever-thinner slivers',
            'instead. Measured: at 375 pixels this page\'s three cards come out 155 pixels',
            'wide each instead of one per row.',
            '',
            'That is page 8\'s task, and the symptom is worth knowing on sight: **a',
            '`flex-wrap: wrap` that never wraps is almost always a basis of 0.**',
            '',
            'The other thing the shorthand resets is the reason to prefer it. Writing',
            '`flex: 1 1 300px` sets all three, so there is nothing left over from an',
            'earlier rule to surprise you. Writing `flex-grow: 1` on its own leaves the',
            'basis to whatever it was.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The shorthand, and the flex: 1 trap',
          tabs: ['html', 'css'],
          files: {
            html: CARDS_HTML,
            css: [
              CARDS_BASE,
              '',
              '/* grow, shrink, basis. The row fills, and it wraps. */',
              '.card {',
              '  flex: 1 1 300px;',
              '}',
              '',
              '/* Now comment the rule above out and uncomment this one. */',
              '/*',
              '.card {',
              '  flex: 1;',
              '}',
              '*/',
            ].join('\n'),
          },
          caption:
            'With the first rule the cards fill each row completely and reflow from three across to two to one as you step down through the widths. Swap to the flex: 1 version and press 375: the row has not wrapped at all, and you have three slivers about 155 pixels wide, because a basis of 0 never asks for enough room to be worth wrapping. That is the one thing about the shorthand worth memorising.',
        },
        {
          type: 'tip',
          md: [
            'You will also see `flex: 1 1 0` and `flex: 1 1 0%`, which are longhand ways of',
            'writing `flex: 1`, and `flex: 1 300px` — two values, which the browser reads as',
            'grow and basis, leaving shrink at its default of 1. All of them are fine.',
            '',
            'Being able to read them matters more than picking one. If you want a rule of',
            'thumb: **write all three values** whenever the row can wrap, because then the',
            'basis is visible and nobody has to remember what it reset to.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-shorthand-task',
      type: 'task',
      title: 'A card row that reflows on its own',
      required: true,
      prompt: [
        'Build the real thing: a card row that fills each row completely and reflows',
        'from three across to one, with **no media query anywhere.**',
        '',
        '1. Give `.card` a `flex` of **1 1 300px** — grow, shrink, basis, in that order',
        '',
        'One declaration. Write it as the shorthand rather than as three separate',
        'properties; one of the checks reads your stylesheet for it.',
        '',
        'And no `@media` at all. That is the point of the section, and the 620px check',
        'below is the one that can tell: a wrapping row reflows where the **content** runs',
        'out of room, which with a 300px basis and a 16px gap is at about 664px — so at',
        '620 you should still have one card per row. A ladder built on a 600px breakpoint',
        'would already have gone to two there, which is a decision about a number you',
        'guessed rather than about your cards.',
        '',
        'Graded at **375px**, **620px** and **992px**, by how tall `#cards` ends up:',
        '',
        '| Width | Cards per row | Container height |',
        '| --- | --- | --- |',
        '| **375px** | one | about **420** |',
        '| **620px** | one, still | about **420** |',
        '| **992px** | three | about **129** |',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CARDS_HTML,
        css: `${CARDS_BASE}\n\n/* One declaration on .card, with three values in it. */\n`,
      },
      checks: [
        {
          // The discriminating width, first. Measured both ways: wrap gives one
          // card per row here and a 600px ladder gives two.
          type: 'layout',
          selector: '#cards',
          box: 'height',
          min: 360,
          at: 620,
          message:
            'At 620px there should still be one card per row, which makes the container about 420px tall. Two cards at a 300px basis plus the 16px gap need 616px of room, which is a window of about 664 — so a wrapping row reflows at 664 and not before. If you have two cards per row at 620, the reflow is being driven by a media query at 600 rather than by how much room the cards actually need.',
        },
        {
          type: 'layout',
          selector: '#cards',
          box: 'height',
          max: 200,
          at: 992,
          message:
            'At 992px the three cards should sit in one row, which makes the container about 129px tall. Three cards at 300px plus two 16px gaps need 932px, and 992 gives 944 — so they just fit.',
        },
        {
          type: 'layout',
          selector: '#cards',
          box: 'height',
          min: 360,
          at: 375,
          message:
            'At 375px each card should be on its own row, which makes the container about 420px tall.',
        },
        {
          // Grow is what makes the rows FILL, and 375 is where to measure it: a
          // single card per row grows to 327 and an ungrown one stays at its
          // 300px basis, which is 27px of margin. At 992 the same question is
          // 304 against 300, which is too tight to trust.
          type: 'layout',
          selector: '.card',
          box: 'width',
          min: 320,
          every: true,
          at: 375,
          message:
            'At 375px each card should fill the width of the column, about 327px. If they are 300px wide the cards are not growing — check the first value of the shorthand.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'flex-basis',
          approx: 300,
          every: true,
          at: 992,
          message:
            'The cards have no flex-basis of 300px. If the computed basis is 0 you have written flex: 1, which resets the basis to nothing — and a basis of 0 never asks for enough room to be worth wrapping.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'flex-grow',
          approx: 1,
          tolerance: 0.01,
          every: true,
          at: 992,
          message:
            'The cards have a flex-grow of 0, so they never take the leftover space. It is the first of the three values: flex: 1 1 300px.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'flex-shrink',
          approx: 1,
          tolerance: 0.01,
          every: true,
          at: 992,
          message:
            'The cards have a flex-shrink of 0, so they will not give space up when there is not enough. It is the middle value, and 0 there means a narrow screen gets an overflowing row instead of a wrapped one.',
        },
        {
          // The shorthand itself: three separate properties produce identical
          // computed values and identical geometry.
          type: 'cssRule',
          selector: '.card',
          prop: 'flex',
          value: '300px',
          message:
            'There is no flex shorthand naming 300px on .card. Three separate properties give the same result and this task is about the one line — writing all three values together is the habit worth having, because then the basis is visible instead of being whatever an earlier rule left it as.',
        },
        {
          type: 'style',
          selector: '#cards',
          prop: 'flex-basis',
          not: '300px',
          at: 992,
          message:
            'The shorthand has landed on #cards, where the basis does nothing: it describes a flex item and #cards is the container.',
        },
      ],
      hint: [
        'One rule:',
        '',
        '```css',
        '.card {',
        '  flex: 1 1 300px;',
        '}',
        '```',
        '',
        'Grow, shrink, basis. Say it in words as you write it: take a share of the extra,',
        'give space up when short, start at 300 pixels.',
        '',
        'If the container is the same height at 375 as it is at 992, the basis is probably',
        '0 — which is what `flex: 1` gives you, and it is the trap from the last page. A',
        'card that starts from nothing never asks for enough room to be worth wrapping, so',
        'the row squashes instead of reflowing.',
        '',
        'And if the 620 check is the only one failing, look for an `@media` in your',
        'stylesheet. A wrapping row reflows where the content runs out of room, and that',
        'is 664 here rather than 600.',
      ].join('\n'),
      solution: {
        html: CARDS_HTML,
        css: [
          CARDS_BASE,
          '',
          '.card {',
          '  flex: 1 1 300px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-flex',
      type: 'quiz',
      title: 'Check-in: basis and the shorthand',
      required: true,
      questions: [
        {
          q: 'What are the three values of `flex: 1 1 300px`, in order?',
          options: [
            'basis, grow, shrink',
            'grow, shrink, basis',
            'grow, basis, shrink',
            'min, preferred, max',
          ],
          answerIndex: 1,
          explanation:
            'Grow, shrink, basis — "take a share of the extra, give space up when short, start at 300 pixels". The last option is `clamp()` from Section 2, which is a different family of three and an easy thing to confuse it with.',
        },
        {
          q: 'What does `flex: 1` set the basis to?',
          options: ['`auto`', '`0`', '`100%`', 'It leaves the basis alone.'],
          answerIndex: 1,
          explanation:
            '`0`, not `auto`. The shorthand resets every property it does not mention, which is the whole reason to prefer it — and it also means `flex: 1` is a bug in a wrapping row, because an item that starts from nothing never asks for enough room to be worth wrapping. A `flex-wrap: wrap` that never wraps is almost always a basis of 0.',
        },
        {
          q: 'Three cards with `flex: 1 1 300px` and a 16px gap are in a wrapping row. How many fit in 736 pixels?',
          options: ['One', 'Two', 'Three', 'It depends on the text in them.'],
          answerIndex: 1,
          explanation:
            'Two: 300 plus 16 plus 300 is 616, which fits, and three would need 932. The third wraps onto a second row, and the two on the first row then grow to fill the space. Note that the arithmetic is about the basis and the gap rather than about the text, because the basis is what each card asks for.',
        },
        {
          q: 'Which is the real difference between `flex-basis: 300px` and `width: 300px` on a flex item?',
          options: [
            '`flex-basis` can be a percentage and `width` cannot.',
            '`flex-basis` is the size along the main axis, so in a column it sets the height — and it wins if both are set.',
            '`width` is ignored on flex items.',
            'There is none.',
          ],
          answerIndex: 1,
          explanation:
            'In a row they lay out identically, which is measured rather than assumed. The differences are that `flex-basis` follows the container direction, so a layout built on it survives a change to `flex-direction`, and that it beats a `width` if an item has both — which is why a stray width further up a stylesheet can quietly do nothing.',
        },
        {
          q: 'Why does a wrapping card row with a 300px basis reflow at 664 pixels rather than at 600?',
          options: [
            'Because 664 is a standard breakpoint.',
            'Because that is the window width at which two cards plus the gap stop fitting in the content box.',
            'Because the browser rounds to the nearest 8 pixels.',
            'It reflows at whatever the last media query said.',
          ],
          answerIndex: 1,
          explanation:
            'Two cards at 300 plus a 16px gap need 616 pixels of content box, and with 48 pixels of body margin and page padding that is a 664 pixel window. The number is worked out from your content rather than chosen — which is the argument for this whole approach, because a ladder reflowing at 600 would have changed the layout 64 pixels before the cards needed it to.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-wrap-strategy',
      type: 'content',
      title: 'Wrap as a strategy, not a fallback',
      blocks: [
        {
          type: 'text',
          md: [
            'Module 2 introduced `flex-wrap` as a way of **avoiding a problem**: a row that',
            'does not fit squashes its items, and `wrap` lets them move onto a new line',
            'instead. That is true and it undersells it.',
            '',
            'What the last two pages built is something different: a layout **designed** to',
            'wrap. The reflow is not a fallback for the case where the row is too narrow —',
            'it is the mechanism. And the difference between the two ways of thinking shows',
            'up in what you write down:',
            '',
            '| A media-query ladder says | A wrapping row says |',
            '| --- | --- |',
            '| "below 600, one column" | "a card needs 300 pixels" |',
            '| "600 to 992, two columns" | |',
            '| "above 992, three columns" | |',
            '',
            'The left column is three statements about **screens**, and you had to invent',
            'all three numbers. The right column is one statement about **your content**,',
            'and the browser derives the rest.',
            '',
            'Which is why the right-hand version keeps being right in situations nobody',
            'thought about:',
            '',
            '- **At widths between the breakpoints.** The ladder reflows at 600 whether the',
            '  cards needed it at 600 or not. The wrapping row reflows at 664, which is',
            '  where two cards genuinely stop fitting.',
            '- **When a card is added.** Four cards, five cards, eleven cards: the wrapping',
            '  row handles all of them with no change. The ladder\'s "two columns" was a',
            '  claim about how many cards there are.',
            '- **Inside a narrower container.** Put the same row in a sidebar and the',
            '  wrapping version reflows correctly, because it is measuring its own',
            '  container. The ladder is measuring the window and has no idea it is in a',
            '  sidebar.',
            '',
            'That last one is the strongest argument and the least obvious. **A media query',
            'asks about the window; a wrapping row asks about the space it is actually in.**',
            'Those are the same thing only at the top level of a page.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**So when do you still need a breakpoint?** When the layout has to change in',
            'a way that is not "how many fit in a row".',
            '',
            '| Wrapping handles it | You need a query |',
            '| --- | --- |',
            '| A card row reflowing | A sidebar moving above the content |',
            '| A gallery of thumbnails | A nav collapsing into a menu button |',
            '| Tags and filter chips | Showing something only on large screens |',
            '| A row of logos | Changing a reading order |',
            '',
            'The right-hand column has something in common: each one is a **structural',
            'change**, where the parts rearrange rather than repack. No amount of wrapping',
            'turns a sidebar into a banner.',
            '',
            'The habit worth taking from this section: **reach for the wrapping row first,',
            'and write a media query when it genuinely cannot express what you want.** Most',
            'card rows, galleries and tag lists on the web are built with three media',
            'queries each, and nearly all of them would be shorter, more robust and',
            'correct at more widths as one line of `flex`.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same layout, both ways',
          tabs: ['html', 'css'],
          files: {
            html: CARDS_HTML,
            css: [
              'main {',
              '  padding: 16px;',
              '}',
              '',
              '#cards {',
              '  display: flex;',
              '  flex-wrap: wrap;',
              '  gap: 16px;',
              '}',
              '',
              '.card {',
              '  box-sizing: border-box;',
              '  padding: 16px;',
              '  border: 2px solid #b5651d;',
              '  background-color: #fff8e7;',
              '}',
              '',
              '/* THE WRAPPING VERSION: one line. */',
              '.card {',
              '  flex: 1 1 300px;',
              '}',
              '',
              '/* THE LADDER VERSION: nine lines, same three layouts.',
              '   Comment the rule above out and uncomment this to compare.',
              '',
              '.card { flex: 1 1 100%; }',
              '',
              '@media (min-width: 600px) {',
              '  .card { flex: 1 1 45%; }',
              '}',
              '',
              '@media (min-width: 992px) {',
              '  .card { flex: 1 1 30%; }',
              '}',
              '*/',
            ].join('\n'),
          },
          caption:
            'Both versions give one, two and three cards per row as the width grows. Swap between them and step through 375, 620, 768 and 992, and watch where each one changes its mind: the wrapping version goes to two cards at about 664 and the ladder goes at exactly 600. Neither is wrong, and only one of them has a number in it that somebody had to guess.',
        },
      ],
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-min-width-zero',
      type: 'content',
      title: 'When a wrapping row still will not behave',
      blocks: [
        {
          type: 'text',
          md: [
            'Two things can stop a wrapping row doing what you expect, and you have met',
            'both halves separately. Here they are in the place they actually collide.',
            '',
            '**A basis of 0 means the row never wraps.** `flex: 1` sets it, as page 3',
            'explained, and the symptom is a `flex-wrap: wrap` that has no effect: the',
            'items just get thinner. An item that asks for nothing is never too big for the',
            'row.',
            '',
            '**A `min-width` of `auto` means an item will not shrink below its content.**',
            'Section 1 page 8 covered this: `min-width` on a flex item defaults to `auto`,',
            'and `auto` means "no narrower than my own minimum content width". So an item',
            'holding a 56-character unbreakable reference will take that much room whatever',
            'you ask of it.',
            '',
            'In a wrapping row the second one produces a specific and confusing result.',
            'Suppose one card of three holds something unbreakable:',
            '',
            '```css',
            '.card {',
            '  flex: 1 1 300px;',
            '}',
            '```',
            '',
            'The two ordinary cards behave. The third wraps onto a row of its own and then',
            '**overflows that row**, because its minimum content width is larger than the',
            'container. The row wrapped correctly and the item still does not fit, which',
            'looks like the wrap failing when it is not.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'The fix is the same two declarations as Section 1, and the reason to see them',
            'again is that the `flex-basis` makes the first one easier to misread:',
            '',
            '```css',
            '.card {',
            '  flex: 1 1 300px;',
            '  min-width: 0;',
            '}',
            '',
            '.ref {',
            '  overflow-wrap: break-word;',
            '}',
            '```',
            '',
            '**`min-width: 0` does not fight the 300px basis.** That is the thing worth',
            'getting straight, because the two look like they contradict each other. They',
            'do different jobs:',
            '',
            '- The **basis** is where the item *starts*: 300 pixels.',
            '- `min-width` is how small it is *allowed to get* once shrinking starts: with',
            '  `auto` that floor is its content, and with `0` there is no floor.',
            '',
            'So `flex: 1 1 300px; min-width: 0` reads as "start at 300, and be as narrow as',
            'you have to be". That is almost always what you meant, and `min-width: 0` on a',
            'flex item is close to being something worth writing by reflex — the `auto`',
            'default is an awkward piece of the specification rather than a feature.',
            '',
            'And the `overflow-wrap` is still needed, for the same reason it was in Section',
            '1: `min-width: 0` lets the **box** get narrow, and `overflow-wrap` lets the',
            '**text inside it** fit the narrow box. Neither does the other\'s job.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'One stubborn card in a wrapping row',
          tabs: ['html', 'css'],
          files: {
            html: STUBBORN_HTML,
            css: [
              CARDS_BASE,
              '',
              '.card {',
              '  flex: 1 1 300px;',
              '  min-width: 0;',
              '}',
              '',
              '.ref {',
              '  overflow-wrap: break-word;',
              '}',
            ].join('\n'),
          },
          caption:
            'Press 375 and the row behaves: three rows, and the long reference breaks across several lines inside its card. Now delete the min-width: 0 line and press Run, and the middle card refuses to come below about 400 pixels and hangs off the side of the page. Delete the overflow-wrap rule instead and you get the other half: a card of the right width with a word running out through its border.',
        },
      ],
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-wont-wrap-task',
      type: 'task',
      title: 'Fix the row that will not wrap',
      required: true,
      prompt: [
        'This row has `flex-wrap: wrap` on it and it does not wrap. At 375 pixels you',
        'get three slivers about 155 pixels wide instead of three rows.',
        '',
        'There is one bug and it is in the `flex` shorthand.',
        '',
        'Fix it so the cards ask for **300px** each. Everything else in the stylesheet is',
        'correct — leave the wrap, the gap and the decoration exactly as they are.',
        '',
        'Two things that will not pass:',
        '',
        '1. `flex-direction: column`, which stacks the cards at every width. That makes',
        '   the phone layout right and throws away the three-across one.',
        '2. Removing `flex-wrap: wrap`. It is not the problem.',
        '',
        'Graded at **375px** and **992px**: about **420** tall with one card per row at',
        '375, and about **129** tall with three per row at 992.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CARDS_HTML,
        css: [
          CARDS_BASE,
          '',
          '.card {',
          '  flex: 1;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The symptom, in as many words.
          type: 'layout',
          selector: '#cards',
          box: 'height',
          min: 360,
          at: 375,
          message:
            'At 375px each card should be on its own row, which makes the container about 420px tall. At the moment it is about 293, because the cards have not wrapped properly — a flex: 1 sets the basis to 0, and an item that starts from nothing is never too big for the row.',
        },
        {
          // ...and the slivers themselves.
          type: 'layout',
          selector: '.card',
          box: 'width',
          min: 300,
          every: true,
          at: 375,
          message:
            'At 375px the cards are about 155px wide, which is two of them squeezed side by side on a phone. Give them a real basis to ask for and the row has a reason to wrap.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'flex-basis',
          approx: 300,
          every: true,
          at: 375,
          message:
            'The computed flex-basis is still 0. That is what flex: 1 means — the shorthand resets every value it does not mention, and the basis resets to 0 rather than to auto.',
        },
        {
          type: 'layout',
          selector: '#cards',
          box: 'height',
          max: 200,
          at: 992,
          message:
            'At 992px the three cards should be in one row, about 129px tall. If the container is much taller the cards are stacked at every width, which fixes the phone layout by giving up the laptop one.',
        },
        {
          // The shortcut that makes the 375 check pass and throws the rest away.
          type: 'style',
          selector: '#cards',
          prop: 'flex-direction',
          not: 'column',
          at: 375,
          message:
            'There is a flex-direction: column on #cards. That does stack the cards on a phone, and it stacks them on a 1400px monitor too — the whole point of a wrapping row is that it reflows without being told, so the direction should stay a row at every width.',
        },
        {
          type: 'style',
          selector: '#cards',
          prop: 'flex-wrap',
          value: 'wrap',
          at: 375,
          message:
            'The flex-wrap: wrap has gone from #cards. It was never the problem: the row could wrap all along, and the cards were not asking for enough room to need to.',
        },
        {
          type: 'cssRule',
          selector: '.card',
          prop: 'flex',
          value: '300px',
          message:
            'There is no 300px in the flex shorthand on .card. Keep the shorthand and give it its third value: flex: 1 1 300px.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'flex-grow',
          approx: 1,
          tolerance: 0.01,
          every: true,
          at: 992,
          message:
            'The cards have stopped growing. The grow of 1 in the starter was correct — only the basis was wrong.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'padding-top',
          approx: 16,
          every: true,
          at: 992,
          message:
            'The cards have lost their padding. The decoration was all correct; the bug was one missing value in the shorthand.',
        },
      ],
      hint: [
        'One value is missing:',
        '',
        '```css',
        '.card {',
        '  flex: 1 1 300px;',
        '}',
        '```',
        '',
        '`flex: 1` looks like it says "grow by 1 and leave everything else alone", and it',
        'does not. The shorthand resets all three properties, and the basis it resets to',
        'is `0` — so each card starts from nothing, asks for nothing, and is never too big',
        'for the row it is in. The wrap was never going to fire.',
        '',
        'Read the fixed version as a sentence and the difference is obvious: "start at 300',
        'pixels, grow if there is room, shrink if there is not". Only the first of those',
        'three gives the row a reason to wrap.',
      ].join('\n'),
      solution: {
        html: CARDS_HTML,
        css: [
          CARDS_BASE,
          '',
          '.card {',
          '  flex: 1 1 300px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-align-content',
      type: 'content',
      title: 'align-content: the rows themselves',
      blocks: [
        {
          type: 'text',
          md: [
            'Once a row wraps there is a new thing to position, and it needs a property',
            'you have not met: **the rows.**',
            '',
            'Module 2 gave you two:',
            '',
            '- `justify-content` — where the **items** sit along the main axis.',
            '- `align-items` — where each **item** sits along the cross axis, within its',
            '  own row.',
            '',
            'Neither one can say "put the rows at the top". That is a third question, and',
            'it only exists once there are several rows to arrange:',
            '',
            '**`align-content` positions the rows themselves along the cross axis.**',
            '',
            '```css',
            '#cards {',
            '  flex-wrap: wrap;',
            '  height: 420px;',
            '  align-content: flex-start;',
            '}',
            '```',
            '',
            '| Value | What happens to the rows |',
            '| --- | --- |',
            '| `stretch` | Each row grows to share the spare height. The default. |',
            '| `flex-start` | All at the top, at their natural height. |',
            '| `center` | Grouped in the middle. |',
            '| `flex-end` | All at the bottom. |',
            '| `space-between` | First at the top, last at the bottom, gaps shared. |',
            '',
            'The names are the `justify-content` names, which is a kindness — it is the',
            'same idea on the other axis, applied to rows instead of items.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`align-content` does nothing unless two things are true,** and this is the',
            'reason it has a reputation for being broken:',
            '',
            '1. The container must **wrap**. One row is not several rows, and there is',
            '   nothing to arrange. On a `nowrap` container `align-content` is ignored',
            '   silently, in the way Module 2 page 9 warned about.',
            '2. There must be **spare room on the cross axis** — the container has to be',
            '   taller than its rows need. A container that is exactly as tall as its',
            '   content has nothing to distribute.',
            '',
            'So you will mostly meet it on a container with a `height` or a `min-height`,',
            'which is where that spare room comes from.',
            '',
            'And the default is the one worth knowing about, because it is the one that',
            'surprises people. **`stretch` makes each row grow to fill the spare height.**',
            'Give a wrapping container 420 pixels of height and two rows of cards, and',
            'every card comes out about 200 pixels tall rather than the 130 it needed —',
            'measured. That is usually not what anybody wanted, and `flex-start` is the fix:',
            '"put the rows at the top and leave them the height they are".',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Two rows in a container with room to spare',
          tabs: ['html', 'css'],
          files: {
            html: CARDS_HTML,
            css: [
              CARDS_BASE,
              '',
              '/* A fixed height, so there is spare room for the rows to argue over. */',
              '#cards {',
              '  height: 420px;',
              '  align-content: flex-start;',
              '}',
              '',
              '.card {',
              '  flex: 1 1 300px;',
              '}',
            ].join('\n'),
          },
          caption:
            'Press 768 above the preview: two rows of cards at the top of a tall container, each card about 130 pixels tall. Now delete the align-content line and press Run: the two rows stretch to share the 420 pixels and every card becomes about 200 tall, which is the default nobody asks for. Then try center, flex-end and space-between to see where else the rows can go.',
        },
        {
          type: 'warning',
          md: [
            '`align-items` and `align-content` are one letter apart in meaning and easy to',
            'reach for in the wrong order.',
            '',
            '**`align-items`** positions one item inside its own row. It is what makes a',
            'short card sit in the middle of a tall row.',
            '',
            '**`align-content`** positions the rows inside the container. It is what makes',
            'two rows sit at the top of a tall container.',
            '',
            'The test that settles it: if your container has only one row, `align-content`',
            'can do nothing at all and `align-items` is certainly the one you want.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-align-content-task',
      type: 'task',
      title: 'Stop the rows stretching',
      required: true,
      prompt: [
        'The card row now sits in a container with a fixed `height` of 420px, and at',
        'tablet width the two rows have stretched to share it: every card is about 200',
        'pixels tall instead of the 130 it needs.',
        '',
        'Put the rows at the top instead:',
        '',
        '1. Give `#cards` an `align-content` of **flex-start**',
        '',
        'On the container, not on the cards. `align-content` arranges the rows, so it',
        'belongs to the thing that has rows — and on a card it does nothing at all.',
        '',
        'Leave the `height: 420px` where it is. Removing it also stops the stretching, by',
        'removing the spare room rather than by deciding what to do with it, and one of',
        'the checks measures the container.',
        '',
        'Graded at **768px**, which is the width where there are two rows to arrange. The',
        'cards should come out about **130** tall rather than about **200**.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CARDS_HTML,
        css: [
          CARDS_BASE,
          '',
          '/* The height is deliberate. One declaration is missing. */',
          '#cards {',
          '  height: 420px;',
          '}',
          '',
          '.card {',
          '  flex: 1 1 300px;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The measurable half: did the rows stop stretching. 202 against 129,
          // measured.
          type: 'layout',
          selector: '.card',
          box: 'height',
          max: 160,
          every: true,
          at: 768,
          message:
            'At 768px the cards are still about 200px tall, so the two rows are stretching to share the container height. That is align-content: stretch, which is the default — flex-start puts the rows at the top and leaves them the height they need.',
        },
        {
          // ...and the computed value, which is the only thing that separates
          // flex-start from center, flex-end and space-between — none of which
          // geometry can tell apart, because `layout` measures a box and not a
          // position.
          type: 'style',
          selector: '#cards',
          prop: 'align-content',
          value: 'flex-start',
          at: 768,
          message:
            'There is no align-content: flex-start on #cards. center, flex-end and space-between all stop the stretching too and put the rows somewhere else; this task wants them at the top.',
        },
        {
          // Removing the height also stops the stretching, by removing the
          // spare room rather than deciding what to do with it.
          type: 'layout',
          selector: '#cards',
          box: 'height',
          approx: 420,
          tolerance: 2,
          at: 768,
          message:
            'The container is no longer 420px tall. Taking the height off does stop the rows stretching, because there is then no spare room to stretch into — and it also throws away the layout the height was there for. Put it back and tell the rows what to do with the room instead.',
        },
        {
          // The container/item mix-up, which is what the page's warning block
          // is about.
          type: 'style',
          selector: '.card',
          prop: 'align-content',
          not: 'flex-start',
          at: 768,
          message:
            'The align-content has landed on .card, where it does nothing: it arranges the ROWS of a wrapping container, and a card has no rows. It belongs on #cards.',
        },
        {
          // ...and the other mix-up, from the same warning block.
          type: 'style',
          selector: '#cards',
          prop: 'align-items',
          not: 'flex-start',
          at: 768,
          message:
            'This is done with align-items rather than align-content. align-items positions each card inside its own row, which is a different question: the rows themselves are still stretching to share the container. align-content is the one that arranges the rows.',
        },
        {
          type: 'style',
          selector: '#cards',
          prop: 'flex-wrap',
          value: 'wrap',
          at: 768,
          message:
            'The flex-wrap: wrap has gone. align-content needs several rows to arrange, so on a container that cannot wrap it is ignored in silence.',
        },
        {
          type: 'style',
          selector: '.card',
          prop: 'flex-basis',
          approx: 300,
          every: true,
          at: 768,
          message:
            'The cards have lost their 300px basis, so there are no longer two rows at this width. The flex shorthand in the starter was correct.',
        },
      ],
      hint: [
        'One declaration, on the container:',
        '',
        '```css',
        '#cards {',
        '  height: 420px;',
        '  align-content: flex-start;',
        '}',
        '```',
        '',
        'Which of the two align properties it is comes down to what you are moving. The',
        'cards are 200 pixels tall because **the rows** grew, not because anything',
        'happened inside a row — so it is `align-content`, the one that arranges rows.',
        '`align-items` would move each card inside its row and leave the rows exactly as',
        'tall as they are.',
        '',
        'If nothing changes, check that the `flex-wrap: wrap` is still there. One row is',
        'not several rows, and `align-content` on a container that cannot wrap is ignored',
        'without a word.',
      ].join('\n'),
      solution: {
        html: CARDS_HTML,
        css: [
          CARDS_BASE,
          '',
          '#cards {',
          '  height: 420px;',
          '  align-content: flex-start;',
          '}',
          '',
          '.card {',
          '  flex: 1 1 300px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: responsive without media queries',
      required: true,
      questions: [
        {
          q: 'Your container has `flex-wrap: wrap` and the items never wrap — they just get thinner. What is the most likely cause?',
          options: [
            'The container is not a flex container.',
            'The items have a flex-basis of 0, usually from `flex: 1`.',
            '`flex-wrap` needs a media query.',
            'The gap is too large.',
          ],
          answerIndex: 1,
          explanation:
            'An item that starts from nothing never asks for enough room to be too big for the row, so there is never a reason to wrap. `flex: 1` is the usual way it happens, because the shorthand resets the basis to 0 rather than leaving it at `auto`. Write all three values whenever the row can wrap and the basis stays visible.',
        },
        {
          q: 'What does `align-content` position?',
          options: [
            'Each item inside its own row.',
            'The rows themselves, inside the container.',
            'The items along the main axis.',
            'The container inside its parent.',
          ],
          answerIndex: 1,
          explanation:
            'The rows. `align-items` is the one that positions an item inside its own row, and `justify-content` is the main-axis one. The test that settles which you want: if the container has only one row, `align-content` can do nothing at all.',
        },
        {
          q: 'Why does `align-content` often appear to do nothing?',
          options: [
            'It needs both a wrapping container and spare room on the cross axis.',
            'It only works on grid.',
            'It is overridden by `align-items`.',
            'It needs `position: relative`.',
          ],
          answerIndex: 0,
          explanation:
            'One row is not several rows, and a container exactly as tall as its content has nothing to distribute — so on a `nowrap` container, or on one with no extra height, it is ignored in silence. That is why you mostly meet it alongside a `height` or a `min-height`.',
        },
        {
          q: 'A card row with `flex: 1 1 300px` is put inside a 400px sidebar. What happens?',
          options: [
            'It keeps the layout it had, because media queries measure the window.',
            'It reflows to one card per row, because it is measuring the space it is actually in.',
            'It overflows the sidebar.',
            'Nothing, until the window is resized.',
          ],
          answerIndex: 1,
          explanation:
            'It reflows correctly, and this is the strongest argument for wrapping over a ladder. A media query asks about the window and has no idea it is inside a sidebar, so a three-column ladder stays three columns in a 400px box. A wrapping row asks about its own container, and the two are the same thing only at the top level of a page.',
        },
        {
          q: 'A card in a wrapping row holds a long unbreakable reference, and that card refuses to come below 400px. What is going on?',
          options: [
            'The basis is too large.',
            'Its `min-width` is `auto`, which means "no narrower than my content".',
            '`flex-wrap` does not apply to that card.',
            'The gap is pushing it out.',
          ],
          answerIndex: 1,
          explanation:
            '`min-width: auto` is the default on a flex item, and it floors the item at its minimum content width. `min-width: 0` lifts the floor, and it does not fight the 300px basis: the basis is where the item starts and `min-width` is how small it may get. The text inside still needs `overflow-wrap: break-word` to fit the narrower box, because neither declaration does the other\'s job.',
        },
      ],
    },
  ],
};

export default section;
