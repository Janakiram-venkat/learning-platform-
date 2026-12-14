// Headless checks over the Module 4 Challenge.
//
//   node --test src/data/webdev/module4/challenge.test.mjs
//
// Five halves, in the style of module3/challenge.test.mjs with the third and
// fourth specific to this module:
//
//  1. Shape and registration. The same validator the sections use, plus the
//     things a reshuffle breaks silently: the task order, the pass mark, and the
//     fact that the challenge is NOT in SECTIONS.
//
//  2. Scoring. lib/webdev/challengeScore.js is pure and import-free, so the
//     pass mark, the score, the stars and the breakdown are tested directly.
//     The two numbers that matter are 3 (fail) and 4 (pass).
//
//  3. THE MODULE 4 RULES, which are the ones a Bootstrap task breaks silently:
//     `libs: ['bootstrap']` on every task, `tabs: ['html']` and no CSS at all,
//     no `cssRule` check anywhere, dom checks on the class names PLUS real
//     geometry on every task, and visibility graded by box rather than by a
//     style check on `display`.
//
//  4. THE GRADING WIDTHS. 375 and 992 module-wide, with task 6 as the one
//     documented exception at 576/768/992/1200 — and every width named in the
//     prompt that grades at it.
//
//  5. IT IS A REVIEW, NOT A REPEAT. Every task sets its section's question in a
//     new scenario with a different mistake, and this file asserts the
//     difference against the section files themselves — imported, so the
//     assertion keeps meaning if a section is later rewritten.
//
// WHAT THIS CANNOT VERIFY — a browser is required, and was used: Node has no
// layout and no getComputedStyle, so not one `style` or `layout` check can be
// graded here. "Every solution passes every check, every starter fails at least
// one, and forty-seven wrong routes each fail with a message that names the
// mistake" was proved by driving headless Chrome over CDP against this file's
// starters and solutions, with Bootstrap injected exactly as the lesson page
// injects it — three consecutive runs, 59 of 59 verdicts identical each time.
// Task 6's FIVE frames (a preview frame plus 576/768/992/1200) were proved
// separately, mounted on one page, three consecutive runs with all fourteen
// checks reporting. What is pinned below is the structure those runs depend on,
// plus every measured number, so a later edit to a threshold has to be a
// deliberate one.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import {
  DEFAULT_GRADING_WIDTH,
  WIDTH_SENSITIVE_CHECKS,
  partitionChecks,
} from '../../../lib/webdev/sandbox.js';
import { LIB_NAMES } from '../../../lib/webdev/libs.js';
import {
  CHALLENGE_PASS_MARK,
  challengeBreakdown,
  challengeDraftKey,
  challengePassMark,
  challengeStars,
  challengeTaskIds,
  scoreChallenge,
} from '../../../lib/webdev/challengeScore.js';
import challenge from './wd4-challenge.js';
import wd4Setup from './wd4-setup.js';
import wd4Grid from './wd4-grid.js';
import wd4Breakpoints from './wd4-breakpoints.js';
import wd4FlexUtils from './wd4-flex-utils.js';
import wd4Visibility from './wd4-visibility.js';
import wd4Spacing from './wd4-spacing.js';

// index.js is read as text rather than imported: its own imports are
// extensionless (Vite resolves those, Node does not), and the registration is
// what needs checking anyway.
const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
const indexSource = read('./index.js');

const taskOf = (id) => challenge.pages.find((p) => p.id === id);
const tasks = () => challenge.pages.filter((p) => p.type === 'task');
const allChecks = () => challenge.pages.flatMap((p) => p.checks || []);
const sections = [wd4Setup, wd4Grid, wd4Breakpoints, wd4FlexUtils, wd4Visibility, wd4Spacing];
const sectionPage = (id) => sections.flatMap((s) => s.pages).find((p) => p.id === id);

/** Every bit of HTML the challenge ships for a student to read or start from. */
const authoredHtml = () => challenge.pages.flatMap((page) => [
  [`${page.id} starter`, page.starter?.html],
  [`${page.id} solution`, page.solution?.html],
].filter(([, html]) => html));

/**
 * The HTML elements the course has taught by the end of Module 4: Module 1's
 * list plus the eight Module 3 introduces, and nothing else. Copied from
 * sections.test.mjs, which is where the list is maintained — the challenge may
 * not introduce one of its own, because there is no lesson left in which to
 * teach it.
 */
const MODULE_4_TAGS = new Set([
  'html', 'head', 'title', 'body', 'meta', 'link', 'style', 'script',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'strong', 'em', 'b', 'i', 'br', 'hr',
  'a', 'img', 'ul', 'ol', 'li', 'div',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'form', 'label', 'input', 'textarea', 'button',
  'header', 'nav', 'main', 'section', 'footer', 'span',
  'picture', 'source',
]);

/**
 * The CSS properties a check in THIS module may name.
 *
 * Far shorter than Module 3's list, and that is the point: a Bootstrap task is
 * graded on class names and geometry, so the only computed values worth reading
 * are the handful Section 4 and Section 6 verified can be read back honestly.
 * `display` is deliberately absent and separately asserted below.
 */
