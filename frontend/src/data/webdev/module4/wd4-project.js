// Module 4 — the Mini Project.
//
// "Responsive hero section": a kayak club's front page, handed over as correct
// semantic HTML with NOT ONE Bootstrap class on it, turned into a two-column
// hero over five milestones using nothing but class names.
//
// Authoring notes for whoever edits this next:
//
//  - It is NOT a section, for the same reason the challenge is not: a section
//    counts as a lesson everywhere else in the app (sidebar, course progress,
//    `completedLessons`), and this is a project, recorded against `module104`
//    in `completedProjects`. See lib/webdev/project.js.
//  - Shape is otherwise exactly a section's, so `checkSection` validates it and
//    the engine's TaskPage renders its pages. ProjectPager adds the two rules a
//    section does not have: milestone N opens when N-1 passes, and every page
//    shares ONE draft key. All of that is Modules 1-3 unchanged.
//
//  - NO `continuesFrom`, like Module 3's project and unlike Module 2's. This
//    project needs a page that is specifically UNSTYLED — every milestone is
//    "add the right classes" — and the page Module 3's project ends with is a
//    hand-written responsive stylesheet, which is the opposite. So the starter
//    is authored here, every page starts from it, and WebDevProjectPage hands
//    the project over untouched (it only calls withStartingPage when
//    `continuesFrom` is set).
//
//  - THE STARTER CARRIES NO CLASS ATTRIBUTE AT ALL. Not an empty one, not a
//    class of the student's own: none. That is the whole premise — a check may
//    therefore name any Bootstrap class it likes, because every one of them is
//    something the student added, and "the class is not there" is never
//    ambiguous. A test asserts it.
//
//  - EVERY RULE THE SIX SECTIONS AND THE CHALLENGE WERE WRITTEN TO IS IN FORCE:
//      `libs: ['bootstrap']` on every page, and on every measure frame it
//        implies.
//      `tabs: ['html']` only. No CSS tab, no starter CSS, no solution CSS.
//      NO `cssRule` CHECK ANYWHERE — the declarations are in Bootstrap's
//        stylesheet, which `collectLibFreeCss` hides from it.
//      DOM CHECKS ON THE CLASS NAMES PLUS GEOMETRY, on every milestone. A
//        `<style>` block of the student's own fails the class checks; the wrong
//        classes fail the measurements.
//      VISIBILITY BY GEOMETRY, never by a style check on `display`.
//      375 AND 992, AND NOWHERE ELSE. That is a deliberate budget: the rubric
//        re-grades all five milestones at once, and one measure frame per
//        distinct width plus the preview is what it costs. Two widths means
//        THREE FRAMES for the rubric, the same count Modules 2 and 3 ship.
//        Verified in a real browser: all three frames reported every check on
//        three consecutive runs. If a later milestone needs a width of its own,
//        give it one on the MILESTONE page and keep the rubric to these two.
//
//  - WHICH SAMPLE IMAGE. `mountain.jpg`, which the sandbox ships as a 240 by
//    160 inline SVG (see SAMPLE_IMAGES in lib/webdev/sandbox.js). It carries NO
//    width or height attributes, deliberately: at its natural 240px it is
//    visibly too small for a hero, which is what milestone 5's `w-100` is for,
//    and with no height attribute the browser keeps its proportions when the
//    width changes. `logo.png` and `cat.jpg` are not used.
//
//  - CUMULATIVE SOLUTIONS. Milestone N's solution is the whole page as it
//    stands at the END of milestone N, because that is what the student's own
//    editor holds by then. They are assembled from one function below with one
//    argument per milestone, so the six of them cannot drift apart.
//
//  - EVERY NUMBER BELOW WAS MEASURED in a real measure frame with Bootstrap
//    injected exactly as the lesson page injects it:
//
//                                        375px             992px
//      #hero, the starter .........      375               992 (no container)
//      #hero, milestone 1 .........      375               960
//      #hero-row margin-left ......      -12               -12
//      #hero-media / #hero-text ...      375 / 375         400 / 560
//      #hero-text height, m3 ......      161               172
//        ...with the gap deleted ...     129               140
//        ...with align-items gone ..     129               251 (stretched to
//                                                          match the image)
//      #hero-row align-items ......      center            center
//      #hero-text row-gap .........      16                16
//      #hero padding-top, m5 ......      48                48
//      #hero-row margin-top .......      -24               -24
//      #hero-media margin-top .....      24                24
//      #shot width ................      351               376
//        ...before w-100 ...........     240               240
//      the hidden nav .............      0 by 0 at the width it is hidden at
//
//    Two of those decide a threshold. The 172-against-140-against-251 spread is
//    why milestone 3's height is a RANGE at 992 and not an approx: it has to
//    refuse a missing gap in one direction and a missing `align-items-center`
//    in the other. And 400 against 480 is why the column widths are an `approx`
//    with a tolerance of 6 — a floor would accept two halves, which is a
//    reasonable hero and is not the one this project asks for.
//
//  - NO `style` CHECK ON `display`, anywhere. The sandbox resolves an authored
//    value through an absolutely positioned probe, and absolute positioning
//    blockifies display, so `flex` and `none` both resolve to `block`.
//  - Check messages are PLAIN TEXT. TaskPage drops `message` into a <span>;
//    only `prompt` and `hint` go through the Markdown block.

