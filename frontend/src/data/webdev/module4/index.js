// Module 4 — Bootstrap Grid System.
//
// The module's shape, from the "Final agreed syllabus" section of
// CLAUDEwd3-5.md. All six sections are written. The Module Challenge and the
// Mini Project are not, and are still `null` below.
//
// This module is NOT visible in a production build — see MODULE_4_RELEASED in
// ../index.js.
//
// THIS IS WHERE BOOTSTRAP STARTS, FROM ZERO. CLAUDE.md §8 used to claim Module
// 2 covered "Bootstrap Framework (CDN + Grid Intro)" and "Bootstrap Components
// (Navbar, Carousel)". None of it shipped: the Module 2 that exists is CSS
// Fundamentals and mentions no framework at all. So wd4-setup cannot assume a
// student has ever seen a container, a utility class, or a `<link>` to someone
// else's stylesheet.
//
// HOW BOOTSTRAP REACHES THE FRAME. A page opts in with `libs: ['bootstrap']`
// and the engine injects it — see lib/webdev/libs.js for what was rejected and
// why (a CDN works and is still wrong; a blob: URL is simply broken). Three
// consequences for whoever writes these sections:
//
//   - `cssRule` IS ALMOST USELESS HERE. It asks "did you write this rule?", and
//     in this module the rules live in Bootstrap's stylesheet rather than the
//     student's. Where Module 2 used cssRule for "did you write display: flex",
//     a Bootstrap task uses `dom` on a class selector — "you wrote
//     class='d-none d-md-block'" is a DOM fact. (cssRule is correctly blind to
//     Bootstrap: the injected stylesheet is marked and skipped. A check for
//     `.card { padding }` over an empty student stylesheet fails, as it should.)
//   - GEOMETRY IS WHAT MAKES THIS MODULE HONEST. A `dom` check on `.col-md-6`
//     only proves a string is in an attribute. Every task needs at least one
//     `layout` check — `rel: 'sameRow'`/`'stacked'` or `box: 'width'` — exactly
//     the discipline wd2-flexbox enforced.
//   - TWO GRADING WIDTHS, 375 AND 992, module-wide. Measure frames are created
//     per distinct `at:` width rather than per check, so a rubric page with
//     forty checks at two widths is still two frames. The one exception allowed
//     is a single Challenge task walking all four breakpoints, and only while
//     the four-frame fixture on /webdev-checks keeps passing.
//
// BOOTSTRAP BREAKPOINTS ARE min-width BASED. `d-md-block` applies at 768 AND
// ABOVE, so "below md" must be graded at 767 or less — grading at exactly 768
// measures the desktop branch. The standard 375/992 pair avoids the boundary
// entirely; use 767/768 only where the boundary itself is the lesson.
//
// PREREQUISITES: everything through Module 3, which is where the semantic
// elements (<header>, <nav>, <main>, <section>, <footer>, <span>) were
// introduced. Bootstrap's navbar markup needs them, and Module 1 taught none.

import wd4Setup from './wd4-setup';
import wd4Grid from './wd4-grid';
import wd4Breakpoints from './wd4-breakpoints';
import wd4FlexUtils from './wd4-flex-utils';
import wd4Visibility from './wd4-visibility';
import wd4Spacing from './wd4-spacing';
import wd4Challenge from './wd4-challenge';
import wd4Project from './wd4-project';

/**
 * Every section in the module, written or not.
 *
 * @type {Array<{ id: string, title: string, duration: string, section: object|null }>}
 */
export const SECTIONS = [
  { id: 'wd4-setup', title: 'Loading a Framework', duration: '25 min', section: wd4Setup },
  { id: 'wd4-grid', title: 'Rows and Twelve Columns', duration: '30 min', section: wd4Grid },
  { id: 'wd4-breakpoints', title: 'Column Sizing per Breakpoint', duration: '30 min', section: wd4Breakpoints },
  { id: 'wd4-flex-utils', title: 'Grid Plus Flex Utilities', duration: '30 min', section: wd4FlexUtils },
  { id: 'wd4-visibility', title: 'Responsive Visibility Utilities', duration: '25 min', section: wd4Visibility },
  { id: 'wd4-spacing', title: 'Spacing and Sizing Utilities', duration: '25 min', section: wd4Spacing },
];

/**
 * The Module Challenge — six tasks, pass mark 4, two of them "fix the bug".
 *
 * Kept out of SECTIONS for the reason Modules 1-3 keep theirs out: a section
 * counts as a lesson everywhere else in the app (the sidebar lists it, course
 * progress counts it, `completedLessons` records it), and this is an
 * assignment, recorded against `module104` in `completedAssignments`. See
 * lib/webdev/challenge.js.
 *
 * The two bugs are a PAIR THAT COMES TO THIRTEEN and a VISIBILITY PAIR ON THE
 * WRONG ELEMENTS — deliberately not the two the syllabus first sketched
 * ("columns outside a row" and "d-md-none where d-none d-md-block was meant"),
 * because wd4-grid p7 and wd4-visibility p8 already grade exactly those, and a
 * student who passed the sections would be shown the same puzzle twice.
 */
export const CHALLENGE = wd4Challenge;

/**
 * The Mini Project — "Responsive hero section", five milestones plus a rubric.
 *
 * Kept out of SECTIONS for exactly the reason the challenge is, and recorded
 * against `module104` in `completedProjects` — see lib/webdev/project.js.
 *
 * Its starter is a semantic HTML hero skeleton carrying ZERO Bootstrap classes —
 * no class attribute at all — with `libs: ['bootstrap']`, so every milestone is
 * "add the right classes" rather than "write the CSS". No `continuesFrom`:
 * Module 3's project ends with a hand-written responsive stylesheet, which is
 * the opposite of what this one needs to start from.
 */
export const PROJECT = wd4Project;

export const MODULE = {
  // 104. See ../module1/index.js for why these are 10x and not 1-10.
  moduleId: 104,
  title: 'Bootstrap Grid System',
  emoji: '🧱',
  tagline: 'Let a framework do the column arithmetic, and learn where it stops.',
  hasProject: true,
  outro:
    'That is every section of Module 4. The Module Challenge is next — six tasks in the sidebar ' +
    'that review the whole module, and four of the six passes it. After it comes the Mini Project, ' +
    'where you build a hero section that works at every width using nothing but Bootstrap classes.',
  challengeOutro:
    'That is Module 4 reviewed: containers, rows, columns per breakpoint, flex utilities, ' +
    'visibility and the spacing scale. The Mini Project is the last piece of the module — five ' +
    'milestones that build a responsive hero section, in the sidebar.',
  // Shown when the student FINISHES the Mini Project. See projectOutro in
  // lib/webdev/outro.js.
  //
  // Deliberately names no later module. Module 5 is not released, and a
  // celebration that points at a module a student cannot open is a promise the
  // sidebar does not keep — the released-aware "what comes next" sentence is
  // sectionOutro's job, and it only has one because the registry can tell it
  // whether the next module exists.
  projectOutro:
    'A hero section that reflows on its own, built out of class names rather than media ' +
    'queries — and there is not one line of CSS in the file. Nothing on it is pinned to a ' +
    'width you guessed, and nothing in it is a technique you had not already written by hand.',
};

// Author-time safety net: validate every written section once, on import.
if (import.meta.env?.DEV) {
  import('../../../lib/webdev/validate')
    .then(({ validateSections }) => {
      validateSections([
        ...SECTIONS.filter((s) => s.section).map((s) => s.section),
        CHALLENGE,
        PROJECT,
      ].filter(Boolean));
    })
    .catch(() => { /* never block the lesson on its own linter */ });
}