const READABLE_PROPS = new Set([
  'justify-content', 'align-items', 'flex-direction', 'order',
  'gap', 'column-gap', 'row-gap',
  'margin', 'margin-top', 'margin-left', 'margin-right', 'margin-bottom',
  'padding', 'padding-top', 'padding-left', 'padding-right', 'padding-bottom',
  'width', 'height',
]);

/** The two widths this module standardises on, and the one documented exception. */
const GRADING_WIDTHS = [375, 992];
const WIDTH_EXCEPTIONS = {
  // The whole four-rung ladder in one class list, which is the only place in
  // the course where all four Bootstrap breakpoints are measured. Allowed in
  // the Challenge only, and only while the `lib-four-frames` fixture on
  // /webdev-checks keeps passing — re-run before touching this task. Verified
  // three consecutive times on 2026-12-14: 4/4 frames reporting, no wobble,
  // and five frames on one page (the preview plus these four) equally stable.
  'c6-four-rungs': [576, 768, 1200],
};

/** Every HTML tag name the challenge ships, in markdown or in code. */
const tagsUsed = () => {
  const tags = new Set();
  const scan = (text) => {
    [...String(text ?? '').matchAll(/<([a-z][a-z0-9]*)[\s>/]/g)].forEach((m) => tags.add(m[1]));
  };
  challenge.pages.forEach((page) => {
    scan(page.prompt);
    scan(page.hint);
    ['starter', 'solution'].forEach((k) => ['html', 'css', 'js'].forEach((f) => scan(page[k]?.[f])));
  });
  return tags;
};

// ---------------------------------------------------------------------------
// Shape
// ---------------------------------------------------------------------------

test('the challenge is well-formed by the same validator sections use', () => {
  const problems = checkSection(challenge);
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('it is six tasks, in the commissioned order of difficulty, and nothing else', () => {
  // The order is the brief: the nesting, then the ladder, then the two bug
  // hunts, then the flex toolbar, then the four-breakpoint one. Easy first.
  assert.deepEqual(
    challenge.pages.map((p) => `${p.id}:${p.type}`),
    [
      'c1-grid:task',
      'c2-ladder:task',
      'c3-fix-twelve:task',
      'c4-fix-visibility:task',
      'c5-toolbar:task',
      'c6-four-rungs:task',
    ],
  );
  assert.equal(challengeTaskIds(challenge).length, 6);
});

test('every task carries a prompt, a hint and a solution', () => {
  for (const page of challenge.pages) {
    assert.ok(page.prompt.length > 80, `${page.id}: thin prompt`);
    assert.ok(page.hint && page.hint.length > 40, `${page.id}: thin hint`);
    assert.ok(page.solution?.html, `${page.id}: no solution HTML`);
  }
});

test('no task is required, because a challenge task must be walkable-past', () => {
  // This is the whole difference between ChallengePager and LessonPager. A
  // `required` task here would hold a student on a task they cannot solve, and
  // the score would only ever be 6 of 6 or nothing.
  tasks().forEach((p) => assert.ok(!p.required, `${p.id} is required`));
});

test('every solution differs from its starter in the class attributes only', () => {
  // A solution that matched its starter would be a task with nothing to do. And
  // because every task in this module is "add the right classes", the two
  // documents must be the same markup — a solution that moved an element would
  // be grading one page and showing another.
  const stripClasses = (html) => html.replace(/ class="[^"]*"/g, '');
  tasks().forEach((p) => {
    assert.notEqual(p.solution.html, p.starter.html, `${p.id}'s solution matches its starter`);
    assert.equal(
      stripClasses(p.solution.html), stripClasses(p.starter.html),
      `${p.id} changes more than the class attributes between starter and solution`,
    );
  });
});

test('every task has several checks, so one slip does not pass it', () => {
  tasks().forEach((p) => {
    assert.ok(p.checks.length >= 8, `${p.id} has only ${p.checks.length} check(s)`);
  });
});

test('the challenge is registered but kept out of SECTIONS', () => {
  assert.match(indexSource, /import wd4Challenge from '\.\/wd4-challenge'/);
  assert.match(indexSource, /export const CHALLENGE = wd4Challenge/);
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.ok(list.includes('wd4-spacing'), 'SECTIONS could not be found in index.js');
  assert.doesNotMatch(
    list, /wd4Challenge/,
    'the challenge is in SECTIONS — it would be counted as a lesson everywhere in the app',
  );
  // And it is validated on import alongside the sections.
  assert.match(indexSource, /CHALLENGE,\s*\n\s*PROJECT,/);
});

test('no challenge task can collide with a section task in storage', () => {
  // Section drafts are keyed "<sectionId>/<pageId>"; these are
  // "wd4-challenge/<taskId>", and no section has that id.
  for (const id of challengeTaskIds(challenge)) {
    assert.equal(challengeDraftKey(challenge.id, id), `wd4-challenge/${id}`);
  }
  assert.doesNotMatch(indexSource, /id: 'wd4-challenge'/);
  const sectionIds = new Set(sections.flatMap((s) => s.pages.map((p) => p.id)));
  challenge.pages.forEach((p) => {
    assert.equal(sectionIds.has(p.id), false, `${p.id} is also a section page id`);
  });
});

// ---------------------------------------------------------------------------
// Scoring and the pass threshold
// ---------------------------------------------------------------------------

test('this challenge declares its own pass mark, of 4 of 6', () => {
  assert.equal(challenge.passMark, 4);
  assert.equal(challengePassMark(challenge), 4);
  assert.equal(scoreChallenge(challenge, []).passMark, 4);
});

test('the declared pass mark is what grades it, not the global default', () => {
  // The two agree today, which is exactly why this is worth pinning: moving
  // CHALLENGE_PASS_MARK must not silently move this challenge's bar.
  const ids = challengeTaskIds(challenge);
  assert.equal(
    scoreChallenge({ ...challenge, passMark: 6 }, ids.slice(0, 4)).isPass,
    false,
    'the challenge field is being ignored in favour of the global constant',
  );
  assert.equal(scoreChallenge({ ...challenge, passMark: 2 }, ids.slice(0, 2)).isPass, true);
});

test('3 of 6 fails and 4 of 6 passes — the two numbers that matter', () => {
  const ids = challengeTaskIds(challenge);
  const three = scoreChallenge(challenge, ids.slice(0, 3));
  const four = scoreChallenge(challenge, ids.slice(0, 4));

  assert.equal(three.passed, 3);
  assert.equal(three.isPass, false, '3 of 6 must not pass');
  assert.deepEqual(three.failedIds, ids.slice(3));

  assert.equal(four.passed, 4);
  assert.equal(four.isPass, true, '4 of 6 must pass — the pass mark is the lowest passing score');
  assert.equal(four.total, 6);
});

test('the whole scale, so a reordering cannot move the threshold', () => {
  const ids = challengeTaskIds(challenge);
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6].map((n) => scoreChallenge(challenge, ids.slice(0, n)).isPass),
    [false, false, false, false, true, true, true],
  );
});

