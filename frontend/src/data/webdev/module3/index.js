// Module 3 — Responsive Design Foundations.
//
// The module's shape, from the "Final agreed syllabus" section of
// CLAUDEwd3-5.md. All six sections, the Module Challenge and the Mini Project
// are written, which is the whole module.
//
// This module is NOT visible in a production build — see MODULE_3_RELEASED in
// ../index.js, which is the one line the release phase flips.
//
// WHY THESE SIX SECTIONS AND NOT THE ONES IN CLAUDE.md §8. The original outline
// re-taught Module 2 Section 6: "Why Responsive? Fixed vs Fluid" is
// wd2-responsive p1, and "Viewport Meta Tag & Mobile-First" is its p1 tip plus
// p6 plus a GRADED task at p10. Both were dropped as sections and survive as a
// recap paragraph in wd3-audit. The two freed slots went to responsive images
// and CSS Grid, both genuinely new — CLAUDEwd2.md deferred Grid with "could go
// in a later module", and this is that module.
//
// PREREQUISITES, read off what Modules 1 and 2 actually teach rather than off
// any outline:
//   - CSS available: selectors and the cascade, text and colour, px/rem/%, the
//     box model, box-sizing, display block/inline/inline-block, margin auto,
//     all of flexbox including gap/wrap/flex-grow, @media with max-width and
//     min-width, mobile-first, transition and :hover.
//   - HTML available: Module 1's tag list ONLY, which has no <nav>, <header>,
//     <main>, <section>, <footer> or <span>. wd3-audit is where those are
//     introduced, and <picture>/<source> arrive in wd3-images. The tag
//     allowlist in sections.test.mjs is extended cumulatively from Module 1's,
//     so the guard against using an untaught element keeps working.

import wd3Audit from './wd3-audit';
import wd3Units from './wd3-units';
import wd3Images from './wd3-images';
import wd3Breakpoints from './wd3-breakpoints';
import wd3FlexWrap from './wd3-flex-wrap';
import wd3Grid from './wd3-grid';
import wd3Challenge from './wd3-challenge';
import wd3Project from './wd3-project';

/**
 * Every section in the module, written or not.
 *
 * @type {Array<{ id: string, title: string, duration: string, section: object|null }>}
 */
export const SECTIONS = [
  { id: 'wd3-audit', title: 'What Actually Breaks', duration: '30 min', section: wd3Audit },
  { id: 'wd3-units', title: 'Units for Fluid Layout', duration: '30 min', section: wd3Units },
  { id: 'wd3-images', title: 'Responsive Images and Media', duration: '30 min', section: wd3Images },
  { id: 'wd3-breakpoints', title: 'Breakpoint Systems', duration: '30 min', section: wd3Breakpoints },
  { id: 'wd3-flex-wrap', title: 'Responsive Without Media Queries', duration: '25 min', section: wd3FlexWrap },
  { id: 'wd3-grid', title: 'CSS Grid for Responsive Layout', duration: '30 min', section: wd3Grid },
];

/**
 * The Module Challenge — six tasks, pass mark 4, two of them "fix the bug".
 *
 * Kept out of SECTIONS for the reason Modules 1 and 2 keep theirs out: a
 * section counts as a lesson everywhere else in the app (the sidebar lists it,
 * course progress counts it, `completedLessons` records it), and this is an
 * assignment, recorded against `module103` in `completedAssignments`. See
 * lib/webdev/challenge.js.
 */
export const CHALLENGE = wd3Challenge;

/**
 * The Mini Project — "Reflow a Fixed Card", four milestones plus a rubric.
 *
 * Kept out of SECTIONS for exactly the reason the challenge is, and recorded
 * against `module103` in `completedProjects` — see lib/webdev/project.js.
 *
 * Deliberately NOT `continuesFrom` anything. Module 2's project ends with a
 * page that is already responsive by its milestone 5, and this project needs a
 * page that is specifically broken: a 900px fixed-width shell with an image
 * too wide for it and a six-column table.
 */
export const PROJECT = wd3Project;

export const MODULE = {
  // 103, continuing from Module 2's 102. Not 3: challenge and project
  // completion live in flat, course-agnostic localStorage sets keyed only
  // "module<N>", so a webdev moduleId of 3 would read Python's finished
  // module 3 as this module's. See ../module1/index.js for the full reasoning.
  moduleId: 103,
  title: 'Responsive Design Foundations',
  emoji: '📱',
  tagline: 'One page that works on a phone, a laptop and whatever comes next.',
  hasProject: true,
  // Shown when the student finishes the module's last SECTION. Authored per
  // module because it names what this module's challenge and project actually
  // are, which no generic sentence can.
  outro:
    'That is every section of Module 3. The Module Challenge is next — six tasks in the sidebar ' +
    'that review the whole module, and four of the six passes it. After it comes the Mini Project, ' +
    'where you take a page built at one fixed width and make it work at every width.',
  // Shown when the student PASSES the Module Challenge, after the score. See
  // challengeOutro in lib/webdev/outro.js.
  challengeOutro:
    'That is Module 3 reviewed: fluid units, responsive images, breakpoint ladders, wrapping ' +
    'layouts and CSS Grid. The Mini Project is the last piece of the module — four milestones ' +
    'that reflow a card built at one fixed width, in the sidebar.',
  // Shown when the student FINISHES the Mini Project. See projectOutro in
  // lib/webdev/outro.js.
  // Names no later module on purpose: Module 4 is not released, and a
  // celebration that points at a module a student cannot open is a promise the
  // sidebar does not keep. The released-aware "what comes next" sentence is
  // sectionOutro's job, because the registry can tell it whether the next
  // module exists and this string cannot.
  projectOutro:
    'That page fits any screen now, and nothing about it is pinned to a number you guessed. ' +
    'Everything a framework does for a layout, you have now done by hand — which is the only ' +
    'order in which either of them makes much sense.',
};

// Author-time safety net: validate every written section once, on import.
// Dynamic so the validator stays in a chunk a production build never fetches;
// optional-chained so this file is importable from a plain Node test script.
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
