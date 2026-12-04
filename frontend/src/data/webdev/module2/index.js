// Module 2 — CSS Fundamentals.
//
// The module's shape, from the syllabus in CLAUDEwd2.md. All six sections and
// the Module Challenge are now written; the Mini Project is not.
//
// A `section` of null would mean "announced but unwritten": the sidebar shows
// it as "(coming soon)" and opening it lands on a panel that says so rather
// than on a broken page. Nothing in SECTIONS uses that any more, and
// sections.test.mjs asserts as much.
//
// This module is NOT visible in a production build yet — see MODULE_2_RELEASED
// in ../index.js, which is the one line Phase 11 flips.

import wd2Intro from './wd2-intro';
import wd2Selectors from './wd2-selectors';
import wd2TextColors from './wd2-text-colors';
import wd2BoxModel from './wd2-box-model';
import wd2Flexbox from './wd2-flexbox';
import wd2Responsive from './wd2-responsive';
import wd2Challenge from './wd2-challenge';

/**
 * Every section in the module, written or not.
 *
 * @type {Array<{ id: string, title: string, duration: string, section: object|null }>}
 */
export const SECTIONS = [
  { id: 'wd2-intro', title: 'Intro to CSS', duration: '25 min', section: wd2Intro },
  { id: 'wd2-selectors', title: 'Selectors and the Cascade', duration: '30 min', section: wd2Selectors },
  { id: 'wd2-text-colors', title: 'Text, Colors and Backgrounds', duration: '30 min', section: wd2TextColors },
  { id: 'wd2-box-model', title: 'The Box Model', duration: '30 min', section: wd2BoxModel },
  { id: 'wd2-flexbox', title: 'Layout with Flexbox', duration: '30 min', section: wd2Flexbox },
  { id: 'wd2-responsive', title: 'Responsive Design and Finishing Touches', duration: '25 min', section: wd2Responsive },
];

/**
 * The Module Challenge.
 *
 * Kept out of SECTIONS for the reason Module 1's is: a section is a lesson
 * everywhere else in the app (the sidebar lists it, course progress counts it,
 * `completedLessons` records it), and this is an assignment. It is reached from
 * the sidebar's own "Module Challenge" entry, which points at the assignment
 * route for MODULE.moduleId, and its pass is recorded under `module102` in
 * `completedAssignments` — see lib/webdev/challenge.js.
 *
 * Unlike Module 1's it declares its own `passMark` (4 of 6). See
 * challengePassMark in lib/webdev/challengeScore.js.
 */
export const CHALLENGE = wd2Challenge;

/** The Mini Project — null until it is written (Phase 10). */
export const PROJECT = null;

export const MODULE = {
  // 102, continuing from Module 1's 101. Not 2: challenge and project
  // completion live in flat, course-agnostic localStorage sets keyed only
  // "module<N>", so a webdev moduleId of 2 would read Python's finished
  // module 2 as this module's. See ../module1/index.js for the full reasoning.
  moduleId: 102,
  title: 'CSS Fundamentals',
  emoji: '🎨',
  tagline: 'Turn a plain HTML page into something you would actually want to look at.',
  hasProject: true,
  // Shown when the student finishes the module's last SECTION. Authored per
  // module because it names what this module's challenge and project actually
  // are, which no generic sentence can. Phase 10 revisits the last sentence,
  // once the Mini Project exists and can be described rather than promised.
  outro:
    'That is every section of Module 2. The Module Challenge is next — six tasks in the sidebar ' +
    'that review the whole module, and four of the six passes it. After it comes the Mini Project, ' +
    'which is still being written.',
  // Shown when the student PASSES the Module Challenge, after the score. Same
  // reason it is authored here: "what happens next" is a fact about the module.
  // See challengeOutro in lib/webdev/outro.js.
  challengeOutro:
    'That is Module 2 reviewed: selectors, colour, the box model, flexbox and media queries. The ' +
    'Mini Project is the last piece of the module — it is still being written, and it will put all ' +
    'six sections onto one page.',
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
