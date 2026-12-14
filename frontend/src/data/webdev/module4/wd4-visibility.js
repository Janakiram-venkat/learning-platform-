// Module 4, Section 5 — Responsive Visibility Utilities.
//
// Authoring notes for whoever edits this next:
//  - VISIBILITY IS GRADED BY GEOMETRY, NEVER BY A STYLE CHECK ON `display`.
//    Decision 6 in CLAUDEwd3-5.md, and there is no exemption: a `display: none`
//    element's getBoundingClientRect is 0 by 0, so `box: 'width', max: 0` at the
//    narrow width and `min: 1` at the wide one says it exactly. The probe
//    element blockifies display, so a style check could neither pass when it
//    should nor fail when it should.
//  - AND BY A dom CHECK ON THE CLASSES, because geometry alone accepts two wrong
//    answers. Verified in the browser:
//      `.invisible` (visibility: hidden) KEEPS ITS BOX — measured 351 by 26 at
//      375, exactly as the visible version — so the max: 0 check already
//      refuses it, and the dom guard is what explains why.
//      A hand-written `display: none` has a zero box and WOULD pass the
//      geometry. Only the dom check on `d-none` refuses it.
//  - EVERY NUMBER MEASURED, with this file's own fixtures:
//      d-none d-md-block ........ 0 by 0 at 375; 936 wide at 992.
//      d-md-none ................ 351 wide at 375; 0 at 992.
//      d-md-block WITH NO d-none  351 at 375 AND 936 at 992 — visible at both,
//                                 which is page 8's bug and the one the
//                                 syllabus names.
//      invisible ................ 351 by 26 at 375 and 936 by 26 at 992: the
//                                 space is kept at both.
//      the hidden sidebar ....... #extras 0 at 375 and 240 at 992, with the
//                                 listing 375 and 720. Taking the pair off
//                                 makes #extras 375 at 375 and leaves 992
//                                 untouched, which is why page 10's task is a
//                                 phone-only change.
//  - 375 AND 992 ONLY. The 767/768 boundary belongs to Section 3's page 7; the
//    standard pair clears `md` by a long way in both directions, so nothing here
//    needs it.
//  - THE CAVEAT IS NOT OPTIONAL. Page 7 is the honest page: two navs means two
//    copies of the same links, which is page weight, a thing to keep in sync,
//    and a real question about what a screen reader is handed. CLAUDEwd3-5.md
//    lists "the honest caveat: hiding content is not responsive design" as a
//    syllabus bullet, and Module 5 Section 6 picks it up — the forward pointer
//    is asserted by sections.test.mjs.

/** Page 2: a promotional line that is noise on a phone. */
const PROMO = (cls) => [
  '<main class="container">',
  `  <p id="promo"${cls ? ` class="${cls}"` : ''}>Members get Saturday matinees half price.</p>`,
  '  <h2>This week</h2>',
  '  <p id="body">Four films, one screen, and a projector older than the car park.</p>',
  '</main>',
].join('\n');

/** Pages 4 and 8: the two navs. */
const NAV = (mobileCls, deskCls) => [
  '<header class="container">',
  '  <h1>The Roxy</h1>',
  `  <nav id="mobile-nav"${mobileCls ? ` class="${mobileCls}"` : ''}>`,
  '    <a href="#">Menu</a>',
  '  </nav>',
  `  <nav id="desktop-nav"${deskCls ? ` class="${deskCls}"` : ''}>`,
  '    <a href="#">Now showing</a>',
  '    <a href="#">Times</a>',
  '    <a href="#">Tickets</a>',
  '  </nav>',
  '</header>',
].join('\n');

/** Page 10: a sidebar that was hidden when it should have reflowed. */
const SIDEBAR = (cls) => [
  '<main class="container">',
  '  <div class="row">',
  '    <section id="listing" class="col-12 col-lg-9">',
  '      <h3>Four films</h3>',
  '      <p>One screen, four nights, and a projector older than the car park.</p>',
  '    </section>',
  `    <section id="extras" class="col-12 col-lg-3${cls ? ` ${cls}` : ''}">`,
  '      <h3>Opening times</h3>',
  '      <p>Doors open half an hour before every screening.</p>',
  '    </section>',
  '  </div>',
  '</main>',
].join('\n');