// ---------------------------------------------------------------------------
// The page
//
// A whole document, with a <head> and a <title>, because that is what a page
// the student is handed should look like — buildSrcDoc splices the sandbox into
// a whole page rather than wrapping it.
//
// Every element here was taught: <header>, <nav>, <main>, <footer> and <span>
// arrived in Module 3 Section 1, and the rest is Module 1's list. Every hook a
// check needs is an `id`, so the markup never has to change — which is the
// point of the project.
// ---------------------------------------------------------------------------

/**
 * The hero page, with whatever classes the milestone in question has added.
 *
 * One argument per milestone, so a solution is literally "the starter, with
 * milestones 1 to N done to it" and the six of them cannot disagree.
 */
const page = ({
  hero = '', row = '', media = '', text = '', shot = '', menuNav = '', fullNav = '',
} = {}) => [
  '<!DOCTYPE html>',
  '<html lang="en">',
  '  <head>',
  '    <title>Northbeam Kayak Club</title>',
  '  </head>',
  '  <body>',
  '    <header id="masthead">',
  '      <a id="brand" href="#top">Northbeam Kayak Club</a>',
  `      <nav id="menu-nav"${menuNav ? ` class="${menuNav}"` : ''}>`,
  '        <a href="#join">Menu</a>',
  '      </nav>',
  `      <nav id="full-nav"${fullNav ? ` class="${fullNav}"` : ''}>`,
  '        <a href="#trips">Trips</a>',
  '        <a href="#lessons">Lessons</a>',
  '        <a href="#join">Join</a>',
  '      </nav>',
  '    </header>',
  '',
  `    <main id="hero"${hero ? ` class="${hero}"` : ''}>`,
  `      <div id="hero-row"${row ? ` class="${row}"` : ''}>`,
  `        <div id="hero-media"${media ? ` class="${media}"` : ''}>`,
  `          <img id="shot"${shot ? ` class="${shot}"` : ''} src="mountain.jpg" alt="A kayak on the water at first light">`,
  '        </div>',
  `        <div id="hero-text"${text ? ` class="${text}"` : ''}>`,
  '          <h1>Get on the water this spring</h1>',
  '          <p id="lede">Taster sessions every Saturday from April, boats and buoyancy aids included.</p>',
  '          <a id="cta" href="#join">Book a taster session</a>',
  '        </div>',
  '      </div>',
  '    </main>',
  '',
  '    <footer id="colophon">',
  '      <p>Northbeam Kayak Club, the slipway, Northbeam.</p>',
  '    </footer>',
  '  </body>',
  '</html>',
].join('\n');

/** The page as it arrives: correct markup, and not one class attribute on it. */
const STARTER_PAGE = page();

/** Milestone 1: the hero gets a container and a row. */
const M1_CLASSES = { hero: 'container', row: 'row' };

/** Milestone 2: the two halves become columns that stack on a phone. */
const M2_CLASSES = {
  ...M1_CLASSES,
  media: 'col-12 col-md-5',
  text: 'col-12 col-md-7',
};

/** Milestone 3: the halves line up through their middles, and the text breathes. */
const M3_CLASSES = {
  ...M2_CLASSES,
  row: 'row align-items-center',
  text: 'col-12 col-md-7 d-flex flex-column gap-3',
};

/** Milestone 4: one nav at a time. */
const M4_CLASSES = {
  ...M3_CLASSES,
  menuNav: 'd-md-none',
  fullNav: 'd-none d-md-block',
};

/** Milestone 5: the spacing scale, the gutters, and an image that fills its column. */
const M5_CLASSES = {
  ...M4_CLASSES,
  hero: 'container py-5',
  row: 'row g-4 align-items-center',
  shot: 'w-100',
};

const STARTER = { html: STARTER_PAGE };

// ---------------------------------------------------------------------------
// Checks shared between a milestone and the rubric
//
// Written once and spread into both, because the rubric's job is to re-grade
// every milestone over the finished page, and two copies of a threshold is two
// numbers that can disagree. The rubric's own copies get a "Milestone N:"
// message, which is what makes a failure there point at the right milestone.
//
// Every check below is true of the FINISHED page as well as of the milestone
// that introduced it — which is not automatic. Milestone 1 cannot measure
// "#hero-media is 960 wide" to prove the row, for instance, because milestone 2
// makes it 400: the row is proved by its negative margin instead, which
// survives every later milestone including `g-4`.
// ---------------------------------------------------------------------------

