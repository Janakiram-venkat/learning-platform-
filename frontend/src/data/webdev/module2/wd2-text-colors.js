// Module 2, Section 3 — Text, Colors and Backgrounds.
//
// Authoring notes for whoever edits this next:
//  - PREREQUISITES, checked against what the course has actually taught, not
//    the outline. Module 1's HTML: html/head/title/body, h1-h6, p, strong, em,
//    b, i, br, hr, a, img, ul, ol, li, div, table/tr/th/td, form, label, input,
//    textarea, button. It never used <nav>, <section>, <header> or <span>, so
//    neither does this section. Section 2 (wd2-selectors) taught the class
//    attribute, class/id/element selectors, grouping, descendant and child
//    selectors, :hover, :first-child, and the cascade.
//  - NO BOX MODEL. padding, margin, border, width, height, box-sizing and
//    display are Section 4; flexbox is Section 5. So the pages here are
//    deliberately un-spaced, and the gradient on #hero hugs its text. That is
//    not an oversight — the box model is the next section, and page 9 says so.
//  - INHERITANCE is not taught anywhere in this module, so nothing here may
//    rely on it. Where a rule has to reach several elements it uses a GROUPED
//    selector (`h1, h2`), which Section 2 did teach. In particular: never set a
//    font on `body` and expect the headings to pick it up.
//  - BACKGROUND IMAGES. `background-image: url(...)` cannot work in this
//    editor: a srcDoc frame has no base URL to resolve a filename against, and
//    the sandbox's sample images are wired to <img srcset>, not to CSS. So
//    url() is TAUGHT in prose, with a tip saying why it does not run here, and
//    every runnable example and the task use `linear-gradient`, which is a real
//    background-image value and needs no file.
//  - Colour FORMAT cannot be graded from a computed value: `#b5651d`, `rgb(181,
//    101, 29)` and a name that happened to match all compute to the same
//    thing. So page 4 and page 7 pair each `style` check with a `cssRule` one
//    that reads the source, which is the only place the format survives.

/** The page every example and task in this section is built from. */
const CAFE_HTML = [
  '<div id="hero">',
  '  <h1>Sunrise Cafe</h1>',
  '  <p class="tagline">Bread, soup and good coffee since 2011.</p>',
  '</div>',
  '',
  '<h2>Today</h2>',
  '',
  '<p>Fresh bread comes out of the oven at eight. Soup is on from noon, and there',
  'is usually cake by three.</p>',
  '',
  '<p id="hours">Open 7am to 4pm, every day of the week.</p>',
].join('\n');