const section = {
  id: 'wd4-visibility',
  title: 'Responsive Visibility Utilities',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-d-none',
      type: 'content',
      title: 'd-none, and hiding by breakpoint',
      blocks: [
        {
          type: 'text',
          md: [
            'Section 4 listed the display utilities and skipped one row of the table. Here',
            'it is:',
            '',
            '```html',
            '<p class="d-none">You will never see this.</p>',
            '```',
            '',
            '**`d-none` is `display: none`.** The element is not drawn, takes up no space,',
            'and the page closes up around it exactly as though it were not in the file.',
            '',
            'On its own that is not very interesting. What makes it the fifth section of',
            'this module is that it takes an infix like every other display utility, and',
            'that turns it into **"hidden up to here" and "hidden from here on"**:',
            '',
            '```html',
            '<p class="d-none d-md-block">Hidden on a phone, shown from 768 up.</p>',
            '<p class="d-md-none">Shown on a phone, hidden from 768 up.</p>',
            '```',
            '',
            'Measured on the fixtures in this section: the first one is **0 pixels by 0 at',
            'a 375px window and 936 wide at 992.** The second is the other way round — 351',
            'wide at 375, and 0 at 992.',
            '',
            'That really is the whole mechanism. The rest of the section is which pairs work,',
            'what the pattern is for, and when not to reach for it at all.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Why the first one needs two classes.**',
            '',
            'This is the single most common mistake in this section, and it is worth getting',
            'straight before anything else:',
            '',
            '```html',
            '<p class="d-md-block">…</p>          <!-- visible at EVERY width -->',
            '<p class="d-none d-md-block">…</p>   <!-- hidden, then visible -->',
            '```',
            '',
            '`d-md-block` says "be a block from 768 up". It says **nothing at all** about',
            'what happens below 768 — and a `<p>` is already a block, so below 768 nothing',
            'changes and the element is visible. Measured: 351 wide at 375 and 936 at 992,',
            'which is to say visible at both.',
            '',
            '**So the two classes are a pair, and each does half the job:** `d-none` hides it',
            'from zero up, and `d-md-block` overrides that from 768 up. Exactly the ladder',
            'from Section 3, with `display` instead of a width.',
            '',
            'And the second line needs only one class for the same reason in reverse:',
            '`d-md-none` says "be hidden from 768 up", and below 768 the element is whatever',
            'it already was, which is visible. There is nothing to pair it with.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Hidden on a phone',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: PROMO('d-none d-md-block border'),
          },
          caption:
            'Press 375 and the promotional line is gone, with the heading moved up to close the gap — it is not merely invisible, it has no box. Press 992 and it is back. Now delete the d-none and press Run, then press 375 again: the line is visible, because d-md-block only ever said what to do from 768 up.',
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-hide-task',
      type: 'task',
      title: 'Hide the promotional line on a phone',
      required: true,
      prompt: [
        'A promotional line above the listing. On a laptop it is a useful note; on a phone',
        'it pushes the actual content down a screen.',
        '',
        'Hide it **up to 767** and show it **from 768 up**. Two classes on the `<p>`.',
        '',
        'Graded at **375px**, where the line should have **no box at all** — a width and a',
        'height of zero — and at **992px**, where it should be back to the full **936px**',
        'of the container.',
        '',
        'A note on how that is graded, because it matters here: the checks measure the',
        'element\'s box rather than reading its `display`. Making it invisible instead of',
        'hidden leaves the box exactly where it was, so the space stays and the check',
        'fails — which is the right answer, because the gap is the thing you are trying to',
        'get rid of.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: PROMO('') },
      checks: [
        {
          // display: none gives a 0x0 rect, which is the whole of the check.
          // No `style` check on display, ever — the probe blockifies it.
          type: 'layout',
          selector: '#promo',
          box: 'width',
          max: 0,
          at: 375,
          message:
            'At 375px the promotional line still has a box 351px wide, so it is still taking up a line of the page. An element hidden with display: none has no box at all, which is why the heading below it moves up.',
        },
        {
          type: 'layout',
          selector: '#promo',
          box: 'height',
          max: 0,
          at: 375,
          message:
            'At 375px the promotional line still has a height, so the space it occupies is still there. This is the check that refuses visibility: hidden and the invisible class — both of those leave the box exactly where it was and merely stop painting it.',
        },
        {
          type: 'layout',
          selector: '#promo',
          box: 'width',
          min: 300,
          at: 992,
          message:
            'At 992px the promotional line should be back, at the full 936px of the container. If it has no box at this width either, the d-none has nothing overriding it — the second class of the pair is what brings it back from 768 up.',
        },
        {
          type: 'dom',
          selector: '#promo.d-none',
          count: 1,
          message:
            'The line does not carry the d-none class. That is the half of the pair that hides it from zero up, and it is what a phone actually sees.',
        },
        {
          type: 'dom',
          selector: '#promo.d-md-block',
          count: 1,
          message:
            'The line does not carry the d-md-block class. Without it the d-none applies at every width and the note never appears at all, which is a simpler way of deleting it.',
        },
        {
          type: 'dom',
          selector: '.invisible',
          count: 0,
          message:
            'Something on the page carries the invisible class. That is visibility: hidden, which stops the element being painted and keeps its box — measured at 351 by 26 pixels at 375, exactly the same as the visible version. The gap stays, which is the thing this task is removing.',
        },
        {
          type: 'dom',
          selector: '#promo',
          count: 1,
          message:
            'The promotional line has gone from the page. Deleting it certainly hides it on a phone, and it hides it on a laptop too — where it was wanted.',
        },
        {
          type: 'layout',
          selector: '#body',
          box: 'width',
          min: 300,
          at: 375,
          message:
            'At 375px the body text has no box, so something has hidden more than the promotional line. Only the one paragraph changes.',
        },
      ],
      hint: [
        'Two classes:',
        '',
        '```html',
        '<p id="promo" class="d-none d-md-block">',
        '```',
        '',
        'They are a pair and each does half: `d-none` hides it from zero up, and',
        '`d-md-block` overrides that from 768 up. `d-md-block` on its own says nothing',
        'about widths below 768, and a paragraph is already a block there — so the line',
        'would be visible on a phone and the task would look untouched.',
        '',
        'And not `invisible`. That one keeps the element\'s box and simply stops painting',
        'it, so the blank line stays exactly where it was.',
      ].join('\n'),
      solution: { html: PROMO('d-none d-md-block') },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-the-pairs',
      type: 'content',
      title: 'The pairs that work, and the nav swap',
      blocks: [
        {
          type: 'text',
          md: [
            'Two combinations do almost all the work, and they are opposites:',
            '',
            '| Classes | Up to 767 | From 768 |',
            '| --- | --- | --- |',
            '| `d-none d-md-block` | **hidden** | shown |',
            '| `d-md-none` | shown | **hidden** |',
            '',
            'Put one of each on two elements and you have swapped them over at a breakpoint.',
            'Which is the pattern this section exists for, and it is on more sites than any',
            'other use of these classes:',
            '',
            '```html',
            '<nav class="d-md-none">',
            '  <a href="#">Menu</a>',
            '</nav>',
            '',
            '<nav class="d-none d-md-block">',
            '  <a href="#">Now showing</a>',
            '  <a href="#">Times</a>',
            '  <a href="#">Tickets</a>',
            '</nav>',
            '```',
            '',
            '**A compact nav on a phone and a full one from 768 up.** Exactly one of the two',
            'has a box at any given width: measured, the first is 351 wide at 375 and 0 at',
            '992, and the second is 0 at 375 and 936 at 992.',
            '',
            'The reason it is worth doing this way rather than restyling one nav is that the',
            'two are genuinely different things — a list of three links and a button that',
            'opens a menu are not the same element with different padding. Page 7 is the',
            'argument against, which is also real.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**The other display values take the same infixes**, and two of them come up:',
            '',
            '- `d-md-flex` — hidden on a phone and a *flex row* from 768 up. The pair is',
            '  `d-none d-md-flex`, and it is what you want whenever the thing being revealed',
            '  is a flex container, because `d-md-block` would reveal it as a block and',
            '  quietly undo the `d-flex` you put on it.',
            '- `d-md-inline` — same idea for something that should sit in a line of text.',
            '',
            'That first one is a real trap. `class="d-flex d-none d-md-block"` looks like it',
            'says "a flex row, hidden until md" and the `d-md-block` wins from 768 up, so',
            'you get a block. **The right spelling is `d-none d-md-flex`** — the value you',
            'want is on the class that does the revealing.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Two navs, one at a time',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: NAV('d-md-none border', 'd-none d-md-block border'),
          },
          caption:
            'Press 375: one link, the compact nav. Press 992: three links, the full one. At no width are both there, and at no width is there a gap where the other one would be. Change the second nav to d-none d-md-flex and press 992 — the three links go onto one line, because the revealing class is the one that chooses the display value.',
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-nav-task',
      type: 'task',
      title: 'The nav swap',
      required: true,
      prompt: [
        'A header with two navs in it: a compact one with a single Menu link, and a full',
        'one with three. At the moment both are visible at every width, one above the',
        'other.',
        '',
        'Make exactly one of them visible at a time:',
        '',
        '1. `#mobile-nav` — shown up to 767, hidden from 768 up',
        '2. `#desktop-nav` — hidden up to 767, shown from 768 up',
        '',
        'One of them needs one class and the other needs two. Work out which from the way',
        'a `<nav>` behaves when nothing is said about it.',
        '',
        'Graded at **375px**, where the mobile nav should have a box and the desktop one',
        'should have none, and at **992px**, where it is the other way round.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: NAV('', '') },
      checks: [
        {
          type: 'layout',
          selector: '#desktop-nav',
          box: 'width',
          max: 0,
          at: 375,
          message:
            'At 375px the full nav still has a box, so both navs are showing on a phone. It needs two classes: d-none to hide it from zero up and d-md-block to bring it back from 768 — d-md-block on its own says nothing about a phone, and a nav is already a block there.',
        },
        {
          type: 'layout',
          selector: '#mobile-nav',
          box: 'width',
          min: 100,
          at: 375,
          message:
            'At 375px the compact nav should have a box of its own. If it has none, both navs are hidden on a phone and the header has no navigation at all — d-md-none hides from 768 UP, so it should leave a phone alone.',
        },
        {
          type: 'layout',
          selector: '#mobile-nav',
          box: 'width',
          max: 0,
          at: 992,
          message:
            'At 992px the compact nav still has a box, so a laptop is showing both navs. d-md-none is what takes it away from 768 up, and it needs no partner class: below 768 a nav is visible anyway.',
        },
        {
          type: 'layout',
          selector: '#desktop-nav',
          box: 'width',
          min: 100,
          at: 992,
          message:
            'At 992px the full nav should have a box. If it has none, the d-none is applying at every width and nothing is overriding it above 768.',
        },
        {
          type: 'dom',
          selector: 'nav#mobile-nav.d-md-none',
          count: 1,
          message:
            'The compact nav does not carry d-md-none. Hiding it with CSS of your own reaches the same picture, and the class is the lesson — there is no CSS tab here for that reason.',
        },
        {
          type: 'dom',
          selector: 'nav#desktop-nav.d-none',
          count: 1,
          message:
            'The full nav does not carry d-none. That is the half of the pair a phone sees.',
        },
        {
          type: 'dom',
          selector: 'nav#desktop-nav.d-md-block',
          count: 1,
          message:
            'The full nav does not carry d-md-block. Without it the d-none applies for ever and the three links are never seen at any width.',
        },
        {
          type: 'dom',
          selector: '#mobile-nav.d-none, #desktop-nav.d-md-none',
          count: 0,
          message:
            'The two navs have each other\'s classes. d-none hides from zero up and d-md-none hides from 768 up, so swapping them gives a phone the full nav and a laptop the compact one — the reverse of what was asked.',
        },
        {
          type: 'dom',
          selector: '.invisible',
          count: 0,
          message:
            'Something carries the invisible class. visibility: hidden keeps the element\'s box, so the header would have a nav-shaped gap in it at both widths as well as the nav that is showing.',
        },
        {
          type: 'dom',
          selector: 'nav',
          count: 2,
          message:
            'There are no longer two navs. Deleting one of them does leave exactly one visible at every width, and it leaves that width with the wrong nav.',
        },
      ],
      hint: [
        'One class on one and two on the other:',
        '',
        '```html',
        '<nav id="mobile-nav" class="d-md-none">',
        '<nav id="desktop-nav" class="d-none d-md-block">',
        '```',
        '',
        'The asymmetry is the thing to understand rather than memorise. A `<nav>` is',
        'visible by default, so "hidden from 768 up" needs nothing underneath it —',
        '`d-md-none` is complete on its own. "Hidden up to 767" has to actually hide it',
        'first, which is what `d-none` does, and then `d-md-block` hands it back.',
        '',
        'If both navs show on a phone, the full one is missing its `d-none`. If neither',
        'shows anywhere, it has the `d-none` and nothing overriding it.',
      ].join('\n'),
      solution: { html: NAV('d-md-none', 'd-none d-md-block') },
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-visibility',
      type: 'quiz',
      title: 'Check-in: hiding and showing',
      required: true,
      questions: [
        {
          q: 'What does `d-md-block` on its own do?',
          options: [
            'Hides the element up to 767 and shows it from 768.',
            'Nothing visible on a block element — it is shown at every width.',
            'Shows it only between 768 and 991.',
            'Hides it from 768 up.',
          ],
          answerIndex: 1,
          explanation:
            'It says "be a block from 768 up" and says nothing at all about what happens below 768 — and a paragraph or a nav is already a block there, so nothing changes. Measured: 351 wide at 375 and 936 at 992, which is to say visible at both. It is the most common mistake in this section, and the fix is the d-none that was supposed to come with it.',
        },
        {
          q: 'Why does `d-md-none` need no partner class?',
          options: [
            'It is a special case in Bootstrap.',
            'Because the element is visible by default below 768, so there is nothing to override.',
            'It does need one; `d-block d-md-none` is the correct spelling.',
            'Because none is the default display value.',
          ],
          answerIndex: 1,
          explanation:
            'The two combinations are asymmetric for a good reason. "Hidden from 768 up" only has to say the hiding part, because below 768 the element is already whatever it was. "Hidden up to 767" has to actually hide it first — which is the d-none — and then hand it back, which is the d-md-block.',
        },
        {
          q: 'What is the difference between `d-none` and `invisible`?',
          options: [
            'None — they are aliases.',
            '`d-none` removes the element\'s box; `invisible` keeps the box and stops painting it.',
            '`invisible` works at every breakpoint and `d-none` does not.',
            '`d-none` only works inside a container.',
          ],
          answerIndex: 1,
          explanation:
            '`d-none` is display: none, so the element has no box at all and the page closes up around it. `invisible` is visibility: hidden, so the box stays exactly where it was — measured at 351 by 26 pixels, identical to the visible version — and you get a blank space the size of the thing you were trying to remove. That is why the checks in this section measure the box.',
        },
        {
          q: 'You want to hide a flex row on a phone and show it from 768 up. Which is right?',
          options: [
            '`d-flex d-none d-md-block`',
            '`d-none d-md-flex`',
            '`d-flex d-md-none`',
            '`d-none d-flex`',
          ],
          answerIndex: 1,
          explanation:
            'The class that does the revealing is the one that chooses the display value, so it has to be d-md-flex — d-md-block would reveal the element as a block and quietly undo the flex layout you wanted. The first option looks like it says the right thing and is exactly that bug: the d-md-block wins from 768 up.',
        },
        {
          q: 'A nav with `d-none d-md-block`, at a 992px window. What has happened to it?',
          options: [
            'It is hidden, because d-none comes first.',
            'It is shown, because the infixed class is more specific about the width.',
            'It is shown but has no height.',
            'Both classes apply and cancel out.',
          ],
          answerIndex: 1,
          explanation:
            'It is the Section 3 ladder with display instead of a width: both classes apply at 992, and the one whose media query is most specific about the width wins. Measured at 936 pixels wide. The order of the class names in the attribute makes no difference at all — HTML attributes are unordered — and writing the plain one first is for the reader.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-invisible',
      type: 'content',
      title: 'invisible, and why the checks measure boxes',
      blocks: [
        {
          type: 'text',
          md: [
            'Bootstrap has a second pair that sounds like the first and is not:',
            '',
            '| Class | The declaration | The element |',
            '| --- | --- | --- |',
            '| `d-none` | `display: none` | has **no box** |',
            '| `invisible` | `visibility: hidden` | **keeps its box**, unpainted |',
            '| `visible` | `visibility: visible` | the default |',
            '',
            'Measured on the same paragraph: with `d-none` it is **0 by 0** and the heading',
            'below moves up to close the gap. With `invisible` it is **351 by 26** — the',
            'same box it always had — and you get a paragraph-shaped hole in the page.',
            '',
            '**Which is useful about twice a year.** The case for `invisible` is when you',
            'need the space to stay: a label that is only sometimes relevant but whose',
            'absence would make everything below it jump, a placeholder in a grid of fixed',
            'cells. The rest of the time it is `d-none`, and reaching for `invisible` by',
            'accident produces the most confusing kind of bug — the thing is gone and the',
            'gap is not.',
            '',
            'Also worth knowing: `invisible` **has no infixes**. There is no',
            '`invisible-md`, because responsive visibility is a `display` question in this',
            'framework and always has been.',
          ].join('\n'),
        },
        {
          type: 'tip',
          md: [
            '**This is also why the checks in this section measure the element\'s box rather',
            'than reading its `display`.**',
            '',
            'Two reasons, and they are both practical. The first is that the grader cannot',
            'read `display` honestly — it resolves an authored value through a probe element',
            'it positions absolutely, and absolute positioning blockifies display, so `flex`',
            'and `inline-block` both come back as `block`.',
            '',
            'The second is that the box is the better question anyway. "Does this element',
            'still take up a line of the page" is what you actually wanted to know, and it',
            'is the question that tells `d-none` from `invisible` and from a `width: 0` of',
            'your own. The checks pair it with a look at the class names, so that hiding',
            'something with a stylesheet of your own does not pass a task about utilities.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Hidden against invisible',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <h2>This week</h2>',
              '  <p class="border d-none">d-none: no box at all.</p>',
              '  <p class="border invisible">invisible: the box is still here.</p>',
              '  <p class="border">An ordinary paragraph, for comparison.</p>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Two paragraphs you cannot read and only one gap. The d-none one has left nothing behind; the invisible one is holding a 26-pixel space with a border that is not being painted either. Swap the two class names and press Run, and the gap moves. This is the whole difference, and it is the one people lose an afternoon to.',
        },
      ],
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-the-caveat',
      type: 'content',
      title: 'The honest caveat: hiding is not responsive design',
      blocks: [
        {
          type: 'text',
          md: [
            'The nav swap on page 3 is a real pattern on real sites, and it costs more than',
            'it looks. Four things, and none of them is theoretical:',
            '',
            '**1. The content is in the page twice.** Both navs are downloaded, parsed and',
            'kept in the DOM at every width. One of them is `display: none`, which is a',
            'painting instruction and not a delivery one. On a nav it is a few hundred bytes;',
            'on a duplicated table or a second copy of an article it is not.',
            '',
            '**2. There are now two things to keep in sync.** Add a Gift vouchers link and',
            'you have to add it twice. The version nobody is looking at is the version that',
            'rots — and it rots on whichever screen size you personally do not use.',
            '',
            '**3. A screen reader may well read both.** `display: none` does remove an',
            'element from the accessibility tree, so in the simple case it is handled. The',
            'trouble is the cases that are not simple: an element hidden with',
            '`visibility: hidden`, one moved off-screen with a negative position, or one',
            'hidden by a stylesheet that has not loaded yet. "Is this hidden from everyone',
            'or only from people looking at it" is a question worth asking every time.',
            '',
            '**4. Somebody cannot get at it.** This is the real one, and it is the next page.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**The rule of thumb: hide decoration, never content.**',
            '',
            'A hero image that is 1600 pixels of mood, a secondary nav that duplicates',
            'links already in the footer, a "staff picks" strip — nobody loses anything if',
            'those are gone on a phone.',
            '',
            'An opening-times box, a price, a phone number, a form field, the second half of',
            'an article — somebody on a phone needs those exactly as much as somebody on a',
            'laptop does, and arguably more. Hiding them is a decision that the phone user',
            'matters less, and it is almost never the decision anybody meant to make.',
            '',
            'Module 5 Section 6 comes back to this properly, with focus order and accessible',
            'names. For now the short version: **`d-none` is not "this is less important"',
            'and it is not "later".** It is "this does not exist", and that is a strong thing',
            'to say about a part of your own page.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-fix-the-pair-task',
      type: 'task',
      title: 'Fix the nav that shows up twice',
      required: true,
      prompt: [
        'The nav swap, nearly right. On a laptop it works. On a phone **both** navs are',
        'showing, one above the other — a Menu link and then the three links it is supposed',
        'to replace.',
        '',
        'One class is missing. Add it.',
        '',
        'Do not delete anything: both navs stay, and so does the `d-md-none` on the',
        'compact one and the `d-md-block` on the full one.',
        '',
        'Graded at **375px**, where the full nav should have **no box** and the compact one',
        'should have one, and at **992px**, where it should be the other way round — which',
        'is already true and must stay true.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: NAV('d-md-none', 'd-md-block') },
      checks: [
        {
          type: 'layout',
          selector: '#desktop-nav',
          box: 'width',
          max: 0,
          at: 375,
          message:
            'At 375px the full nav still has a box 351px wide, so a phone is getting both navs. d-md-block says what to do from 768 up and nothing about anything below it — and a nav is already a block there, so on a phone that class changes nothing at all.',
        },
        {
          type: 'layout',
          selector: '#mobile-nav',
          box: 'width',
          min: 100,
          at: 375,
          message:
            'At 375px the compact nav should still have a box. It was correct in the starter: d-md-none leaves a phone alone and hides it from 768 up.',
        },
        {
          type: 'layout',
          selector: '#desktop-nav',
          box: 'width',
          min: 100,
          at: 992,
          message:
            'At 992px the full nav should have a box, and it did in the starter. If it has none now, a d-none has been added without the d-md-block that overrides it — or the d-md-block has been removed.',
        },
        {
          type: 'layout',
          selector: '#mobile-nav',
          box: 'width',
          max: 0,
          at: 992,
          message:
            'At 992px the compact nav should have no box. That was already true in the starter, so if it has changed, the d-md-none has come off the compact nav.',
        },
        {
          type: 'dom',
          selector: 'nav#desktop-nav.d-none',
          count: 1,
          message:
            'The full nav does not carry d-none. That is the missing half of the pair: one class to hide it from zero up, and the d-md-block that is already there to bring it back from 768.',
        },
        {
          type: 'dom',
          selector: 'nav#desktop-nav.d-md-block',
          count: 1,
          message:
            'The d-md-block has gone from the full nav. It was correct — the bug was a missing class rather than a wrong one, and without it the nav is hidden at every width.',
        },
        {
          type: 'dom',
          selector: 'nav#mobile-nav.d-md-none',
          count: 1,
          message:
            'The d-md-none has gone from the compact nav. It was correct in the starter.',
        },
        {
          type: 'dom',
          selector: 'nav',
          count: 2,
          message:
            'There are no longer two navs. Deleting the full one does stop both showing on a phone, and it takes the three links away from the laptop as well.',
        },
        {
          type: 'dom',
          selector: '#desktop-nav.invisible',
          count: 0,
          message:
            'The full nav has been made invisible rather than hidden. visibility: hidden keeps the box, so a phone now shows the compact nav and a nav-shaped gap where the other one is.',
        },
      ],
      hint: [
        'One class, on the full nav:',
        '',
        '```html',
        '<nav id="desktop-nav" class="d-none d-md-block">',
        '```',
        '',
        '`d-md-block` was never going to hide anything. It is an instruction about widths',
        'from 768 up, and the thing it says there — be a block — is what a `<nav>` already',
        'is. Below 768 it has nothing to say, so the nav was simply visible.',
        '',
        '`d-none` is the half that does the hiding, from zero up, and the `d-md-block`',
        'already in the file is what hands the nav back at 768. Neither works without the',
        'other.',
      ].join('\n'),
      solution: { html: NAV('d-md-none', 'd-none d-md-block') },
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-reflow-instead',
      type: 'content',
      title: 'What to do instead: let it reflow',
      blocks: [
        {
          type: 'text',
          md: [
            'Most of the time, the thing that looks like it needs hiding on a phone needs',
            '**moving** on a phone, and you already know how to do that.',
            '',
            'A sidebar is the usual example. At 992 pixels it is a column beside the',
            'content; at 375 there is no room for a column beside anything, so the choices',
            'are:',
            '',
            '| | What it costs |',
            '| --- | --- |',
            '| `d-none d-lg-block` | the phone never sees it at all |',
            '| `col-12 col-lg-3` | the phone sees it **below** the content |',
            '',
            '**The second one is almost always right, and it is shorter.** `col-12` is "a',
            'line of its own", which is what a sidebar becomes on a phone — and the content',
            'above it is still the first thing on the page, which is the thing the hiding was',
            'trying to achieve.',
            '',
            'Measured: with `d-none d-lg-block` the extras box is 0 pixels wide at 375 and',
            '240 at 992. With `col-12 col-lg-3` it is 375 at 375 and 240 at 992 — the laptop',
            'is identical and the phone gets the content.',
            '',
            'The same move handles most of the other cases. A table that is too wide is a',
            'table that scrolls, which is Module 3 Section 1. A nav with too many links is a',
            'nav that wraps, which is Module 3 Section 5. A three-column layout is a',
            'one-column layout, which is Section 3 of this module. **Reflowing is the',
            'default and hiding is the exception** — the whole of Module 3 was the tools for',
            'it, and this section is the last resort.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**And the one that makes this concrete:** `d-none` is not "unavailable", and it',
            'is not "later". There is no "see more" behind it, no tap that brings it back,',
            'nothing in the interface that hints it was ever there. It is gone.',
            '',
            'So the question to ask before reaching for it is not "does this fit" but',
            '**"would I delete this from the phone version of the site?"** If the answer is',
            'yes, `d-none` is honest. If the answer is "no, I just do not know where to put',
            'it", that is a layout problem and this is not the tool.',
            '',
            'That is also the honest summary of this whole section. It is four class names',
            'and they are genuinely useful about as often as they are reached for too',
            'quickly. Module 5 Section 6 is where "hidden from whom" gets taken seriously.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Hidden, and reflowed',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: SIDEBAR('d-none d-lg-block'),
          },
          caption:
            'Press 992 and then 375. On the laptop the opening times are a column beside the listing; on the phone they are gone entirely, which is a decision nobody made on purpose. Delete the d-none d-lg-block and press Run, then step through the widths again — the laptop is unchanged and the phone now gets the opening times underneath the listing, from the col-12 that was already there.',
        },
      ],
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-reflow-task',
      type: 'task',
      title: 'Stop hiding the opening times',
      required: true,
      prompt: [
        'A listing with the opening times beside it on a laptop. On a phone the times are',
        'hidden — which is exactly backwards, because somebody looking up a cinema on a',
        'phone is more likely to want them, not less.',
        '',
        'Make the times appear on a phone as well, **below** the listing rather than beside',
        'it. The laptop layout must not change.',
        '',
        'This is a deletion rather than an addition: the column classes already there do',
        'the whole job, and something is overriding them. Do not add a width, a breakpoint',
        'or any class at all.',
        '',
        'Graded at **375px**, where the times should have a box about **375px** wide, and',
        'at **992px**, where they should still be **240px** beside a **720px** listing.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: SIDEBAR('d-none d-lg-block') },
      checks: [
        {
          type: 'layout',
          selector: '#extras',
          box: 'width',
          min: 300,
          at: 375,
          message:
            'At 375px the opening times still have no box, so a phone cannot see them at all. The col-12 already on the section is what gives them a line of their own below the listing — nothing needs adding, and something needs taking away.',
        },
        {
          type: 'layout',
          selector: '#extras',
          box: 'width',
          approx: 240,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the opening times should still be 240px wide, from the col-lg-3 that was already there. The laptop layout was correct and this task does not change it.',
        },
        {
          type: 'layout',
          selector: '#listing',
          box: 'width',
          approx: 720,
          tolerance: 6,
          at: 992,
          message:
            'At 992px the listing should still be 720px. Both column classes in the starter were right; only the hiding was wrong.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'stacked',
          at: 375,
          message:
            'At 375px the two sections should be one above the other, with the listing first. If they are side by side, a column class has been changed — col-12 is what makes each of them a line of its own on a phone.',
        },
        {
          type: 'layout',
          selector: '.row > section',
          rel: 'sameRow',
          at: 992,
          message:
            'At 992px the two sections should be side by side, which they were in the starter.',
        },
        {
          type: 'dom',
          selector: '.d-none',
          count: 0,
          message:
            'There is still a d-none on the page. It is the whole of the bug: an element with no box on a phone, with nothing in the interface to suggest it was ever there.',
        },
        {
          type: 'dom',
          selector: '#extras.col-12',
          count: 1,
          message:
            'The times section has lost its col-12. That class is the entire fix — it gives the section a line of its own up to 991, which is where a sidebar goes on a phone.',
        },
        {
          type: 'dom',
          selector: '#extras.col-lg-3',
          count: 1,
          message:
            'The times section has lost its col-lg-3, so the laptop layout has changed. The task was to stop hiding it on a phone and leave the laptop exactly as it was.',
        },
        {
          type: 'dom',
          selector: '#extras.invisible, #extras.d-lg-block',
          count: 0,
          message:
            'The times section still carries d-lg-block, or has been made invisible instead. Neither is wanted: invisible keeps the box and paints nothing in it, so a phone gets a silent gap, and d-lg-block on its own is a leftover instruction about a width that no longer needs one.',
        },
        {
          type: 'dom',
          selector: 'section#extras',
          count: 1,
          message:
            'The times section has gone. Deleting it is the same decision as hiding it, made once rather than at one breakpoint.',
        },
      ],
      hint: [
        'Take the two classes off:',
        '',
        '```html',
        '<section id="extras" class="col-12 col-lg-3">',
        '```',
        '',
        'That is the whole answer. `col-12 col-lg-3` already says "a line of its own up to',
        '991, a quarter of the row from 992" — which is a sidebar on a laptop and a block',
        'under the content on a phone, with no hiding anywhere.',
        '',
        'Both classes come off, not just the `d-none`. `d-lg-block` on its own would do no',
        'harm here, and it would be a leftover instruction about a width that no longer',
        'needs one — and a reader would spend a minute working out what it was for.',
      ].join('\n'),
      solution: { html: SIDEBAR('') },
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: visibility utilities',
      required: true,
      questions: [
        {
          q: 'Which pair hides an element on a phone and shows it from 768 up?',
          options: [
            '`d-md-block`',
            '`d-none d-md-block`',
            '`d-md-none`',
            '`invisible d-md-visible`',
          ],
          answerIndex: 1,
          explanation:
            'Both classes are needed and each does half: d-none hides it from zero up, and d-md-block overrides that from 768. d-md-block alone says nothing about widths below 768, and a block element is already a block there, so the element stays visible — measured at 351 wide at 375 and 936 at 992.',
        },
        {
          q: 'What is the strongest argument against the two-nav pattern?',
          options: [
            'It is slower to render.',
            'The content is in the page twice, so there are two copies to keep in sync and a question about what is read aloud.',
            'Bootstrap does not support it.',
            'It only works above 768.',
          ],
          answerIndex: 1,
          explanation:
            'Both navs are downloaded, parsed and kept in the DOM at every width — display: none is a painting instruction, not a delivery one — so adding a link means adding it twice, and the copy nobody is looking at is the one that rots. It is a few hundred bytes on a nav and much more on a duplicated table or article.',
        },
        {
          q: 'A sidebar does not fit on a phone. What is usually the better move than `d-none d-lg-block`?',
          options: [
            '`col-12 col-lg-3`, so it sits below the content instead of vanishing.',
            '`invisible`, so the space is kept.',
            'A smaller font.',
            'A second copy of it in the footer.',
          ],
          answerIndex: 0,
          explanation:
            'It is shorter and it keeps the content: measured, both reach 240 pixels at 992, and at 375 the hidden version is 0 wide while the reflowed one is 375 and sits under the listing. The content above it is still the first thing on the page, which is what the hiding was trying to achieve in the first place.',
        },
        {
          q: 'Which of these is a fair use of `d-none`?',
          options: [
            'The opening times, on a phone.',
            'A decorative hero image that carries no information.',
            'The price of a ticket, on a phone.',
            'The second half of an article.',
          ],
          answerIndex: 1,
          explanation:
            'The rule of thumb is hide decoration, never content. Nobody loses anything when a mood-setting image is gone on a phone. Opening times, prices and the rest of an article are things a phone user needs at least as much as anybody else, and hiding them is a decision that the phone user matters less — which is almost never the decision anybody meant to make.',
        },
        {
          q: 'Why do the checks in this section measure an element\'s box rather than its `display`?',
          options: [
            'Because display cannot be read from JavaScript.',
            'Because the grader\'s probe element blockifies display, and the box is the better question anyway.',
            'Because Bootstrap does not set display.',
            'Because boxes are faster to measure.',
          ],
          answerIndex: 1,
          explanation:
            'The grader resolves an authored value through an absolutely positioned probe element, and absolute positioning blockifies display — so flex and inline-block both come back as block and the check could neither pass nor fail correctly. "Does this still take up a line of the page" is what you wanted to know anyway, and it is the question that tells d-none from invisible, which has a box 351 by 26 pixels.',
        },
      ],
    },
  ],
};

export default section;