/** Milestone 1 — the container and the row. */
const M1_CHECKS = [
  {
    // FIRST: the container, at the only width where it is visible. 960 against
    // 992 is "is there a container at all".
    type: 'layout',
    selector: '#hero',
    box: 'width',
    approx: 960,
    tolerance: 4,
    at: 992,
    message:
      'At 992px the hero should measure 960px wide, which is what a container caps at from 992 up. At 992 there is no container on it yet; at 936 there is a container around it as well as on it, which pays the gutter twice.',
  },
  {
    // ...and the same at the narrow end, which is what refuses a width of your
    // own. A container has no maximum below 576.
    type: 'layout',
    selector: '#hero',
    box: 'width',
    min: 340,
    max: 380,
    at: 375,
    message:
      'At 375px the hero should still be the full width of the screen. A container has no maximum below 576px, so a width of 960px of your own is right on a laptop and gives a phone a page that scrolls sideways.',
  },
  {
    // The row, proved by the one thing only a row has. Deliberately NOT by
    // measuring the columns: this check has to stay true once milestone 2
    // makes them 400 and 560.
    type: 'style',
    selector: '#hero-row',
    prop: 'margin-left',
    approx: -12,
    at: 992,
    message:
      'The hero row has no negative left margin, so it is not a row. That margin of minus 12 is what a row has and nothing else does: it pulls the row out past the container padding, so that the first column lines up with the container edge rather than sitting a gutter inside it.',
  },
  {
    type: 'dom',
    selector: 'main#hero.container',
    count: 1,
    message:
      'The main element does not carry the container class. A max-width and a pair of auto margins of your own reach the same 960px at one window size, and the class is five maximum widths with the media queries already written.',
  },
  {
    type: 'dom',
    selector: '#hero-row.row',
    count: 1,
    message:
      'The hero row div does not carry the row class. Writing the flex rules yourself reaches a similar arrangement and misses the negative margin, which is the part that makes a column line up with the edge of the container.',
  },
  {
    type: 'dom',
    selector: '.container .container, .row .row',
    count: 0,
    message:
      'There is a container inside a container, or a row inside a row. This page has one of each: the container on the main element, and the row directly inside it.',
  },
  {
    type: 'dom',
    selector: '.container-fluid',
    count: 0,
    message:
      'Something on the page is a container-fluid. That is the full window width at every size, so it never produces the 960px this project measures — a hero that runs to both edges is a real design and it is not this one.',
  },
];

/** Milestone 2 — the two columns, stacked on a phone. */
const M2_CHECKS = [
  {
    // FIRST: the split itself. 400 against 480 (two halves) against 960 (no
    // column class).
    type: 'layout',
    selector: '#hero-media',
    box: 'width',
    approx: 400,
    tolerance: 6,
    at: 992,
    message:
      'At 992px the picture column should be 400px wide, which is five twelfths of the 960px row. At 480 it is a half, which is a reasonable hero and not this one; at 960 it has no column class at the md breakpoint yet.',
  },
  {
    type: 'layout',
    selector: '#hero-text',
    box: 'width',
    approx: 560,
    tolerance: 6,
    at: 992,
    message:
      'At 992px the text column should be 560px, which is seven twelfths. Five and seven come to twelve: if the text column is 480 the pair is six and six, and if it is 400 the two numbers come to ten and a sixth of the row is empty.',
  },
  {
    type: 'layout',
    selector: '#hero-row > div',
    rel: 'sameRow',
    at: 992,
    message:
      'At 992px the picture and the text should be side by side. If they are stacked, either one of them has no md rung or the two numbers come to more than twelve.',
  },
  {
    type: 'layout',
    selector: '#hero-row > div',
    rel: 'stacked',
    at: 375,
    message:
      'At 375px the picture and the text should be one above the other, with the picture first. A 150-pixel column of text beside a 150-pixel picture is the layout col-12 exists to prevent.',
  },
  {
    type: 'layout',
    selector: '#hero-media',
    box: 'width',
    min: 340,
    max: 380,
    at: 375,
    message:
      'At 375px the picture column should be the full width of the screen. If it is about 156, the five-twelfths split is applying on a phone too, which means a class is missing its infix.',
  },
  {
    type: 'dom',
    selector: '#hero-media.col-12',
    count: 1,
    message:
      'The picture column does not carry col-12. That is the rung a phone sees: a line of its own, from zero up, until something more specific about the width takes over.',
  },
  {
    type: 'dom',
    selector: '#hero-media.col-md-5',
    count: 1,
    message:
      'The picture column does not carry col-md-5. Five twelfths from 768 up, which is the narrower of the two halves of the hero.',
  },
  {
    type: 'dom',
    selector: '#hero-text.col-12',
    count: 1,
    message:
      'The text column does not carry col-12.',
  },
  {
    type: 'dom',
    selector: '#hero-text.col-md-7',
    count: 1,
    message:
      'The text column does not carry col-md-7. Seven twelfths is what pairs with the picture column five — a hero usually gives the words more room than the photograph.',
  },
  {
    type: 'dom',
    selector: '#hero-media.col-5, #hero-text.col-7, #hero-media.col-6, #hero-text.col-6',
    count: 0,
    message:
      'One of the column classes has no infix, or the split is six and six. A class with no breakpoint in it applies from zero up, so col-5 is five twelfths of a 375-pixel phone — which is 156 pixels of photograph beside 219 of text.',
  },
];

