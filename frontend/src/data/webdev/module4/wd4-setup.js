// Module 4, Section 1 — Loading a Framework.
//
// Authoring notes for whoever edits this next:
//  - THIS IS THE FIRST FRAMEWORK IN THE COURSE. Nothing before it has mentioned
//    a CDN, a utility class or a container — CLAUDE.md §8 used to claim Module 2
//    covered "Bootstrap Framework (CDN + Grid Intro)" and none of it shipped.
//    So page 1 introduces the whole idea, including what a framework costs.
//  - BOOTSTRAP REACHES THE FRAME THROUGH `libs: ['bootstrap']`, not through a
//    <link>. Every example and every task in this file sets it. A page that
//    forgets looks exactly like a student who typed the class names wrong.
//  - THE REAL <link> IS TAUGHT IN PROSE (page 2) and deliberately NOT graded. A
//    graded "write the link tag" task would ask for a tag that does nothing in
//    this editor, and the student could not tell a working one from a typo.
//  - NO CSS TAB ON ANY TASK IN THIS MODULE. Every task is `tabs: ['html']`, so
//    the answer has to be a class name. A student can still reach for a <style>
//    inside the HTML, which is why every task also carries `dom` checks on the
//    class names themselves: the geometry alone would accept hand-written CSS.
//  - cssRule IS USELESS HERE and must not be reached for. The declarations live
//    in Bootstrap's stylesheet, which `collectLibFreeCss` deliberately hides
//    from it. "You wrote class=container" is a `dom` fact.
//  - EVERY NUMBER MEASURED, in the real measure frame with Bootstrap loaded:
//      .container box width ..... 375 at 375, 540 at 576, 720 at 768,
//                                 960 at 992, 1140 at 1200. Below 576 it is
//                                 the viewport width, which is why "did you add
//                                 a container" can only be seen at 992.
//      .container-fluid ......... the viewport width at every width: 375 at
//                                 375, 992 at 992.
//      a <p> inside a .container  351 at 375, 936 at 992 (12px of padding each
//                                 side).
//      .container inside a .container
//                               . outer 960, inner 936, and the text inside the
//                                 inner one 912 — the doubled gutter, which is
//                                 page 10's bug. The inner container is NOT
//                                 wider than a plain block would be; only the
//                                 padding doubles, so the paragraph width and
//                                 the section's own padding-left are what
//                                 catch it.
//      the reset, measured with Bootstrap against without:
//                                 body margin-top 0 against 8px;
//                                 h1 27.625px at 375 and 36.88px at 992,
//                                 against a flat 32px;
//                                 h1 font-family system-ui stack against Times
//                                 New Roman;
//                                 a colour rgb(13, 110, 253) against
//                                 rgb(0, 0, 238);
//                                 a 200px box with 20px padding and a 5px
//                                 border measures 200 against 250.
//  - THE 968 FLOOR ON PAGE 8 IS DELIBERATE AND TIGHT. At a 992px frame a
//    .container is 960 and a .container-fluid is 992 — and if the page is tall
//    enough to give the frame a scrollbar the fluid one is 977 instead. 968 is
//    the midpoint, so it separates them whether or not the scrollbar appears.
//    Keep the fixtures on that page short.

/** The page every task in this section works on: no Bootstrap classes at all. */
const ROXY = [
  '<header id="masthead">',
  '  <h1>The Roxy</h1>',
  '  <nav>',
  '    <a href="#">Now showing</a>',
  '    <a href="#">Times</a>',
  '    <a href="#">Tickets</a>',
  '  </nav>',
  '</header>',
  '',
  '<main id="listing">',
  '  <h2>This week</h2>',
  '  <p>Four films, one screen, and a projector that has been running since 1974.</p>',
  '  <p>Doors open half an hour before every screening.</p>',
  '</main>',
  '',
  '<footer id="colophon">',
  '  <p>The Roxy, 14 Harbour Road.</p>',
  '</footer>',
].join('\n');

/** The same page with the container on all three landmarks — page 6's answer. */
const ROXY_CONTAINED = ROXY
  .replace('<header id="masthead">', '<header id="masthead" class="container">')
  .replace('<main id="listing">', '<main id="listing" class="container">')
  .replace('<footer id="colophon">', '<footer id="colophon" class="container">');

/** Page 8: the banner is boxed in when it should run to the edges. */
const BANNER_BOXED = [
  '<header id="banner" class="container">',
  '  <h1>The Roxy</h1>',
  '  <p>Harbour Road, since 1974.</p>',
  '</header>',
  '',
  '<main id="listing" class="container">',
  '  <h2>This week</h2>',
  '  <p>Four films, one screen, and a projector older than the car park.</p>',
  '</main>',
].join('\n');

const BANNER_FLUID = BANNER_BOXED.replace(
  '<header id="banner" class="container">',
  '<header id="banner" class="container-fluid">',
);

/** Page 10: a container inside a container, which doubles the gutter. */
const NESTED = [
  '<main id="listing" class="container">',
  '  <h2>This week</h2>',
  '  <section id="intro" class="container">',
  '    <p>Four films, one screen, and a projector older than the car park.</p>',
  '  </section>',
  '</main>',
].join('\n');

const NESTED_FIXED = NESTED.replace(
  '<section id="intro" class="container">',
  '<section id="intro">',
);

