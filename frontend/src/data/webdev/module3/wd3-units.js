// Module 3, Section 2 — Units for Fluid Layout.
//
// Authoring notes for whoever edits this next:
//  - PREREQUISITES. Module 2 Section 3 taught px, rem and % and nothing else.
//    `em` is new here, and so is every viewport unit, `ch`, and the three
//    functions. HTML: Module 1's list plus the six elements wd3-audit
//    introduced, which is what MODULE_3_TAGS allows.
//  - WHAT EACH UNIT COMPUTES TO, measured in a real measure frame rather than
//    worked out on paper. Every number a check in this file asserts came from
//    this table:
//
//      1.25em nested three deep, from a 16px root ... 20 / 25 / 31.25px
//      5vw .......... 18.75 (375) / 38.4 (768) / 49.6 (992) / 55 (1100)
//      50vw ......... 187.5 (375) / 496 (992)
//      60ch ......... 480px at a 16px serif, so 1ch = 8px
//      clamp(1.5rem, 5vw, 3rem) ..... 24 (375) / 38.4 (768) / 48 (992)
//      min(100%, 640px) ............. 359 (375) / 640 (992)
//      max(50%, 300px) .............. 300 (375) / 488 (992)
//
//    Note 359 rather than 375: the body's default 8px margins. Every width
//    measurement of a full-width block in this course is viewport minus 16.
//  - vh, vmin AND vmax ARE TAUGHT IN PROSE AND NEVER GRADED NUMERICALLY, and
//    page 3 says so and why. The hidden frame a width-sensitive check is graded
//    in is 900px tall (CodeRunner sets that height), which is not a number this
//    lesson chose or should depend on: `10vh` measures 90px there, and `10vmin`
//    measures 37.5px at a 375px frame and 90px at a 992px one, because which
//    axis wins flips between the two. A check asserting either number would be
//    grading the engine rather than the student. `cssRule` reads the source,
//    which is the honest half, and that is what page 3's task-free treatment
//    leans on.
//  - ch IS FONT-DEPENDENT, so its one measurement is a wide RANGE rather than
//    an approx. 1ch is the width of the "0" glyph in the element's own font, and
//    grading happens in the student's browser with the student's fonts. 60ch
//    measured 480px here; the check accepts 380 to 580, which is ±20%.
//  - A `clamp()` TASK NEEDS THREE WIDTHS, not two. 375 and 992 alone are
//    satisfied by a two-step media query, which is exactly the thing clamp
//    exists to replace. The 768px measurement is the one that cannot be faked:
//    38.4px is a value only a continuous function produces.
//  - TWO TASKS ARE GUARDED BY PINS RATHER THAN BY A `not`, and sections.test.mjs
//    lists them with the reason. For p4 and p9 the wrong routes are not "you
//    styled the wrong element" but "you wrote the wrong kind of value", and
//    `not` needs an exact value to exclude — which a fluid size does not have.
//    A `cssRule` on the unit plus measurements at several widths is what catches
//    them, and the browser harness confirms it does.

/** Pages 1 and 2: a card with small print inside it, at two nesting depths. */
const CARD_HTML = [
  '<main>',
  '  <p class="plain">Everything on this page is thrown on the wheel at Mill Lane.</p>',
  '',
  '  <div class="card">',
  '    <h2>Breakfast bowl</h2>',
  '    <p>Stoneware, tenmoku glaze, 180mm across.</p>',
  '    <p class="note">Each one is slightly different. That is the point.</p>',
  '    <p><span class="badge">In stock</span></p>',
  '  </div>',
  '</main>',
].join('\n');

/** Pages 3, 4, 8 and 9: a hero whose heading has to survive both ends. */
const HERO_HTML = [
  '<header class="hero">',
  '  <h1 class="hero-title">Fernhill Pottery</h1>',
  '  <p class="lede">Thrown, glazed and fired on Mill Lane since 2011.</p>',
  '</header>',
  '',
  '<main>',
  '  <h2>Classes</h2>',
  '  <p>Six weeks on the wheel, Thursday evenings.</p>',
  '</main>',
].join('\n');

/** Pages 6 and 7: two paragraphs, one of which wants a readable measure. */
const PROSE_HTML = [
  '<main>',
  '  <h2>About the studio</h2>',
  '  <p class="prose">The studio is a single room at the back of the yard on Mill Lane,',
  '  under a corrugated roof that leaks when it rains hard. There are four wheels, a',
  '  slab roller nobody uses, and a gas kiln that takes eleven hours to reach',
  '  temperature and another two days to cool down enough to open. Most of what comes',
  '  out of it is sold within a fortnight, and the rest goes on the seconds shelf by',
  '  the door at whatever seems fair on the day.</p>',
  '',
  '  <p class="footnote">Seconds are cash only.</p>',
  '</main>',
].join('\n');

/** Pages 10 and 11: a page shell, done the one-declaration way. */
const SHELL_HTML = [
  '<main class="shell">',
  '  <h1>Spring kiln opening</h1>',
  '  <p>Saturday 18 April, ten until four. Everything on the seconds shelf half price.</p>',
  '  <div class="rail">Directions</div>',
  '</main>',
].join('\n');