test('score ignores ids that are not tasks in this challenge', () => {
  // Modules 1-3's challenge task ids and this module's section page ids all
  // live in the same `webdevPages` document.
  const score = scoreChallenge(challenge, ['c1-clamp', 'c1-skeleton', 'p6-container-task', 'c1-grid']);
  assert.equal(score.passed, 1);
  assert.deepEqual(score.passedIds, ['c1-grid']);
  assert.equal(score.failedIds.length, 5);
});

test('stars: 3 for a clean sweep, 2 for one short, 1 for a bare pass, 0 for a fail', () => {
  const ids = challengeTaskIds(challenge);
  const starsAfter = (n) => challengeStars(scoreChallenge(challenge, ids.slice(0, n)));
  assert.deepEqual([3, 4, 5, 6].map(starsAfter), [0, 1, 2, 3]);
  assert.equal(starsAfter(0), 0);
});

test('the breakdown separates "tried and failed" from "never opened"', () => {
  const rows = challengeBreakdown(challenge, ['c1-grid'], { 'c3-fix-twelve': 2 });
  assert.deepEqual(rows.map((r) => r.status), [
    'passed', 'skipped', 'failed', 'skipped', 'skipped', 'skipped',
  ]);
  assert.equal(rows[2].attempts, 2);
  assert.deepEqual(rows.map((r) => r.index), [0, 1, 2, 3, 4, 5]);
});

test('a bogus pass mark is caught by the validator rather than shipped', () => {
  assert.match(
    checkSection({ ...challenge, passMark: 9 }).join('\n'),
    /passMark 9 but only 6 tasks/,
  );
  assert.match(checkSection({ ...challenge, passMark: 0 }).join('\n'), /passMark 0/);
  assert.deepEqual(checkSection({ ...challenge, passMark: 1 }), []);
});

test('the global default is untouched, so Modules 1-3 are unaffected', () => {
  assert.equal(CHALLENGE_PASS_MARK, 4);
  assert.equal(challengePassMark(undefined), 4);
  assert.equal(challengePassMark({}), 4, 'a challenge with no passMark must fall back');
});

// ---------------------------------------------------------------------------
// The Module 4 rules
// ---------------------------------------------------------------------------

test('every task loads Bootstrap, and asks for nothing else', () => {
  // The nastiest authoring slip in this module: the page renders, every
  // Bootstrap class does nothing at all, and every layout check fails as though
  // the student had typed the markup wrong.
  tasks().forEach((p) => {
    assert.deepEqual(p.libs, ['bootstrap'], `${p.id} does not set libs: ['bootstrap']`);
    p.libs.forEach((name) => assert.ok(LIB_NAMES.includes(name), `${p.id} asks for "${name}"`));
  });
});

test('no task offers a CSS tab, because the answer is a class name', () => {
  // Taking the tab away makes the refusal a rule rather than a trap. A `<style>`
  // block inside the HTML is still possible, and is what the dom checks catch.
  tasks().forEach((p) => {
    assert.deepEqual(p.tabs, ['html'], `${p.id} offers tabs ${JSON.stringify(p.tabs)}`);
    assert.equal(p.starter.css, undefined, `${p.id} ships starter CSS`);
    assert.equal(p.solution.css, undefined, `${p.id} ships solution CSS`);
    assert.equal(p.starter.js, undefined, `${p.id} ships starter JS`);
  });
});

