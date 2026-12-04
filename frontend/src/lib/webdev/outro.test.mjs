// What a finished section says, and in particular what Module 1's LAST section
// says once Module 2 exists.
//
//   node --test src/lib/webdev/outro.test.mjs
//
// The regression this file exists for: before the registry, Module 1's last
// section had no next section, so it congratulated the student on the module
// and pointed at the Module Challenge. Adding Module 2 gives it a next section
// for the first time, and the naive reading of that is "advance to it" — which
// would walk the student straight past the Module Challenge and the Mini
// Project. These tests pin the behaviour on both sides of the release flag.

import test from 'node:test';
import assert from 'node:assert/strict';

import { challengeOutro, projectOutro, sectionOutro } from './outro.js';

const MODULE_1 = {
  outro:
    'That is every section of Module 1. The Module Challenge is next — six tasks in the sidebar '
    + 'that put the whole module together. After it comes the Mini Project: five milestones that '
    + 'build one page about you.',
};

/** A written section, as the registry hands one over. */
const written = (id, title, crossesModule = false) => ({
  id, title, section: { id }, crossesModule,
});

// --- Mid-module -------------------------------------------------------------

test('a written next section in the same module advances to it', () => {
  const out = sectionOutro({
    module: MODULE_1,
    moduleNumber: 1,
    next: written('wd1-html-basics', 'HTML Basics'),
  });
  assert.equal(out.title, 'Section complete! ✅');
  assert.equal(out.message, 'Nice work. Up next: HTML Basics.');
  assert.equal(out.next, 'wd1-html-basics');
});

test('an unwritten next section in the same module says so and stays put', () => {
  const out = sectionOutro({
    module: MODULE_1,
    moduleNumber: 1,
    next: { id: 'wd1-later', title: 'Later (coming soon)', section: null, crossesModule: false },
  });
  assert.equal(out.title, 'Section complete! ✅');
  assert.match(out.message, /More of Module 1 is on the way/);
  assert.equal(out.next, null, 'an unwritten section must never be navigated to');
});

// --- Module 1's last section, with Module 2 HIDDEN (production today) -------

test('with Module 2 hidden, the last section behaves exactly as it always did', () => {
  const out = sectionOutro({ module: MODULE_1, moduleNumber: 1, next: null });
  assert.equal(out.title, 'Module 1 complete! 🏆');
  assert.equal(out.message, MODULE_1.outro, 'the authored Module 1 outro, unchanged');
  assert.equal(out.next, null);
});

// --- Module 1's last section, with Module 2 VISIBLE (dev, and Phase 11) -----

test('with Module 2 visible, the last section still does NOT auto-advance', () => {
  // The whole point. The Module Challenge and Mini Project sit between the two
  // modules, so crossing the boundary is the sidebar's job.
  const out = sectionOutro({
    module: MODULE_1,
    moduleNumber: 1,
    next: written('wd2-intro', 'Intro to CSS (coming soon)', true),
  });
  assert.equal(out.next, null, 'a module boundary must not navigate the student onward');
  assert.equal(out.title, 'Module 1 complete! 🏆', 'still a module completion, not a section one');
});

test('releasing Module 2 changes the message by exactly one appended sentence', () => {
  const hidden = sectionOutro({ module: MODULE_1, moduleNumber: 1, next: null });
  const visible = sectionOutro({
    module: MODULE_1,
    moduleNumber: 1,
    next: written('wd2-intro', 'Intro to CSS (coming soon)', true),
  });

  assert.equal(visible.title, hidden.title);
  assert.ok(
    visible.message.startsWith(hidden.message),
    'the authored outro must still come first and be untouched',
  );
  assert.equal(
    visible.message.slice(hidden.message.length),
    ' After that, Module 2 begins: Intro to CSS.',
  );
});

test('the "(coming soon)" suffix is stripped out of the signpost sentence', () => {
  const out = sectionOutro({
    module: MODULE_1,
    moduleNumber: 1,
    next: written('wd2-intro', 'Intro to CSS (coming soon)', true),
  });
  assert.doesNotMatch(
    out.message, /coming soon/,
    'reads as part of the module name in a sentence',
  );
});

// --- The last module -------------------------------------------------------

test('the last module of the course ends on its own outro, with no signpost', () => {
  const module2 = { outro: 'That is every section of Module 2.' };
  const out = sectionOutro({ module: module2, moduleNumber: 2, next: null });
  assert.equal(out.title, 'Module 2 complete! 🏆');
  assert.equal(out.message, module2.outro);
  assert.equal(out.next, null);
});

// --- Degenerate input ------------------------------------------------------

test('a module with no outro produces an empty message, never "undefined"', () => {
  const out = sectionOutro({ module: null, moduleNumber: 1, next: null });
  assert.equal(out.message, '');
  assert.doesNotMatch(out.message, /undefined|null/);
});

// ---------------------------------------------------------------------------
// challengeOutro — the celebration after a PASSED module challenge
//
// The regression this half exists for: the sentence naming what comes next was
// a literal inside WebDevChallengePage, written for Module 1's five project
// milestones. Module 2's challenge would have promised a student something that
// is not there, and the page would have looked perfectly correct doing it.
// ---------------------------------------------------------------------------

const CHALLENGE_MODULE_1 = {
  challengeOutro: 'The Mini Project is next — five milestones that build one profile page, in the sidebar.',
};

const score = (passed, total = 6, passMark = 4) => ({
  passed, total, passMark, isPass: passed >= passMark,
});