const section = {
  id: 'wd4-setup',
  title: 'Loading a Framework',
  pages: [
    // ---------------------------------------------------------------- 1
    {
      id: 'p1-what-a-framework',
      type: 'content',
      title: 'What a CSS framework is',
      blocks: [
        {
          type: 'text',
          md: [
            'Everything you have written so far you wrote yourself. Three modules of it:',
            'selectors, the box model, flexbox, media queries, grid. That is the right way',
            'round — you now know what the browser is doing, which is the part no framework',
            'can give you.',
            '',
            'This module is about handing some of it over.',
            '',
            '**A CSS framework is somebody else\'s stylesheet, written to be linked into',
            'your page.** You do not edit it. You add class names to your HTML and their',
            'rules apply. The one this module uses is **Bootstrap**, which is the most',
            'widely used of them by a long way.',
            '',
            'Here is the whole idea in two lines:',
            '',
            '```html',
            '<!-- Yours, from Module 2. -->',
            '<div class="card">…</div>',
            '',
            '<!-- Bootstrap\'s. No stylesheet of your own at all. -->',
            '<div class="d-flex justify-content-between p-3">…</div>',
            '```',
            '',
            'Those class names are not describing what the thing *is* — a card, a banner, a',
            'sidebar. They are describing what it should *do*: be a flex row, space its',
            'children apart, have 16 pixels of padding. That style of class name is called',
            'a **utility class**, and most of what this module teaches is a vocabulary of',
            'them.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Why hand it over at all,** when you can write the CSS yourself?',
            '',
            'Three honest reasons:',
            '',
            '1. **The twelve-column grid.** Section 2 is a grid of columns that line up',
            '   across a page and reflow at four screen sizes, and it is four class names',
            '   long. You could write it — you have the tools after Module 3 — and it would',
            '   be about ninety lines, and you would write it again on the next project.',
            '2. **The decisions are already made.** A framework has one spacing scale, one',
            '   set of breakpoints, one type scale. Not because they are the only good ones,',
            '   but because having *one* is what stops a page from being eleven slightly',
            '   different paddings.',
            '3. **Other people know it.** Bootstrap class names mean the same thing in every',
            '   codebase that uses it. Yours mean whatever you decided last March.',
            '',
            'And the thing a framework is genuinely not for: making a page look good. It',
            'will make a page look *finished*, in a way you have probably seen, and page 9',
            'is about what that costs.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A page with no stylesheet of its own',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <h1>The Roxy</h1>',
              '  <p class="lead">Harbour Road, since 1974.</p>',
              '  <div class="d-flex justify-content-between p-3 border">',
              '    <span>Friday</span>',
              '    <span>8pm</span>',
              '  </div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'There is no CSS tab on this example, because there is no CSS. Every bit of the spacing, the type and the layout comes from the class names, and Bootstrap is already loaded into the preview. Try taking the container class off the main element and pressing Run: the text runs to both edges of the pane. Then take d-flex off the div and the two spans stack.',
        },
        {
          type: 'tip',
          md: [
            '**Bootstrap is preloaded in this editor.** Every example and task in Modules 4',
            'and 5 has it, which is why none of them has a CSS tab to write in. In a real',
            'project you add it yourself with one tag, and that is the next page.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 2
    {
      id: 'p2-loading-it',
      type: 'content',
      title: 'How Bootstrap gets onto a page',
      blocks: [
        {
          type: 'text',
          md: [
            'In a real project, a framework is a file your page asks for. You already know',
            'the tag — Module 1 taught it and Module 2 used it:',
            '',
            '```html',
            '<head>',
            '  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">',
            '</head>',
            '```',
            '',
            'That is it for the CSS. The `href` points at a **CDN** — a content delivery',
            'network, which is a company whose entire job is serving files like this one',
            'quickly from a machine near your visitor. The alternative is downloading the',
            'file and serving it yourself from `css/bootstrap.min.css`, which is what most',
            'real projects end up doing.',
            '',
            'Some of Bootstrap also needs JavaScript — the dropdowns, the modal you will',
            'meet in Module 5. That is a second tag, and it goes at the **end of the body**',
            'rather than in the head, so the page has already drawn before the browser',
            'stops to fetch it:',
            '',
            '```html',
            '  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>',
            '</body>',
            '```',
            '',
            'Everything in Module 4 is CSS only, so the `<link>` alone would do. Module 5 is',
            'where the script earns its place.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**The version number in that URL matters more than it looks.**',
            '',
            'This course uses **Bootstrap 5.3.3**. Bootstrap 4 is still all over the',
            'internet, including in most of the tutorials you will find, and the class names',
            'changed between them:',
            '',
            '| Bootstrap 4 | Bootstrap 5 | What it does |',
            '| --- | --- | --- |',
            '| `ml-3` / `mr-3` | `ms-3` / `me-3` | margin on one side |',
            '| `data-toggle` | `data-bs-toggle` | wires a button to a component |',
            '| needs jQuery | needs no jQuery | 149KB of JavaScript against 78KB |',
            '',
            'None of those fail loudly. A Bootstrap 4 class name in a Bootstrap 5 page is',
            'just a class name nothing matches, and the element sits there unstyled looking',
            'like your mistake. So when you copy an answer off the internet, check which',
            'version it was written for — the `ml-` against `ms-` spelling is the quickest',
            'tell.',
          ].join('\n'),
        },
        {
          type: 'warning',
          md: [
            '**In this editor there is no `<link>` tag, and adding one would do nothing.**',
            '',
            'The preview runs in a sandboxed frame with no address of its own, so a relative',
            '`href` has nothing to resolve against. Bootstrap is injected into the frame',
            'directly instead — the same 5.3.3 stylesheet, already there before your HTML',
            'runs.',
            '',
            'This is worth knowing for one practical reason: **a class name that does',
            'nothing here is a class name you got wrong**, never a framework that failed to',
            'load. That is not true on a real page, where the first thing to check when',
            'every Bootstrap class is ignored at once is the `<link>`.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 3
    {
      id: 'p3-the-reset',
      type: 'content',
      title: 'What Bootstrap changes before you ask it to',
      blocks: [
        {
          type: 'text',
          md: [
            'Linking a framework does not only add class names you can opt into. It also',
            'changes a page that has no Bootstrap classes in it at all, because part of',
            'every framework is a **reset** — a set of rules aimed at plain elements, there',
            'to make the browser\'s defaults consistent before anything else is built on',
            'them.',
            '',
            'Measured on the same page, with Bootstrap and without:',
            '',
            '| | Without | With Bootstrap |',
            '| --- | --- | --- |',
            '| `box-sizing` | `content-box` | **`border-box`, everywhere** |',
            '| `body` margin | 8px on all four sides | **0** |',
            '| `h1` size | 32px, at every width | **27.6px at 375, 36.9px at 992** |',
            '| `h1` font | Times New Roman | the system interface font |',
            '| link colour | `rgb(0, 0, 238)` | `rgb(13, 110, 253)` |',
            '',
            '**The first row is the one to notice, because you have already done that',
            'lesson.** Module 2 Section 4 taught `box-sizing: border-box` and why you want',
            'it on everything; Bootstrap sets it globally, so that rule you have been',
            'writing at the top of every stylesheet is now somebody else\'s problem.',
            '',
            'The second row is why a Bootstrap page sits flush against the window with no',
            'white border: the browser\'s 8px of body margin is gone. The last two are the',
            'ones that surprise people, because nothing in your markup asked for them.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**That `h1` row deserves a second look.** 27.6 pixels at a phone width and 36.9',
            'at a laptop — from the same markup, with no media query and no `clamp()` in',
            'your stylesheet.',
            '',
            'Bootstrap\'s heading sizes are fluid, by exactly the technique',
            'Module 3 Section 2 taught: a length plus a viewport unit, so the number moves',
            'with the window.',
            'If you do the arithmetic at 992 you get the measurement back: 22 pixels plus',
            '1.5 percent of 992 is 36.88.',
            '',
            'Which is the useful way to think about everything in this module. **Bootstrap is',
            'not doing anything you have not seen.** It is the CSS from Modules 2 and 3,',
            'written once by somebody else and given a short name. Every time a class looks',
            'like magic, the honest question is "which declaration is this?" — and there',
            'always is one.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same markup, and the reset underneath it',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<h1>The Roxy</h1>',
              '<p>Harbour Road, <a href="#">since 1974</a>.</p>',
              '',
              '<!-- 200px wide, 20px of padding, a 5px border.',
              '     With border-box that box measures 200. Without it, 250. -->',
              '<div style="width: 200px; padding: 20px; border: 5px solid #333;">',
              '  Measure me',
              '</div>',
            ].join('\n'),
          },
          caption:
            'Not one Bootstrap class in the file, and it still does not look like a default browser page: the heading is the system font rather than Times, the link is a brighter blue, and the page starts hard against the top-left corner because the body margin is zero. The div is 200 pixels wide including its padding and border, which is border-box, which Bootstrap set for every element on the page without being asked.',
        },
        {
          type: 'warning',
          md: [
            '**This cuts both ways, and it is the usual first surprise.** Dropping Bootstrap',
            'into a page you already styled will move things. Your own `box-sizing` reset',
            'now agrees with it, which is fine — but your heading sizes, your link colour',
            'and any spacing you measured against the browser\'s 8px body margin are all',
            'being overruled by a stylesheet that loaded before yours.',
            '',
            'The fix is nothing clever: **your stylesheet goes after the framework\'s**, so',
            'your rules win on equal specificity. Module 5 Section 1 is a whole section on',
            'overriding Bootstrap deliberately instead of fighting it.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 4
    {
      id: 'p4-quiz-setup',
      type: 'quiz',
      title: 'Check-in: what a framework is',
      required: true,
      questions: [
        {
          q: 'What is a utility class?',
          options: [
            'A class that describes what an element is, like `card` or `banner`.',
            'A class that describes one thing an element should do, like `p-3` or `d-flex`.',
            'A class the browser defines for you.',
            'A class that only works inside a `container`.',
          ],
          answerIndex: 1,
          explanation:
            'A utility class names a job rather than a thing: `p-3` is "16 pixels of padding" and `d-flex` is "be a flex container". That is the opposite of how you have been naming classes so far, and it is most of what this module teaches. The first option describes the kind of class you wrote in Module 2, which is still the right choice for things that are genuinely components.',
        },
        {
          q: 'A page links Bootstrap 5 and uses `class="ml-3"` on a div. What happens?',
          options: [
            'The div gets a left margin.',
            'Nothing — `ml-3` is the Bootstrap 4 spelling, and an unmatched class is silently ignored.',
            'The page throws an error in the console.',
            'Bootstrap falls back to `ms-3`.',
          ],
          answerIndex: 1,
          explanation:
            'Bootstrap 5 renamed the horizontal margin utilities to `ms-` (start) and `me-` (end), and a class name nothing matches is not an error — it is simply a word in an attribute. That is why copying an answer written for Bootstrap 4 fails quietly and looks like your own mistake. The `ml-` against `ms-` spelling is the fastest way to tell which version a tutorial was written for.',
        },
        {
          q: 'Which of these does Bootstrap change on a page containing no Bootstrap classes at all?',
          options: [
            'Nothing — it only applies to elements with its class names.',
            '`box-sizing` on every element, the body margin, heading sizes and link colours.',
            'Only the fonts.',
            'Only elements inside a `container`.',
          ],
          answerIndex: 1,
          explanation:
            'Part of every framework is a reset aimed at plain elements. Measured on identical markup: the body margin goes from 8px to 0, `h1` from a flat 32px to a fluid 27.6-36.9px in the system font, links from rgb(0, 0, 238) to rgb(13, 110, 253), and `box-sizing` to border-box globally — which is the Module 2 Section 4 rule, now done for you.',
        },
        {
          q: 'Where does the Bootstrap `<script>` tag go, and why?',
          options: [
            'In the head, next to the stylesheet link.',
            'At the end of the body, so the page has drawn before the browser fetches it.',
            'Anywhere — it makes no difference.',
            'It is not needed; Bootstrap is CSS only.',
          ],
          answerIndex: 1,
          explanation:
            'A script in the head blocks the page from drawing while it is fetched and run, so the usual place is the last thing before the closing body tag. Bootstrap is mostly CSS and everything in Module 4 needs no JavaScript at all — but the components that respond to a click, like Module 5\'s modal, are the script\'s half of the job.',
        },
        {
          q: 'Bootstrap\'s `h1` measures 27.6px at a 375px window and 36.9px at 992px. How?',
          options: [
            'Three media queries.',
            'A font size written as a length plus a viewport unit, so it moves with the window.',
            'The browser scales headings automatically.',
            'A `container` on the heading.',
          ],
          answerIndex: 1,
          explanation:
            'It is the fluid-type technique from Module 3 Section 2, written by somebody else: the size is a fixed part plus a percentage of the viewport width, so it is continuous rather than stepped. Do the arithmetic at 992 and the measurement comes back out — 22 pixels plus 1.5 percent of 992 is 36.88. Nothing in this module is a technique you have not met.',
        },
      ],
    },

    // ---------------------------------------------------------------- 5
    {
      id: 'p5-containers',
      type: 'content',
      title: 'container, and container-fluid',
      blocks: [
        {
          type: 'text',
          md: [
            'The first Bootstrap class worth learning is the one that goes outermost.',
            '',
            '**`container` gives your content a maximum width, centres it, and keeps a',
            'gutter down each side.** On a phone it is the full width of the screen; on a',
            'big monitor it stops growing, so a line of text never ends up 1800 pixels long.',
            '',
            'It is not one maximum, though. It is five, one per screen size, and these are',
            'the numbers to recognise rather than memorise:',
            '',
            '| Window | A `container` measures |',
            '| --- | --- |',
            '| under 576 | the full window width |',
            '| 576 and up | **540** |',
            '| 768 and up | **720** |',
            '| 992 and up | **960** |',
            '| 1200 and up | **1140** |',
            '',
            'Those four numbers — 576, 768, 992, 1200 — are Bootstrap\'s breakpoints, and',
            'Section 3 is entirely about them. Two of them you have already met:',
            'Module 3 Section 4 built a ladder on 992 and 1200 as ordinary media queries.',
            'The container is the same ladder with the queries already written.',
            '',
            '**`container-fluid` is the other one: full width, always.** Same gutter down',
            'each side, no maximum at all. At a 992px window a `container` measures 960 and',
            'a `container-fluid` measures 992, and that difference is the whole of it.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**Which to reach for.**',
            '',
            'The default is `container`. Text that runs the full width of a wide monitor is',
            'genuinely hard to read — your eye loses the start of the next line — and a',
            'maximum width is the oldest fix for it. Module 3 Section 2 made the same point',
            'in `ch` units.',
            '',
            '`container-fluid` is for the things that should touch both edges: a coloured',
            'band across the top of the page, a hero image, a footer with a background. The',
            'usual pattern is **both** — a fluid outer element so the colour reaches the',
            'edges, with an ordinary container inside it so the words do not:',
            '',
            '```html',
            '<header class="container-fluid">',
            '  <div class="container">',
            '    <h1>The Roxy</h1>',
            '  </div>',
            '</header>',
            '```',
            '',
            'That is the one place a container goes inside another. **Everywhere else, do',
            'not nest them** — two containers one inside the other give you two gutters down',
            'each side and nothing else, which is page 10\'s bug.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The two containers, measured',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<header class="container-fluid border" id="bar">',
              '  <p>container-fluid: the full window, always.</p>',
              '</header>',
              '',
              '<main class="container border" id="boxed">',
              '  <p>container: capped at 540, 720, 960 or 1140.</p>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Step through the width presets above the preview. At 375 the two look identical, because under 576 a container is the full window width too. At 768 the boxed one stops at 720 and the gap down each side appears; at 992 it is 960; at 1200 it is 1140 and the gap is 30 pixels a side. The fluid one never changes.',
        },
        {
          type: 'tip',
          md: [
            '**Use the width switcher above the preview for the rest of this module.** The',
            'preview pane is about 470 pixels wide, which is narrower than every Bootstrap',
            'breakpoint — so a container looks full width there whatever you do, and the',
            'column classes in Section 3 do nothing at all.',
            '',
            'The presets are 375, 768, 992 and 1200, and they are presentation only: they',
            'change what you can see and they can never change a verdict. A check that cares',
            'about width says which width it grades at, in the prompt.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 6
    {
      id: 'p6-container-task',
      type: 'task',
      title: 'Give the page a container',
      required: true,
      prompt: [
        'A cinema listing page with no Bootstrap classes on it. On a wide screen the text',
        'runs from one edge to the other.',
        '',
        'Add `class="container"` to all three landmarks — the `<header>`, the `<main>` and',
        'the `<footer>`.',
        '',
        'Nothing else changes. There is no CSS tab on this task, and there will not be one',
        'on any task in this module: the answer is a class name, not a declaration.',
        '',
        'Graded at **992px**, where each of the three should measure **960px** wide, and at',
        '**375px**, where a container is still the full width of the screen — so if you',
        'reach for a fixed width instead, the narrow check will catch it.',
        '',
        'Use the width switcher above the preview to see it: in the 470-pixel pane a',
        'container looks exactly like no container.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: ROXY },
      checks: [
        {
          // Geometry first. 960 is the container's cap at 992 and it is exact:
          // a frame scrollbar takes the viewport to 977, which is still above
          // the cap, so the measurement does not move.
          type: 'layout',
          selector: '#listing',
          box: 'width',
          approx: 960,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the main element should measure 960px wide, which is what a container caps at from 992 up. If it is 992 there is no container on it yet; if it is 936 there is a container around it as well as on it.',
        },
        {
          // ...and the same at the narrow end, which is what refuses a
          // hard-coded width. A container is the full window below 576.
          type: 'layout',
          selector: '#listing',
          box: 'width',
          min: 340,
          max: 380,
          at: 375,
          message:
            'At 375px the main element should still be the full width of the screen. A container has no maximum below 576px — so a fixed width of 960px, which looks right on a laptop, is a page that scrolls sideways on a phone.',
        },
        {
          type: 'layout',
          selector: '#masthead',
          box: 'width',
          approx: 960,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the header should measure 960px wide. All three landmarks get the class, so that the header, the listing and the footer line up down the same two edges.',
        },
        {
          type: 'layout',
          selector: '#colophon',
          box: 'width',
          approx: 960,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the footer should measure 960px wide. It is the one most easily forgotten, and a footer that runs wider than the content above it is immediately visible.',
        },
        {
          // The class names themselves. Geometry alone would accept a <style>
          // block in the HTML doing the same arithmetic by hand.
          type: 'dom',
          selector: 'main.container',
          count: 1,
          message:
            'The main element does not carry the container class. A width of your own can reach 960px at one window size, and the class is five maximum widths with the media queries already written.',
        },
        {
          type: 'dom',
          selector: 'header.container',
          count: 1,
          message:
            'The header element does not carry the container class.',
        },
        {
          type: 'dom',
          selector: 'footer.container',
          count: 1,
          message:
            'The footer element does not carry the container class.',
        },
        {
          type: 'dom',
          selector: '.container',
          count: 3,
          message:
            'There should be exactly three containers on this page, one per landmark. More than three usually means an extra wrapper has been added around them, which gives that part of the page two gutters down each side.',
        },
        {
          // The wrong element: wrapping in divs rather than classing the
          // landmarks Module 3 taught.
          type: 'dom',
          selector: 'div',
          count: 0,
          message:
            'There is a div on the page now. The class goes on the header, main and footer elements that are already there — wrapping them in divs works, and it adds three elements that mean nothing to a screen reader in place of three that mean something.',
        },
        {
          type: 'dom',
          selector: '.container-fluid',
          count: 0,
          message:
            'Something on the page is a container-fluid. That is the full window width at every size, so it never produces the 960px this task is measuring — page 8 is where it is the right answer.',
        },
      ],
      hint: [
        'Three attributes, one per landmark:',
        '',
        '```html',
        '<header id="masthead" class="container">',
        '<main id="listing" class="container">',
        '<footer id="colophon" class="container">',
        '```',
        '',
        'An element can carry an `id` and a `class` at the same time; the ids are there',
        'because the checks use them, and you should leave them alone.',
        '',
        'If nothing appears to change, look at the preview width. The pane is about 470',
        'pixels and a container has no maximum below 576 — press **992** above the',
        'preview and the gutter down each side appears.',
      ].join('\n'),
      solution: { html: ROXY_CONTAINED },
    },

    // ---------------------------------------------------------------- 7
    {
      id: 'p7-what-a-container-is-not',
      type: 'content',
      title: 'What a container does, exactly',
      blocks: [
        {
          type: 'text',
          md: [
            'It is worth being precise about this class, because a lot gets blamed on it.',
            '',
            '**A container does three things:**',
            '',
            '1. sets a `max-width`, one per breakpoint;',
            '2. centres itself with `margin-left: auto` and `margin-right: auto` — the',
            '   Module 2 Section 4 trick;',
            '3. adds 12 pixels of padding down each side.',
            '',
            'That is the entire rule. Written out, it is CSS you could have produced after',
            'Module 3.',
            '',
            '**And it does not:**',
            '',
            '- put anything in columns. That is `row` and `col`, which is Section 2. A',
            '  container with six divs in it is still six stacked divs.',
            '- change any colour, font or border.',
            '- add any space above or below. The 12 pixels are left and right only.',
            '',
            'The padding is the part worth remembering, because it is not decoration. It is',
            'there to meet the **negative margin** on a `row`, and those two cancel out so',
            'that columns line up with the container\'s edge rather than 12 pixels inside',
            'it. Section 2 page 3 is that arithmetic in full. For now: a `row` expects to be',
            'inside a container, and the padding is why.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'A container is not a layout',
          tabs: ['html'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<main class="container">',
              '  <h2>This week</h2>',
              '  <!-- Four divs inside a container are four stacked divs. -->',
              '  <div class="border p-3">The Third Man</div>',
              '  <div class="border p-3">Rear Window</div>',
              '  <div class="border p-3">Brief Encounter</div>',
              '  <div class="border p-3">The Red Shoes</div>',
              '</main>',
            ].join('\n'),
          },
          caption:
            'Press 992 and the container is doing its job — capped at 960 and centred — and the four films are still a column, because a container has nothing to do with layout. Section 2 is the two class names that put them in a row. The border and p-3 classes here are just so you can see the boxes.',
        },
        {
          type: 'warning',
          md: [
            '**Do not put a container inside a container.**',
            '',
            'It is the most common Bootstrap mistake there is, and it does not look like a',
            'mistake: the page renders, nothing overlaps, and the content is simply a bit',
            'narrower than you meant. Measured at a 992px window, an ordinary container is',
            '960 wide with its text at 936. Put a second container inside it and the text is',
            '**912** — because you now have 12 pixels of padding twice down each side.',
            '',
            'The one exception is the pattern from page 5: a `container-fluid` with a',
            '`container` inside it, which is deliberate, because the outer one exists to',
            'carry a background to the edges and has no maximum of its own to double up.',
          ].join('\n'),
        },
      ],
    },

    // ---------------------------------------------------------------- 8
    {
      id: 'p8-fluid-task',
      type: 'task',
      title: 'Let the banner reach the edges',
      required: true,
      prompt: [
        'The banner at the top of this page is meant to run from one edge of the window to',
        'the other. At the moment it stops where the content does, because it is a',
        '`container` like everything else.',
        '',
        'Change the banner — and only the banner — so that it is full width at every',
        'window size. The listing below it stays exactly as it is.',
        '',
        'Graded at **992px**, where the banner should measure at least **968px** (a',
        '`container` is 960 there and a `container-fluid` is 992, so the floor sits between',
        'them) and the listing should still be **960px**. Also graded at **375px**, where',
        'both are the full width of the screen — which is what catches a hard-coded width.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: BANNER_BOXED },
      checks: [
        {
          // 968 is the midpoint between a container (960) and a fluid one (992,
          // or 977 if the page is tall enough to give the frame a scrollbar),
          // so it separates them either way.
          type: 'layout',
          selector: '#banner',
          box: 'width',
          min: 968,
          at: 992,
          message:
            'At 992px the banner is still 960px wide, which is where a container stops. A container-fluid has no maximum width at all, so it reaches both edges of the window at every size.',
        },
        {
          // The listing is the pin: "only the banner" is half the task.
          type: 'layout',
          selector: '#listing',
          box: 'width',
          approx: 960,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the listing should still measure 960px. It was correct in the starter — a full-width band of colour is a good idea and a full-width line of text is not, which is why only the banner changes.',
        },
        {
          type: 'layout',
          selector: '#banner',
          box: 'width',
          min: 340,
          max: 380,
          at: 375,
          message:
            'At 375px the banner should be the full width of the screen and no wider. A fixed width of 992px gets the laptop measurement right and gives a phone a page that scrolls sideways.',
        },
        {
          type: 'dom',
          selector: 'header.container-fluid',
          count: 1,
          message:
            'The header does not carry the container-fluid class. Stretching it with CSS of your own reaches the same width and leaves the gutter behind: container-fluid keeps the 12 pixels down each side, so the words inside do not touch the glass.',
        },
        {
          type: 'dom',
          selector: 'header.container',
          count: 0,
          message:
            'The header still carries the plain container class as well. The two are alternatives rather than a pair — container-fluid replaces it, and leaving both on means the capped one is still capping.',
        },
        {
          type: 'dom',
          selector: 'main.container',
          count: 1,
          message:
            'The main element has lost its container class. Making the whole page full width does let the banner reach the edges, and it is the thing the container was there to prevent.',
        },
        {
          type: 'dom',
          selector: 'header',
          count: 1,
          message:
            'The header is gone. Deleting the banner certainly stops it being too narrow.',
        },
        {
          type: 'dom',
          selector: 'header h1',
          count: 1,
          message:
            'The heading inside the banner is missing. Only the class on the header changes in this task.',
        },
      ],
      hint: [
        'One class name:',
        '',
        '```html',
        '<header id="banner" class="container-fluid">',
        '```',
        '',
        'Not `container container-fluid`. They are two answers to the same question —',
        '"what is the widest this may be" — and leaving both on means the capped one is',
        'still capping.',
        '',
        'Press **992** above the preview to see it. At 375 the two classes are',
        'indistinguishable, because a container has no maximum below 576 either.',
      ].join('\n'),
      solution: { html: BANNER_FLUID },
    },

    // ---------------------------------------------------------------- 9
    {
      id: 'p9-the-cost',
      type: 'content',
      title: 'What a framework costs',
      blocks: [
        {
          type: 'text',
          md: [
            'A section on loading a framework that never said what it costs would be',
            'advertising. Four things, and they are real:',
            '',
            '**1. Weight.** Bootstrap\'s stylesheet is about 227KB, and the JavaScript',
            'bundle another 78KB. Your page uses perhaps a twentieth of it. On a slow',
            'connection that is a visible delay before anything is styled, in exchange for',
            'a grid you could have written in ninety lines. Real projects strip the unused',
            'parts out at build time; a page with a CDN link does not.',
            '',
            '**2. Class soup.** A heavily utility-classed page looks like this:',
            '',
            '```html',
            '<div class="d-flex justify-content-between align-items-center p-3 mb-4 border rounded bg-light">',
            '```',
            '',
            'Everything about that element is in the HTML, which is the point — you can read',
            'it without opening a stylesheet. It is also eight decisions in an attribute,',
            'and when forty elements look like that, changing the padding of all of them is',
            'a find-and-replace rather than one line.',
            '',
            '**3. Sameness.** You have seen Bootstrap pages. You can recognise the blue, the',
            'rounded corners, the button. A framework gives you a finished-looking page and',
            'a slightly generic one, and getting back out of that is Module 5\'s subject.',
            '',
            '**4. You still have to learn the CSS.** When a Bootstrap page misbehaves, it',
            'misbehaves in CSS — a margin collapsing, a flex item refusing to shrink, a',
            'specificity fight your rule is losing. Nothing debugs that except Modules 2 and',
            '3. A framework is a shortcut past writing CSS, never past understanding it.',
          ].join('\n'),
        },
        {
          type: 'text',
          md: [
            '**So when is it the right answer?**',
            '',
            'When you need a competent-looking interface quickly and nobody is paying for it',
            'to be distinctive: an internal tool, an admin screen, a prototype, a project',
            'where there are five of you and no designer. That is a very large share of the',
            'web development that actually happens.',
            '',
            'When it is the wrong answer: a site whose look is the product, a page that has',
            'to be two kilobytes, or a layout that is genuinely unusual — at which point you',
            'spend longer overriding the framework than you would have spent writing the',
            'thing.',
            '',
            'And the middle road most teams end up on: **take the grid and the spacing scale,',
            'leave the components.** The twelve columns and the `m`/`p` scale are the parts',
            'that are tedious to rewrite and have no house style of their own. The buttons',
            'and cards are the parts that make a page look like Bootstrap.',
          ].join('\n'),
        },
        {
          type: 'example',
          label: 'The same row, written twice',
          tabs: ['html', 'css'],
          libs: ['bootstrap'],
          files: {
            html: [
              '<!-- Bootstrap: no stylesheet, eight words in an attribute. -->',
              '<header class="container d-flex justify-content-between align-items-center p-3 border">',
              '  <h2>The Roxy</h2>',
              '  <nav><a href="#">Tickets</a></nav>',
              '</header>',
              '',
              '<!-- Yours, from Module 2: one class name, nine lines of CSS. -->',
              '<header class="masthead">',
              '  <h2>The Roxy</h2>',
              '  <nav><a href="#">Tickets</a></nav>',
              '</header>',
            ].join('\n'),
            css: [
              '.masthead {',
              '  max-width: 960px;',
              '  margin-left: auto;',
              '  margin-right: auto;',
              '  display: flex;',
              '  justify-content: space-between;',
              '  align-items: center;',
              '  padding: 16px;',
              '  border: 1px solid #dee2e6;',
              '}',
            ].join('\n'),
          },
          caption:
            'Two headers that render almost identically, at 992 and at 375. The first keeps every decision in the HTML and needs no stylesheet; the second keeps them in one named rule you can change in one place. Neither is the right answer in general. The second is why this module comes after three modules of writing CSS rather than instead of them.',
        },
      ],
    },

    // ---------------------------------------------------------------- 10
    {
      id: 'p10-nested-task',
      type: 'task',
      title: 'Fix the doubled gutter',
      required: true,
      prompt: [
        'Somebody has put a `container` inside a `container`. The page looks almost right,',
        'which is what makes this one worth doing: the text is simply a little narrower',
        'than it should be, and there are now two gutters down each side instead of one.',
        '',
        'Fix it. Keep the `<section>` — it is the right element for a block of the page,',
        'and only one of the two class attributes is wrong.',
        '',
        'Graded at **992px**, where the paragraph inside the section should measure about',
        '**936px** (it is 912 now, which is the 24 pixels of extra padding), and at',
        '**375px**, where it should be about **351px** rather than 327.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: { html: NESTED },
      checks: [
        {
          // The symptom, where the student can see it: the inner container's
          // own padding, which is the whole of the bug.
          type: 'style',
          selector: '#intro',
          prop: 'padding-left',
          approx: 0,
          at: 992,
          message:
            'The section still has 12 pixels of padding down each side, which is what a container adds. Inside a container that is already doing it, that padding is the second gutter — it is not decoration and nothing on the page asked for it.',
        },
        {
          // ...and the result, measured: 936 against 912.
          type: 'layout',
          selector: '#intro p',
          box: 'width',
          approx: 936,
          tolerance: 8,
          at: 992,
          message:
            'At 992px the paragraph should measure about 936px, which is the 960px container with its one gutter taken off each side. At 912 it is losing another 12 pixels each side to a second container.',
        },
        {
          type: 'layout',
          selector: '#intro p',
          box: 'width',
          min: 340,
          at: 375,
          message:
            'At 375px the paragraph should measure about 351px — the full screen less one gutter each side. At 327 the gutter is being paid twice, which is more noticeable on a phone than on a laptop because there is so much less width to give away.',
        },
        {
          type: 'dom',
          selector: '.container .container',
          count: 0,
          message:
            'There is still a container inside a container. The only time that is right is a container-fluid carrying a background to the edges with a capped container inside it, and the outer element here is already capped.',
        },
        {
          type: 'dom',
          selector: 'main.container',
          count: 1,
          message:
            'The main element has lost its container class. Taking the outer one off does remove the doubled gutter, and it also uncaps the page — the inner container is 936px wide because its parent is 960, not because it was asked to be.',
        },
        {
          type: 'dom',
          selector: 'section#intro',
          count: 1,
          message:
            'The section is gone. Deleting the element removes the extra container along with it, and a block of a page is exactly what a section is for — only its class attribute was wrong.',
        },
        {
          type: 'dom',
          selector: '#intro.container-fluid',
          count: 0,
          message:
            'The inner container has become a container-fluid, which still carries 12 pixels of padding down each side — so the doubled gutter is exactly where it was. The inner element needs no width class at all: a block already fills its parent.',
        },
        {
          type: 'layout',
          selector: '#listing',
          box: 'width',
          approx: 960,
          tolerance: 4,
          at: 992,
          message:
            'At 992px the main element should still measure 960px wide. The outer container was correct.',
        },
      ],
      hint: [
        'Take the class off the inner one:',
        '',
        '```html',
        '<main id="listing" class="container">',
        '  <h2>This week</h2>',
        '  <section id="intro">',
        '    <p>…</p>',
        '  </section>',
        '</main>',
        '```',
        '',
        'The section does not need a width class of any kind. It is a block-level element,',
        'so it already fills the width its parent gives it — which is what the container',
        'above it is there to decide.',
        '',
        'Why it matters when the page looked fine: a container\'s 12 pixels of padding',
        'exist to cancel the negative margin on a `row`, which is Section 2. Pay it twice',
        'and the columns in that row stop lining up with the edge of the container, which',
        'is a much more visible bug than a slightly narrow paragraph.',
      ].join('\n'),
      solution: { html: NESTED_FIXED },
    },

    // ---------------------------------------------------------------- 11
    {
      id: 'p11-quiz-wrap-up',
      type: 'quiz',
      title: 'Knowledge check: loading a framework',
      required: true,
      questions: [
        {
          q: 'At a 992px window, how wide is a `container`?',
          options: ['992px', '960px', '1140px', 'It depends on its content.'],
          answerIndex: 1,
          explanation:
            'A container caps at 540, 720, 960 and 1140 as the window passes 576, 768, 992 and 1200 — so 960 from 992 up. Below 576 it has no cap at all and is the full window width, which is why adding one is invisible on a phone and why the task on page 6 is graded at 992.',
        },
        {
          q: 'Which three things does `container` do?',
          options: [
            'Caps the width, centres it, and adds padding down each side.',
            'Caps the width, centres it, and puts its children in columns.',
            'Adds a background, a border and a maximum width.',
            'Adds padding, a shadow and a breakpoint.',
          ],
          answerIndex: 0,
          explanation:
            'A max-width per breakpoint, auto margins to centre it, and 12 pixels of padding left and right — nothing else. It changes no colour, adds no space above or below, and does nothing to layout: six divs inside a container are six stacked divs until a row and some col classes arrive in Section 2.',
        },
        {
          q: 'A container inside a container. What is wrong with it?',
          options: [
            'Nothing — it is the standard pattern.',
            'The content gets two gutters down each side, so it is narrower than intended.',
            'The inner one is ignored.',
            'It breaks the page layout entirely.',
          ],
          answerIndex: 1,
          explanation:
            'Both containers add 12 pixels of padding, so the content pays the gutter twice: measured at a 992px window, a paragraph that should be 936 wide comes out 912. It renders perfectly and looks almost right, which is why it is such a common mistake. The one legitimate nesting is a container-fluid carrying a background to the edges with a capped container inside it.',
        },
        {
          q: 'Why does a container have 12 pixels of padding down each side?',
          options: [
            'To stop the text touching the edge of the screen.',
            'To cancel the negative margin a `row` carries, so columns line up with the container edge.',
            'Because 12 is half of the 24-pixel spacing scale.',
            'It is decorative and can be removed safely.',
          ],
          answerIndex: 1,
          explanation:
            'It does keep the text off the glass, which is why the first option is tempting — but the reason it is exactly 12 is that a row has a margin of minus 12 on each side, and the two cancel. That is what makes a column line up with the container\'s own edge rather than sitting a gutter inside it, and Section 2 is where the arithmetic is done in full.',
        },
        {
          q: 'Which is the honest reason NOT to reach for a framework?',
          options: [
            'It is harder than writing the CSS yourself.',
            'Its weight and sameness cost real things, and debugging it still needs the CSS you would have written.',
            'It only works with a CDN.',
            'It cannot be combined with your own stylesheet.',
          ],
          answerIndex: 1,
          explanation:
            '227KB of stylesheet for a twentieth of it, a page that looks recognisably like Bootstrap, and a class attribute holding eight decisions — against a grid and a spacing scale you would otherwise rewrite on every project. And when it misbehaves it misbehaves in CSS, which is why this module comes after three modules of writing it rather than instead of them.',
        },
      ],
    },
  ],
};

export default section;