test('no authored page writes a style block or a stylesheet of its own', () => {
  // The other half of the same rule: a `<style>` in the starter would hand the
  // student the very shortcut every dom check exists to refuse.
  authoredHtml().forEach(([where, html]) => {
    assert.doesNotMatch(html, /<style/i, `${where} contains a style block`);
    assert.doesNotMatch(html, /style="/i, `${where} contains an inline style attribute`);
  });
});

test('no check anywhere reads the stylesheet', () => {
  // `cssRule` asks "did you write this rule?", and in this module the rules live
  // in Bootstrap's stylesheet rather than the student's — which
  // `collectLibFreeCss` correctly hides from it. So a cssRule check here could
  // only ever report "there is no rule for .col-md-6 in your CSS", which is true
  // of every correct answer.
  challenge.pages.forEach((page) => {
    (page.checks || []).forEach((c, i) => assert.notEqual(
      c.type, 'cssRule',
      `${page.id} check #${i + 1} is a cssRule check, and this module's declarations are not in the student's CSS`,
    ));
  });
});

test('every check is a type the grader supports, and none is an interact', () => {
  const supported = new Set(['dom', 'link', 'console', 'style', 'every', 'layout']);
  challenge.pages.forEach((page) => {
    (page.checks || []).forEach((check) => {
      assert.ok(supported.has(check.type), `${page.id}: unexpected check type "${check.type}"`);
    });
  });
});

test('every task proves its class names worked, by geometry', () => {
  // A `dom` check on `.container` proves a string is in an attribute. Whether
  // the page is 960 pixels wide is a different question, and it is the one that
  // matters — so every task carries at least one real measurement as well, and
  // at least one class-name check, so hand-written CSS cannot pass it.
  tasks().forEach((p) => {
    assert.ok(
      p.checks.some((c) => c.type === 'layout' && (c.box || c.rel)),
      `${p.id} never measures any real geometry, so a class name is all it proves`,
    );
    assert.ok(
      p.checks.filter((c) => c.type === 'dom' && /\./.test(c.selector ?? '')).length >= 2,
      `${p.id} barely checks any class names, so hand-written CSS would pass it`,
    );
  });
});

test('every class a task asks for in its prompt is also checked by name', () => {
  // The contract that makes the hand-written-CSS route fail: if a prompt names
  // a class, something has to notice whether it is there. Read off the
  // solution's own class attributes rather than off the prose, so a renamed
  // class cannot drift away from its check.
  const BOOTSTRAP = /^(container|container-fluid|row|col|col-\d+|col-(sm|md|lg|xl|xxl)(-\d+)?|d-[a-z-]+|justify-content-[a-z-]+|align-items-[a-z-]+|flex-[a-z-]+|order-[a-z0-9-]+|g[xy]?-\d|[mp][tbsexy]?-(?:[a-z]{2}-)?(?:\d|auto)|w-\d+|h-\d+)$/;
  tasks().forEach((p) => {
    const solutionClasses = new Set(
      [...p.solution.html.matchAll(/class="([^"]*)"/g)]
        .flatMap((m) => m[1].split(/\s+/))
        .filter((c) => BOOTSTRAP.test(c)),
    );
    const starterClasses = new Set(
      [...p.starter.html.matchAll(/class="([^"]*)"/g)]
        .flatMap((m) => m[1].split(/\s+/))
        .filter((c) => BOOTSTRAP.test(c)),
    );
    const checked = p.checks
      .filter((c) => c.type === 'dom' && c.count !== 0)
      .map((c) => c.selector).join(' ');
    [...solutionClasses].forEach((cls) => {
      // Classes the starter already had are pinned by a different kind of check
      // (or deliberately left alone); it is the ones the student ADDS that have
      // to be named.
      if (starterClasses.has(cls)) return;
      assert.ok(
        checked.includes(`.${cls}`),
        `${p.id} asks for "${cls}" and no dom check names it`,
      );
    });
  });
});

test('visibility is graded by the box and never by a display value', () => {
  // The sandbox resolves an authored value through an absolutely positioned
  // probe, and absolute positioning blockifies display — so `flex` and `none`
  // both resolve to `block`. A hidden element's getBoundingClientRect is 0 by 0,
  // which says it exactly; `.invisible` keeps its box, which is why the same
  // check also refuses visibility: hidden.
  allChecks().forEach((c) => {
    assert.ok(
      !((c.type === 'style' || c.type === 'layout') && c.prop === 'display'),
      `a ${c.type} check compares display, which the probe element blockifies`,
    );
  });
  const vis = taskOf('c4-fix-visibility').checks;
  const zero = vis.filter((c) => c.type === 'layout' && c.box === 'width' && c.max === 0);
  assert.equal(zero.length, 2, 'the hidden half is not graded as a zero-width box at both widths');
  assert.deepEqual(zero.map((c) => c.at).sort((a, b) => a - b), [375, 992]);
  const shown = vis.filter((c) => c.type === 'layout' && c.box === 'width' && c.min === 100);
  assert.equal(shown.length, 2, 'the shown half is not measured at both widths');
  assert.ok(
    vis.some((c) => c.type === 'dom' && c.selector === '.invisible' && c.count === 0),
    'nothing refuses the invisible class, which keeps its box and paints nothing',
  );
});

test('no check names a computed property this module has not verified is readable', () => {
  allChecks().forEach((c) => {
    if (!c.prop) return;
    assert.ok(
      READABLE_PROPS.has(c.prop),
      `a check grades "${c.prop}", which has not been verified as readable through the probe`,
    );
  });
});

test('no task asks the student to write CSS, a media query, or an untaught element', () => {
  tasks().forEach((page) => {
    assert.doesNotMatch(page.prompt, /@media/, `${page.id} asks for a media query`);
    (page.checks || []).forEach((c) => assert.equal(
      c.media, undefined, `${page.id} grades a media condition, which belongs to Module 3`,
    ));
  });
  tagsUsed().forEach((tag) => {
    assert.ok(
      MODULE_4_TAGS.has(tag),
      `the challenge uses <${tag}>, which the course never taught — and a challenge has no lesson in which to teach it`,
    );
  });
  // No pictures: the grid is the subject, and a sample image in a column would
  // only add a measurement that has nothing to do with it.
  authoredHtml().forEach(([where, html]) => {
    assert.doesNotMatch(html, /<img/i, `${where} uses an image, which no task here needs`);
  });
});

test('every task guards against a shortcut, by name', () => {
  // A `not` check on something that must NOT change, or a `count: 0` on
  // something that must not appear. Without one, doing too much — or doing it
  // the lazy way — looks exactly like doing it right, because every positive
  // check still passes.
  tasks().forEach((page) => {
    const guards = page.checks.filter((c) => c.not != null || c.count === 0);
    assert.ok(
      guards.length >= 1,
      `${page.id} has no guard check, so a shortcut or an over-broad answer would pass it`,
    );
  });
});

test('the guard that explains the failure is never buried under a positive check', () => {
  // The rule Modules 2-4 settled on: the check whose message describes what the
  // student is actually looking at goes first. In this module that is always a
  // `layout` or `style` measurement, because `dom` on a class name can only say
  // "the attribute does not contain this word" — true of an empty attribute and
  // of a nearly-right one alike.
  tasks().forEach((p) => {
    assert.ok(
      ['layout', 'style'].includes(p.checks[0].type),
      `${p.id} leads with a ${p.checks[0].type} check, which cannot describe what is wrong on the page`,
    );
  });
});

test('no check message uses markdown, because messages render as plain text', () => {
  // TaskPage drops `message` straight into a <span>; only `prompt` and `hint`
  // go through the Markdown block, so a backtick shows up literally.
  challenge.pages.forEach((page) => {
    (page.checks || []).forEach((c, i) => {
      assert.doesNotMatch(
        c.message, /`|\*\*/,
        `${page.id} check #${i + 1} has markdown in its message, which renders literally`,
      );
    });
  });
});

// ---------------------------------------------------------------------------
// Grading widths, and the frames they cost
// ---------------------------------------------------------------------------

test('every check is measured at 375 or 992, or at the documented exception', () => {
  challenge.pages.forEach((page) => {
    (page.checks || []).forEach((c) => {
      if (c.at == null) return;
      const allowed = [...GRADING_WIDTHS, ...(WIDTH_EXCEPTIONS[page.id] || [])];
      assert.ok(
        allowed.includes(c.at),
        `${page.id} grades at ${c.at}px, and this module standardises on ${GRADING_WIDTHS.join(' and ')}`,
      );
    });
  });
  // ...and the exception is exactly one task, so it cannot spread quietly.
  assert.deepEqual(Object.keys(WIDTH_EXCEPTIONS), ['c6-four-rungs']);
});

test('below-md is never graded at 768, because a breakpoint is a min-width', () => {
  // `d-md-block` and `col-md-6` apply AT 768 and above, so a check meant to
  // describe the phone branch has to sit at 767 or lower. 375 clears it by a
  // long way; 768 measures the other layout and reports it as a pass.
  const narrow = allChecks().filter((c) => c.at != null && c.at < 992);
  narrow.forEach((c) => {
    assert.ok(
      c.at <= 767 || c.at === 576 || c.at === 768,
      `a check grades at ${c.at}px, which is neither a phone width nor a breakpoint`,
    );
  });
  // The only 768 checks in the file are task 6's, where 768 IS the md branch
  // being measured rather than the phone one.
  const at768 = challenge.pages.filter((p) => (p.checks || []).some((c) => c.at === 768));
  assert.deepEqual(at768.map((p) => p.id), ['c6-four-rungs']);
});

test('no width-sensitive check is left at the default width', () => {
  // DEFAULT_GRADING_WIDTH is 1100, which is above every Bootstrap breakpoint and
  // is not one of this module's widths — so a check that forgot its `at` is
  // measured somewhere no prompt mentions.
  challenge.pages.forEach((page) => {
    (page.checks || []).forEach((c, i) => {
      if (!WIDTH_SENSITIVE_CHECKS.includes(c.type)) return;
      assert.notEqual(
        c.at, undefined,
        `${page.id} check #${i + 1} is width-sensitive and names no width, so it is graded at ${DEFAULT_GRADING_WIDTH}`,
      );
    });
  });
});

test('every task states all of its grading widths in its prompt', () => {
  tasks().forEach((page) => {
    const widths = new Set(
      page.checks
        .filter((c) => c.at != null || WIDTH_SENSITIVE_CHECKS.includes(c.type))
        .map((c) => c.at ?? DEFAULT_GRADING_WIDTH),
    );
    [...widths].forEach((w) => assert.match(
      page.prompt, new RegExp(String(w)),
      `${page.id} grades at ${w}px and never says so`,
    ));
  });
});

test('the tasks a student cannot see in the preview pane mention the switcher', () => {
  // The pane is about 470 pixels, which is below every Bootstrap breakpoint, so
  // a container looks like no container and every infix does nothing at all.
  ['c1-grid', 'c2-ladder', 'c6-four-rungs'].forEach((id) => {
    assert.match(taskOf(id).prompt, /switcher|preview/i, `${id} never connects its widths to the preview`);
  });
});

test('the measured widths are the ones the authoring notes record', () => {
  const widthsOf = (id) => [...new Set(
    taskOf(id).checks.filter((c) => c.at != null).map((c) => c.at),
  )].sort((a, b) => a - b);
  assert.deepEqual(widthsOf('c1-grid'), [375, 992]);
  assert.deepEqual(widthsOf('c2-ladder'), [375, 992]);
  assert.deepEqual(widthsOf('c3-fix-twelve'), [375, 992]);
  assert.deepEqual(widthsOf('c4-fix-visibility'), [375, 992]);
  assert.deepEqual(widthsOf('c5-toolbar'), [375, 992]);
  assert.deepEqual(widthsOf('c6-four-rungs'), [576, 768, 992, 1200]);
});

test('five of the six tasks cost three frames, and task 6 costs five', () => {
  // Counted rather than assumed, and confirmed in a real browser: the four-width
  // fixture on /webdev-checks reported 4/4 frames on three consecutive runs, and
  // task 6's five frames (a preview frame for its dom checks plus the four
  // widths) reported all fourteen checks on three consecutive runs.
  const frames = (page) => {
    const { main, groups } = partitionChecks(page.checks);
    return (main ? 1 : 0) + groups.length;
  };
  tasks().forEach((page) => {
    const n = frames(page);
    const want = page.id === 'c6-four-rungs' ? 5 : 3;
    assert.equal(n, want, `${page.id} needs ${n} frames, expected ${want}`);
  });
});

test('no column width is a floor or a loose approx, because 8 pixels decide it', () => {
  // 320 against 312 (a d-flex in place of a row) and 480 against 468 are the
  // numbers that separate a right answer from a plausible wrong one, so a
  // column measurement is always an `approx` with a tolerance under 6. A floor
  // would accept the wrong answer, and these pages are short enough that the
  // frame has no scrollbar to move the number.
  // A min/max range is legitimate for a FULL-WIDTH measurement, where the
  // numbers being separated are 375 against 187 rather than 320 against 312 —
  // so the rule is about the approx-mode checks, and every task that measures a
  // fraction of a row has to have one.
  const COLUMN = /^(\.show|\.genre|#panels > section|#aside|#notices)$/;
  const fractions = allChecks().filter(
    (c) => c.type === 'layout' && c.box === 'width' && COLUMN.test(c.selector) && c.approx != null,
  );
  assert.ok(fractions.length >= 8, `only ${fractions.length} column widths are measured as a fraction`);
  fractions.forEach((c) => {
    assert.ok(
      (c.tolerance ?? 1) <= 6,
      `a column width on "${c.selector}" allows ${c.tolerance}px, which accepts the wrong answer`,
    );
  });
  // ...and a full-width range never reaches down as far as a half of it.
  allChecks().forEach((c) => {
    if (c.type !== 'layout' || c.box !== 'width' || c.min == null || c.at !== 375) return;
    // A visibility floor ("this still has a box at all") is a different
    // question, and 100px is the right threshold for it.
    if (!COLUMN.test(c.selector)) return;
    assert.ok(c.min >= 300, `a 375px width check accepts ${c.min}px, which is around half the screen`);
  });
});

// ---------------------------------------------------------------------------
// It is a REVIEW: a new scenario and a different mistake, task by task
// ---------------------------------------------------------------------------

test('not one task reuses a section fixture, and none of them is the Roxy', () => {
  // The sections are all one cinema. Six different places, so a student who
  // passed the sections cannot pattern-match the markup.
  const sectionHtml = sections
    .flatMap((s) => s.pages)
    .flatMap((p) => [p.starter?.html, p.solution?.html, ...(p.blocks || []).map((b) => b.files?.html)])
    .filter(Boolean);
  authoredHtml().forEach(([where, html]) => {
    assert.doesNotMatch(html, /Roxy|Harbour Road/, `${where} is still the Roxy`);
    assert.equal(
      sectionHtml.includes(html), false,
      `${where} is a section fixture copied rather than varied`,
    );
  });
  // ...and the six scenarios are six different things.
  const scenarios = ['Bare-root roses', 'on air', 'the warden', 'Lantern Hill', 'bake list', 'Upstairs and down'];
  scenarios.forEach((text, i) => {
    assert.match(tasks()[i].solution.html, new RegExp(text), `task ${i + 1} is not the scenario it should be`);
  });
  assert.equal(new Set(scenarios).size, 6);
});

test('task 1 asks for the whole nesting, which no single section task did', () => {
  // Section 1 p6 added a container to three landmarks that were already there;
  // Section 2 p2 added a row and three cols inside a container that was already
  // there. Here all three class names are missing at once.
  const starter = taskOf('c1-grid').starter.html;
  assert.doesNotMatch(starter, /class=/, 'the starter already carries a class attribute');
  ['container', 'row', 'col-6'].forEach((cls) => {
    assert.match(taskOf('c1-grid').solution.html, new RegExp(`class="[^"]*\\b${cls}\\b`), `the solution never uses ${cls}`);
  });
  assert.notEqual(taskOf('c1-grid').starter.html, sectionPage('p6-container-task').starter.html);
  assert.notEqual(taskOf('c1-grid').starter.html, sectionPage('p2-row-task').starter.html);
});

test('task 2 is a DIFFERENT ladder bug from the one Section 3 taught', () => {
  // Section 3 p4's starter was `col-12` — the bottom rung present and the two
  // above it missing. Here the starter is `col-6`, which is the slip that
  // section's HINT names and never grades: a half at every width, so BOTH ends
  // of the ladder are wrong and both grading widths can tell.
  assert.match(taskOf('c2-ladder').starter.html, /class="show col-6"/);
  assert.match(sectionPage('p4-ladder-task').starter.html, /class="film col-12"/);
  assert.match(sectionPage('p4-ladder-task').hint, /col-4. where .col-lg-4/, 'the section hint no longer names this slip');
  // The discriminating pair: 480 at 992 and halves at 375, both measured.
  const checks = taskOf('c2-ladder').checks;
  assert.ok(checks.some((c) => c.at === 992 && c.approx === 320), 'nothing measures the top rung');
  assert.ok(checks.some((c) => c.at === 375 && c.rel === 'stacked'), 'nothing measures the bottom rung');
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.count === 0 && /col-6/.test(c.selector)),
    'nothing refuses an unqualified class, so one infix could stand in for the ladder',
  );
  ['col-12', 'col-md-6', 'col-lg-4'].forEach((cls) => {
    assert.ok(
      checks.some((c) => c.type === 'dom' && c.selector === `.show.${cls}` && c.count === 3),
      `nothing requires ${cls} on all three cells`,
    );
  });
});