test('a failing score is not celebrated at all', () => {
  // A fail is reported task-by-task on the result screen. A congratulatory
  // modal over it would be worse than silence.
  assert.equal(challengeOutro({ module: CHALLENGE_MODULE_1, moduleNumber: 1, score: score(3) }), null);
  assert.equal(challengeOutro({ module: CHALLENGE_MODULE_1, moduleNumber: 1, score: score(0) }), null);
});

test('a clean sweep says so, and still signposts what is next', () => {
  const out = challengeOutro({ module: CHALLENGE_MODULE_1, moduleNumber: 1, score: score(6) });
  assert.equal(out.title, 'Module 1 Challenge passed! 🏆');
  assert.match(out.message, /Every one of the 6 tasks passed\./);
  assert.ok(out.message.endsWith(CHALLENGE_MODULE_1.challengeOutro));
});

test('a bare pass names the score and the bar, and invites a retry', () => {
  const out = challengeOutro({ module: CHALLENGE_MODULE_1, moduleNumber: 1, score: score(4) });
  assert.match(out.message, /4 of the 6 tasks passed/);
  assert.match(out.message, /pass mark of 4/);
  assert.match(out.message, /still there to go back to/);
});

test('the module number comes from the caller, not from the module id', () => {
  // The sidebar numbers modules by position, so moduleId 102 displays as 2.
  const out = challengeOutro({ module: { challengeOutro: 'x' }, moduleNumber: 2, score: score(5) });
  assert.equal(out.title, 'Module 2 Challenge passed! 🏆');
});

test('the signpost is the module\'s, so two modules say two different things', () => {
  const m2 = { challengeOutro: 'The Mini Project is the last piece of Module 2.' };
  const a = challengeOutro({ module: CHALLENGE_MODULE_1, moduleNumber: 1, score: score(6) });
  const b = challengeOutro({ module: m2, moduleNumber: 2, score: score(6) });
  assert.notEqual(a.message, b.message);
  assert.doesNotMatch(b.message, /five milestones/, "Module 1's project copy leaked into Module 2");
});

test('a module with no challenge outro says only the score, never "undefined"', () => {
  const out = challengeOutro({ module: null, moduleNumber: 3, score: score(6) });
  assert.equal(out.message, 'Every one of the 6 tasks passed.');
  assert.doesNotMatch(out.message, /undefined|null/);
});

test('the pass mark in the message is the score\'s, not a hard-coded 4', () => {
  const out = challengeOutro({
    module: null, moduleNumber: 1, score: { passed: 3, total: 5, passMark: 3, isPass: true },
  });
  assert.match(out.message, /3 of the 5 tasks passed/);
  assert.match(out.message, /pass mark of 3/);
});

// ---------------------------------------------------------------------------
// projectOutro — the celebration after a FINISHED mini project
//
// The third of the three, and the third literal lifted out of a page. This one
// used to promise a profile page that "Module 2 starts from and styles with
// CSS" — true of Module 1 and of no other module, including the one whose
// project IS that styling.
// ---------------------------------------------------------------------------

const PROJECT_MODULE_1 = {
  projectOutro: 'Your profile page is saved — Module 2 starts from this exact page and styles it with CSS.',
};

const standing = (passed, total = 5, rubricPassed = true) => ({
  total, passed, milestonesDone: passed >= total, rubricPassed,
  isComplete: passed >= total && rubricPassed,
});

test('an unfinished project is not celebrated at all', () => {
  // Five milestones with the rubric never run is not a finished project — the
  // rubric is the only page that re-checks the earlier work.
  assert.equal(projectOutro({ module: PROJECT_MODULE_1, moduleNumber: 1, progress: standing(5, 5, false) }), null);
  assert.equal(projectOutro({ module: PROJECT_MODULE_1, moduleNumber: 1, progress: standing(3) }), null);
  assert.equal(projectOutro({ module: PROJECT_MODULE_1, moduleNumber: 1, progress: undefined }), null);
});

test('a finished project names the milestone count and what happens next', () => {
  const out = projectOutro({ module: PROJECT_MODULE_1, moduleNumber: 1, progress: standing(5) });
  assert.equal(out.title, 'Module 1 Mini Project complete! 🛠️');
  assert.match(out.message, /All 5 milestones/);
  assert.ok(out.message.endsWith(PROJECT_MODULE_1.projectOutro));
});

test('the milestone count comes from the project, not from a literal 5', () => {
  const out = projectOutro({ module: null, moduleNumber: 2, progress: standing(7, 7) });
  assert.match(out.message, /All 7 milestones/);
});

test('the signpost is the module\'s, so two modules say two different things', () => {
  const m2 = { projectOutro: 'Your page has a stylesheet now.' };
  const a = projectOutro({ module: PROJECT_MODULE_1, moduleNumber: 1, progress: standing(5) });
  const b = projectOutro({ module: m2, moduleNumber: 2, progress: standing(5) });
  assert.equal(a.title, 'Module 1 Mini Project complete! 🛠️');
  assert.equal(b.title, 'Module 2 Mini Project complete! 🛠️');
  assert.notEqual(a.message, b.message);
  assert.doesNotMatch(b.message, /profile page/, "Module 1's project copy leaked into Module 2");
});

test('a module with no project outro says only the count, never "undefined"', () => {
  const out = projectOutro({ module: null, moduleNumber: 3, progress: standing(5) });
  assert.equal(out.message, 'All 5 milestones, and every item on the final checklist.');
  assert.doesNotMatch(out.message, /undefined|null/);
});
