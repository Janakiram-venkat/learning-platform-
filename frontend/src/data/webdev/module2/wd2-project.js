// Module 2 — the Mini Project.
//
// The student's own Module 1 page, styled in five milestones, plus a final
// rubric. Module 1 built this page; this project makes it look like something
// you would show someone.
//
// Authoring notes for whoever edits this next:
//
//  - It is NOT a section, for the same reason the challenge is not: a section
//    counts as a lesson everywhere in the app (sidebar, course progress,
//    `completedLessons`), and this is a project, recorded against `module102`
//    in `completedProjects`. See lib/webdev/project.js.
//  - Shape is otherwise exactly a section's, so `checkSection` validates it and
//    the engine's TaskPage renders its pages. ProjectPager adds the two rules a
//    section does not have: milestone N opens when N-1 passes, and every page
//    shares ONE draft key. All of that is Module 1's project unchanged.
//
//  - WHOSE PAGE IS IT? Both, depending on the student. `continuesFrom` names
//    the project whose finished page this one starts from, and
//    WebDevProjectPage swaps that snapshot in over every milestone's
//    `starter.html` before the pager ever sees it (loadFinishedPageById +
//    withStartingPage). A student who finished Module 1's project styles THEIR
//    page; anyone else — a new device, a reset, someone who skipped ahead —
//    gets REFERENCE_PAGE below. The two have to grade identically, which is the
//    single most important constraint in this file:
//
//      EVERY CHECK HERE GRADES ONLY WHAT MODULE 1'S RUBRIC GUARANTEES.
//
//    That rubric guarantees TAGS AND STRUCTURE and nothing else: a <title>,
//    exactly one <h1>, five or more <h2>, three or more <p>, an <img> with real
//    alt text, an <a> with an href and text, a <ul> and an <ol> of three items
//    each, a <table> with a <thead> of two <th> plus three data rows of <td>,
//    and a <form> with three labelled fields (two <input>, one <textarea>) and
//    a <button>. So:
//      * No check may name a class or an id the student did not add here.
//        Module 1 never taught the class attribute, and the only ids on that
//        page are the form field ones — whose VALUES the student chose, so
//        "#name" is not a thing this file may select.
//      * No check may compare exact text. The words on that page are theirs.
//      * REFERENCE_PAGE must satisfy every one of those guarantees itself.
//        project.test.mjs proves it by grading it against Module 1's own rubric.
//
//  - WHERE THE HOOKS COME FROM. A tag-only page cannot express "the intro
//    paragraph" or "the nav", so two milestones ask the student to add the hook
//    they need, which is Module 2 Section 2's lesson put to work:
//      milestone 1 -> class="lead" on their intro paragraph
//      milestone 4 -> <div id="site-nav"> with three <a> links in it
//    Everything else is styled by tag or by a grouped selector. The navbar is a
//    div and some links because Module 1 taught no <nav> — same as the lessons.
//
//  - GUARDING A TAG-ONLY PAGE. The usual `not` check names an element that must
//    NOT change, and here there often is no such element by name. The trick
//    used throughout: a `not` check on a bare TAG, with no `every`. That passes
//    when at least one of them still differs, which is exactly "you did not
//    paint all of them" — see the `a` guard on milestone 4.
//
//  - CUMULATIVE SOLUTIONS. Milestone N's solution is the whole page as it
//    stands at the end of milestone N, because that is what the student's own
//    editor holds by then. They are assembled from the CSS_* parts below so the
//    six of them cannot drift apart. A solution is read in a read-only editor,
//    never pasted over the student's work, so a student on their own page sees
//    this CSS over the sample page — milestone 1's prompt says so.
//
//  - NO `style` CHECK ON `display`, anywhere. The sandbox resolves an authored
//    value through an absolutely positioned probe, and absolute positioning
//    blockifies display, so `flex` and `inline-block` both resolve to `block`.
//    `cssRule` asks what was written; `layout` with `rel`/`box` asks whether it
//    worked. A test enforces this.
//  - NO INHERITANCE. Nothing is set on `body` and read off a child, because no
//    section taught inheritance. `body` gets only what is painted on body
//    itself: its own background, margin and padding. Where several elements
//    want one declaration, a grouped selector does it.
//  - NO background-image: url(...). A srcDoc frame has no base URL and the
//    sample images are wired to <img srcset>, never to CSS. Milestone 2's
//    banner is a gradient, as every runnable example in Section 3 is.
//  - MARGIN COLLAPSING IS NOT GRADED. Milestone 3 reads `margin-top` as a
//    computed value, which is honest; no check anywhere measures the gap
//    between two boxes, which is the thing no checker can see.
//  - THE THREE SPACING NUMBERS ARE DELIBERATELY DIFFERENT (24px on the body,
//    10px/14px on the cells, 8px in the fields). One `* { padding: … }` rule
//    cannot satisfy two of them, which is what makes the shortcut fail.
//  - GRADING WIDTH. Every `style` and `layout` check is measured at 1100px (see
//    DEFAULT_GRADING_WIDTH in lib/webdev/sandbox.js), not at the width of the
//    visible preview. Only milestone 5 and the rubric name a second width with
//    `at: 375`, and milestone 5's prompt states both.
//  - Check messages are PLAIN TEXT. TaskPage drops `message` into a <span>;
//    only `prompt` and `hint` go through the Markdown block, so a backtick in a
//    message shows up literally.

// ---------------------------------------------------------------------------
// The fallback page
//
// Shipped for anyone without a Module 1 snapshot. It satisfies every item of
// Module 1's project rubric — asserted in project.test.mjs by grading it
// against that rubric's own checks — so the milestones below cannot tell it
// apart from a real student's page.
//
// A different person from Module 1's reference page on purpose: a student who
// never did Module 1 should not be handed a page claiming to be about someone
// they have already read about.
// ---------------------------------------------------------------------------