test('task 3 is a grid bug, and NOT the one Section 2 already graded', () => {
  // Section 2 p7's bug was columns with no row around them, which the brief
  // rules out here. This is a pair that comes to thirteen, so the phone layout
  // is perfect and only the md rung wraps.
  const starter = taskOf('c3-fix-twelve').starter.html;
  assert.match(starter, /class="row"/, 'the row has gone, which would make this Section 2 p7 again');
  assert.match(starter, /class="container"/, 'the container has gone');
  assert.match(starter, /col-12 col-md-8/);
  assert.match(starter, /col-12 col-md-5/, 'the starter no longer sums past twelve');
  assert.notEqual(taskOf('c3-fix-twelve').starter.html, sectionPage('p7-no-row-task').starter.html);
  // The fix is one number, and the checks say which.
  assert.match(taskOf('c3-fix-twelve').solution.html, /col-12 col-md-4/);
  const checks = taskOf('c3-fix-twelve').checks;
  assert.equal(checks[0].box, 'height', 'the wrap itself is not what leads');
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === 'section#aside.col-md-5' && c.count === 0),
    'nothing refuses the bug being left in place',
  );
  assert.ok(
    checks.some((c) => c.selector === '#aside' && c.approx === 320 && (c.tolerance ?? 1) <= 6),
    'col-md-3 would pass: it fits, and leaves a twelfth of the row empty',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '.row' && c.count === 1),
    'a second row around the panel would pass',
  );
});