const section = {
  id: 'wd3-units',
  title: 'Units for Fluid Layout',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-em-vs-rem',
      type: 'content',
      title: 'em and rem, and why one of them compounds',
      blocks: [
        {
          type: 'text',
          md: [
            'Module 2 gave you three units: `px`, `rem` and `%`. That is enough to build a',
            'page and not quite enough to build one that is comfortable at every width, so',
            'this section adds the rest. It starts with the one that catches everybody.',
            '',
            '`rem` you know: **1rem is the root font size**, which is 16px unless somebody',
            'has changed it. It means the same thing everywhere on the page, which is',
            'exactly why Module 2 recommended it.',
            '',
            '`em` looks like it is the same idea and is not:',
            '',
            '**1em is the font size of the element it is written on.**',
            '',
            'So `font-size: 1.25em` means "a quarter bigger than whatever I would otherwise',
            'have been", and what you would otherwise have been is inherited from your',
            'parent. Which means it **compounds**:',
            '',
            '```css',
            '.outer { font-size: 1.25em; }   /* 16 x 1.25     = 20px   */',
            '.inner { font-size: 1.25em; }   /* 20 x 1.25     = 25px   */',
            '.deep  { font-size: 1.25em; }   /* 25 x 1.25     = 31.25px */',
            '```',
            '',
            'Three identical declarations, three different sizes, and nothing in the CSS',
            'says so. Nest those divs four deep and the text is 39px. This is the single',
            'most common reason a font size comes out "randomly wrong" in a way that',
            'changes when you move the element.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'The same three rules in `rem` give you 20px three times over, wherever they',
            'sit, because 1rem is the root and the root does not care how deeply nested you',
            'are.',
            '',
            '**So which do you use?**',
            '',
            '| Want | Use |',
            '| --- | --- |',
            '| A size that means the same everywhere | `rem` |',
            '| A size relative to *this* text | `em` |',
            '',
            'The second one is rarer than it sounds, and it has one genuinely good use',
            'which is worth knowing because you will meet it constantly:',
            '',
            '```css',
            '.button {',
            '  font-size: 1rem;',
            '  padding: 0.75em 1.5em;   /* padding that scales WITH the text */',
            '}',
            '```',
            '',
            '`em` for padding on a thing whose font size you might change is the right',
            'answer: make the button bigger and its padding grows in proportion, so it stays',
            'the same shape. A padding in `rem` would stay put and the button would come out',
            'cramped.',
            '',
            'The rule of thumb that will keep you out of trouble: **`rem` for font sizes,',
            '`em` for padding and margins that should scale with their own text.** The',
            'reason is the compounding: font sizes nest and padding does not.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same declaration, three different sizes',
          tabs: ['html', 'css'],
          files: {
            html: [
              '<div class="outer">outer, 20px',
              '  <div class="inner">inner, 25px',
              '    <div class="deep">deep, 31.25px</div>',
              '  </div>',
              '</div>',
            ].join('\n'),
            css: [
              '.outer, .inner, .deep {',
              '  padding: 8px;',
              '  border: 1px solid #b5651d;',
              '}',
              '',
              '/* One value, written three times, in three sizes. */',
              '.outer { font-size: 1.25em; }',
              '.inner { font-size: 1.25em; }',
              '.deep  { font-size: 1.25em; }',
            ].join('\n'),
          },
          caption:
            'Each box is a quarter bigger than the one outside it, because each em is measured against its own inherited size. Change all three to 1.25rem and press Run: all three become 20px and the nesting stops mattering. Then set only the outer one to 2em and watch the two inside it grow as well, which is the behaviour that makes this so hard to debug.',
        },
        {
          type: 'warning',
          md: [
            '`em` on a font size is measured against the **inherited** size, not against the',
            'size the same rule sets. So `font-size: 1.25em` with `padding: 1em` on the same',
            'element gives you 20px of text and 20px of padding — the padding uses the new',
            'size, because by the time padding is worked out the font size is settled.',
            '',
            'That is the one piece of em arithmetic worth memorising, because it is the',
            'opposite of what most people guess.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-em-task',
      type: 'task',
      title: 'Stop the small print compounding',
      required: true,
      prompt: [
        'This card has a `font-size: 1.25em` on it, which makes everything inside it',
        '20px. That is deliberate and correct — the card is meant to be slightly larger',
        'than the page.',
        '',
        'The two small bits of text inside it are not correct. They are supposed to be',
        '**14px** and **12px** whatever box they end up in, and because they were',
        'written in `em` they are 17.5px and 15px instead.',
        '',
        'Convert them to a unit that does not compound:',
        '',
        '1. `.card .note` should come out at **14px** — that is `0.875rem`',
        '2. `.badge` should come out at **12px** — that is `0.75rem`',
        '',
        'Leave the `.card` rule exactly as it is, including its `em`. It is the one place',
        'on the page where "a quarter bigger than the page" is what was meant, and',
        'changing the card is not the fix.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CARD_HTML,
        css: [
          '.card {',
          '  font-size: 1.25em;',
          '  padding: 1em;',
          '  border: 2px solid #b5651d;',
          '  background-color: #fff8e7;',
          '}',
          '',
          '/* Both of these were meant to be fixed sizes. Neither one is. */',
          '.card .note {',
          '  font-size: 0.875em;',
          '  color: #7a3e10;',
          '}',
          '',
          '.badge {',
          '  font-size: 0.75em;',
          '  padding: 0.25em 0.5em;',
          '  color: #ffffff;',
          '  background-color: #b5651d;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The measurement that says what the student is looking at: 17.5
          // rather than 14, and the reason is the unit.
          type: 'style',
          selector: '.note',
          prop: 'font-size',
          approx: 14,
          message:
            'The note is not 14px. Its 0.875em is measured against the card font size of 20px, which comes to 17.5 — that is em compounding. 0.875rem is measured against the 16px root instead, wherever the element sits.',
        },
        {
          type: 'style',
          selector: '.badge',
          prop: 'font-size',
          approx: 12,
          message:
            'The badge is not 12px. Its 0.75em is a fraction of the 20px it inherited from the card, which is 15. In rem it would be a fraction of the root and come out at 12 whatever is around it.',
        },
        {
          // The computed value is px either way, so the UNIT only survives in
          // the source. Without these two a hard-coded 14px would pass.
          type: 'cssRule',
          selector: '.card .note',
          prop: 'font-size',
          value: 'rem',
          message:
            'The note is the right size but not written in rem. A hard-coded 14px works and gives up the thing rem is for: a reader who has turned their browser font size up gets 14px anyway, and your small print stays small print.',
        },
        {
          type: 'cssRule',
          selector: '.badge',
          prop: 'font-size',
          value: 'rem',
          message:
            'The badge is the right size but not written in rem. Same reason: a px font size ignores a reader who has asked for larger text.',
        },
        {
          // The pin: don't fix it by changing the card.
          type: 'style',
          selector: '.card',
          prop: 'font-size',
          approx: 20,
          message:
            'The card is no longer 20px. Its 1.25em was right: this is the one place on the page where "a quarter bigger than the page" is what was meant. Changing the card to fix the text inside it is treating the symptom.',
        },
        {
          type: 'cssRule',
          selector: '.card',
          prop: 'font-size',
          value: 'em',
          message:
            'The card no longer sets its font size in em. Put the 1.25em back — the task is to fix the two sizes that should not have compounded, not to abolish em.',
        },
        {
          // The over-broad route: `p { font-size: 0.875rem }` shrinks the
          // paragraph outside the card too.
          type: 'style',
          selector: '.plain',
          prop: 'font-size',
          not: '14px',
          message:
            'The paragraph above the card has become 14px as well, so your selector is p rather than .card .note. Only the small print inside the card should change.',
        },
        {
          type: 'style',
          selector: '.card h2',
          prop: 'font-size',
          min: 24,
          message:
            'The heading inside the card has shrunk, which means a rule has reached more than it was meant to — a universal selector, or a font size on .card itself. The heading should still be scaling off the card, at 30px.',
        },
      ],
      hint: [
        'Two values change, and nothing else:',
        '',
        '```css',
        '.card .note {',
        '  font-size: 0.875rem;   /* was 0.875em */',
        '  color: #7a3e10;',
        '}',
        '',
        '.badge {',
        '  font-size: 0.75rem;    /* was 0.75em */',
        '  padding: 0.25em 0.5em;',
        '  color: #ffffff;',
        '  background-color: #b5651d;',
        '}',
        '```',
        '',
        'The arithmetic, so you can see why the numbers are what they are. `0.875em`',
        'inside a 20px card is 0.875 x 20 = 17.5px. `0.875rem` is 0.875 x 16 = 14px, and',
        'it would still be 14px if you moved the element into a 40px heading.',
        '',
        'Note that the badge keeps its `padding` in `em`. That one is correct and is the',
        'good use of `em` from page 1: the padding is measured against the badge\'s own',
        '12px, so the badge keeps its shape if the size ever changes.',
      ].join('\n'),
      solution: {
        html: CARD_HTML,
        css: [
          '.card {',
          '  font-size: 1.25em;',
          '  padding: 1em;',
          '  border: 2px solid #b5651d;',
          '  background-color: #fff8e7;',
          '}',
          '',
          '.card .note {',
          '  font-size: 0.875rem;',
          '  color: #7a3e10;',
          '}',
          '',
          '.badge {',
          '  font-size: 0.75rem;',
          '  padding: 0.25em 0.5em;',
          '  color: #ffffff;',
          '  background-color: #b5651d;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-viewport-units',
      type: 'content',
      title: 'vw, vh, vmin and vmax',
      blocks: [
        {
          type: 'text',
          md: [
            'Every unit so far has been measured against something on the page: the root',
            'font size, the parent\'s width, the element\'s own text. The viewport units are',
            'measured against **the window**.',
            '',
            '| Unit | 1 of it is |',
            '| --- | --- |',
            '| `vw` | 1% of the window **width** |',
            '| `vh` | 1% of the window **height** |',
            '| `vmin` | 1% of whichever of the two is **smaller** |',
            '| `vmax` | 1% of whichever is **larger** |',
            '',
            'So on a 1000px-wide window, `5vw` is 50px, and when the reader drags the',
            'window to 600px it becomes 30px — **continuously**, with no breakpoint and no',
            'media query. That is the whole appeal: a heading that is always about a',
            'twentieth of the screen wide looks deliberate at every size.',
            '',
            '```css',
            '.hero-title {',
            '  font-size: 5vw;',
            '}',
            '```',
            '',
            'Note what `vw` is **not** measured against: the parent. `%` is a percentage of',
            'the containing block, so `width: 50%` inside a 400px card is 200px. `50vw` in',
            'that same card is half the window, which may well be wider than the card. The',
            'two are easy to confuse and never the same thing.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**The trap, and it is a famous one: `vh` does not mean what you want it to',
            'mean on a phone.**',
            '',
            'You write `height: 100vh` on a hero section, expecting "exactly one screenful".',
            'On a desktop that is what you get. On a phone, the browser has a toolbar at the',
            'top and sometimes another at the bottom, and they *slide away as you scroll*.',
            'So the usable height changes while the reader is reading, and the browser has',
            'to decide which number `100vh` means.',
            '',
            'What most mobile browsers settled on is: **`100vh` is the height with the',
            'toolbars hidden** — the largest it ever gets. Which means a `100vh` hero on a',
            'phone is taller than the screen when the page first loads, and the bottom of it',
            '(your button, usually) is underneath the toolbar where nobody can see it.',
            '',
            'There are newer units that address this — `dvh` for the dynamic height, `svh`',
            'for the small one, `lvh` for the large one — and `100dvh` is the one you',
            'actually want for a full-screen hero. The older advice still holds too, and it',
            'is simpler: **a section rarely needs to be exactly one screen tall.** Use',
            '`min-height` with a `rem` value and let the content decide, and the problem',
            'does not arise.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**Why this page has no task, and the next one only grades `vw`.**',
            '',
            'A check that cares about width is graded in a hidden copy of your page at a',
            'width the check names, so `vw` is completely predictable: `5vw` at 375px is',
            '18.75px on every machine, and that is a fair thing to grade.',
            '',
            '`vh`, `vmin` and `vmax` are not. That hidden frame has a **height** as well,',
            'and it is a number this lesson did not choose and should not depend on. As it',
            'happens it is 900px, so `10vh` measures 90px — but the moment anyone changes',
            'the frame, every `vh` check in the course would start failing correct answers.',
            '`vmin` is worse: at a 375px-wide frame the width is the smaller side and',
            '`10vmin` is 37.5px, while at a 992px-wide frame the height is, and the same',
            'declaration measures 90px. The same CSS, two numbers, for a reason that is',
            'about the grader rather than about your page.',
            '',
            'So they are taught here, examined in the quiz, and never graded against a',
            'number. Where a later task needs to know you wrote one, it reads your',
            'stylesheet instead of measuring the result.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A heading measured against the window',
          tabs: ['html', 'css'],
          files: {
            html: HERO_HTML,
            css: [
              '.hero {',
              '  padding: 24px;',
              '  color: #ffffff;',
              '  background-color: #b5651d;',
              '}',
              '',
              '/* Always about a twentieth of the window wide. */',
              '.hero-title {',
              '  font-size: 5vw;',
              '}',
              '',
              '/* And body text that is NOT, on purpose. See the tip below. */',
              '.lede {',
              '  font-size: 1rem;',
              '}',
            ].join('\n'),
          },
          caption:
            'Press the 375 button above the preview and then the 1200 one: the heading changes size smoothly between them and there is no media query anywhere in the file. Then change 5vw to 5vh and press Run, and notice the heading stops responding to the width buttons altogether, because it is now measured against a height that is not changing.',
        },
        {
          type: 'tip',
          md: [
            '**Do not set body text in `vw`.** It is the first thing everybody tries and it',
            'is a genuinely bad idea.',
            '',
            '`font-size: 2vw` is 20px on a 1000px laptop and 7.5px on a 375px phone, which',
            'is unreadable. Worse, it ignores the reader: somebody who has turned their',
            'browser font size up because they need larger text gets no larger text,',
            'because `vw` has nothing to do with font settings.',
            '',
            'Headings, yes — they are decoration and they have a lot of room to play with.',
            'Paragraphs, no. `1rem` is the right answer for body text and keeps being the',
            'right answer. Page 8 is about how to get the scaling without the unreadable',
            'ends.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-vw-task',
      type: 'task',
      title: 'A heading measured against the window',
      required: true,
      prompt: [
        'Make the hero heading scale with the window, and leave everything else alone.',
        '',
        '1. Give `.hero-title` a `font-size` of **5vw**',
        '2. Leave `.lede` at **1rem** — body text in a viewport unit is the mistake the',
        '   last page warned about',
        '',
        'Graded at **375px** and **992px**. At 375 the heading should come out at about',
        '**18.75px** (5% of 375) and at 992 about **49.6px**, and one of the checks reads',
        'your stylesheet to confirm the unit is `vw` rather than two hard-coded sizes',
        'that happen to land on those numbers.',
        '',
        'Use the width switcher above the preview to watch it move between the two.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: HERO_HTML,
        css: [
          '.hero {',
          '  padding: 24px;',
          '  color: #ffffff;',
          '  background-color: #b5651d;',
          '}',
          '',
          '/* The heading needs one declaration. The lede already has the right one. */',
          '.lede {',
          '  font-size: 1rem;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // Measured at the narrow end first: this is where a fixed size and a
          // fluid one differ most visibly.
          type: 'style',
          selector: '.hero-title',
          prop: 'font-size',
          approx: 18.75,
          tolerance: 0.5,
          at: 375,
          message:
            'At 375px wide the heading is not about 18.75px, which is 5% of 375. A font size in vw is a percentage of the window width, so at a phone width it should be small.',
        },
        {
          type: 'style',
          selector: '.hero-title',
          prop: 'font-size',
          approx: 49.6,
          tolerance: 0.5,
          at: 992,
          message:
            'At 992px wide the heading is not about 49.6px, which is 5% of 992. If it is the same size at both widths it is not in vw at all; if it is the wrong size at both, check the number.',
        },
        {
          // The computed value is px at both widths, so only the source says
          // whether this was one fluid declaration or two fixed ones in media
          // queries — which is the thing the lesson is about.
          type: 'cssRule',
          selector: '.hero-title',
          prop: 'font-size',
          value: 'vw',
          message:
            'There is no font size in vw on .hero-title. Two sizes in two media queries can hit both of the measured widths and is not what this task is about: vw scales continuously, at every width in between, with no breakpoint at all.',
        },
        {
          // The lede must stay readable at 375. A vw size there would be tiny;
          // a rem one is 16px at any width.
          type: 'style',
          selector: '.lede',
          prop: 'font-size',
          approx: 16,
          at: 375,
          message:
            'The lede is no longer 16px at phone width. Body text in a viewport unit is the trap from the last page: at 375px a 2vw paragraph is 7.5px, and a reader who has turned their browser font size up gets no larger text, because vw knows nothing about font settings.',
        },
        {
          type: 'style',
          selector: '.lede',
          prop: 'font-size',
          approx: 16,
          at: 992,
          message:
            'The lede is no longer 16px at 992px either, so it has been made fluid along with the heading. Leave it at 1rem — the whole point of the pair is that one of them scales and one of them does not.',
        },
        {
          type: 'style',
          selector: 'main h2',
          prop: 'font-size',
          not: '18.75px',
          at: 375,
          message:
            'The Classes heading has become fluid too, so your selector is reaching more than .hero-title. Only the hero heading should be measured against the window.',
        },
      ],
      hint: [
        'One rule:',
        '',
        '```css',
        '.hero-title {',
        '  font-size: 5vw;',
        '}',
        '```',
        '',
        'That is all of it. `5vw` is "5% of the window width", so the browser works out',
        '18.75 on a 375px phone and 49.6 on a 992px laptop and every value in between as',
        'the window moves, without you naming a single breakpoint.',
        '',
        'If the checks disagree with the preview, remember the preview pane is its own',
        'width and not one of the graded ones. Press 375 and 992 above the preview to see',
        'the two the checks use.',
      ].join('\n'),
      solution: {
        html: HERO_HTML,
        css: [
          '.hero {',
          '  padding: 24px;',
          '  color: #ffffff;',
          '  background-color: #b5651d;',
          '}',
          '',
          '.hero-title {',
          '  font-size: 5vw;',
          '}',
          '',
          '.lede {',
          '  font-size: 1rem;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-units',
      type: 'quiz',
      title: 'Check-in: relative units',
      required: true,
      questions: [
        {
          q: 'Three nested divs each have `font-size: 1.25em`, from a 16px root. How big is the innermost text?',
          options: ['20px', '25px', '31.25px', '60px'],
          answerIndex: 2,
          explanation:
            '16 x 1.25 = 20, then 20 x 1.25 = 25, then 25 x 1.25 = 31.25. Each em is measured against the size the element inherited, so identical declarations compound. The same three rules in rem would give 20px three times, because rem is measured against the root however deeply nested you are.',
        },
        {
          q: 'A card is 400px wide inside a 1000px window. What is `width: 50vw` on something inside the card?',
          options: ['200px', '500px', '400px', '50px'],
          answerIndex: 1,
          explanation:
            '500px — half the window, which is wider than the card it is sitting in, so it overflows. `vw` is measured against the viewport and never against the parent. `width: 50%` is the one that would give you 200px, and confusing the two is a reliable way to produce horizontal overflow.',
        },
        {
          q: 'Why is `height: 100vh` a problem for a hero section on a phone?',
          options: [
            '`vh` is not supported on mobile browsers.',
            'It usually means the height with the toolbars hidden, so the bottom of the hero starts off underneath them.',
            'It is measured against the page rather than the window.',
            'It only works inside a media query.',
          ],
          answerIndex: 1,
          explanation:
            'Mobile toolbars slide away as you scroll, so the usable height changes while the reader is reading. Most browsers resolve `100vh` to the largest it ever gets — toolbars hidden — which means your hero is taller than the visible screen on load and its button is under the toolbar. `100dvh` is the newer unit that tracks the real height; a `min-height` in rem avoids the question entirely.',
        },
        {
          q: 'Which is the right unit for the padding on a button whose font size you might change?',
          options: ['`px`', '`em`', '`vw`', '`%`'],
          answerIndex: 1,
          explanation:
            '`em`, because the padding is then measured against the button\'s own text and the button keeps its shape when the text grows. This is the good use of em: font sizes nest and compound, and padding does not, so the compounding that makes em awkward for type is not a problem here.',
        },
        {
          q: 'Why should body text not be sized in `vw`?',
          options: [
            'It would be unreadably small on a phone, and it ignores a reader who has asked for larger text.',
            '`vw` cannot be used on paragraphs.',
            'It needs a media query to work.',
            'It would make the text the same size at every width.',
          ],
          answerIndex: 0,
          explanation:
            '`2vw` is 20px on a laptop and 7.5px on a 375px phone. And because `vw` is a percentage of a window it has nothing to do with the reader\'s font settings, so somebody who has turned their text up gets no larger text at all. Headings have room to play with; paragraphs want `1rem`.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-ch',
      type: 'content',
      title: 'ch, and how wide a paragraph should be',
      blocks: [
        {
          type: 'text',
          md: [
            'Here is a layout question with an actual answer, which is rare.',
            '',
            '**How wide should a paragraph be?** Not "as wide as the screen" — reading a',
            '140-character line is genuinely tiring, because your eye has to find the start',
            'of the next line and there are no landmarks. Typographers have measured this',
            'for about a century and the answer is **45 to 75 characters per line**, with',
            'about 65 as the comfortable middle.',
            '',
            'Which is awkward to express in pixels, because "65 characters" depends on the',
            'font. So there is a unit for it:',
            '',
            '**1ch is the width of the "0" character in the element\'s own font.**',
            '',
            '```css',
            '.prose {',
            '  max-width: 65ch;',
            '}',
            '```',
            '',
            'Read that as "about 65 characters wide, whatever font this turns out to be in".',
            'If the font changes, or the reader has turned their text size up, the cap moves',
            'with it and the line stays the same number of characters. A `max-width: 520px`',
            'would be 65 characters in one font and 85 in another.',
            '',
            'It is an approximation — `0` is not the average character width, and most',
            'fonts have narrower lowercase letters, so `65ch` is usually nearer 75',
            'characters in practice. For this job that is close enough, and it is much',
            'closer than a pixel value.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'Note that it is a `max-width` and not a `width`. That matters, and it is the',
            'Module 2 lesson again in a new place: on a phone there is not 65 characters of',
            'room, and `width: 65ch` would overflow exactly the way page 1 of the last',
            'section described. `max-width: 65ch` is a ceiling — 65 characters on a laptop,',
            'whatever fits on a phone.',
            '',
            'Which gives you the one-line version of a readable page:',
            '',
            '```css',
            '.prose {',
            '  max-width: 65ch;',
            '}',
            '```',
            '',
            '...and nothing else. No media query, no breakpoint, no arithmetic. The measure',
            'is right at every width it can be right at, and narrower than that when there',
            'is no room.',
            '',
            'Two things `ch` is not for. It is **not** for the page shell — a page wrapper',
            'holds headings, images and card rows as well as paragraphs, so a character',
            'count is the wrong unit for it, and `max-width` in `rem` or `px` is what you',
            'want there. And it is not a general-purpose length: `padding: 2ch` is legal and',
            'means nothing to anybody reading it afterwards.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same paragraph, capped and uncapped',
          tabs: ['html', 'css'],
          files: {
            html: PROSE_HTML,
            css: [
              'main {',
              '  padding: 16px;',
              '}',
              '',
              '/* Comment this out and press Run to see the difference. */',
              '.prose {',
              '  max-width: 60ch;',
              '}',
              '',
              '.footnote {',
              '  font-size: 0.875rem;',
              '  color: #7a3e10;',
              '}',
            ].join('\n'),
          },
          caption:
            'Press 1200 above the preview and read the long paragraph with the cap in place, then comment the rule out and read it again at the same width. The second one is measurably harder, and the only thing that changed is where the lines end. Then press 375 with the cap in place and notice it has no effect at all, because there is nowhere near 60 characters of room and a ceiling only applies when you reach it.',
        },
        {
          type: 'tip',
          md: [
            '`ch` measurements are **font-dependent**, which is worth knowing because it',
            'changes how this section grades the next task.',
            '',
            'In the font these examples use, `1ch` works out at about 8px, so `60ch` is',
            'about 480px. In a wider font it would be more. So the check on the next page',
            'does not ask for an exact number of pixels — it accepts a range wide enough',
            'that your browser\'s fonts cannot fail you, and reads your stylesheet for the',
            '`ch` itself.',
            '',
            'This is the same honesty problem as `vh` on page 3, with a happier ending: the',
            'result varies, but it varies within a band, so a range is a fair thing to',
            'measure.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-ch-task',
      type: 'task',
      title: 'Give the prose a readable measure',
      required: true,
      prompt: [
        'The long paragraph runs the full width of the page, which on a wide screen is',
        'about 140 characters a line and tiring to read.',
        '',
        'Cap it at a readable number of characters:',
        '',
        '1. Give `.prose` a `max-width` of **60ch**',
        '',
        'A `max-width` and not a `width`, so that it is still a ceiling on a phone. And',
        'in `ch` rather than in pixels, so the cap counts characters rather than',
        'guessing — one of the checks reads your stylesheet for the unit.',
        '',
        'Leave `.footnote` alone. It is one short line and does not need capping, and a',
        'rule that catches it as well has reached too far.',
        '',
        'Graded at **992px** and **375px**. At 992 the paragraph should be capped to',
        'somewhere around 480px, and that check accepts a wide range rather than one',
        'number, because `ch` depends on the font and the font depends on your browser —',
        'see the tip on the last page. At 375 it has to still fit the screen, which is',
        'what separates a `max-width` from a `width`.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: PROSE_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          '/* One declaration on .prose. */',
          '.footnote {',
          '  font-size: 0.875rem;',
          '  color: #7a3e10;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // A RANGE, not an approx: 60ch measured 480px in this font, and the
          // student's browser is not this font. 380 to 580 is about +/- 20%,
          // which no reasonable body font will escape, and it is still far
          // from the 960px an uncapped paragraph measures.
          type: 'layout',
          selector: '.prose',
          box: 'width',
          min: 380,
          max: 580,
          at: 992,
          message:
            'At 992px wide the paragraph is not capped to a readable measure. An uncapped one is about 960px here, which is roughly 140 characters a line. A max-width of 60ch should bring it to somewhere around 480px, depending on the font.',
        },
        {
          // The unit only exists in the source: the computed max-width of 60ch
          // is a number of pixels, so a hard-coded 480px passes the
          // measurement above and misses the point.
          type: 'cssRule',
          selector: '.prose',
          prop: 'max-width',
          value: 'ch',
          message:
            'The cap is not written in ch. A max-width in pixels is 60 characters in one font and 85 in another, and it does not move when a reader turns their text size up. The ch unit is what makes the cap mean a number of characters.',
        },
        {
          // ...and a `width` instead of a `max-width` overflows a phone, which
          // is the Module 2 lesson landing in a new place.
          type: 'layout',
          selector: '.prose',
          box: 'width',
          max: 370,
          at: 375,
          message:
            'At 375px the paragraph is wider than the screen, so the cap was written as a width rather than a max-width. A width of 60ch insists on 60 characters of room even where there is not any; a max-width only applies once you reach it.',
        },
        {
          // The over-broad route: `p { max-width: 60ch }` catches the footnote
          // too. It is one short line and capping it means nothing, but it is
          // the tell that the selector is wrong.
          type: 'layout',
          selector: '.footnote',
          box: 'width',
          min: 900,
          at: 992,
          message:
            'The footnote has been capped as well, so your selector is p rather than .prose. It is one short line in a box of its own, and a rule that reaches it has reached further than it was asked to.',
        },
        {
          type: 'style',
          selector: '.footnote',
          prop: 'max-width',
          not: '480px',
          at: 992,
          message:
            'The footnote has a max-width of its own now. Only the long paragraph needs a measure; the short one was already fine.',
        },
        {
          type: 'dom',
          selector: '.prose',
          text: 'corrugated roof',
          message:
            'The long paragraph has been shortened. Making the text shorter does make the lines shorter, and it is not a layout fix — the next paragraph somebody writes will be long again.',
        },
      ],
      hint: [
        'One rule, one declaration:',
        '',
        '```css',
        '.prose {',
        '  max-width: 60ch;',
        '}',
        '```',
        '',
        'Three things to get right, and they are all in that one line. **`max-width`**,',
        'because a `width` would insist on 60 characters of room on a phone that has not',
        'got it. **`60ch`**, because the unit is what turns the cap into a character',
        'count. And **`.prose`**, because the footnote next to it is one short line that',
        'wants no cap at all.',
        '',
        'If the width check fails with a number near 960, the rule is not reaching the',
        'paragraph. If it fails with a number near 240, something else has got a width.',
      ].join('\n'),
      solution: {
        html: PROSE_HTML,
        css: [
          'main {',
          '  padding: 16px;',
          '}',
          '',
          '.prose {',
          '  max-width: 60ch;',
          '}',
          '',
          '.footnote {',
          '  font-size: 0.875rem;',
          '  color: #7a3e10;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-clamp',
      type: 'content',
      title: 'clamp(), and type that scales without a breakpoint',
      blocks: [
        {
          type: 'text',
          md: [
            '`5vw` gave you a heading that scales continuously, and page 3 then listed its',
            'two problems: on a 320px phone it is 16px, which is not a heading, and on a',
            '2560px monitor it is 128px, which is a shout.',
            '',
            'What you actually want is "scale with the window, but never below this and',
            'never above that". There is a function for exactly that, and it takes those',
            'three things in that order:',
            '',
            '```css',
            '.hero-title {',
            '  font-size: clamp(1.5rem, 5vw, 3rem);',
            '}',
            '```',
            '',
            '| Part | Means |',
            '| --- | --- |',
            '| `1.5rem` | the **minimum** — 24px, never smaller |',
            '| `5vw` | the **preferred** value — scales with the window |',
            '| `3rem` | the **maximum** — 48px, never bigger |',
            '',
            'So the heading is 24px on every phone, 48px on every large monitor, and',
            'somewhere between the two it tracks the window smoothly. One declaration, no',
            'media query, and no width at which it looks wrong.',
            '',
            'The arithmetic, since the numbers are worth being able to predict:',
            '',
            '| Window | 5vw is | clamp gives |',
            '| --- | --- | --- |',
            '| 375px | 18.75px | **24px** (the minimum wins) |',
            '| 768px | 38.4px | **38.4px** (the middle is in range) |',
            '| 992px | 49.6px | **48px** (the maximum wins) |',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Why this is better than two media queries,** which is the obvious',
            'alternative and what Module 2 would have had you write:',
            '',
            '```css',
            '/* The media-query version of roughly the same thing. */',
            '.hero-title { font-size: 1.5rem; }',
            '',
            '@media (min-width: 768px) {',
            '  .hero-title { font-size: 2.25rem; }',
            '}',
            '',
            '@media (min-width: 1200px) {',
            '  .hero-title { font-size: 3rem; }',
            '}',
            '```',
            '',
            'That is nine lines against one, and it has a worse result: the size **jumps**',
            'at 768 and again at 1200, and at every width in between it is whatever the last',
            'jump left it at. At 1100px the clamp version gives you 48px and the media-query',
            'version gives you 36px, because the next step has not happened yet.',
            '',
            'Media queries are still the right tool for a layout that has to *change* — a',
            'row becoming a column, a sidebar appearing. They are the wrong tool for a',
            'number that should simply move, and type is the clearest case of that. Section',
            '4 is about the queries you do still need.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '`clamp()` works on anything that takes a length, not just font sizes:',
            '',
            '```css',
            '.hero {',
            '  padding: clamp(16px, 4vw, 48px);',
            '}',
            '',
            '.shell {',
            '  width: clamp(320px, 90%, 1100px);',
            '}',
            '```',
            '',
            'Fluid padding is nearly as useful as fluid type and almost nobody writes it:',
            '16px of padding on a phone is right and looks mean on a 27-inch monitor.',
            '',
            'One warning about writing them. The middle value has to be something that',
            '**grows**, or the clamp does nothing: `clamp(1.5rem, 2rem, 3rem)` is just 2rem',
            'with extra words, because a fixed middle can never reach either end. If your',
            'clamp is not scaling, that is the first thing to check — the middle value needs',
            'a `vw`, a `%` or something else that moves in it.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'One declaration, right at every width',
          tabs: ['html', 'css'],
          files: {
            html: HERO_HTML,
            css: [
              '.hero {',
              '  padding: clamp(16px, 4vw, 48px);',
              '  color: #ffffff;',
              '  background-color: #b5651d;',
              '}',
              '',
              '/* 24px at the bottom, 48px at the top, fluid in between. */',
              '.hero-title {',
              '  font-size: clamp(1.5rem, 5vw, 3rem);',
              '}',
              '',
              '.lede {',
              '  font-size: 1rem;',
              '}',
            ].join('\n'),
          },
          caption:
            'Step through 375, 768, 992 and 1200 above the preview. Between 375 and 768 the heading grows; after about 960 it stops, and the padding stops with it. Then change the clamp to a plain 5vw and step through them again: the heading is a readable size in the middle and wrong at both ends, which is what the two outer values are for.',
        },
      ],
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-clamp-task',
      type: 'task',
      title: 'Fluid type with a floor and a ceiling',
      required: true,
      prompt: [
        'The hero heading is a fixed 2rem, which is a reasonable compromise and wrong at',
        'both ends. Replace it with one that scales and still has limits:',
        '',
        '1. Give `.hero-title` a `font-size` of **clamp(1.5rem, 5vw, 3rem)** — a floor of',
        '   24px, a preferred size of 5% of the window, and a ceiling of 48px',
        '',
        'Leave `.lede` at 1rem.',
        '',
        'Graded at **three** widths, because two cannot tell a clamp from a pair of media',
        'queries:',
        '',
        '| Width | The heading should be |',
        '| --- | --- |',
        '| **375px** | about **24px** — the floor wins |',
        '| **768px** | about **38.4px** — 5vw, in range |',
        '| **992px** | about **48px** — the ceiling wins |',
        '',
        'The middle one is the check that matters. Two media queries can hit 24 and 48;',
        'only something continuous lands on 38.4. Step through the three widths with the',
        'switcher above the preview to watch it happen.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: HERO_HTML,
        css: [
          '.hero {',
          '  padding: clamp(16px, 4vw, 48px);',
          '  color: #ffffff;',
          '  background-color: #b5651d;',
          '}',
          '',
          '/* A fixed size: too big on a phone, too small on a monitor. */',
          '.hero-title {',
          '  font-size: 2rem;',
          '}',
          '',
          '.lede {',
          '  font-size: 1rem;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The middle width leads, because it is the one that cannot be
          // reached by a media query and therefore the one whose failure says
          // something the others cannot.
          type: 'style',
          selector: '.hero-title',
          prop: 'font-size',
          approx: 38.4,
          tolerance: 0.5,
          at: 768,
          message:
            'At 768px wide the heading is not about 38.4px, which is 5% of 768. This is the width that tells a clamp from a pair of media queries: in the middle of its range a clamp uses its preferred value, so the size is whatever 5vw works out to and not one of the two limits.',
        },
        {
          type: 'style',
          selector: '.hero-title',
          prop: 'font-size',
          approx: 24,
          tolerance: 0.5,
          at: 375,
          message:
            'At 375px wide the heading is not 24px. 5vw of 375 is 18.75, which is below the 1.5rem floor, so the floor should win. If it is 18.75 the clamp is missing its first value; if it is 32 nothing has changed yet.',
        },
        {
          type: 'style',
          selector: '.hero-title',
          prop: 'font-size',
          approx: 48,
          tolerance: 0.5,
          at: 992,
          message:
            'At 992px wide the heading is not 48px. 5vw of 992 is 49.6, which is above the 3rem ceiling, so the ceiling should win. A heading that keeps growing past this has no third value in its clamp.',
        },
        {
          type: 'cssRule',
          selector: '.hero-title',
          prop: 'font-size',
          value: 'clamp(',
          message:
            'There is no clamp() on .hero-title. The three measured sizes can be reached with media queries, and the point of this task is the one declaration that needs none: clamp(minimum, preferred, maximum).',
        },
        {
          // A fixed middle value is the classic mis-write: it is legal, it
          // passes nothing, and the symptom is "my clamp does not scale".
          type: 'style',
          selector: '.hero-title',
          prop: 'font-size',
          not: '32px',
          at: 768,
          message:
            'The heading is still 32px at 768px, so either nothing has changed or the middle value of the clamp is a fixed length. The middle value has to be something that grows — a vw or a percentage — or the clamp can never reach either of its limits and is just that fixed value with extra words.',
        },
        {
          type: 'style',
          selector: '.lede',
          prop: 'font-size',
          approx: 16,
          at: 375,
          message:
            'The lede is no longer 16px at phone width. Body text wants 1rem: a clamp with a vw in it has the same problem a plain vw does at the small end, and a paragraph has no room to spare.',
        },
        {
          // A pin rather than a `not`, and at 992 rather than at 375, because
          // an h2's default size is 24px — which is also this clamp's floor.
          // At 375 the two are indistinguishable and the guard would reject a
          // correct answer; at 992 a clamped h2 is 48px and a default one is
          // still 24.
          type: 'style',
          selector: 'main h2',
          prop: 'font-size',
          approx: 24,
          at: 992,
          message:
            'The Classes heading has been clamped as well, so the rule is reaching more than .hero-title. At 992px it should still be at its default 24px, and a clamped one would be 48.',
        },
      ],
      hint: [
        'One declaration replaces one declaration:',
        '',
        '```css',
        '.hero-title {',
        '  font-size: clamp(1.5rem, 5vw, 3rem);',
        '}',
        '```',
        '',
        'The three values in order are minimum, preferred, maximum. Read it as: "5% of',
        'the window, but never less than 24px and never more than 48px".',
        '',
        'The commas matter and so does the order — `clamp(3rem, 5vw, 1.5rem)` is legal',
        'CSS and does something incoherent. If the size is not moving at all, check that',
        'the middle value is the `5vw` and not one of the `rem`s: a fixed middle value',
        'can never reach either limit, so the clamp collapses to that one number.',
      ].join('\n'),
      solution: {
        html: HERO_HTML,
        css: [
          '.hero {',
          '  padding: clamp(16px, 4vw, 48px);',
          '  color: #ffffff;',
          '  background-color: #b5651d;',
          '}',
          '',
          '.hero-title {',
          '  font-size: clamp(1.5rem, 5vw, 3rem);',
          '}',
          '',
          '.lede {',
          '  font-size: 1rem;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-min-max',
      type: 'content',
      title: 'min() and max()',
      blocks: [
        {
          type: 'text',
          md: [
            '`clamp()` has two smaller relatives, and they do what their names say:',
            '',
            '**`min(a, b)` gives you whichever is smaller.** So it is a ceiling:',
            '',
            '```css',
            '.shell {',
            '  width: min(100%, 640px);',
            '}',
            '```',
            '',
            '"Whichever is less, all the width available or 640 pixels." On a 992px window',
            'that is 640; on a 375px phone it is 100%, so the shell fits.',
            '',
            'Which, if it looks familiar, is because it is: that is the',
            '`width: 100%; max-width: 640px` pair from Module 2, in one declaration instead',
            'of two. Both are fine and you will see both. The pair is more obvious to read;',
            '`min()` is one line and composes with other functions.',
            '',
            '**`max(a, b)` gives you whichever is larger.** So it is a floor:',
            '',
            '```css',
            '.rail {',
            '  width: max(50%, 300px);',
            '}',
            '```',
            '',
            '"Half the space, but never less than 300 pixels." On a 992px window that is',
            '488px; on a 375px phone 50% would be 180, so it stays 300 — and overflows,',
            'which is exactly the behaviour a floor has and exactly why you should think',
            'twice before writing one.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            'The names are the thing people get backwards, so here is the sentence that',
            'fixes it:',
            '',
            '**`min()` returns the smaller number, which makes it a maximum. `max()`',
            'returns the larger number, which makes it a minimum.**',
            '',
            'It reads like a riddle and it is not: the function is named after what it does',
            'to its arguments, and the *effect* on your layout is the opposite word. If you',
            'remember nothing else, remember that `min()` is the safe one — a ceiling can',
            'only ever make something smaller, and nothing overflows a phone by being too',
            'small.',
            '',
            'Both take as many arguments as you like, and both can hold mixed units, which',
            'is where they earn their place:',
            '',
            '```css',
            '/* Whichever is smaller: all the room, 70 characters, or 50rem. */',
            '.prose {',
            '  width: min(100%, 70ch, 50rem);',
            '}',
            '```',
            '',
            'You cannot write that with `max-width`, because an element has only one',
            '`max-width` and these are three different kinds of limit.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A ceiling and a floor, side by side',
          tabs: ['html', 'css'],
          files: {
            html: SHELL_HTML,
            css: [
              '/* A ceiling. The shell fits any screen and stops at 640. */',
              '.shell {',
              '  width: min(100%, 640px);',
              '  margin: 0 auto;',
              '  padding: clamp(12px, 3vw, 32px);',
              '  box-sizing: border-box;',
              '  background-color: #fff8e7;',
              '}',
              '',
              '/* A floor. Note what it does at 375. */',
              '.rail {',
              '  width: max(50%, 300px);',
              '  padding: 8px;',
              '  box-sizing: border-box;',
              '  color: #ffffff;',
              '  background-color: #b5651d;',
              '}',
            ].join('\n'),
          },
          caption:
            'At 1200 the shell is 640 wide and the brown rail is half of it. Press 375 and watch the two behave differently: the shell shrinks to fit, because a ceiling can always be met, and the rail stays 300px and sticks out of it, because a floor cannot. That is the whole difference between the two functions in one picture, and it is why min is the one you reach for.',
        },
        {
          type: 'tip',
          md: [
            'Nothing stops you nesting them, and `clamp(a, b, c)` is exactly',
            '`max(a, min(b, c))` written legibly. You will occasionally see the long form in',
            'older stylesheets, written before `clamp()` was widely supported.',
            '',
            'If you find yourself nesting three deep, stop and write a media query. These',
            'functions are for a number that should move smoothly; past a certain point',
            '"smoothly" stops being what you meant.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-min-task',
      type: 'task',
      title: 'A page shell in one declaration',
      required: true,
      prompt: [
        'The shell has no width at all, so it fills the window at every size and the',
        'text runs the full width of a monitor.',
        '',
        'Give it a ceiling, in one declaration rather than two:',
        '',
        '1. Give `.shell` a `width` of **min(100%, 640px)**',
        '',
        'That is "whichever is smaller, all the room available or 640 pixels". The',
        '`margin: 0 auto` is already there to centre it once it stops growing.',
        '',
        'Write it with `min()` rather than as the `width: 100%` plus `max-width: 640px`',
        'pair from Module 2 — both are correct CSS and this task is about the function.',
        'One of the checks reads your stylesheet for it.',
        '',
        'Graded at **375px** and **992px**. At 375 the shell should fit the screen (about',
        '**359px**, because the body has 8px of margin on each side) and at 992 it should',
        'be exactly **640px**.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: SHELL_HTML,
        css: [
          '/* One declaration missing: a width with a ceiling built into it. */',
          '.shell {',
          '  margin: 0 auto;',
          '  padding: clamp(12px, 3vw, 32px);',
          '  box-sizing: border-box;',
          '  background-color: #fff8e7;',
          '}',
          '',
          '.rail {',
          '  padding: 8px;',
          '  box-sizing: border-box;',
          '  color: #ffffff;',
          '  background-color: #b5651d;',
          '}',
          '',
        ].join('\n'),
      },
      checks: [
        {
          // The wide end is where "no width at all" and "a ceiling" differ.
          type: 'layout',
          selector: '.shell',
          box: 'width',
          approx: 640,
          tolerance: 1,
          at: 992,
          message:
            'At 992px wide the shell is not 640px. With no width on it a block fills its parent, so it is about 976 — min(100%, 640px) is what stops it at 640.',
        },
        {
          // ...and the narrow end is where a plain `width: 640px` would fail.
          type: 'layout',
          selector: '.shell',
          box: 'width',
          max: 370,
          at: 375,
          message:
            'At 375px the shell is wider than the screen, which means the width is a fixed 640px rather than a min(). The whole point of min() here is that 100% wins when 100% is the smaller of the two.',
        },
        {
          // The computed width is a number of pixels either way, so only the
          // source distinguishes min() from the Module 2 pair.
          type: 'cssRule',
          selector: '.shell',
          prop: 'width',
          value: 'min(',
          message:
            'There is no min() in the width of .shell. The width: 100% with max-width: 640px pair gives the same result and is not what this task is about — min() is one declaration, and it is the one that composes with other functions.',
        },
        {
          // `max()` instead of `min()` is THE mistake this pair of functions
          // produces, and it is caught at the narrow width.
          type: 'style',
          selector: '.shell',
          prop: 'width',
          not: '640px',
          at: 375,
          message:
            'At 375px the shell wants to be 640px, which is what max(100%, 640px) does: max returns the larger of the two, so it is a floor and the shell insists on 640 even where there is no room. min() returns the smaller and is therefore the ceiling you want.',
        },
        {
          type: 'style',
          selector: '.shell',
          prop: 'margin-left',
          not: '0px',
          at: 992,
          message:
            'The shell is not centred at 992px: its left margin worked out to 0. The margin: 0 auto was already in the starter, so if it has gone, put it back — auto margins split the space left over once the width stops growing.',
        },
        {
          // The over-broad route: a width on `main` or on everything also
          // pins the rail, which should still be filling its parent.
          type: 'layout',
          selector: '.rail',
          box: 'width',
          min: 500,
          at: 992,
          message:
            'The rail inside the shell has picked up a width too, so the rule has reached further than .shell. With no width of its own the rail should fill the shell, which at 992 is about 576px once the padding is taken off.',
        },
      ],
      hint: [
        'One declaration, at the top of the rule that is already there:',
        '',
        '```css',
        '.shell {',
        '  width: min(100%, 640px);',
        '  margin: 0 auto;',
        '  padding: clamp(12px, 3vw, 32px);',
        '  box-sizing: border-box;',
        '  background-color: #fff8e7;',
        '}',
        '```',
        '',
        'The name is the part to be careful about. `min()` returns the **smaller** of its',
        'arguments, which is why it acts as a ceiling: on a wide screen 640px is smaller',
        'than 100%, so you get 640; on a phone 100% is smaller, so you get a shell that',
        'fits.',
        '',
        '`max(100%, 640px)` is the same line with one word changed and it is a floor: the',
        'shell would insist on 640px on a 375px phone and hang off the side. If the narrow',
        'check is failing, that is almost certainly what has happened.',
      ].join('\n'),
      solution: {
        html: SHELL_HTML,
        css: [
          '.shell {',
          '  width: min(100%, 640px);',
          '  margin: 0 auto;',
          '  padding: clamp(12px, 3vw, 32px);',
          '  box-sizing: border-box;',
          '  background-color: #fff8e7;',
          '}',
          '',
          '.rail {',
          '  padding: 8px;',
          '  box-sizing: border-box;',
          '  color: #ffffff;',
          '  background-color: #b5651d;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 12
    {
      id: 'p12-which-unit',
      type: 'content',
      title: 'Which unit, for what',
      blocks: [
        {
          type: 'text',
          md: [
            'That is eight units and three functions across two modules, which is more than',
            'anybody can hold in their head as a list. Here is the same information as a set',
            'of decisions instead.',
            '',
            '| You are sizing | Reach for | Because |',
            '| --- | --- | --- |',
            '| Body text | `rem` | means the same everywhere, and respects the reader\'s font setting |',
            '| A heading that should scale | `clamp(rem, vw, rem)` | fluid in the middle, sane at both ends |',
            '| Padding on a button | `em` | scales with the button\'s own text |',
            '| Padding on a section | `clamp(px, vw, px)` | 16px on a phone is right and mean on a monitor |',
            '| A page shell | `min(100%, px)` | a ceiling, so it fits any screen |',
            '| A paragraph\'s measure | `max-width` in `ch` | a character count, not a pixel guess |',
            '| A border or a hairline | `px` | 1px means one pixel, and that is what you want |',
            '| An image, a card, a column | `%` or `max-width: 100%` | relative to the box it is in |',
            '',
            'Two entries on that list are the ones people are surprised by.',
            '',
            '**`px` is still right sometimes.** A 1px border should be 1px. A 2px focus ring',
            'should be 2px. These are not type and they do not want to scale, and `0.0625rem`',
            'is a worse way of writing `1px`. The Module 2 advice — prefer `rem` for type —',
            'was about type.',
            '',
            '**`%` and `vw` are not interchangeable,** and this is the one that produces',
            'real bugs. `%` is relative to the parent and `vw` to the window, so `width: 100%`',
            'inside a card is the card and `width: 100vw` is the whole screen. The second one',
            'inside any padded container overflows it, which is the single most common',
            'accidental cause of horizontal scrolling after images.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**One habit worth taking away from the whole section.** Before you write a',
            'media query to change a number, ask whether the number could simply move',
            'instead.',
            '',
            'A font size, a padding, a gap, a column width and a page shell can all be',
            'written so that they are right at every width, with no breakpoint anywhere:',
            '`clamp()` for the ones that should scale between limits, `min()` for the ones',
            'that need a ceiling, `ch` for a measure, `%` for anything relative to its box.',
            '',
            'That is not an argument against media queries, and the next section is entirely',
            'about using them properly. It is an argument for having fewer of them, because',
            'every breakpoint is a width at which your layout does something sudden, and',
            'each one is a thing to maintain. The best stylesheets have two or three',
            'breakpoints doing real structural work and no breakpoints at all adjusting',
            'numbers.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A whole page with no media query in it',
          tabs: ['html', 'css'],
          files: {
            html: [
              '<header class="hero">',
              '  <h1 class="hero-title">Fernhill Pottery</h1>',
              '  <p class="lede">Thrown, glazed and fired on Mill Lane since 2011.</p>',
              '</header>',
              '',
              '<main class="shell">',
              '  <h2>About the studio</h2>',
              '  <p class="prose">The studio is a single room at the back of the yard, with',
              '  four wheels, a slab roller nobody uses, and a gas kiln that takes eleven',
              '  hours to reach temperature and two days to cool down enough to open.</p>',
              '  <p><span class="badge">Open Thursday to Sunday</span></p>',
              '</main>',
            ].join('\n'),
            css: [
              '.hero {',
              '  padding: clamp(16px, 4vw, 48px);',
              '  color: #ffffff;',
              '  background-color: #b5651d;',
              '}',
              '',
              '.hero-title {',
              '  font-size: clamp(1.5rem, 5vw, 3rem);',
              '}',
              '',
              '.lede {',
              '  font-size: 1rem;',
              '}',
              '',
              '.shell {',
              '  width: min(100%, 640px);',
              '  margin: 0 auto;',
              '  padding: clamp(16px, 4vw, 32px);',
              '  box-sizing: border-box;',
              '}',
              '',
              '.prose {',
              '  max-width: 60ch;',
              '}',
              '',
              '.badge {',
              '  font-size: 0.75rem;',
              '  padding: 0.5em 1em;',
              '  color: #ffffff;',
              '  background-color: #b5651d;',
              '}',
            ].join('\n'),
          },
          caption:
            'Step through 375, 768, 992 and 1200 above the preview. The heading grows and stops, the padding grows and stops, the shell fills the screen and then settles at 640, the paragraph keeps its measure, and the badge stays the size badges should be. There is not one media query in the file, and there is no width at which the page looks wrong.',
        },
      ],
    },

    // ---------------------------------------------------------------- 13
    {
      id: 'p13-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: units for fluid layout',
      required: true,
      questions: [
        {
          q: 'What does `clamp(1.5rem, 5vw, 3rem)` give you on a 768px window?',
          options: ['24px', '38.4px', '48px', '5px'],
          answerIndex: 1,
          explanation:
            '5% of 768 is 38.4px, which is between the 24px floor and the 48px ceiling, so the preferred value wins. At 375 the floor wins with 24px and at 992 the ceiling wins with 48px. The middle case is the one that cannot be reproduced by media queries, which is the whole argument for the function.',
        },
        {
          q: 'Which is a ceiling?',
          options: [
            '`width: max(100%, 640px)`',
            '`width: min(100%, 640px)`',
            'Both of them.',
            'Neither — they are floors.',
          ],
          answerIndex: 1,
          explanation:
            '`min()` returns the smaller of its arguments, so the result can only ever be 640px or less: a ceiling. `max()` returns the larger, so it insists on at least 640px even on a 375px phone, which overflows. The names describe what the function does to its arguments and the effect on your layout is the opposite word, which is why they get written backwards so often.',
        },
        {
          q: 'Why is `max-width: 65ch` a better way to set a paragraph\'s measure than `max-width: 520px`?',
          options: [
            'It is fewer characters to type.',
            'It counts characters, so it moves with the font and with the reader\'s text size.',
            '`px` does not work on `max-width`.',
            'It also centres the paragraph.',
          ],
          answerIndex: 1,
          explanation:
            '1ch is the width of the "0" in the element\'s own font, so the cap stays the same number of characters when the font or the text size changes. 520px is 65 characters in one font and 85 in another, and it does not move at all for a reader who has turned their text up. The comfortable range is about 45 to 75 characters a line.',
        },
        {
          q: 'Your `clamp(1.5rem, 2rem, 3rem)` is not scaling. Why not?',
          options: [
            'The values are in the wrong order.',
            'The middle value is fixed, so it can never reach either limit.',
            '`clamp()` only works on widths.',
            'It needs a media query to activate.',
          ],
          answerIndex: 1,
          explanation:
            'The middle value is the preferred one and it has to be something that grows — a `vw`, a `%`, something that moves — or the clamp collapses to that one fixed number with extra words around it. This is the most common way a clamp is mis-written, and the symptom is a size that simply does not respond.',
        },
        {
          q: 'A div inside a container with 24px of padding has `width: 100vw`. What happens?',
          options: [
            'It fills the container exactly.',
            'It overflows, because 100vw is the whole window and the container is narrower.',
            'It is ignored, because `vw` only applies to font sizes.',
            'It becomes 100% of the container.',
          ],
          answerIndex: 1,
          explanation:
            '`vw` is measured against the window and `%` against the parent, so `100vw` inside anything with padding on it is wider than its container and sticks out — 48px out, in this case. After images this is the most common accidental cause of horizontal scrolling, and the fix is `width: 100%`, which is what was meant.',
        },
      ],
    },
  ],
};

export default section;