const REFERENCE_PAGE = [
  '<!DOCTYPE html>',
  '<html lang="en">',
  '  <head>',
  '    <title>Dev Mehta</title>',
  '  </head>',
  '  <body>',
  '    <h1>Dev Mehta</h1>',
  '',
  '    <p>I build small things for the web and take photographs of hills. This is',
  '      the page I wrote in Module 1.</p>',
  '',
  '    <h2>About me</h2>',
  '',
  '    <p>I started out making posters for the school play, which turned into making',
  '      the website for it, which turned into this.</p>',
  '',
  '    <p>When I am not at a keyboard I am usually walking somewhere steep, or',
  '      failing to keep a sourdough starter alive.</p>',
  '',
  '    <img src="mountain.jpg" alt="The ridge walk above our town, early on a clear morning">',
  '',
  '    <p>I keep notes on everything I build at',
  '      <a href="https://example.com/dev">my notes page</a>.</p>',
  '',
  '    <h2>Things I am into</h2>',
  '',
  '    <ul>',
  '      <li>Film photography</li>',
  '      <li>Long walks</li>',
  '      <li>Making bread, badly</li>',
  '    </ul>',
  '',
  '    <h2>Goals for this year</h2>',
  '',
  '    <ol>',
  '      <li>Finish this web development course</li>',
  '      <li>Build a site for the camera club</li>',
  '      <li>Walk every ridge on the map</li>',
  '    </ol>',
  '',
  '    <h2>My skills</h2>',
  '',
  '    <table>',
  '      <thead>',
  '        <tr>',
  '          <th>Skill</th>',
  '          <th>How long</th>',
  '          <th>How it is going</th>',
  '        </tr>',
  '      </thead>',
  '      <tr>',
  '        <td>HTML</td>',
  '        <td>4 weeks</td>',
  '        <td>Getting there</td>',
  '      </tr>',
  '      <tr>',
  '        <td>Photography</td>',
  '        <td>3 years</td>',
  '        <td>Confident</td>',
  '      </tr>',
  '      <tr>',
  '        <td>Bread</td>',
  '        <td>8 months</td>',
  '        <td>Mixed results</td>',
  '      </tr>',
  '    </table>',
  '',
  '    <h2>Get in touch</h2>',
  '',
  '    <form>',
  '      <p>',
  '        <label for="name">Your name</label>',
  '        <input type="text" id="name">',
  '      </p>',
  '',
  '      <p>',
  '        <label for="email">Your email address</label>',
  '        <input type="email" id="email">',
  '      </p>',
  '',
  '      <p>',
  '        <label for="message">Your message</label>',
  '        <textarea id="message" rows="4"></textarea>',
  '      </p>',
  '',
  '      <button type="submit">Send it</button>',
  '    </form>',
  '  </body>',
  '</html>',
].join('\n');

/** The same page with milestone 1's hook added: a class on the intro paragraph. */
const PAGE_WITH_LEAD = REFERENCE_PAGE.replace(
  '    <p>I build small things for the web and take photographs of hills. This is',
  '    <p class="lead">I build small things for the web and take photographs of hills. This is',
);

/** ...and with milestone 4's hook: the nav bar, built from a div and some links. */
const PAGE_WITH_NAV = PAGE_WITH_LEAD.replace(
  '    <h1>Dev Mehta</h1>\n',
  [
    '    <h1>Dev Mehta</h1>',
    '',
    '    <div id="site-nav">',
    '      <a href="#about">About</a>',
    '      <a href="#skills">Skills</a>',
    '      <a href="#contact">Get in touch</a>',
    '    </div>',
    '',
  ].join('\n'),
);

// ---------------------------------------------------------------------------
// The stylesheet, part by part. The solutions below are these, joined.
// ---------------------------------------------------------------------------

const STARTER_CSS = [
  '/* Your stylesheet. It starts empty, and grows over the five milestones —',
  '   everything you write here stays as you move from one to the next. */',
  '',
].join('\n');

const CSS_TYPE = [
  '/* --- 1. Typography ------------------------------------------------ */',
  '',
  '/* One grouped rule, because both headings want the same face. */',
  'h1, h2 {',
  '  font-family: sans-serif;',
  '}',
  '',
  'h1 {',
  '  font-size: 2.5rem;',
  '}',
  '',
  'p {',
  '  line-height: 1.6;',
  '}',
  '',
  '/* The one paragraph that introduces the page, so it reads as the opener. */',
  '.lead {',
  '  font-size: 1.25rem;',
  '}',
].join('\n');

const CSS_COLOR = [
  '/* --- 2. Colour and backgrounds ------------------------------------ */',
  '',
  'body {',
  '  background-color: #fdf6ec;',
  '}',
  '',
  '/* A gradient band behind the name. No image file: a srcDoc preview has',
  '   nowhere to load one from, and a gradient needs no file at all. */',
  'h1 {',
  '  background-image: linear-gradient(to right, #1f4d5a, #2e7d8a);',
  '  color: #ffffff;',
  '}',
  '',
  '/* The table header, so the columns read as headings. */',
  'th {',
  '  background-color: #1f4d5a;',
  '  color: #ffffff;',
  '}',
  '',
  'a {',
  '  color: #1f4d5a;',
  '}',
].join('\n');

const CSS_SPACING = [
  '/* --- 3. Spacing --------------------------------------------------- */',
  '',
  '/* The page itself: no browser margin, our own padding instead. */',
  'body {',
  '  margin: 0;',
  '  padding: 24px;',
  '}',
  '',
  '/* Both kinds of cell want the same box, so one grouped rule does it. */',
  'th, td {',
  '  padding: 10px 14px;',
  '  border: 1px solid #d9cdb8;',
  '}',
  '',
  'input, textarea {',
  '  padding: 8px;',
  '}',
].join('\n');

const CSS_NAV = [
  '/* --- 4. The nav bar ----------------------------------------------- */',
  '',
  '#site-nav {',
  '  display: flex;',
  '  gap: 16px;',
  '  padding: 12px;',
  '  background-color: #1f4d5a;',
  '}',
  '',
  '/* The links are the flex items. flex-grow makes them share the bar. */',
  '#site-nav a {',
  '  flex-grow: 1;',
  '  color: #ffffff;',
  '  text-decoration: none;',
  '}',
].join('\n');