test('task 4 is a DIFFERENT visibility bug from the one Section 5 taught', () => {
  // Section 5 p8's bug was a `d-md-block` with no `d-none` — one class missing,
  // so a phone saw both navs. Here every class is correct and both are on the
  // wrong element, so the page is exactly backwards rather than doubled.
  const starter = taskOf('c4-fix-visibility').starter.html;
  assert.match(starter, /id="small-nav" class="d-none d-md-block"/);
  assert.match(starter, /id="large-nav" class="d-md-none"/);
  // Section 5's bug is a MISSING class: its desktop nav carries one where it
  // needs two. This task's navs carry the right number of classes each and have
  // swapped them, which is why counting is what tells the two bugs apart.
  const classesOn = (html, id) => (html.match(new RegExp(`id="${id}" class="([^"]*)"`))?.[1] ?? '').split(/\s+/).filter(Boolean);
  assert.deepEqual(classesOn(sectionPage('p8-fix-the-pair-task').starter.html, 'desktop-nav'), ['d-md-block']);
  assert.equal(classesOn(starter, 'small-nav').length, 2, "the compact nav does not carry the full nav's pair");
  assert.equal(classesOn(starter, 'large-nav').length, 1, "the full nav does not carry the compact nav's single class");
  assert.deepEqual(
    classesOn(taskOf('c4-fix-visibility').solution.html, 'small-nav'),
    classesOn(starter, 'large-nav'),
    'the fix is not a straight swap of the two class lists',
  );
  assert.deepEqual(
    classesOn(taskOf('c4-fix-visibility').solution.html, 'large-nav'),
    classesOn(starter, 'small-nav'),
    'the fix is not a straight swap of the two class lists',
  );
  // The inverted state is named as a thing the page must not be left in.
  assert.ok(
    taskOf('c4-fix-visibility').checks.some(
      (c) => c.type === 'dom' && c.count === 0 && /#small-nav\.d-none/.test(c.selector),
    ),
    'nothing refuses the two navs keeping each other\'s classes',
  );
});