/** Milestone 3 — vertical alignment, and space between the hero items. */
const M3_CHECKS = [
  {
    // FIRST, and it is the check that can see both halves of this milestone at
    // once: 172 is right, 140 is a missing gap, and 251 is a missing
    // align-items-center (the column stretched to match the picture).
    type: 'layout',
    selector: '#hero-text',
    box: 'height',
    min: 160,
    max: 200,
    at: 992,
    message:
      'At 992px the text column should be about 172px tall. At about 140 the three items in it have no space between them, which is the gap class; at about 251 the column has stretched to the full height of the row to match the picture beside it, which is what align-items-center stops it doing.',
  },
  {
    type: 'style',
    selector: '#hero-row',
    prop: 'align-items',
    value: 'center',
    at: 992,
    message:
      'The hero row is not set to align-items: center. Without it the default is stretch, so the shorter of the two columns is pulled to the height of the taller one and its text sits at the top rather than level with the middle of the picture.',
  },
  {
    type: 'layout',
    selector: '#hero-text',
    box: 'height',
    min: 150,
    max: 185,
    at: 375,
    message:
      'At 375px the text column should be about 161px tall — the heading, the strapline and the button with 16 pixels between each. At about 129 there is no space between them at all.',
  },
  {
    type: 'style',
    selector: '#hero-text',
    prop: 'row-gap',
    approx: 16,
    at: 375,
    message:
      'The text column has no 16px gap between its items. Step 3 of the spacing scale is 1rem, and the gap class sets the shorthand, so it spaces them whichever direction the column happens to be running in.',
  },
  {
    type: 'dom',
    selector: '#hero-row.align-items-center',
    count: 1,
    message:
      'The hero row does not carry align-items-center.',
  },
  {
    type: 'dom',
    selector: '#hero-text.d-flex',
    count: 1,
    message:
      'The text column does not carry d-flex. Without it the direction and gap classes have no flex container to describe, and a gap on something that is not laying anything out does nothing at all.',
  },
  {
    type: 'dom',
    selector: '#hero-text.flex-column',
    count: 1,
    message:
      'The text column does not carry flex-column. A d-flex on its own is a row, which would put the heading, the strapline and the button side by side.',
  },
  {
    type: 'dom',
    selector: '#hero-text.gap-3',
    count: 1,
    message:
      'The text column does not carry gap-3. A margin on each of the three items reaches a similar look and puts space outside the first and last ones too, which is what a gap exists not to do.',
  },
  {
    type: 'dom',
    selector: '#hero-text.flex-row, #hero-row.align-items-start, #hero-row.align-items-end',
    count: 0,
    message:
      'One of the classes is close and not right. flex-row puts the three text items in a line; align-items-start is the stretch problem with extra steps, and align-items-end hangs both columns off the bottom of the row.',
  },
];

/** Milestone 4 — one nav at a time. */
const M4_CHECKS = [
  {
    type: 'layout',
    selector: '#full-nav',
    box: 'width',
    max: 0,
    at: 375,
    message:
      'At 375px the full nav should have no box at all, and it still has one — so a phone is being shown both navs, one above the other. An element hidden with display: none has no box, which is why the page closes up around it.',
  },
  {
    type: 'layout',
    selector: '#menu-nav',
    box: 'width',
    min: 100,
    at: 375,
    message:
      'At 375px the compact nav should have a box of its own. If it has none, both navs are hidden on a phone and the page has no navigation at all — d-md-none hides from 768 UP, so it should leave a phone alone.',
  },
  {
    type: 'layout',
    selector: '#menu-nav',
    box: 'width',
    max: 0,
    at: 992,
    message:
      'At 992px the compact nav should have no box. If it still has one, a laptop is being shown the Menu link as well as the three real links.',
  },
  {
    type: 'layout',
    selector: '#full-nav',
    box: 'width',
    min: 100,
    at: 992,
    message:
      'At 992px the full nav should have a box. If it has none, the d-none is applying at every width with nothing overriding it above 768, which is a long way of deleting the three links.',
  },
  {
    type: 'dom',
    selector: 'nav#menu-nav.d-md-none',
    count: 1,
    message:
      'The compact nav does not carry d-md-none. It needs no partner class: below 768 a nav is visible anyway, so "hidden from 768 up" is the whole instruction.',
  },
  {
    type: 'dom',
    selector: 'nav#full-nav.d-none',
    count: 1,
    message:
      'The full nav does not carry d-none. That is the half of the pair a phone sees, and it is the one people leave out — d-md-block says nothing about widths below 768, and a nav is already a block there.',
  },
  {
    type: 'dom',
    selector: 'nav#full-nav.d-md-block',
    count: 1,
    message:
      'The full nav does not carry d-md-block. Without it the d-none applies at every width and the three links are never seen at all.',
  },
  {
    type: 'dom',
    selector: '#menu-nav.d-none, #full-nav.d-md-none',
    count: 0,
    message:
      'The two navs have each other\'s classes. d-none hides from zero up and d-md-none hides from 768 up, so this way round a phone gets the full nav and a laptop gets the Menu link.',
  },
  {
    type: 'dom',
    selector: '.invisible',
    count: 0,
    message:
      'Something carries the invisible class. visibility: hidden keeps the element box and stops painting it, so the header ends up with a nav-shaped gap in it as well as the nav that is showing.',
  },
];