const section = {
  id: 'wd2-text-colors',
  title: 'Text, Colors and Backgrounds',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-text-properties',
      type: 'content',
      title: 'The four properties that change text',
      blocks: [
        {
          type: 'text',
          md: [
            'You can now select anything on a page. This section is about what to *do* once',
            'you have selected it, and almost all of it is text — because almost all of a',
            'web page is text.',
            '',
            'Four properties carry most of the work.',
            '',
            '**`color` — the colour of the letters themselves.**',
            '',
            '```css',
            'h1 {',
            '  color: sienna;',
            '}',
            '```',
            '',
            'Worth saying out loud, because it trips up nearly everyone once: `color` is the',
            'text colour. The colour *behind* the text is `background-color`, which is page 9.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`font-size` — how big the letters are.**',
            '',
            '```css',
            'h1 {',
            '  font-size: 40px;',
            '}',
            '```',
            '',
            '`px` means pixels. There are other units and they matter; that is page 6.',
            '',
            '**`font-weight` — how heavy they are.**',
            '',
            '```css',
            '.tagline {',
            '  font-weight: bold;',
            '}',
            '```',
            '',
            'The two values you will use are `bold` and `normal`. You will also see numbers —',
            '`400` means normal and `700` means bold — which exist because some fonts ship',
            'more than two weights.',
            '',
            'Note what this gives you that HTML did not. `<strong>` makes text bold *and*',
            'says "this matters"; `font-weight: bold` only makes it bold. When you want the',
            'look and not the meaning, this is the one you want.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`font-family` — which typeface.**',
            '',
            '```css',
            'h1 {',
            '  font-family: Georgia, serif;',
            '}',
            '```',
            '',
            'That is a **list**, not one value, and the browser reads it left to right: use',
            'Georgia; if this computer has no Georgia, use any serif font you have. The last',
            'name should always be one of the generic families — `serif`, `sans-serif` or',
            '`monospace` — because every device has those, so the list can never run out.',
            '',
            'A font name with a space in it needs quotes: `font-family: "Times New Roman",',
            'serif;`.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'All four, on one page',
          tabs: ['html', 'css'],
          files: {
            html: CAFE_HTML,
            css: [
              '/* Grouped, so both headings share one rule. */',
              'h1, h2 {',
              '  font-family: Georgia, serif;',
              '  color: sienna;',
              '}',
              '',
              'h1 {',
              '  font-size: 40px;',
              '}',
              '',
              '.tagline {',
              '  font-weight: bold;',
              '  color: darkolivegreen;',
              '}',
            ].join('\n'),
          },
          caption:
            'Four properties, three rules. Try changing Georgia to Courier New with quotes around it, and then to a font name you invented — the invented one falls through to serif, which is exactly what the last name in the list is for.',
        },
        {
          type: 'warning',
          md: [
            'Notice what the grouped rule does **not** do: it styles `h1` and `h2`, and',
            'nothing else. The paragraphs kept the browser\'s default font.',
            '',
            'It is tempting to think a rule on an outer element would cover everything inside',
            'it. Some properties do work that way, and that is a real topic — but it is not',
            'one this module teaches. Until then, name every element you want to style, and',
            'group the selectors with a comma when several of them want the same thing.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-style-the-text',
      type: 'task',
      title: 'Style the cafe text',
      required: true,
      prompt: [
        'The page has its HTML and its labels already: a `#hero` div, a `.tagline`',
        'paragraph, and a second paragraph with `id="hours"`.',
        '',
        'In **style.css**:',
        '',
        '1. Give the `h1` **and** the `h2` a `font-family` of `Georgia, serif` — one',
        '   grouped rule, not two',
        '2. Make the `h1` **sienna**',
        '3. Make the `.tagline` **bold**, with a `font-size` of **20px**',
        '',
        'Only the tagline should go bold. The other two paragraphs keep their normal',
        'weight.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CAFE_HTML,
        css: '/* One grouped rule for the headings, one for the h1, one for the tagline. */\n',
      },
      checks: [
        {
          type: 'style',
          selector: 'h1',
          prop: 'font-family',
          value: 'Georgia, serif',
          message:
            'The h1 is not Georgia yet. Write `font-family: Georgia, serif;` — the second name is the fallback, so keep both.',
        },
        {
          type: 'style',
          selector: 'h2',
          prop: 'font-family',
          value: 'Georgia, serif',
          message:
            'The h2 should be Georgia too. Put both selectors in one rule with a comma between them: `h1, h2 { ... }`.',
        },
        {
          type: 'style',
          selector: 'h1',
          prop: 'color',
          value: 'sienna',
          message: 'The h1 should be sienna. That is a `color` declaration in an `h1` rule.',
        },
        {
          type: 'style',
          selector: '.tagline',
          prop: 'font-weight',
          value: 'bold',
          message:
            'The tagline should be bold. Its selector is `.tagline`, with a dot, and the property is `font-weight`.',
        },
        {
          type: 'style',
          selector: '.tagline',
          prop: 'font-size',
          approx: 20,
          message: 'The tagline should have a font-size of 20px.',
        },
        {
          // The shortcut this task has to rule out: `p { font-weight: bold }`,
          // which satisfies the .tagline check by accident because the tagline
          // is a p. #hours is the paragraph that must stay normal.
          type: 'style',
          selector: '#hours',
          prop: 'font-weight',
          not: 'bold',
          message:
            'Every paragraph has gone bold, so the weight is not coming from the class. Check that your selector is `.tagline` and not `p`.',
        },
      ],
      hint: [
        'Three rules. The first one is grouped — one rule, two selectors:',
        '',
        '```css',
        'h1, h2 {',
        '  font-family: Georgia, serif;',
        '}',
        '',
        'h1 {',
        '  color: sienna;',
        '}',
        '',
        '.tagline {',
        '  /* two declarations go here */',
        '}',
        '```',
        '',
        'If all three paragraphs went bold, your last selector is `p` rather than',
        '`.tagline` — the dot is what narrows it to the one element carrying the class.',
      ].join('\n'),
      solution: {
        html: CAFE_HTML,
        css: [
          'h1, h2 {',
          '  font-family: Georgia, serif;',
          '}',
          '',
          'h1 {',
          '  color: sienna;',
          '}',
          '',
          '.tagline {',
          '  font-weight: bold;',
          '  font-size: 20px;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-color-formats',
      type: 'content',
      title: 'Three ways to write a colour',
      blocks: [
        {
          type: 'text',
          md: [
            'Every colour you have written so far has been a name: `sienna`, `crimson`,',
            '`navy`. Names are the easiest to read and the most limited — there are about',
            '140 of them, and the one you want is usually not on the list.',
            '',
            'So there are three formats, and all three mean the same kind of thing: how much',
            'red, how much green, how much blue.',
            '',
            '**1. A name.**',
            '',
            '```css',
            'h1 { color: sienna; }',
            '```',
            '',
            'Fine for learning and for rough drafts. Useless when a designer hands you an',
            'exact colour.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**2. A hex code** — a `#` and six characters.',
            '',
            '```css',
            'h1 { color: #b5651d; }',
            '```',
            '',
            'Read it in three pairs: `b5` red, `65` green, `1d` blue. Each pair runs from',
            '`00` (none of that colour) to `ff` (as much as possible). So `#000000` is black,',
            '`#ffffff` is white, and `#ff0000` is pure red.',
            '',
            'You do not have to be able to do the arithmetic in your head. You have to',
            'recognise the shape, because hex is what every design tool in the world gives',
            'you — and it is what you will see in almost everybody else\'s CSS.',
            '',
            'There is a three-character shorthand for when the pairs repeat: `#fff` is the',
            'same colour as `#ffffff`, and `#b60` is the same as `#bb6600`.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**3. `rgb()`** — the same three numbers, in decimal.',
            '',
            '```css',
            'h1 { color: rgb(181, 101, 29); }',
            '```',
            '',
            'Each number runs from 0 to 255, in the order red, green, blue. That is the same',
            'colour as `#b5651d`, written in a way you can actually read: a lot of red, a',
            'medium amount of green, barely any blue — a mid brown.',
            '',
            'Which should you use? **Hex, mostly**, because that is the convention and your',
            'colours will usually arrive in it already. Reach for `rgb()` when you want to',
            'see the numbers, and for names when you are sketching.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same brown, three ways',
          tabs: ['html', 'css'],
          files: {
            html: CAFE_HTML,
            css: [
              '/* These three colours are identical. Only the spelling differs. */',
              'h1 {',
              '  color: #b5651d;',
              '}',
              '',
              'h2 {',
              '  color: rgb(181, 101, 29);',
              '}',
              '',
              '.tagline {',
              '  color: sienna;',
              '}',
            ].join('\n'),
          },
          caption:
            'The h1 and the h2 are exactly the same colour, written two ways. The tagline is sienna, which is close but not the same, so you can see the difference between a name and an exact value. Try changing the hex code one pair at a time to see which pair does what.',
        },
        {
          type: 'tip',
          md: [
            'Browsers do not care which format you used. Ask one what colour an element is',
            'and it will answer `rgb(181, 101, 29)` no matter what you typed — which is why',
            'the checks on the next page look at your stylesheet as well as at the page.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-color-formats-task',
      type: 'task',
      title: 'One colour, three spellings',
      required: true,
      prompt: [
        'Three rules, each using a different colour format. The format matters here, so',
        'write each one exactly as asked.',
        '',
        '1. Make the `h1` the hex colour **#b5651d**',
        '2. Make the `.tagline` **rgb(85, 107, 47)**',
        '3. Make the `h2` the named colour **teal**',
        '',
        'The `#hours` paragraph is not part of this — leave it its normal black.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CAFE_HTML,
        css: '/* One hex, one rgb(), one name. */\n',
      },
      checks: [
        {
          type: 'style',
          selector: 'h1',
          prop: 'color',
          value: '#b5651d',
          message:
            'The h1 is not #b5651d yet. A hex colour is a `#` followed by six characters, with no spaces: `color: #b5651d;`.',
        },
        {
          // The painted colour cannot tell a hex code from the rgb() or the
          // name that matches it, and the format is the point of the task. The
          // source is the only place it survives.
          type: 'cssRule',
          selector: 'h1',
          prop: 'color',
          value: '#b5651d',
          message:
            'The h1 is the right colour, but not written as a hex code. This one has to be `#b5651d` in the stylesheet.',
        },
        {
          type: 'style',
          selector: '.tagline',
          prop: 'color',
          value: 'rgb(85, 107, 47)',
          message:
            'The tagline should be rgb(85, 107, 47) — three numbers, 0 to 255, in the order red, green, blue.',
        },
        {
          type: 'cssRule',
          selector: '.tagline',
          prop: 'color',
          value: 'rgb(',
          message:
            'The tagline is the right colour, but not written with rgb(). Write this one as `rgb(85, 107, 47)`.',
        },
        {
          type: 'style',
          selector: 'h2',
          prop: 'color',
          value: 'teal',
          message: 'The h2 should be the named colour teal.',
        },
        {
          // Guards the over-broad selector: `h2, p { color: teal }` or a rule
          // on `*` would satisfy the h2 check and quietly repaint the page.
          type: 'style',
          selector: '#hours',
          prop: 'color',
          not: 'teal',
          message:
            'The #hours paragraph went teal as well, so your teal rule is catching more than the h2. Give it `h2` on its own.',
        },
      ],
      hint: [
        'Each rule is ordinary — only the way you spell the colour changes:',
        '',
        '```css',
        'h1 {',
        '  color: #b5651d;',
        '}',
        '',
        '.tagline {',
        '  color: rgb(85, 107, 47);',
        '}',
        '',
        'h2 {',
        '  color: teal;',
        '}',
        '```',
        '',
        'Two of the checks read your stylesheet rather than the page, because the browser',
        'reports every colour as `rgb(...)` whatever you typed. So a hex code really does',
        'have to be a hex code here, even though it would look identical either way.',
      ].join('\n'),
      solution: {
        html: CAFE_HTML,
        css: [
          'h1 {',
          '  color: #b5651d;',
          '}',
          '',
          '.tagline {',
          '  color: rgb(85, 107, 47);',
          '}',
          '',
          'h2 {',
          '  color: teal;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-quiz-colors',
      type: 'quiz',
      title: 'Check-in: text and colour',
      required: true,
      questions: [
        {
          q: 'Which property sets the colour of the text itself?',
          options: ['`background-color`', '`font-color`', '`color`', '`text-color`'],
          answerIndex: 2,
          explanation:
            '`color` means the text. `background-color` is the colour behind it, and the other two do not exist — which is an easy half-hour to lose, because a property that does not exist is simply ignored with no error.',
        },
        {
          q: 'What colour is `#ffffff`?',
          options: ['Black', 'White', 'Red', 'There is no such colour'],
          answerIndex: 1,
          explanation:
            'White. Each pair is a channel — red, green, blue — and `ff` is the maximum, so all three channels full on is white. All three at `00` is black. There is a shorthand for this one: `#fff`.',
        },
        {
          q: 'Why does `font-family: Georgia, serif;` name two fonts?',
          options: [
            'The browser blends the two.',
            'The second is used if the first is not available.',
            'The first is for headings, the second for body text.',
            'Two names are required by CSS.',
          ],
          answerIndex: 1,
          explanation:
            'It is a fallback list, read left to right. A computer without Georgia gets whatever serif font it does have, which is why the last name should always be a generic family — `serif`, `sans-serif` or `monospace` — so the list can never run out.',
        },
        {
          q: 'You write `h1, h2 { font-family: Georgia, serif; }`. What font do the paragraphs use?',
          options: [
            'Georgia, because the rule is at the top of the file.',
            'The browser default, because no rule selected them.',
            'Serif, because that was the fallback.',
            'None — they have no font until you give them one.',
          ],
          answerIndex: 1,
          explanation:
            'The rule names `h1` and `h2`, so that is all it reaches. The paragraphs keep the browser\'s default. If you want them included, add `p` to the group — this module always names the elements it styles.',
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-units',
      type: 'content',
      title: 'Units: px, rem and %',
      blocks: [
        {
          type: 'text',
          md: [
            'Every size you have written has been in `px`. There are two other units worth',
            'knowing now, and the difference between them is not decoration — it decides',
            'whether your page still works for somebody who needs bigger text.',
            '',
            '**`px` — pixels. A fixed size.**',
            '',
            '```css',
            'h1 { font-size: 40px; }',
            '```',
            '',
            '`40px` is 40px. It does not move, ever. That is the appeal and it is also the',
            'problem: a reader who has turned their browser\'s text size up gets exactly',
            'nothing, because you pinned it.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`rem` — a multiple of the page\'s base text size.**',
            '',
            '```css',
            'h1 { font-size: 2.5rem; }',
            '```',
            '',
            '`1rem` is whatever the base size is, and in every browser that starts at',
            '**16px**. So `2.5rem` works out at 40px on a normal setup — identical to the px',
            'version above, until the reader changes their text size, at which point the rem',
            'version follows them and the px version does not.',
            '',
            'The arithmetic you will do constantly:',
            '',
            '| rem | px (at the 16px default) |',
            '| --- | --- |',
            '| `0.875rem` | 14px |',
            '| `1rem` | 16px |',
            '| `1.5rem` | 24px |',
            '| `2rem` | 32px |',
            '| `2.5rem` | 40px |',
            '',
            '**Use rem for font sizes.** It costs you one division and it is the single',
            'easiest accessibility win in CSS.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`%` — a percentage of something else.**',
            '',
            '```css',
            '.tagline { font-size: 125%; }',
            '```',
            '',
            'Of *what* depends on the property, which is what makes `%` the fiddliest of the',
            'three. For `font-size` it is a percentage of the size the surrounding text is',
            'using — so `125%` of a 16px page is 20px.',
            '',
            'Percentages come into their own on widths, where "half of whatever space you',
            'have" is exactly what you want and no fixed number can say it. That is Section 4',
            'and Section 6. For now, recognise the unit and know that it always means "of',
            'something else".',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same three sizes, three ways',
          tabs: ['html', 'css'],
          files: {
            html: CAFE_HTML,
            css: [
              '/* 40px, pinned. */',
              'h1 {',
              '  font-size: 40px;',
              '}',
              '',
              '/* 1.5 x 16px = 24px, and it follows the reader. */',
              'h2 {',
              '  font-size: 1.5rem;',
              '}',
              '',
              '/* 125% of the 16px around it = 20px. */',
              '.tagline {',
              '  font-size: 125%;',
              '}',
            ].join('\n'),
          },
          caption:
            'Three units, three sizes that all land on round numbers. Change the h1 to 2.5rem and press Run: nothing moves, because 2.5 times 16 is 40. The difference between them only shows up when the base size changes, which is precisely the point.',
        },
        {
          type: 'tip',
          md: [
            'Do not write a unit on zero — `margin: 0` is fine and conventional. Do write one',
            'everywhere else: `font-size: 20` with no unit is not a size, so the declaration',
            'is thrown away, and as usual nothing tells you.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-units-task',
      type: 'task',
      title: 'Size it in rem',
      required: true,
      prompt: [
        'Three sizes. The unit is part of the question, so the checks look at what you',
        'wrote as well as at the page.',
        '',
        '1. Give the `h1` a `font-size` of **2.5rem**',
        '2. Give the `h2` a `font-size` of **1.5rem**',
        '3. Give the `.tagline` a `font-size` of **125%**',
        '',
        'The base size is 16px, so those work out at 40px, 24px and 20px. Writing those',
        'px values instead will look identical and will not pass — the unit is the point.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CAFE_HTML,
        css: '/* Two rem sizes and one percentage. 1rem is 16px. */\n',
      },
      checks: [
        {
          type: 'style',
          selector: 'h1',
          prop: 'font-size',
          approx: 40,
          tolerance: 0.5,
          message:
            'The h1 should work out at 40px. 2.5rem is 2.5 lots of 16px, which is 40 — so the declaration is `font-size: 2.5rem;`.',
        },
        {
          // A computed font-size is always px, whatever was typed, so the unit
          // only survives in the source. This is what stops `40px` passing.
          type: 'cssRule',
          selector: 'h1',
          prop: 'font-size',
          value: 'rem',
          message:
            'The h1 is the right size, but it is pinned in px. Write it in rem instead — 2.5rem — so it follows a reader who turns their text size up.',
        },
        {
          type: 'style',
          selector: 'h2',
          prop: 'font-size',
          approx: 24,
          tolerance: 0.5,
          message: 'The h2 should work out at 24px, which is 1.5rem.',
        },
        {
          type: 'cssRule',
          selector: 'h2',
          prop: 'font-size',
          value: 'rem',
          message: 'The h2 is the right size but written in px. This one wants 1.5rem.',
        },
        {
          type: 'style',
          selector: '.tagline',
          prop: 'font-size',
          approx: 20,
          tolerance: 0.5,
          message:
            'The tagline should work out at 20px. 125% of the surrounding 16px is 20 — so the declaration is `font-size: 125%;`.',
        },
        {
          type: 'cssRule',
          selector: '.tagline',
          prop: 'font-size',
          value: '%',
          message: 'The tagline is the right size but not written as a percentage. This one wants 125%.',
        },
        {
          // Guards the grouped-selector shortcut: `h1, p { font-size: 2.5rem }`
          // would satisfy two checks and blow the body text up to 40px.
          type: 'style',
          selector: '#hours',
          prop: 'font-size',
          not: '40px',
          message:
            'The #hours paragraph is 40px too, so your h1 rule is catching more than the h1. Each of these three sizes belongs to one selector.',
        },
      ],
      hint: [
        'Divide by 16 to get from px to rem:',
        '',
        '```css',
        'h1 {',
        '  font-size: 2.5rem; /* 40 / 16 */',
        '}',
        '',
        'h2 {',
        '  font-size: 1.5rem; /* 24 / 16 */',
        '}',
        '',
        '.tagline {',
        '  font-size: 125%;   /* 20 is 125% of 16 */',
        '}',
        '```',
        '',
        'If a check says the size is right but the unit is wrong, you have written the px',
        'value. The page looks the same either way — that is exactly why these checks read',
        'your stylesheet instead of measuring the heading.',
      ].join('\n'),
      solution: {
        html: CAFE_HTML,
        css: [
          'h1 {',
          '  font-size: 2.5rem;',
          '}',
          '',
          'h2 {',
          '  font-size: 1.5rem;',
          '}',
          '',
          '.tagline {',
          '  font-size: 125%;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-readable-text',
      type: 'content',
      title: 'Making text readable: line-height and text-align',
      blocks: [
        {
          type: 'text',
          md: [
            'Two more text properties. Neither one changes the letters — they change the',
            'space the letters sit in, and between them they do more for how a page *feels*',
            'than any font choice.',
            '',
            '**`line-height` — the gap between lines of a paragraph.**',
            '',
            '```css',
            'p {',
            '  line-height: 1.6;',
            '}',
            '```',
            '',
            'That bare `1.6` is not a mistake and not a missing unit. On this one property a',
            'plain number means "1.6 times this element\'s own font size", which is what you',
            'almost always want: change the font size later and the spacing follows.',
            '',
            'The browser default is about `1.2`, which is tight for anything longer than a',
            'heading. **Somewhere between 1.4 and 1.7 for body text** is the whole rule, and',
            'the difference it makes to a long paragraph is startling.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`text-align` — where the text sits across its line.**',
            '',
            '```css',
            'h1 {',
            '  text-align: center;',
            '}',
            '```',
            '',
            'The values you need are `left` (the default), `center` and `right`.',
            '',
            'Two things to know. It aligns the *text inside* an element — it does not move',
            'the element itself, which is a different job and is Section 4. And `center` is',
            'for short things: headings, a tagline, a caption. A centred paragraph of five',
            'lines is genuinely harder to read, because every line starts in a different',
            'place and your eye has to go looking for it.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'Loose lines, centred heading',
          tabs: ['html', 'css'],
          files: {
            html: CAFE_HTML,
            css: [
              'h1, .tagline {',
              '  text-align: center;',
              '}',
              '',
              '/* 1.6 x this element\'s own font size. */',
              'p {',
              '  line-height: 1.6;',
              '}',
            ].join('\n'),
          },
          caption:
            'Compare the paragraphs with the ones on any earlier page in this section and the extra breathing room is obvious. Try line-height: 1 and then 2.5 to see both ends of it, and try adding text-align: center to the p rule to see why centring body text is a bad habit.',
        },
      ],
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-readability-task',
      type: 'task',
      title: 'Make it readable',
      required: true,
      prompt: [
        'Two jobs, and the second one has a trap in it.',
        '',
        '1. Centre the `h1` and the `.tagline` — one grouped rule',
        '2. Give **every** paragraph a `line-height` of **1.6**',
        '',
        'The body paragraphs must stay left-aligned. Centring them as well is the',
        'mistake this task is checking for.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CAFE_HTML,
        css: '/* One rule centres two things. The other loosens every paragraph. */\n',
      },
      checks: [
        {
          type: 'style',
          selector: 'h1',
          prop: 'text-align',
          value: 'center',
          message: 'The h1 should be centred — `text-align: center;`.',
        },
        {
          type: 'style',
          selector: '.tagline',
          prop: 'text-align',
          value: 'center',
          message:
            'The tagline should be centred too. Group the two selectors in one rule: `h1, .tagline { ... }`.',
        },
        {
          // The trap, named in the prompt: centring `p` catches the tagline and
          // satisfies the check above without being the rule that was asked for.
          type: 'style',
          selector: '#hours',
          prop: 'text-align',
          not: 'center',
          message:
            'The body paragraphs are centred as well, so you have centred `p` rather than `.tagline`. Only the tagline paragraph should move — long centred text is harder to read, which is why this one is checked.',
        },
        {
          type: 'style',
          selector: 'p',
          prop: 'line-height',
          approx: 25.6,
          tolerance: 1.5,
          every: true,
          message:
            'Every paragraph should have a line-height of 1.6, which at 16px works out at about 25.6px. Write the 1.6 with no unit — on this property a bare number means "times the font size".',
        },
      ],
      hint: [
        'The grouped rule names both things that move, and nothing else:',
        '',
        '```css',
        'h1, .tagline {',
        '  text-align: center;',
        '}',
        '',
        'p {',
        '  line-height: 1.6;',
        '}',
        '```',
        '',
        'Note the asymmetry, because it is the point of the task: the line-height rule',
        '*should* be `p`, because every paragraph wants it. The centring rule should not,',
        'because only one paragraph wants it.',
      ].join('\n'),
      solution: {
        html: CAFE_HTML,
        css: [
          'h1, .tagline {',
          '  text-align: center;',
          '}',
          '',
          'p {',
          '  line-height: 1.6;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-backgrounds',
      type: 'content',
      title: 'Backgrounds',
      blocks: [
        {
          type: 'text',
          md: [
            'Every element has a background, and by default it is transparent — which is why',
            'pages look white: you are seeing straight through everything to the `body`.',
            '',
            '**`background-color`** fills it in. It takes exactly the same colour values as',
            '`color` does, in all three formats.',
            '',
            '```css',
            'body {',
            '  background-color: #fff8e7;',
            '}',
            '',
            '#hero {',
            '  background-color: #b5651d;',
            '}',
            '```',
            '',
            'A background on the `body` tints the whole page. A background on anything else',
            'fills that element\'s own box — and a `<div>` is as wide as the page, which is',
            'what makes it useful for a banner.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            'A dark background makes the text on top of it your problem. Dark brown behind',
            'near-black text is unreadable, and nothing will warn you — so whenever you set a',
            'dark `background-color`, set a light `color` on the text in the same breath.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**`background-image`** puts a picture behind the content instead of a flat',
            'colour. On a real site you point it at a file:',
            '',
            '```css',
            '#hero {',
            '  background-image: url("beans.jpg");',
            '}',
            '```',
            '',
            '`url(...)` is a function, and it takes the path to the image exactly the way an',
            '`<img>` tag\'s `src` does.',
            '',
            'The same property also accepts a **gradient**, which is a picture the browser',
            'draws for you out of two or more colours:',
            '',
            '```css',
            '#hero {',
            '  background-image: linear-gradient(to right, #b5651d, #7a3e10);',
            '}',
            '```',
            '',
            'Read it as: a straight fade, running to the right, from the first colour to the',
            'second. Swap `to right` for `to bottom` and it fades downwards instead.',
          ].join('\n'),
        },
        {
          type: 'tip',
          md: [
            'This editor has no image files in it — there is nowhere for `url("beans.jpg")`',
            'to point — so the examples and the task below use gradients. That is not a',
            'workaround: a gradient is a real `background-image` value, and the property',
            'behaves identically either way. When you build a page with real files on your',
            'own machine, `url(...)` is the half you want.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A tinted page and a gradient banner',
          tabs: ['html', 'css'],
          files: {
            html: CAFE_HTML,
            css: [
              '/* Tints the whole page. */',
              'body {',
              '  background-color: #fff8e7;',
              '}',
              '',
              '/* Fills just the hero div. */',
              '#hero {',
              '  background-image: linear-gradient(to right, #b5651d, #7a3e10);',
              '}',
              '',
              '/* Light text, because the banner behind it is dark. */',
              '#hero h1, #hero .tagline {',
              '  color: #ffffff;',
              '}',
            ].join('\n'),
          },
          caption:
            'The banner runs the full width of the page because a div does, and it is only as tall as the two lines inside it because nothing has pushed its edges out yet. That is the box model, which is the next section. Try to right now and to bottom in the gradient, and try deleting the white rule to see how quickly a dark banner becomes unreadable.',
        },
      ],
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-backgrounds-task',
      type: 'task',
      title: 'Build the banner',
      required: true,
      prompt: [
        'Three rules, using everything in this section.',
        '',
        '1. Give the `body` a `background-color` of **#fff8e7**',
        '2. Give `#hero` a `background-image` of',
        '   `linear-gradient(to right, #b5651d, #7a3e10)`',
        '3. Make the `h1` **and** the `.tagline` **white** (`#ffffff`) — they are sitting',
        '   on a dark banner now, so they have to be',
        '',
        'The page tint goes on the `body` and nothing else. Painting every element with',
        'it would hide the banner you just built.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: {
        html: CAFE_HTML,
        css: '/* A page tint, a gradient banner, and light text to sit on it. */\n',
      },
      checks: [
        {
          type: 'style',
          selector: 'body',
          prop: 'background-color',
          value: '#fff8e7',
          message:
            'The page is not tinted yet. Write a `body` rule with `background-color: #fff8e7;` in it.',
        },
        {
          // `not: 'none'` is the honest question here. An exact match on the
          // computed gradient string would break on `90deg` instead of
          // `to right`, which is the same picture.
          type: 'style',
          selector: '#hero',
          prop: 'background-image',
          not: 'none',
          message:
            'The hero div still has no background image. The property is `background-image`, and its value here is a `linear-gradient(...)`.',
        },
        {
          type: 'cssRule',
          selector: '#hero',
          prop: 'background-image',
          value: 'linear-gradient',
          message:
            'The hero has a background, but not a gradient one. Its value should be `linear-gradient(to right, #b5651d, #7a3e10)`.',
        },
        {
          type: 'style',
          selector: 'h1',
          prop: 'color',
          value: '#ffffff',
          message: 'The h1 should be white, so it can be read against the dark banner.',
        },
        {
          type: 'style',
          selector: '.tagline',
          prop: 'color',
          value: '#ffffff',
          message:
            'The tagline should be white too — group it with the h1, or select both of them inside `#hero`.',
        },
        {
          // Guards the lazy route to check #1: a rule on `*`, or on every
          // element by name, tints the body and paints over the gradient.
          type: 'style',
          selector: '#hero',
          prop: 'background-color',
          not: '#fff8e7',
          message:
            'The hero has the page tint painted on top of it, so your background-color rule is reaching further than the body. Only `body` should get #fff8e7 — the hero gets the gradient instead.',
        },
        {
          // ...and the same route the other way: white text everywhere makes
          // the body paragraphs invisible on the cream page.
          type: 'style',
          selector: '#hours',
          prop: 'color',
          not: '#ffffff',
          message:
            'The #hours paragraph went white as well, which makes it invisible against the cream background. Only the two lines on the dark banner should be white.',
        },
      ],
      hint: [
        'Three rules, and the third one is grouped:',
        '',
        '```css',
        'body {',
        '  background-color: #fff8e7;',
        '}',
        '',
        '#hero {',
        '  background-image: linear-gradient(to right, #b5651d, #7a3e10);',
        '}',
        '',
        'h1, .tagline {',
        '  color: #ffffff;',
        '}',
        '```',
        '',
        'Watch which selector gets which background. `background-color` on the body tints',
        'the page; `background-image` on `#hero` fills the banner. Put the tint on',
        'something broader than `body` and it covers the gradient up.',
      ].join('\n'),
      solution: {
        html: CAFE_HTML,
        css: [
          'body {',
          '  background-color: #fff8e7;',
          '}',
          '',
          '#hero {',
          '  background-image: linear-gradient(to right, #b5651d, #7a3e10);',
          '}',
          '',
          'h1, .tagline {',
          '  color: #ffffff;',
          '}',
        ].join('\n'),
      },
    },

    // ---------------------------------------------------------------- 12
    {
      id: 'p12-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: text, colour and backgrounds',
      required: true,
      questions: [
        {
          q: 'The page base size is 16px. What does `font-size: 1.5rem` work out at?',
          options: ['1.5px', '15px', '24px', '16.5px'],
          answerIndex: 2,
          explanation:
            '1.5 lots of 16px is 24px. `rem` is always a multiple of the page\'s base size, which is why it follows a reader who has turned their text up while a `24px` would not.',
        },
        {
          q: 'Why is `line-height: 1.6` written with no unit?',
          options: [
            'It is a mistake, and the declaration is ignored.',
            'A bare number means 1.6 times this element\'s own font size.',
            'It means 1.6 pixels.',
            'line-height is the one property that forbids units.',
          ],
          answerIndex: 1,
          explanation:
            'A plain number is a multiplier, and on this property that is almost always what you want — change the font size later and the spacing comes with it. Units are allowed (`line-height: 25px` works), they are just the less useful choice.',
        },
        {
          q: 'Which rule gives the whole page a cream tint?',
          options: [
            '`body { color: #fff8e7; }`',
            '`body { background-color: #fff8e7; }`',
            '`#hero { background-color: #fff8e7; }`',
            '`p { background-color: #fff8e7; }`',
          ],
          answerIndex: 1,
          explanation:
            '`background-color` on the `body`. The first option would colour the page\'s text cream instead, the third fills only the hero div, and the fourth puts a cream rectangle behind each paragraph and nowhere else.',
        },
        {
          q: 'You write `h1 { text-align: center; }` and the heading does not move. What is a likely cause, from what you have seen in this module?',
          options: [
            '`text-align` only works on paragraphs.',
            'A more specific rule elsewhere is also setting `text-align`.',
            'Headings cannot be centred.',
            'You need to centre the `body` first.',
          ],
          answerIndex: 1,
          explanation:
            'Your rule is probably losing — the lesson of Section 2. An id or a more specific selector setting the same property beats a tag name from anywhere in the file. Worth checking before you doubt the property.',
        },
        {
          q: 'On a real site, what does `background-image: url("beans.jpg")` need?',
          options: [
            'Nothing — the browser finds the image by name.',
            'An image file the path actually points to.',
            'An `<img>` tag for the same file.',
            'A gradient as a fallback.',
          ],
          answerIndex: 1,
          explanation:
            'A real file at that path, exactly as an `<img src="...">` needs one. This editor has no files, which is why the examples here use `linear-gradient` instead — a background image the browser draws itself.',
        },
      ],
    },
  ],
};

export default section;