test('task 5 needs both halves of Section 4 at once, on three children', () => {
  // Section 4 p3 was a two-child masthead with no breakpoint on any of its three
  // classes; p6 was a two-panel block with the direction ladder and a gap. This
  // is one element that needs the ladder AND the alignment, over three children.
  const solution = taskOf('c5-toolbar').solution.html;
  ['d-flex', 'flex-column', 'flex-md-row', 'justify-content-between', 'align-items-center']
    .forEach((cls) => assert.match(solution, new RegExp(`\\b${cls}\\b`), `the solution never uses ${cls}`));
  assert.doesNotMatch(solution, /gap-\d/, 'the gap is Section 4 p6 copied rather than varied');
  assert.equal((taskOf('c5-toolbar').starter.html.match(/id="bar"/g) || []).length, 1);
  // Three children, which is what makes space-between and center both visible.
  const checks = taskOf('c5-toolbar').checks;
  assert.ok(checks.some((c) => c.selector === '#bar > *' && c.rel === 'sameRow' && c.at === 992));
  assert.ok(checks.some((c) => c.selector === '#bar > *' && c.rel === 'stacked' && c.at === 375));
  assert.ok(checks.some((c) => c.selector === '#bar > *' && c.type === 'dom' && c.count === 3));
  // The two computed values Section 4 verified ARE readable.
  ['justify-content', 'align-items'].forEach((prop) => {
    assert.ok(
      checks.some((c) => c.type === 'style' && c.prop === prop && c.at === 992),
      `nothing reads back ${prop}`,
    );
  });
  // ...and the ladder upside down, which looks like an answer.
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.count === 0 && /flex-row/.test(c.selector)),
    'flex-row flex-md-column would pass',
  );
});