/** Milestone 5 — the spacing scale, the gutters, and the picture. */
const M5_CHECKS = [
  {
    // FIRST: the picture, which is the visible half of this milestone. 376
    // against the 240 it has been at all along.
    type: 'layout',
    selector: '#shot',
    box: 'width',
    approx: 376,
    tolerance: 8,
    at: 992,
    message:
      'At 992px the picture should be about 376px wide, which is its column less the 12 pixels of gutter padding on each side. At 240 it is still at its natural size, which is a small photograph in a wide column — w-100 is width: 100 percent, and the picture keeps its proportions because it has no height attribute telling it otherwise. A number close to 376 but not equal to it means the column itself has moved: padding on all four sides of the hero rather than two, or a gutter class that is not step 4.',
  },
  {
    type: 'layout',
    selector: '#shot',
    box: 'width',
    approx: 351,
    tolerance: 8,
    at: 375,
    message:
      'At 375px the picture should be about 351px wide — the full column, less its gutter. A fraction of the parent is right at both widths, which a number of pixels never is.',
  },
  {
    type: 'style',
    selector: '#hero',
    prop: 'padding-top',
    approx: 48,
    at: 992,
    message:
      'The hero has no 48px of padding above it. 48 pixels is 3rem, which is step 5 of the scale, and the y in the class name is the top and bottom pair.',
  },
  {
    type: 'style',
    selector: '#hero',
    prop: 'padding-top',
    approx: 48,
    at: 375,
    message:
      'At 375px the hero should have the same 48px of padding above it. The spacing scale is in rem and nothing in it is responsive: p-5 is 48 pixels at 320 pixels wide and at 2560, and the only way a spacing class changes with the window is an infix.',
  },
  {
    type: 'style',
    selector: '#hero-media',
    prop: 'margin-top',
    approx: 24,
    at: 375,
    message:
      'At 375px the columns have no 24px of top margin, so the stacked picture and text are hard against each other. The vertical gutter defaults to ZERO, which is why a row that wraps needs a gutter class at all — and a phone is where that matters most, because on a phone every row is wrapped.',
  },
  {
    type: 'style',
    selector: '#hero-row',
    prop: 'margin-top',
    approx: -24,
    at: 992,
    message:
      'The hero row has no negative top margin. It cancels the top margin on the first line of columns, exactly as the negative side margins cancel their padding — without it the whole row would start 24 pixels lower than it should.',
  },
  {
    type: 'dom',
    selector: 'main#hero.py-5',
    count: 1,
    message:
      'The hero does not carry py-5. Read it out of the grammar: p is padding, y is the top and bottom pair, step 5 is 3rem which is 48 pixels.',
  },
  {
    type: 'dom',
    selector: '#hero-row.g-4',
    count: 1,
    message:
      'The hero row does not carry g-4. Step 4 is 24 pixels, and a g with no axis letter sets both directions — the horizontal half puts the gutter back where it already was, and the vertical half is the part you can see.',
  },
  {
    type: 'dom',
    selector: '#shot.w-100',
    count: 1,
    message:
      'The picture does not carry w-100. Note that this is a percentage rather than a step on the spacing scale: w-100 is the full width of its parent, where p-5 is 48 pixels.',
  },
  {
    type: 'dom',
    selector: '#hero.p-5, #hero-row.g-0, #hero-row.g-5, #shot.w-50, #shot.w-75',
    count: 0,
    message:
      'One of the classes is close and not right. p-5 puts 48 pixels on all four sides rather than above and below; g-0 turns the gutters off; g-5 sets the horizontal gutter to 48, so the row pulls back 24 each side while its container only pads 12 and the page scrolls sideways; w-50 and w-75 are fractions of the column rather than all of it.',
  },
];

/** The same check, re-messaged for the rubric. */
const asRubric = (check, label) => ({ ...check, message: `${label} ${check.message}` });

// ---------------------------------------------------------------------------
// The project
// ---------------------------------------------------------------------------

/**
 * The Module 4 Mini Project.
 *
 * Same shape as a lesson section (id / title / pages), so `checkSection`
 * validates it and TaskPage renders its pages. The last page carries
 * `role: 'rubric'`, which tells ProjectPager it is the final checklist rather
 * than a sixth milestone. No `continuesFrom` — see the note at the top.
 */