const CSS_MOBILE = [
  '/* --- 5. On a phone ------------------------------------------------ */',
  '',
  '/* A picture must never be wider than the space it is in. */',
  'img {',
  '  max-width: 100%;',
  '}',
  '',
  '@media (max-width: 600px) {',
  '  /* One column of links instead of a row, and less of the page given',
  '     over to margins. */',
  '  #site-nav {',
  '    flex-direction: column;',
  '  }',
  '',
  '  body {',
  '    padding: 12px;',
  '  }',
  '}',
].join('\n');

/** The stylesheet as it stands at the end of milestone N. */
const sheet = (...parts) => `${parts.join('\n\n')}\n`;

const CSS_1 = sheet(CSS_TYPE);
const CSS_2 = sheet(CSS_TYPE, CSS_COLOR);
const CSS_3 = sheet(CSS_TYPE, CSS_COLOR, CSS_SPACING);
const CSS_4 = sheet(CSS_TYPE, CSS_COLOR, CSS_SPACING, CSS_NAV);
const CSS_5 = sheet(CSS_TYPE, CSS_COLOR, CSS_SPACING, CSS_NAV, CSS_MOBILE);

/** The starter every milestone shows: the student's page, and an empty sheet. */
const STARTER = { html: REFERENCE_PAGE, css: STARTER_CSS };

// ---------------------------------------------------------------------------
// The project
// ---------------------------------------------------------------------------

/**
 * The Module 2 Mini Project.
 *
 * Same shape as a lesson section (id / title / pages), so `checkSection`
 * validates it and TaskPage renders its pages. The last page carries
 * `role: 'rubric'`, which tells ProjectPager it is the final checklist rather
 * than a sixth milestone. `continuesFrom` tells WebDevProjectPage whose
 * finished page to start from — see the note at the top of this file.
 */