test('task 6 is the only four-width task, and it says why in its prompt', () => {
  const checks = taskOf('c6-four-rungs').checks;
  // Each rung measured at the first width where it applies.
  assert.deepEqual(
    checks.filter((c) => c.box === 'width').map((c) => [c.at, c.approx]),
    [[992, 240], [768, 240], [576, 270], [1200, 285]],
  );
  // 768 and 992 are the same WIDTH, so what separates those two rungs is the
  // row height. Without both of these the task cannot tell a third from a
  // quarter at all.
  const heights = checks.filter((c) => c.box === 'height');
  assert.deepEqual(heights.map((c) => c.at), [992, 768]);
  assert.equal(heights[0].max, 110, 'the one-line ceiling has moved');
  assert.equal(heights[1].min, 120, 'the two-line floor has moved');
  assert.match(taskOf('c6-four-rungs').prompt, /240 pixels at 768 and 240 pixels at 992/,
    'the prompt never explains why two of the four widths measure the same');
  ['col-12', 'col-sm-6', 'col-md-4', 'col-lg-3'].forEach((cls) => {
    assert.ok(
      checks.some((c) => c.type === 'dom' && c.selector === `.genre.${cls}` && c.count === 4),
      `nothing requires ${cls} on all four cells`,
    );
  });
  // No section grades more than two widths, which is what makes this the
  // exception rather than the pattern.
  sections.flatMap((s) => s.pages).forEach((page) => {
    const widths = new Set((page.checks || []).filter((c) => c.at != null).map((c) => c.at));
    assert.ok(widths.size <= 2, `${page.id} grades at ${widths.size} widths`);
  });
});

// ---------------------------------------------------------------------------
// The module around it
// ---------------------------------------------------------------------------

test('the module outro and the challenge outro describe THIS challenge', () => {
  assert.match(indexSource, /challengeOutro:/, 'the module has no challenge outro of its own');
  const from = indexSource.indexOf('outro:');
  const outro = indexSource.slice(from, indexSource.indexOf('challengeOutro:', from));
  assert.match(outro, /six tasks/, 'the outro does not say how many tasks the challenge has');
  assert.match(outro, /four of the six/, 'the outro does not say what passes it');
  // The distinctive halves of the earlier modules' copy, none of which is true
  // here.
  assert.doesNotMatch(indexSource, /build one profile page/, "this is Module 1's project copy");
  assert.doesNotMatch(indexSource, /style your profile page/i, "this is Module 2's project copy");
  assert.doesNotMatch(indexSource, /fixed width/i, "this is Module 3's project copy");
});

test('the challenge no longer calls itself unwritten', () => {
  const slice = indexSource.slice(
    indexSource.indexOf('export const CHALLENGE'),
    indexSource.indexOf('export const PROJECT'),
  );
  assert.doesNotMatch(slice, /null/, 'CHALLENGE is still null');
});

test('the last section still points at the challenge, and says what passes it', () => {
  // wd4-spacing p11 closes the module and hands the student on. A reshuffle that
  // moves that page has to move the pointer too.
  const last = wd4Spacing.pages.at(-2); // p11, before the wrap-up quiz
  const prose = (last.blocks || []).filter((b) => b.md).map((b) => b.md).join('\n');
  assert.match(prose, /Module Challenge/, 'the last section no longer points at the challenge');
  assert.match(prose, /six tasks/);
  assert.match(prose, /four of the six/);
});

test('Module 4 is still unreleased, and Modules 1-3 are untouched by this change', () => {
  const registry = read('../index.js');
  assert.match(registry, /MODULE_4_RELEASED\s*=\s*false/, 'Module 4 has been released early');
  assert.match(registry, /MODULE_3_RELEASED\s*=\s*false/);
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/);
});