const wd4Project = {
  id: 'wd4-project',
  title: 'Responsive hero section',
  // Shown on the rubric page once the whole project passes. Authored here
  // rather than inside ProjectPager, because what becomes of the page is a fact
  // about the module — and this one names no later module on purpose, because
  // the one after it is not released.
  completeNote:
    'A hero that reflows on its own, and there is not one line of CSS in the file. Keep '
    + 'editing if you like: the checklist re-runs every time you press Run.',
  pages: [
    // --- Milestone 1 ---------------------------------------------------------
    {
      id: 'm1-container-row',
      type: 'task',
      required: true,
      title: 'Milestone 1 — A container and a row',
      prompt: [
        'This is the Northbeam Kayak Club front page, and the HTML is already right: a',
        'header with two navs, a hero with a picture and some words, a footer. Every',
        'element is the one that belongs there.',
        '',
        'What it has is **not one Bootstrap class**. So the words run from one edge of a',
        'wide screen to the other, the picture sits above the text at every width, and the',
        'two navs are both visible at once.',
        '',
        'Over five milestones you are going to turn it into a hero section that works at',
        'every width, and **every milestone is a class name**. There is no CSS tab on any',
        'page of this project, and you will not need one — the HTML never changes either,',
        'apart from the class attributes you add to it.',
        '',
        'Start with the two outermost classes:',
        '',
        '1. `container` on the `<main id="hero">`',
        '2. `row` on the `<div id="hero-row">` inside it',
        '',
        'Nothing will appear to happen to the row yet — it has no columns in it until',
        'milestone 2 — but it is doing something measurable, and one of the checks reads',
        'it: a row carries a **negative margin of 12 pixels** down each side, and nothing',
        'else on the page does.',
        '',
        'Graded at **992px**, where the hero should measure **960px** — what a container',
        'caps at from 992 up — and at **375px**, where it should still be the full width of',
        'the screen, which is what refuses a width of your own.',
        '',
        'Two things to know before you start. The **↺ Reset** button above the editor',
        'empties this project back to the page as it arrived, and because the whole project',
        'is one document that throws away work from every milestone. And every',
        'width-dependent check in this project is graded at **375px** and **992px** — never',
        'at the width of the preview pane, which is about 470 and below every Bootstrap',
        'breakpoint. Use the width switcher above the preview constantly.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: STARTER,
      checks: M1_CHECKS,
      hint: [
        '- Two attributes, and the ids stay exactly as they are — the checks use them:',
        '  `<main id="hero" class="container">` and `<div id="hero-row" class="row">`.',
        '- If nothing appears to change, look at the preview width. The pane is about 470',
        '  pixels and a container has no maximum below 576, so a container looks exactly',
        '  like no container down there. Press **992** above the preview and the gutter down',
        '  each side appears.',
      ].join('\n'),
      solution: { html: page(M1_CLASSES) },
    },

    // --- Milestone 2 ---------------------------------------------------------
    {
      id: 'm2-columns',
      type: 'task',
      required: true,
      title: 'Milestone 2 — Two columns that stack on a phone',
      prompt: [
        'Now the row gets something to arrange. The picture and the words are two divs',
        'inside it, and at the moment they are two full-width blocks.',
        '',
        'Make them a **two-column hero on a laptop** and a **stack on a phone**. Two',
        'classes each:',
        '',
        '1. `#hero-media` — the full row up to 767, then **five twelfths** from 768 up',
        '2. `#hero-text` — the full row up to 767, then **seven twelfths** from 768 up',
        '',
        'Five and seven come to twelve, which is the rule that matters in a row. The words',
        'get the wider half: a hero usually has more to say than the photograph does.',
        '',
        'Both of them need the `col-12` as well as the infixed class. It changes nothing',
        'on its own — Bootstrap already gives a row child a width of 100 percent — and it',
        'is the only place a reader can find out what the layout does on a phone.',
        '',
        'Graded at **992px**, where the picture column should be **400px** and the text',
        'column **560px**, side by side, and at **375px**, where both should be the full',
        '**375** and stacked, picture first.',
        '',
        'Press 375 and then 992 above the preview as you go. In the pane as it sits, a',
        '`col-md-5` does nothing at all.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: STARTER,
      checks: M2_CHECKS,
      hint: [
        '- Two classes on each of the two divs, and the ids stay:',
        '  `<div id="hero-media" class="col-12 col-md-5">` and',
        '  `<div id="hero-text" class="col-12 col-md-7">`.',
        '- If the two are still stacked at 992, add your two numbers up. Anything over',
        '  twelve wraps, and it wraps silently — `col-md-5` beside `col-md-8` comes to',
        '  thirteen and looks exactly like a missing class.',
      ].join('\n'),
      solution: { html: page(M2_CLASSES) },
    },

    // --- Milestone 3 ---------------------------------------------------------
    {
      id: 'm3-align',
      type: 'task',
      required: true,
      title: 'Milestone 3 — Lined up, and given some air',
      prompt: [
        'The hero is two columns now and it still looks wrong, for two reasons you can see',
        'at **992**.',
        '',
        'The text column is **stretched to the full height of the row** — that is the',
        'default, `stretch` — so the words start level with the top of the picture and',
        'there is a space underneath them. And the heading, the strapline and the button',
        'are jammed together, because nothing has said how far apart they should be.',
        '',
        'Both are flex-utility questions, and the two classes go on different elements:',
        '',
        '1. on `#hero-row` — line the two columns up **through their middles**',
        '2. on `#hero-text` — make it a **flex column** with **16 pixels** between its',
        '   three items',
        '',
        'That second one is three classes rather than one: a flex container, a direction,',
        'and the gap. Work the gap step out from the scale — 16 pixels is one of the six',
        'values, and it is not step 1.',
        '',
        'A `row` is already a flex container, which is why the first of the two needs no',
        '`d-flex` beside it. `#hero-text` is an ordinary div and does.',
        '',
        'Graded at **992px**, where the text column should be about **172px** tall and the',
        'row should be set to centre its items, and at **375px**, where the text column',
        'should be about **161px** tall with a 16-pixel gap between its items.',
        '',
        'Those two heights are the whole of this milestone, measured: about **140** means',
        'the gap is missing, and about **251** means the column is still stretched to match',
        'the picture beside it.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: STARTER,
      checks: M3_CHECKS,
      hint: [
        '- The row: `<div id="hero-row" class="row align-items-center">`. Alignment is',
        '  usually the same decision at every width, so it needs no infix — it is the',
        '  *direction* that changes with the window, and this row never changes direction.',
        '- The text column: `<div id="hero-text" class="col-12 col-md-7 d-flex flex-column',
        '  gap-3">`. A column class and a flex class on the same element is the normal',
        '  thing rather than a clash: the grid decides how wide the cell is, and the flex',
        '  utilities decide what happens inside it.',
      ].join('\n'),
      solution: { html: page(M3_CLASSES) },
    },

    // --- Milestone 4 ---------------------------------------------------------
    {
      id: 'm4-nav',
      type: 'task',
      required: true,
      title: 'Milestone 4 — One nav at a time',
      prompt: [
        'The header has two navs in it, and it has had since the page arrived: a compact',
        'one with a single Menu link, and a full one with three. At the moment **both are',
        'visible at every width**, one above the other.',
        '',
        'Make exactly one of them visible at a time:',
        '',
        '1. `#menu-nav` — shown up to 767, hidden from 768 up',
        '2. `#full-nav` — hidden up to 767, shown from 768 up',
        '',
        'One of them needs one class and the other needs two. Work out which from the way',
        'a `<nav>` behaves when nothing has been said about it.',
        '',
        'Graded at **375px**, where the compact nav should have a box and the full one',
        'should have **none at all** — a width of zero — and at **992px**, where it is the',
        'other way round.',
        '',
        'That is how visibility is graded all through this module: by whether the element',
        'still takes up a line of the page. Which also rules out `invisible` — that one is',
        '`visibility: hidden`, which keeps the box and merely stops painting it, so the',
        'header would have a nav-shaped gap in it as well as the nav that is showing.',
        '',
        'One honest note while you do it, because Section 5 made the point and it applies',
        'here: **this is the pattern hiding is actually for.** Two navs is two copies of the',
        'same links to keep in step, and that is a real cost — but a Menu link and a list of',
        'three are genuinely different things, not one element with different padding.',
        'Hiding the opening times would be the version of this that is wrong.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: STARTER,
      checks: M4_CHECKS,
      hint: [
        '- `<nav id="menu-nav" class="d-md-none">` and',
        '  `<nav id="full-nav" class="d-none d-md-block">`.',
        '- The asymmetry is the thing to understand rather than memorise. A `<nav>` is',
        '  visible by default, so "hidden from 768 up" needs nothing underneath it. "Hidden',
        '  up to 767" has to actually hide it first — which is what `d-none` does — and then',
        '  `d-md-block` hands it back. If both navs show on a phone, the full one is missing',
        '  its `d-none`; if neither shows anywhere, it has the `d-none` and nothing',
        '  overriding it.',
      ].join('\n'),
      solution: { html: page(M4_CLASSES) },
    },

    // --- Milestone 5 ---------------------------------------------------------
    {
      id: 'm5-spacing',
      type: 'task',
      required: true,
      title: 'Milestone 5 — Spacing, gutters, and a picture that fits',
      prompt: [
        'Last milestone, and it is the one that makes the difference between correct and',
        'finished. Three classes, one from each family in Section 6.',
        '',
        '**1. The hero is hard against the header and the footer.** Give `#hero` **48',
        'pixels of padding above and below it** — and only above and below, which is the',
        '`y` pair. Work the step out from the scale: 48 is the top of it.',
        '',
        '**2. On a phone the picture and the text touch.** The horizontal gutter between',
        'columns is 24 pixels by default and the **vertical one is zero**, which is why a',
        'row that wraps has its second column hard against the first. Give `#hero-row` a',
        'gutter of **24 pixels in both directions**, with one class — the step-4 one.',
        '',
        '**3. The picture is 240 pixels wide**, which is its natural size and far too small',
        'for a hero. Make `#shot` **the full width of its column**. That is a sizing class,',
        'and the number in it is a percentage rather than a step on the spacing scale.',
        '',
        'The picture keeps its proportions on its own: it has no `height` attribute, so the',
        'browser works the height out from the width it is given.',
        '',
        'Graded at **992px**, where the picture should be about **376px** wide and the row',
        'should have the negative top margin a vertical gutter brings with it, and at',
        '**375px**, where the picture should be about **351px**, the hero should still have',
        'its 48 pixels of padding, and the stacked columns should have **24px** between',
        'them.',
        '',
        'Two classes that will not pass, and there is a check for each: `g-5`, which sets',
        'the horizontal gutter to 48 so the row sticks out past its container and the page',
        'scrolls sideways, and `p-5`, which is 48 pixels on all four sides rather than two.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: STARTER,
      checks: M5_CHECKS,
      hint: [
        '- `<main id="hero" class="container py-5">`, `<div id="hero-row" class="row g-4',
        '  align-items-center">`, `<img id="shot" class="w-100" …>`. Each one goes beside',
        '  the classes already on that element rather than replacing them.',
        '- The step numbers are the part worth memorising, because they are not a sequence:',
        '  **0, 4, 8, 16, 24, 48** for steps 0 to 5. So 48 pixels is step 5 and 24 is step',
        '  4 — and `w-100` is not on that scale at all, because the sizing classes are',
        '  percentages of the parent.',
      ].join('\n'),
      solution: { html: page(M5_CLASSES) },
    },

    // --- The rubric ----------------------------------------------------------
    //
    // Every item re-checks the finished page. A milestone's checks grade only
    // what that milestone added; these grade the whole page at once, so a class
    // deleted while adding the spacing is caught here, by name and by milestone.
    // The content checks are here for the same reason: this project styles a
    // page rather than writing one, and a heading deleted on the way to
    // milestone 5 would leave half the class names describing nothing.
    {
      id: 'rubric',
      role: 'rubric',
      type: 'task',
      required: true,
      title: 'Your hero section, checked',
      prompt: [
        'This is the whole page, checked against everything the project asked for — not',
        'just the last milestone. It runs the moment you open it, and again every time you',
        'press **Run**.',
        '',
        'Any item below that has not ticked names what is missing. An item from an earlier',
        'milestone failing here means a class got deleted or replaced on the way to the',
        'end — the editor beside it is your page, so fix it right there and run it again.',
        '',
        'As on every milestone, the layout items are graded at **375px** and **992px**, not',
        'at the width of the preview pane. Step through both before you call it done: the',
        'checks can tell you the numbers are right, and only you can tell whether it looks',
        'like a hero.',
      ].join('\n'),
      tabs: ['html'],
      libs: ['bootstrap'],
      starter: STARTER,
      checks: [
        // --- The page is still the page -------------------------------------
        {
          type: 'dom',
          selector: '#hero h1',
          count: 1,
          textNonEmpty: true,
          message: 'The hero still has its heading, and it is not empty.',
        },
        {
          type: 'dom',
          selector: '#lede',
          count: 1,
          textNonEmpty: true,
          message: 'The strapline under the heading is still there.',
        },
        {
          type: 'dom',
          selector: '#cta',
          attr: 'href',
          attrNonEmpty: true,
          count: 1,
          textNonEmpty: true,
          message: 'The booking link is still there, with its text and its href.',
        },
        {
          type: 'every',
          selector: 'img',
          attr: 'alt',
          attrNonEmpty: true,
          minCount: 1,
          message: 'The photograph is still on the page, and still has its alt text.',
        },
        {
          type: 'dom',
          selector: '#shot',
          attr: 'src',
          attrValue: 'mountain.jpg',
          count: 1,
          message: 'The photograph still points at the file it arrived with.',
        },
        {
          type: 'dom',
          selector: '#full-nav a',
          count: 3,
          textNonEmpty: true,
          message: 'The full nav still has all three of its links.',
        },
        {
          type: 'dom',
          selector: '#menu-nav a',
          minCount: 1,
          textNonEmpty: true,
          message: 'The compact nav still has its Menu link.',
        },
        {
          type: 'dom',
          selector: '#brand',
          count: 1,
          textNonEmpty: true,
          message: 'The club name is still at the top of the page.',
        },
        {
          type: 'dom',
          selector: 'footer p',
          minCount: 1,
          textNonEmpty: true,
          message: 'The footer is still there, with the address in it.',
        },
        // --- The five milestones, re-graded ---------------------------------
        ...M1_CHECKS.map((c) => asRubric(c, 'Milestone 1:')),
        ...M2_CHECKS.map((c) => asRubric(c, 'Milestone 2:')),
        ...M3_CHECKS.map((c) => asRubric(c, 'Milestone 3:')),
        ...M4_CHECKS.map((c) => asRubric(c, 'Milestone 4:')),
        ...M5_CHECKS.map((c) => asRubric(c, 'Milestone 5:')),
      ],
      hint: [
        '- Read the failing item and find that class in your page. The items are in',
        '  milestone order and each one says which milestone it came from, so a run of',
        '  failures in one block usually means one deleted class rather than five.',
        '- If several items fail at once, check that you added classes beside the ones',
        '  already there rather than replacing them. `class="row"` written over',
        '  `class="row align-items-center"` takes milestone 3 away while doing milestone 5,',
        '  and the symptom is a block of items from the middle of the list going out',
        '  together.',
      ].join('\n'),
      solution: { html: page(M5_CLASSES) },
    },
  ],
};

export default wd4Project;