const wd2Project = {
  id: 'wd2-project',
  title: 'Style your profile page',
  continuesFrom: 'wd1-project',
  // Shown on the rubric page once the whole project passes. Authored here
  // rather than inside ProjectPager: the page Module 1 built and this project
  // styled is the end of that line, so the sentence must not promise a module
  // that picks it up next.
  completeNote:
    'Your page is styled now, and it is saved. Keep editing if you like: the checklist '
    + 're-runs every time you press Run.',
  pages: [
    // --- Milestone 1 ---------------------------------------------------------
    {
      id: 'm1-typography',
      type: 'task',
      required: true,
      title: 'Milestone 1 — Typography',
      prompt: [
        'This is your page from Module 1. Over five milestones you are going to give it',
        'a stylesheet — type, colour, spacing, a nav bar and a phone layout — and every',
        'rule you write stays in the editor from one milestone to the next.',
        '',
        'Open the **style.css** tab. It is empty. Start with the words:',
        '',
        '1. In **one grouped rule**, give `h1` and `h2` a `font-family` of `sans-serif`',
        '2. Give `h1` a `font-size` of **2.5rem**',
        '3. Give `p` a `line-height` of **1.6**',
        '4. Find the paragraph that introduces the page — the one just under your `h1` —',
        '   and add `class="lead"` to it in the **index.html** tab. Then give `.lead` a',
        '   `font-size` of **1.25rem**',
        '',
        'Exactly **one** paragraph gets the class, and only that one gets the bigger',
        'size. If every paragraph grows, your selector is `p` where it should be `.lead`.',
        '',
        'Two things to know before you start. The **↺ Reset** button above the editor',
        'empties this project back to the starting page, and because the whole project is',
        'one document that throws away work from every milestone. And if you press',
        '"Show me the solution", it shows this CSS over a sample page rather than over',
        'yours — read it, do not copy it.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [
        {
          type: 'style',
          selector: 'h1',
          prop: 'font-family',
          value: 'sans-serif',
          message:
            'The h1 is not sans-serif yet. Write one rule whose selector is h1, h2 — the comma is what makes it apply to both.',
        },
        {
          type: 'style',
          selector: 'h2',
          prop: 'font-family',
          value: 'sans-serif',
          every: true,
          message:
            'Every h2 should be sans-serif too, from the same grouped rule. If only some of them changed, there is a second rule further down setting one of them back.',
        },
        {
          type: 'style',
          selector: 'h1',
          prop: 'font-size',
          approx: 40,
          message:
            'The h1 should be 2.5rem, which is 40px at the default root size. Write it in rem rather than px.',
        },
        {
          // A unitless ratio only survives in the source, so it is read there…
          type: 'cssRule',
          selector: 'p',
          prop: 'line-height',
          value: '1.6',
          message:
            'There is no line-height of 1.6 on the p rule. Write it as a plain number with no unit: line-height: 1.6. That means 1.6 times this element own font size, so it stays right whatever the size.',
        },
        {
          // …and then measured, because a rule that was written and overridden
          // is not a rule that applied. An unset line-height computes to
          // "normal", which is not a measurement at all and fails this.
          type: 'style',
          selector: 'p',
          prop: 'line-height',
          min: 24,
          every: true,
          message:
            'The paragraphs are still on the browser default line height. Once 1.6 applies, each line of a paragraph is 1.6 times its font size apart — which is what makes a long paragraph readable.',
        },
        {
          type: 'dom',
          selector: 'p.lead',
          count: 1,
          textNonEmpty: true,
          message:
            'Exactly one paragraph carries class="lead" — the one that introduces the page. The attribute goes in the opening tag: <p class="lead">.',
        },
        {
          type: 'style',
          selector: '.lead',
          prop: 'font-size',
          approx: 20,
          message:
            'The lead paragraph should be 1.25rem, which is 20px. Select it with a dot and the class name: .lead.',
        },
        {
          // The over-broad route: `p { font-size: 1.25rem }` makes every
          // paragraph the lead. Without `every`, this passes as long as ONE
          // paragraph still differs — which is exactly the question.
          type: 'style',
          selector: 'p',
          prop: 'font-size',
          not: '1.25rem',
          message:
            'Every paragraph on the page is now 1.25rem, so your rule is on p rather than on .lead. Only the intro paragraph should be bigger than the rest.',
        },
      ],
      hint: [
        '- A grouped rule is one rule with two selectors and a comma between them:',
        '  `h1, h2 { font-family: sans-serif; }`. Without the comma, `h1 h2` means "an h2',
        '  inside an h1", which your page does not have.',
        '- `line-height: 1.6` takes no unit on purpose, and `class="lead"` goes in the',
        '  HTML tab while `.lead { }` goes in the CSS tab. Both halves are needed before',
        '  anything changes.',
      ].join('\n'),
      solution: { html: PAGE_WITH_LEAD, css: CSS_1 },
    },

    // --- Milestone 2 ---------------------------------------------------------
    {
      id: 'm2-colors',
      type: 'task',
      required: true,
      title: 'Milestone 2 — Colour and backgrounds',
      prompt: [
        'Your stylesheet is still in the editor. Add colour to it, underneath the rules',
        'you already have:',
        '',
        '1. Give `body` a `background-color` of **#fdf6ec**, so the page is not white',
        '2. Give `h1` a `background-image` of',
        '   `linear-gradient(to right, #1f4d5a, #2e7d8a)` and a `color` of **#ffffff**,',
        '   so your name sits on a dark band',
        '3. Give `th` a `background-color` of **#1f4d5a** and a `color` of **#ffffff**,',
        '   so the table header reads as a header',
        '4. Give `a` a `color` of **#1f4d5a**',
        '',
        'The page tint goes on `body` and nowhere else, and the white text goes only on',
        'the two things sitting on dark backgrounds. Paint either one too widely and you',
        'will have white text on a cream page, which is no text at all.',
        '',
        'A gradient rather than a picture, on purpose: this preview has no folder to load',
        'an image file from, so `background-image: url(...)` would quietly do nothing. A',
        'gradient needs no file.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [
        {
          type: 'style',
          selector: 'body',
          prop: 'background-color',
          value: '#fdf6ec',
          message:
            'The page is still white. Write a body rule with background-color: #fdf6ec; in it.',
        },
        {
          // `not: none` rather than an exact match: the computed gradient
          // reports `90deg` where you wrote `to right`, which is the same
          // picture. The cssRule check below is what pins the gradient itself.
          type: 'style',
          selector: 'h1',
          prop: 'background-image',
          not: 'none',
          message:
            'The h1 has no background image yet. The property is background-image, and its value here is a linear-gradient(...).',
        },
        {
          type: 'cssRule',
          selector: 'h1',
          prop: 'background-image',
          value: 'linear-gradient',
          message:
            'The h1 has a background, but not a gradient one. Its value should be linear-gradient(to right, #1f4d5a, #2e7d8a).',
        },
        {
          type: 'style',
          selector: 'h1',
          prop: 'color',
          value: '#ffffff',
          message: 'The h1 should be white, so your name can be read against the dark band.',
        },
        {
          type: 'style',
          selector: 'th',
          prop: 'background-color',
          value: '#1f4d5a',
          every: true,
          message:
            'Every th in the table header should have a background-color of #1f4d5a. One th rule covers all of them.',
        },
        {
          type: 'style',
          selector: 'th',
          prop: 'color',
          value: '#ffffff',
          every: true,
          message: 'The header cells should be white too, against that dark background.',
        },
        {
          type: 'style',
          selector: 'a',
          prop: 'color',
          value: '#1f4d5a',
          message: 'The links should be #1f4d5a rather than the browser default blue.',
        },
        {
          // The over-broad route: white text on everything, or on body, makes
          // the body copy invisible on the cream page.
          type: 'style',
          selector: 'p',
          prop: 'color',
          not: '#ffffff',
          message:
            'Your paragraphs have gone white, which on a cream page means invisible. Only the h1 and the table header sit on something dark, so only those two should be white.',
        },
        {
          // The page tint painted on EVERYTHING rather than on the body. It
          // looks almost identical — every element was transparent, so tinting
          // them all leaves the same picture — which is exactly why it needs a
          // check of its own: nothing else here could tell. A paragraph with
          // the tint as its own background is the tell.
          type: 'style',
          selector: 'p',
          prop: 'background-color',
          not: '#fdf6ec',
          message:
            'Your paragraphs each have the page tint painted on them, so that rule is on something broader than body — a * rule, most likely. It looks the same today and stops looking the same the moment anything sits on top of anything.',
        },
        {
          // ...and the same route for the gradient: a rule on `*`, or on every
          // element by name, paints the band behind everything.
          //
          // `value: 'none'` and NOT `not: 'none'`. This asks "do the paragraphs
          // have no background image", which is the question; `not: 'none'`
          // asks for the opposite and fails every correct answer. Written the
          // wrong way round first, and caught by running the solution.
          type: 'style',
          selector: 'p',
          prop: 'background-image',
          value: 'none',
          message:
            'The gradient is painted behind your paragraphs as well, so that rule is reaching further than the h1. Only the h1 gets the band.',
        },
      ],
      hint: [
        '- Four rules, and two of them want white text: `h1` and `th`. You can group',
        '  those two if you like — `h1, th { color: #ffffff; }` — or set the colour',
        '  inside each rule.',
        '- If the whole page turns dark, check your selector. `body` paints the page;',
        '  `h1` paints only the heading. A gradient on anything broader than the h1',
        '  covers up the tint you just set.',
      ].join('\n'),
      solution: { html: PAGE_WITH_LEAD, css: CSS_2 },
    },

    // --- Milestone 3 ---------------------------------------------------------
    {
      id: 'm3-spacing',
      type: 'task',
      required: true,
      title: 'Milestone 3 — Spacing',
      prompt: [
        'Nothing on the page has any room to breathe yet, and the table is the worst of',
        'it: the cells are touching. Add spacing:',
        '',
        '1. Give `body` a `margin` of **0** and a `padding` of **24px**. The browser puts',
        '   a small margin on the body by default; this replaces it with padding you',
        '   chose, which is inside the background rather than outside it',
        '2. In **one grouped rule**, give `th` and `td` a `padding` of **10px 14px** and a',
        '   `border` of `1px solid #d9cdb8`',
        '3. In **one grouped rule**, give `input` and `textarea` a `padding` of **8px**',
        '',
        'Three different numbers for three different jobs, which is the point: `24px`,',
        '`10px 14px` and `8px` belong to the page, the cells and the fields. A single',
        '`* { padding: … }` rule cannot be all three, and the checks will say so.',
        '',
        '`padding: 10px 14px` is the two-value shorthand from Section 4: 10px top and',
        'bottom, 14px left and right.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [
        {
          type: 'style',
          selector: 'body',
          prop: 'padding-top',
          approx: 24,
          message:
            'The body needs a padding of 24px, which is what holds the whole page away from the edge of the window.',
        },
        {
          type: 'style',
          selector: 'body',
          prop: 'margin-top',
          approx: 0,
          message:
            'The body still has the browser default margin on it. Set margin: 0 so the background colour you set in milestone 2 reaches the edge of the window.',
        },
        {
          type: 'style',
          selector: 'th',
          prop: 'padding-left',
          approx: 14,
          every: true,
          message:
            'Every header cell needs 14px of padding on its left and right: padding: 10px 14px.',
        },
        {
          type: 'style',
          selector: 'td',
          prop: 'padding-left',
          approx: 14,
          every: true,
          message:
            'Every data cell needs the same 14px. One grouped rule with the selector th, td covers both kinds of cell.',
        },
        {
          type: 'style',
          selector: 'td',
          prop: 'padding-top',
          approx: 10,
          every: true,
          message:
            'The top and bottom padding on the cells should be 10px: padding: 10px 14px, in that order.',
        },
        {
          type: 'style',
          selector: 'td',
          prop: 'border-left-width',
          approx: 1,
          every: true,
          message:
            'Every data cell needs a border of 1px solid #d9cdb8, which is what separates one cell from the next.',
        },
        {
          type: 'style',
          selector: 'th',
          prop: 'border-left-width',
          approx: 1,
          every: true,
          message: 'The header cells need that same 1px border.',
        },
        {
          type: 'style',
          selector: 'input',
          prop: 'padding-left',
          approx: 8,
          every: true,
          message:
            'Every input in the form needs 8px of padding, so the text someone types is not against the edge of the box.',
        },
        {
          type: 'style',
          selector: 'textarea',
          prop: 'padding-left',
          approx: 8,
          every: true,
          message:
            'The textarea needs the same 8px. Group it with the inputs: input, textarea { padding: 8px; }.',
        },
        {
          // The shortcut that skips the whole idea: one rule on `*`. The three
          // numbers above already make it impossible to satisfy, and this says
          // so by name.
          type: 'style',
          selector: 'p',
          prop: 'padding-top',
          not: '10px',
          message:
            'Your paragraphs have the cell padding on them, so one rule is padding everything on the page — a * rule, most likely. Give each thing the padding it needs: 24px on the body, 10px and 14px on the cells, 8px in the fields.',
        },
      ],
      hint: [
        '- `margin` is outside the border and `padding` is inside it. That is why the',
        '  body gets `margin: 0` and `padding: 24px` rather than a margin: the cream',
        '  background should reach the window edge, with the words held in from it.',
        '- Both grouped rules use a comma: `th, td { … }` and `input, textarea { … }`.',
        '  Four selectors, two rules — and no rule here has a `*` in it.',
      ].join('\n'),
      solution: { html: PAGE_WITH_LEAD, css: CSS_3 },
    },

    // --- Milestone 4 ---------------------------------------------------------
    {
      id: 'm4-nav',
      type: 'task',
      required: true,
      title: 'Milestone 4 — A nav bar with flexbox',
      prompt: [
        'Your page has sections but no way to jump to them. Build a nav bar, which needs',
        'a little HTML first.',
        '',
        'In the **index.html** tab, just under your `<h1>`, add a div with three links in',
        'it:',
        '',
        '```html',
        '<div id="site-nav">',
        '  <a href="#about">About</a>',
        '  <a href="#skills">Skills</a>',
        '  <a href="#contact">Get in touch</a>',
        '</div>',
        '```',
        '',
        'The `id` is the hook your CSS needs — nothing else on the page can be selected',
        'as "the nav". Then in **style.css**:',
        '',
        '1. Give `#site-nav` `display: flex`, a `gap` of **16px**, a `padding` of',
        '   **12px** and a `background-color` of **#1f4d5a**',
        '2. Give `#site-nav a` a `flex-grow` of **1**, a `color` of **#ffffff** and',
        '   `text-decoration: none`',
        '',
        '`flex-grow: 1` on the links is what makes them share the bar between them',
        'instead of bunching up on the left. It only works because their parent is a flex',
        'container — which is the thing being checked here, and the reason the check',
        'measures how wide the links came out rather than reading what you typed.',
        '',
        'The links elsewhere on your page must keep their underline. Only the three in',
        'the bar lose it, so the selector is `#site-nav a` and not `a`.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [
        {
          type: 'dom',
          selector: '#site-nav a',
          minCount: 3,
          textNonEmpty: true,
          attr: 'href',
          attrNonEmpty: true,
          message:
            'There is a div with id="site-nav" holding at least three <a> links, each with an href and words between its tags. The HTML comes first: there is nothing for the CSS to select until it is there.',
        },
        {
          // cssRule, never style: the probe element blockifies display.
          type: 'cssRule',
          selector: '#site-nav',
          prop: 'display',
          value: 'flex',
          message:
            'There is no display: flex on #site-nav. Nothing else in this milestone works until the bar is a flex container.',
        },
        {
          type: 'layout',
          selector: '#site-nav a',
          rel: 'sameRow',
          message:
            'The three nav links are stacked one above another rather than side by side. A flex container puts its direct children in a row — check that display: flex is on #site-nav, the div, and not on the links.',
        },
        {
          // The real discriminator. Three inline <a> inside a plain div are
          // ALREADY on one line, so `rel: sameRow` alone proves nothing about
          // flex. Growing to a third of the bar each can only happen in a flex
          // container, so this is the check that actually asks the question.
          type: 'layout',
          selector: '#site-nav a',
          box: 'width',
          min: 250,
          every: true,
          message:
            'The nav links are only as wide as their own text, so they are not sharing the bar out between them. That needs two things at once: display: flex on #site-nav, and flex-grow: 1 on #site-nav a. Without the flex container, flex-grow does nothing at all.',
        },
        {
          type: 'style',
          selector: '#site-nav a',
          prop: 'flex-grow',
          approx: 1,
          tolerance: 0.01,
          every: true,
          message: 'Every link in the bar needs flex-grow: 1, so the three of them share it equally.',
        },
        {
          type: 'style',
          selector: '#site-nav',
          prop: 'column-gap',
          approx: 16,
          message:
            '#site-nav needs a gap of 16px between its links. gap goes on the container, not on the items.',
        },
        {
          type: 'style',
          selector: '#site-nav',
          prop: 'padding-top',
          approx: 12,
          message: '#site-nav needs a padding of 12px, or the links touch the edge of the bar.',
        },
        {
          type: 'style',
          selector: '#site-nav',
          prop: 'background-color',
          value: '#1f4d5a',
          message: '#site-nav needs a background-color of #1f4d5a, so it reads as a bar.',
        },
        {
          type: 'style',
          selector: '#site-nav a',
          prop: 'color',
          value: '#ffffff',
          every: true,
          message: 'All three nav links should be white, to be read against the dark bar.',
        },
        {
          type: 'style',
          selector: '#site-nav a',
          prop: 'text-decoration-line',
          value: 'none',
          every: true,
          message:
            'The nav links should have text-decoration: none. A bar of underlined links reads as a paragraph of links rather than as navigation.',
        },
        {
          // The over-broad route. Without `every` this passes as long as ONE
          // link on the page still has its underline, which is exactly "you
          // scoped it to the bar".
          type: 'style',
          selector: 'a',
          prop: 'text-decoration-line',
          not: 'none',
          message:
            'Every link on the page has lost its underline, so your rule is a rather than #site-nav a. The links in your paragraphs need the underline — it is what tells a reader they are links at all.',
        },
      ],
      hint: [
        '- Two selectors, two jobs. `#site-nav` is the container: it gets `display: flex`,',
        '  the `gap`, the `padding` and the `background-color`. `#site-nav a` is the',
        '  items: they get `flex-grow`, the `color` and `text-decoration: none`.',
        '- If the links are side by side but still narrow, you have the flex container and',
        '  not the `flex-grow` — or the `flex-grow` is on `#site-nav` instead of on',
        '  `#site-nav a`. Growing is something an item does, not something a container does.',
      ].join('\n'),
      solution: { html: PAGE_WITH_NAV, css: CSS_4 },
    },

    // --- Milestone 5 ---------------------------------------------------------
    {
      id: 'm5-mobile',
      type: 'task',
      required: true,
      title: 'Milestone 5 — On a phone',
      prompt: [
        'Last milestone. Your page is fine on a laptop; on a phone the nav bar squeezes',
        'three links into 375 pixels and the picture hangs off the side. Fix both:',
        '',
        '1. Give `img` a `max-width` of **100%**, so a picture can never be wider than',
        '   the space it is in. No media query — this one is always true',
        '2. Add a media query for `(max-width: 600px)`. Inside it:',
        '   give `#site-nav` a `flex-direction` of `column`, and give `body` a `padding`',
        '   of **12px**',
        '',
        'Write the condition exactly as `(max-width: 600px)` — one check looks for that',
        'one condition. The `body` padding of 24px from milestone 3 stays where it is:',
        'the query changes it only on a narrow screen.',
        '',
        'About what you can see: the preview pane here is narrower than 600px, so the',
        'preview shows you the **phone** layout. The checks grade the row at **1100px**',
        'and the stack at **375px**, so both halves are tested even though you can only',
        'watch one of them.',
      ].join('\n'),
      tabs: ['html', 'css'],
      starter: STARTER,
      checks: [
        {
          type: 'style',
          selector: 'img',
          prop: 'max-width',
          value: '100%',
          every: true,
          message:
            'Every img needs max-width: 100%. Without it a picture wider than the screen pushes the whole page sideways on a phone.',
        },
        {
          // Graded at the default 1100. First, because "it is a column
          // everywhere" is the mistake, and the two checks that follow are the
          // ones that name it.
          type: 'layout',
          selector: '#site-nav a',
          rel: 'sameRow',
          message:
            'On a laptop-width screen the nav links should still be a row. If you have written flex-direction: column outside the media query, it applies at every width — move it inside the @media block.',
        },
        {
          type: 'style',
          selector: '#site-nav',
          prop: 'flex-direction',
          not: 'column',
          message:
            'At 1100px wide the nav is still a column, so the phone rule is applying on a laptop. A declaration only applies below 600px if it is inside the @media (max-width: 600px) block — count your braces: a media query needs one pair for itself and one for each rule inside it.',
        },
        {
          type: 'layout',
          selector: '#site-nav a',
          rel: 'stacked',
          at: 375,
          message:
            'On a 375px-wide phone the nav links should be stacked one above another, not squeezed side by side. That is what the @media (max-width: 600px) block is for — 375 is less than 600, so the rules inside it apply.',
        },
        {
          // The only checker that can see WHERE a declaration was written.
          type: 'cssRule',
          selector: '#site-nav',
          prop: 'flex-direction',
          value: 'column',
          media: 'max-width: 600px',
          message:
            'There is no flex-direction: column inside an @media (max-width: 600px) block. Write the condition on its own, exactly like that — screen and (max-width: 600px) is valid CSS but this check looks for the plain condition.',
        },
        {
          type: 'style',
          selector: 'body',
          prop: 'padding-top',
          approx: 12,
          at: 375,
          message:
            'On a phone the body padding should drop to 12px. 24px of padding on each side of a 375px screen is a sixth of it given over to nothing.',
        },
        {
          type: 'cssRule',
          selector: 'body',
          prop: 'padding',
          value: '12px',
          media: 'max-width: 600px',
          message:
            'There is no padding of 12px on body inside the @media (max-width: 600px) block. Both of the phone rules go in the same query — one block, two rules inside it.',
        },
        {
          type: 'style',
          selector: 'body',
          prop: 'padding-top',
          approx: 24,
          message:
            'The body padding at 1100px should still be the 24px you set in milestone 3. The media query is meant to add a phone layout, not to replace the laptop one — check that the 12px is inside the query and the 24px is outside it.',
        },
      ],
      hint: [
        '- The laptop layout is the ordinary part of the stylesheet; the phone layout goes',
        '  inside the query:',
        '',
        '  ```css',
        '  @media (max-width: 600px) {',
        '    #site-nav { flex-direction: column; }',
        '    body { padding: 12px; }',
        '  }',
        '  ```',
        '- `max-width: 100%` on the image is NOT in the query. "Never wider than its',
        '  container" is true at every width, and a rule that is always true does not',
        '  belong in a question about the width.',
      ].join('\n'),
      solution: { html: PAGE_WITH_NAV, css: CSS_5 },
    },

    // --- The rubric ----------------------------------------------------------
    //
    // Every item re-checks the finished page. Milestone checks grade only what
    // that milestone added; these grade the whole stylesheet, so a rule deleted
    // while writing the media query is caught here, by name. The content checks
    // are here for the same reason: the page is what is being styled, and a
    // table deleted on the way to milestone 5 would leave half the stylesheet
    // selecting nothing.
    {
      id: 'rubric',
      role: 'rubric',
      type: 'task',
      required: true,
      title: 'Your styled page, checked',
      prompt: [
        'This is the whole page and the whole stylesheet, checked against everything the',
        'project asked for — not just the last milestone. It runs the moment you open it,',
        'and again every time you press **Run**.',
        '',
        'Any item below that has not ticked names what is missing. An item from an earlier',
        'milestone failing here means a rule got deleted or overridden on the way to the',
        'end — the editor beside it is your page, so fix it right there and run it again.',
        '',
        'As on milestone 5, the layout items are graded at **1100px** and **375px**, not',
        'at the width of the preview pane.',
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
          message: 'The page still has exactly one <h1>, and it is not empty.',
        },
        {
          type: 'dom',
          selector: 'h2',
          minCount: 5,
          textNonEmpty: true,
          message: 'All five section headings are still there as <h2>.',
        },
        {
          type: 'dom',
          selector: 'p',
          minCount: 3,
          textNonEmpty: true,
          message: 'The paragraphs are still there: three or more <p> with text in them.',
        },
        {
          type: 'every',
          selector: 'img',
          attr: 'alt',
          attrNonEmpty: true,
          minCount: 1,
          message: 'The picture is still on the page, and still has its alt text.',
        },
        {
          type: 'dom',
          selector: 'table td',
          minCount: 6,
          textNonEmpty: true,
          message: 'The table still has its data rows — six or more <td> cells with text.',
        },
        {
          type: 'dom',
          selector: 'table thead th',
          minCount: 2,
          textNonEmpty: true,
          message: 'The table still has its <thead> row of <th> header cells.',
        },
        {
          type: 'dom',
          selector: 'form input',
          minCount: 2,
          message: 'The contact form still has its input fields.',
        },
        {
          type: 'dom',
          selector: 'form textarea',
          minCount: 1,
          message: 'The form still has its message <textarea>.',
        },
        // --- Milestone 1: typography ----------------------------------------
        {
          type: 'style',
          selector: 'h1',
          prop: 'font-family',
          value: 'sans-serif',
          message: 'Milestone 1: the h1 is sans-serif.',
        },
        {
          type: 'style',
          selector: 'h2',
          prop: 'font-family',
          value: 'sans-serif',
          every: true,
          message: 'Milestone 1: every h2 is sans-serif, from the same grouped rule.',
        },
        {
          type: 'style',
          selector: 'h1',
          prop: 'font-size',
          approx: 40,
          message: 'Milestone 1: the h1 is 2.5rem.',
        },
        {
          type: 'dom',
          selector: 'p.lead',
          count: 1,
          textNonEmpty: true,
          message: 'Milestone 1: exactly one paragraph still carries class="lead".',
        },
        {
          type: 'style',
          selector: '.lead',
          prop: 'font-size',
          approx: 20,
          message: 'Milestone 1: the lead paragraph is 1.25rem.',
        },
        {
          type: 'style',
          selector: 'p',
          prop: 'line-height',
          min: 24,
          every: true,
          message: 'Milestone 1: the paragraphs have a line-height of 1.6.',
        },
        {
          type: 'style',
          selector: 'p',
          prop: 'font-size',
          not: '1.25rem',
          message:
            'Milestone 1: only the lead paragraph is 1.25rem. If every paragraph is, that rule is on p rather than on .lead.',
        },
        // --- Milestone 2: colour --------------------------------------------
        {
          type: 'style',
          selector: 'body',
          prop: 'background-color',
          value: '#fdf6ec',
          message: 'Milestone 2: the page is tinted #fdf6ec.',
        },
        {
          type: 'cssRule',
          selector: 'h1',
          prop: 'background-image',
          value: 'linear-gradient',
          message: 'Milestone 2: the h1 has its gradient band.',
        },
        {
          type: 'style',
          selector: 'h1',
          prop: 'color',
          value: '#ffffff',
          message: 'Milestone 2: the h1 is white, against that band.',
        },
        {
          type: 'style',
          selector: 'th',
          prop: 'background-color',
          value: '#1f4d5a',
          every: true,
          message: 'Milestone 2: every table header cell has its dark background.',
        },
        {
          type: 'style',
          selector: 'th',
          prop: 'color',
          value: '#ffffff',
          every: true,
          message: 'Milestone 2: the header cells are white, against that background.',
        },
        {
          type: 'style',
          selector: 'a',
          prop: 'color',
          value: '#1f4d5a',
          message: 'Milestone 2: the links are #1f4d5a rather than the default blue.',
        },
        {
          type: 'style',
          selector: 'p',
          prop: 'color',
          not: '#ffffff',
          message:
            'Milestone 2: the paragraphs are not white. White body text on a cream page is invisible text.',
        },
        {
          type: 'style',
          selector: 'p',
          prop: 'background-color',
          not: '#fdf6ec',
          message:
            'Milestone 2: the page tint is on the body rather than on every element. Painting it on everything looks the same and is not the same.',
        },
        {
          type: 'style',
          selector: 'p',
          prop: 'background-image',
          value: 'none',
          message: 'Milestone 2: the gradient is behind the h1 only, not behind the paragraphs.',
        },
        // --- Milestone 3: spacing -------------------------------------------
        {
          type: 'style',
          selector: 'body',
          prop: 'padding-top',
          approx: 24,
          message: 'Milestone 3: the body has 24px of padding at laptop width.',
        },
        {
          type: 'style',
          selector: 'body',
          prop: 'margin-top',
          approx: 0,
          message: 'Milestone 3: the browser default body margin is gone.',
        },
        {
          type: 'style',
          selector: 'td',
          prop: 'padding-left',
          approx: 14,
          every: true,
          message: 'Milestone 3: every data cell still has its 14px of side padding.',
        },
        {
          type: 'style',
          selector: 'th',
          prop: 'padding-left',
          approx: 14,
          every: true,
          message: 'Milestone 3: every header cell still has its 14px of side padding.',
        },
        {
          type: 'style',
          selector: 'td',
          prop: 'padding-top',
          approx: 10,
          every: true,
          message: 'Milestone 3: the cells still have their 10px of top and bottom padding.',
        },
        {
          type: 'style',
          selector: 'td',
          prop: 'border-left-width',
          approx: 1,
          every: true,
          message: 'Milestone 3: the data cells still have their 1px borders.',
        },
        {
          type: 'style',
          selector: 'th',
          prop: 'border-left-width',
          approx: 1,
          every: true,
          message: 'Milestone 3: the header cells still have theirs too.',
        },
        {
          type: 'style',
          selector: 'input',
          prop: 'padding-left',
          approx: 8,
          every: true,
          message: 'Milestone 3: the form fields still have their 8px of padding.',
        },
        {
          type: 'style',
          selector: 'textarea',
          prop: 'padding-left',
          approx: 8,
          every: true,
          message: 'Milestone 3: so does the message textarea.',
        },
        {
          type: 'style',
          selector: 'p',
          prop: 'padding-top',
          not: '10px',
          message:
            'Milestone 3: the paragraphs do not have the cell padding on them. If they do, one rule is padding everything on the page.',
        },
        // --- Milestone 4: the nav -------------------------------------------
        {
          type: 'dom',
          selector: '#site-nav a',
          minCount: 3,
          textNonEmpty: true,
          attr: 'href',
          attrNonEmpty: true,
          message: 'Milestone 4: the nav div still holds its three links.',
        },
        {
          type: 'cssRule',
          selector: '#site-nav',
          prop: 'display',
          value: 'flex',
          message: 'Milestone 4: #site-nav is still a flex container.',
        },
        {
          type: 'layout',
          selector: '#site-nav a',
          box: 'width',
          min: 250,
          every: true,
          message:
            'Milestone 4: the nav links still share the bar between them, which takes display: flex on #site-nav and flex-grow: 1 on #site-nav a.',
        },
        {
          type: 'style',
          selector: '#site-nav a',
          prop: 'flex-grow',
          approx: 1,
          tolerance: 0.01,
          every: true,
          message: 'Milestone 4: every nav link still has flex-grow: 1.',
        },
        {
          type: 'style',
          selector: '#site-nav',
          prop: 'column-gap',
          approx: 16,
          message: 'Milestone 4: the bar still has its 16px gap.',
        },
        {
          type: 'style',
          selector: '#site-nav',
          prop: 'padding-top',
          approx: 12,
          message: 'Milestone 4: the bar still has its 12px of padding.',
        },
        {
          type: 'style',
          selector: '#site-nav',
          prop: 'background-color',
          value: '#1f4d5a',
          message: 'Milestone 4: the bar still has its dark background.',
        },
        {
          type: 'style',
          selector: '#site-nav a',
          prop: 'color',
          value: '#ffffff',
          every: true,
          message: 'Milestone 4: the nav links are still white against it.',
        },
        {
          type: 'style',
          selector: '#site-nav a',
          prop: 'text-decoration-line',
          value: 'none',
          every: true,
          message: 'Milestone 4: the nav links have no underline.',
        },
        {
          type: 'style',
          selector: 'a',
          prop: 'text-decoration-line',
          not: 'none',
          message:
            'Milestone 4: the links in your paragraphs still have their underlines. Only the three in the bar lose them.',
        },
        // --- Milestone 5: the phone layout ----------------------------------
        {
          type: 'style',
          selector: 'img',
          prop: 'max-width',
          value: '100%',
          every: true,
          message: 'Milestone 5: the picture still cannot grow wider than its container.',
        },
        {
          type: 'layout',
          selector: '#site-nav a',
          rel: 'sameRow',
          message: 'Milestone 5: at 1100px the nav is a row.',
        },
        {
          type: 'layout',
          selector: '#site-nav a',
          rel: 'stacked',
          at: 375,
          message: 'Milestone 5: at 375px the nav is a column.',
        },
        {
          type: 'cssRule',
          selector: '#site-nav',
          prop: 'flex-direction',
          value: 'column',
          media: 'max-width: 600px',
          message:
            'Milestone 5: the column is inside an @media (max-width: 600px) block, which is what makes it a phone layout rather than the only layout.',
        },
        {
          type: 'style',
          selector: 'body',
          prop: 'padding-top',
          approx: 12,
          at: 375,
          message: 'Milestone 5: at 375px the body padding drops to 12px.',
        },
        {
          type: 'cssRule',
          selector: 'body',
          prop: 'padding',
          value: '12px',
          media: 'max-width: 600px',
          message:
            'Milestone 5: that 12px is inside the @media (max-width: 600px) block, alongside the nav rule.',
        },
      ],
      hint: [
        '- Read the failing item and find that rule in your stylesheet. The items are in',
        '  milestone order, and each one says which milestone it came from — so a run of',
        '  failures in one block usually means one deleted rule, not five.',
        '- If several items fail at once, check your braces. A rule or a media query',
        '  missing its closing brace swallows everything written after it, and the symptom',
        '  is that the end of your stylesheet stops working.',
      ].join('\n'),
      solution: { html: PAGE_WITH_NAV, css: CSS_5 },
    },
  ],
};

export default wd2Project;
