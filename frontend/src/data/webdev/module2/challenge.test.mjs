// Headless checks over the Module 2 Challenge.
//
//   node --test src/data/webdev/module2/challenge.test.mjs
//
// Three halves, in the style of module1/challenge.test.mjs:
//
//  1. Shape and registration. The same validator the sections use, plus the
//     things a reshuffle breaks silently: the task order, the pass mark, and
//     the fact that the challenge is NOT in SECTIONS.
//
//  2. Scoring. lib/webdev/challengeScore.js is pure and import-free, so the
//     pass mark, the score, the stars and the breakdown are tested directly.
//     The two numbers that matter for this challenge are 3 (fail) and 4 (pass).
//
//  3. The authoring rules that are invisible once broken. An HTML element the
//     course never taught, a `style` check on `display`, a markdown backtick in
//     a check message, a `url(...)` background, an inherited property on body,
//     a missing `not` check: each of those ships a challenge that looks right
//     and misbehaves in front of a student. They are cheap to assert and
//     expensive to find by hand, so they are all here.
//
// WHAT THIS CANNOT VERIFY — a browser is still required, and was used: Node has
// no layout and no getComputedStyle, so not one `style`, `layout` or `cssRule`
// check can be graded here. "Every solution passes every check and every
// starter fails at least one" was proved by driving headless Chrome over CDP
// against this file's starters, solutions and a wrong-route variant per task.
// The assertions below stand in for the parts of that run worth pinning
// permanently: that the bugs are really present in the starters, and that the
// checks guarding each wrong route still exist.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import { DEFAULT_GRADING_WIDTH } from '../../../lib/webdev/sandbox.js';
import {
  CHALLENGE_PASS_MARK,
  challengeBreakdown,
  challengeDraftKey,
  challengePassMark,
  challengeStars,
  challengeTaskIds,
  scoreChallenge,
} from '../../../lib/webdev/challengeScore.js';
import challenge from './wd2-challenge.js';

// index.js is read as text rather than imported: its own imports are
// extensionless (Vite resolves those, Node does not), and the registration is
// what needs checking anyway.
const indexSource = readFileSync(fileURLToPath(new URL('./index.js', import.meta.url)), 'utf8');

const taskOf = (id) => challenge.pages.find((p) => p.id === id);
const tasks = () => challenge.pages.filter((p) => p.type === 'task');
const allChecks = () => challenge.pages.flatMap((p) => p.checks || []);

/** Every bit of CSS the challenge ships for a student to read or start from. */
const authoredCss = () => challenge.pages.flatMap((page) => [
  [`${page.id} starter`, page.starter?.css],
  [`${page.id} solution`, page.solution?.css],
].filter(([, css]) => css));

/**
 * The HTML elements Module 1 actually taught, copied from sections.test.mjs.
 * The challenge may not introduce one of its own: there is no lesson left in
 * which to teach it.
 */
const MODULE_1_TAGS = new Set([
  'html', 'head', 'title', 'body', 'meta', 'link', 'style', 'script',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'strong', 'em', 'b', 'i', 'br', 'hr',
  'a', 'img', 'ul', 'ol', 'li', 'div',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'form', 'label', 'input', 'textarea', 'button',
]);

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
  // The order is the brief: selectors, then text and colour, then the two bug
  // hunts, then flexbox, then responsive. Easy first.
  assert.deepEqual(
    challenge.pages.map((p) => `${p.id}:${p.type}`),
    [
      'c1-selectors:task',
      'c2-text-colors:task',
      'c3-fix-specificity:task',
      'c4-fix-overflow:task',
      'c5-navbar:task',
      'c6-responsive:task',
    ],
  );
  assert.equal(challengeTaskIds(challenge).length, 6);
});

test('every task carries a prompt, a hint and a solution for both tabs', () => {
  for (const page of challenge.pages) {
    assert.ok(page.prompt.length > 80, `${page.id}: thin prompt`);
    assert.ok(page.hint && page.hint.length > 40, `${page.id}: thin hint`);
    assert.deepEqual(page.tabs, ['html', 'css'], `${page.id}: unexpected tabs`);
    assert.ok(page.solution?.html, `${page.id}: no solution HTML`);
    assert.ok(page.solution?.css, `${page.id}: no solution CSS`);
  }
});

test('no task is required, because a challenge task must be walkable-past', () => {
  // This is the whole difference between ChallengePager and LessonPager. A
  // `required` task here would hold a student on a task they cannot solve, and
  // the score would only ever be 6 of 6 or nothing.
  tasks().forEach((p) => assert.ok(!p.required, `${p.id} is required`));
});

test('every solution actually differs from its starter, in the CSS', () => {
  // Every task on this challenge is graded on CSS, and the HTML is given. A
  // solution whose CSS matched its starter would be a task with nothing to do.
  tasks().forEach((p) => {
    assert.notEqual(p.solution.css, p.starter.css, `${p.id}'s solution CSS matches its starter`);
    assert.equal(p.solution.html, p.starter.html, `${p.id} changes the HTML, which no check asks for`);
  });
});

test('the challenge is registered but kept out of SECTIONS', () => {
  assert.match(indexSource, /import wd2Challenge from '\.\/wd2-challenge'/);
  assert.match(indexSource, /export const CHALLENGE = wd2Challenge/);
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.ok(list.includes('wd2-responsive'), 'SECTIONS could not be found in index.js');
  assert.doesNotMatch(
    list, /wd2Challenge/,
    'the challenge is in SECTIONS — it would be counted as a lesson everywhere in the app',
  );
});

test('no challenge task can collide with a section task in storage', () => {
  // Section drafts are keyed "<sectionId>/<pageId>"; these are
  // "wd2-challenge/<taskId>", and no section has that id.
  for (const id of challengeTaskIds(challenge)) {
    assert.equal(challengeDraftKey(challenge.id, id), `wd2-challenge/${id}`);
  }
  assert.doesNotMatch(indexSource, /id: 'wd2-challenge'/);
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
  // Module 1's challenge task ids and this module's section page ids both live
  // in the same `webdevPages` document.
  const score = scoreChallenge(challenge, ['c1-skeleton', 'p5-overflow-bug', 'c1-selectors']);
  assert.equal(score.passed, 1);
  assert.deepEqual(score.passedIds, ['c1-selectors']);
  assert.equal(score.failedIds.length, 5);
});

test('stars: 3 for a clean sweep, 2 for one short, 1 for a bare pass, 0 for a fail', () => {
  const ids = challengeTaskIds(challenge);
  const starsAfter = (n) => challengeStars(scoreChallenge(challenge, ids.slice(0, n)));
  assert.deepEqual([3, 4, 5, 6].map(starsAfter), [0, 1, 2, 3]);
  assert.equal(starsAfter(0), 0);
});

test('the breakdown separates "tried and failed" from "never opened"', () => {
  const rows = challengeBreakdown(challenge, ['c1-selectors'], { 'c3-fix-specificity': 2 });
  assert.deepEqual(rows.map((r) => r.status), [
    'passed', 'skipped', 'failed', 'skipped', 'skipped', 'skipped',
  ]);
  assert.equal(rows[2].attempts, 2);
  assert.deepEqual(rows.map((r) => r.index), [0, 1, 2, 3, 4, 5]);
});

test('a bogus pass mark is caught by the validator rather than shipped', () => {
  // challengePassMark falls back rather than throwing, so the typo has to be
  // reported somewhere. This is that somewhere.
  assert.match(
    checkSection({ ...challenge, passMark: 9 }).join('\n'),
    /passMark 9 but only 6 tasks/,
  );
  assert.match(checkSection({ ...challenge, passMark: 0 }).join('\n'), /passMark 0/);
  assert.match(checkSection({ ...challenge, passMark: 2.5 }).join('\n'), /passMark 2\.5/);
  assert.deepEqual(checkSection({ ...challenge, passMark: 1 }), []);
});

// ---------------------------------------------------------------------------
// It is a REVIEW: no new concepts, nothing untaught
// ---------------------------------------------------------------------------

test('the challenge introduces no HTML element the course has not taught', () => {
  // Specifically: no <nav>, <section>, <header>, <footer> or <span>. The navbar
  // in task 5 is a div with <a> links in it, as Section 5's was.
  tagsUsed().forEach((tag) => {
    assert.ok(
      MODULE_1_TAGS.has(tag),
      `the challenge uses <${tag}>, which the course never taught — and a challenge has no lesson in which to teach it`,
    );
  });
});

test('the challenge relies on no inheritance, because nothing taught it', () => {
  // The trap: `body { color: ... }` and then a check on an h1, which works in a
  // browser and is unexplainable to a student who has only been taught
  // selectors. A background on body is fine — it is painted on body itself.
  authoredCss().forEach(([where, css]) => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    [...code.matchAll(/(^|\})\s*body\s*\{([^}]*)\}/g)].map((m) => m[2]).forEach((body) => {
      assert.doesNotMatch(
        body, /(?<![-\w])(font-family|font-size|font-weight|line-height|text-align|color)\s*:/,
        `${where} sets an inherited text property on body, which only works through inheritance`,
      );
    });
  });
});

test('no background points at a file that cannot exist in the sandbox', () => {
  // A srcDoc frame has no base URL, and the sample images are wired to <img
  // srcset>, never to CSS. A url() here is a rule that silently does nothing.
  authoredCss().forEach(([where, css]) => {
    assert.doesNotMatch(
      css, /url\s*\(/,
      `${where} uses url(), which cannot resolve in the sandbox — use a linear-gradient`,
    );
  });
});

test('the challenge uses no CSS Grid, which the module never taught', () => {
  authoredCss().forEach(([where, css]) => {
    assert.doesNotMatch(css, /display\s*:\s*(inline-)?grid|grid-template/, `${where} uses CSS Grid`);
  });
});

test('the only breakpoint is 600px, which Section 6 taught', () => {
  const widths = new Set();
  authoredCss().forEach(([, css]) => {
    [...css.matchAll(/@media\s*\(\s*(?:min|max)-width:\s*(\d+)px/g)].forEach((m) => widths.add(m[1]));
  });
  assert.deepEqual([...widths], ['600'], 'an unexplained breakpoint appears in the challenge CSS');
});

test('every check is a type the grader supports', () => {
  const supported = new Set(['dom', 'link', 'console', 'style', 'every', 'layout', 'cssRule']);
  challenge.pages.forEach((page) => {
    (page.checks || []).forEach((check) => {
      assert.ok(supported.has(check.type), `${page.id}: unknown check type "${check.type}"`);
    });
  });
});

test('no style check compares a display value, which the probe element blockifies', () => {
  // The sandbox resolves an authored value through an absolutely positioned
  // probe, and absolute positioning blockifies display: `flex` and
  // `inline-block` both resolve to `block`, so the check can neither pass when
  // it should nor fail when it should. cssRule for what was written, layout for
  // whether it worked.
  allChecks().forEach((c) => {
    assert.ok(
      !((c.type === 'style' || c.type === 'layout') && c.prop === 'display'),
      `a ${c.type} check compares display — use cssRule plus a layout rel/box instead`,
    );
  });
});

test('every display requirement is read from the source instead', () => {
  ['c5-navbar', 'c6-responsive'].forEach((id) => {
    const display = taskOf(id).checks.filter((c) => c.prop === 'display');
    assert.ok(display.length, `${id} never checks for display: flex at all`);
    display.forEach((c) => assert.equal(c.type, 'cssRule', `${id} checks display with a ${c.type} check`));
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

test('every task guards against styling the wrong element or taking a shortcut', () => {
  // A `not` check on an element that must NOT change is the only thing that
  // catches an over-broad selector: the wanted element is inside the wrong
  // answer, so every positive check still passes.
  tasks().forEach((page) => {
    assert.ok(
      page.checks.some((c) => c.not != null),
      `${page.id} has no "not" check, so styling too much would pass it`,
    );
  });
});

// ---------------------------------------------------------------------------
// The grading width, and the one task that names a second one
// ---------------------------------------------------------------------------

test('only the responsive task is graded at a second width, and it says so', () => {
  const withAt = challenge.pages
    .filter((p) => (p.checks || []).some((c) => c.at != null))
    .map((p) => p.id);
  assert.deepEqual(withAt, ['c6-responsive'], 'a task other than the responsive one names a width');

  const prompt = taskOf('c6-responsive').prompt;
  assert.match(prompt, new RegExp(String(DEFAULT_GRADING_WIDTH)), 'the prompt never states the 1100px grading width');
  assert.match(prompt, /375/, 'the prompt never states the narrow grading width');
  assert.match(prompt, /preview/i, 'the prompt never connects this to what the preview shows');
});

test('the responsive task is graded at BOTH widths, or it proves nothing', () => {
  // "Stacked at 375" is satisfied by a student who stacked them everywhere, and
  // "a row at 1100" by a student who never wrote a query at all.
  const checks = taskOf('c6-responsive').checks;
  assert.ok(checks.some((c) => c.at === 375 && c.rel === 'stacked'), 'the narrow layout is never measured');
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.rel === 'sameRow' && c.at == null),
    'the wide layout is never measured',
  );
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.media === 'max-width: 600px'),
    'nothing pins WHERE the declaration was written, which is the only way to name the mistake',
  );
});

test('the responsive task checks hover and transition through the source', () => {
  const checks = taskOf('c6-responsive').checks;
  const hover = checks.find((c) => c.selector === '.card:hover');
  assert.ok(hover, 'the task never checks the hover rule');
  assert.equal(hover.type, 'cssRule', 'a style check for :hover grades a state the page is not in');

  const transition = checks.find((c) => c.prop === 'transition');
  assert.ok(transition, 'the task never checks the transition');
  assert.equal(transition.type, 'cssRule', 'a transition cannot be measured, only read');
  assert.equal(
    transition.selector, '.card',
    'the transition must be checked on the base rule, not on :hover — that is the lesson',
  );
});

// ---------------------------------------------------------------------------
// Task 3 — the specificity bug
// ---------------------------------------------------------------------------

test('task 3 is a DIFFERENT specificity bug from the one Section 2 taught', () => {
  // Section 2's p10 was an id beating a class. This one is an id AND a class
  // together beating a lone class — the same idea, not the same fixture, so a
  // student who memorised "swap the dot for a hash" has to think again.
  const css = taskOf('c3-fix-specificity').starter.css;
  assert.match(css, /#menu \.item\s*\{/, 'the winning selector is no longer an id plus a class');
  assert.doesNotMatch(css, /^#todays-special/m, 'this is Section 2 p10 copied rather than varied');
});

test('the losing rule really does lose, and really is last in the file', () => {
  const css = taskOf('c3-fix-specificity').starter.css;
  assert.match(css, /#menu \.item\s*\{[^}]*color:\s*#777777/, 'the winning rule no longer sets a colour');
  assert.match(css, /\.item\s*\{[^}]*color:\s*crimson/, 'the losing rule is gone');
  assert.ok(
    css.lastIndexOf('.item {') > css.indexOf('#menu .item {'),
    'the student\'s rule must be last in the file, or "it is last and still loses" is not shown',
  );
});

test('the specificity task leads with its `not` check, which is what explains the bug', () => {
  // `not` fails with "found color: rgb(119, 119, 119), which is the value this
  // is meant to change" — the sentence that tells a student their rule is
  // losing rather than merely wrong. A `value` check first would bury it.
  const checks = taskOf('c3-fix-specificity').checks;
  assert.equal(checks[0].type, 'style');
  assert.equal(checks[0].not, '#777777', 'the first check is no longer the `not` diagnostic');
  assert.match(checks[0].message, /losing/, 'the diagnostic never says the rule is losing');
  assert.equal(checks[1].value, 'crimson', 'the second check should pin the target colour');
});

test('the specificity task refuses both ways of removing the competition', () => {
  const checks = taskOf('c3-fix-specificity').checks;
  // Deleting the rule that beats you: its font-weight goes with it.
  assert.ok(
    checks.some((c) => c.prop === 'font-weight' && c.value === 'bold'),
    'nothing stops the student deleting the id rule instead of out-specifying it',
  );
  // Editing it in place, which the font-weight pin alone would not catch.
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.selector === '#menu .item' && c.value === '#777777'),
    'nothing stops the student recolouring the house rule itself',
  );
});

// ---------------------------------------------------------------------------
// Task 4 — the overflow bug
// ---------------------------------------------------------------------------

test('task 4 is a DIFFERENT overflow from the one Section 4 taught', () => {
  // Section 4's p5 was a 300px card in a 300px column. This is a percentage
  // width inside a fixed column, where the numbers look even more correct.
  const css = taskOf('c4-fix-overflow').starter.css;
  assert.match(css, /\.panel\s*\{[^}]*width:\s*100%/, 'the panel no longer asks for a percentage width');
  assert.doesNotMatch(css, /\.card\s*\{/, 'this is Section 4 p5 copied rather than varied');
});

test('the overflow bug really overflows: 100% plus padding plus border in a fixed column', () => {
  const css = taskOf('c4-fix-overflow').starter.css;
  assert.match(css, /#column\s*\{[^}]*width:\s*320px/, 'the column is no longer 320px');
  assert.match(css, /\.panel\s*\{[^}]*padding:\s*12px/, 'the panel has no padding, so it would fit');
  assert.match(css, /\.panel\s*\{[^}]*border:\s*2px/, 'the panel has no border');
  assert.doesNotMatch(css, /box-sizing/, 'the starter already contains the fix');
});

test('the overflow is measured as real geometry, not as a computed width', () => {
  // A `style` check on width reports the declared 100% whether the box renders
  // at 320 or at 348, so the task would pass before it was fixed.
  const measured = taskOf('c4-fix-overflow').checks
    .find((c) => c.type === 'layout' && c.selector === '.panel' && c.box === 'width');
  assert.ok(measured, 'nothing measures what the panel really renders at');
  assert.equal(measured.approx, 320);
  assert.equal(taskOf('c4-fix-overflow').checks.indexOf(measured), 0, 'the measurement should lead');
});

test('the overflow bug refuses every way of making the symptom go away', () => {
  const checks = taskOf('c4-fix-overflow').checks;
  // Removing or shrinking the width: an auto width leaves room for the padding
  // by itself, so this one FIXES the geometry without meeting the idea.
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'width' && c.value === '100%'),
    'nothing stops the student deleting or shrinking width: 100%',
  );
  assert.ok(
    checks.some((c) => c.prop === 'padding-left' && c.approx === 12),
    'nothing stops the student deleting the padding',
  );
  assert.ok(
    checks.some((c) => c.prop === 'border-left-width' && c.approx === 2),
    'nothing stops the student deleting the border',
  );
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.selector === '#column' && c.approx === 320),
    'widening the column until the panel fits would pass every other check',
  );
  assert.ok(
    checks.some((c) => c.prop === 'box-sizing' && c.value === 'border-box'),
    'nothing requires the actual fix',
  );
});

// ---------------------------------------------------------------------------
// Task 5 — the flexbox one
// ---------------------------------------------------------------------------

test('the navbar asks whether the row happened, not only what was typed', () => {
  // `display: flex` in the source proves the student typed it. Without flex on
  // #navbar the brand is an inline link and #nav-links is a block, so the two
  // land on separate lines — which is what this measures.
  const checks = taskOf('c5-navbar').checks;
  const row = checks.find((c) => c.type === 'layout' && c.rel === 'sameRow');
  assert.ok(row, 'nothing measures whether the bar is actually a row');
  assert.equal(row.selector, '.brand, #nav-links');
});

test('the navbar requires a flex container inside a flex container', () => {
  const checks = taskOf('c5-navbar').checks;
  ['#navbar', '#nav-links'].forEach((sel) => {
    assert.ok(
      checks.some((c) => c.type === 'cssRule' && c.selector === sel && c.prop === 'display'),
      `the navbar task never requires display: flex on ${sel}`,
    );
  });
});

test('the navbar grades the gap and the alignment, which the brief names', () => {
  const checks = taskOf('c5-navbar').checks;
  assert.ok(
    checks.some((c) => c.selector === '#nav-links' && c.prop === 'column-gap' && c.approx === 18),
    'the gap is never measured',
  );
  assert.ok(
    checks.some((c) => c.selector === '#navbar' && c.prop === 'align-items' && c.value === 'center'),
    'the cross-axis alignment is never measured',
  );
  assert.ok(
    checks.some((c) => c.selector === '#navbar' && c.prop === 'justify-content' && c.value === 'space-between'),
    'the main-axis distribution is never measured',
  );
});

test('the navbar guards the container/item mix-up', () => {
  const guard = taskOf('c5-navbar').checks
    .find((c) => c.selector === '#nav-links' && c.prop === 'justify-content' && c.not != null);
  assert.ok(guard, 'nothing catches space-between on #nav-links as well as #navbar');
});

// ---------------------------------------------------------------------------
// Tasks 1 and 2 — the two review tasks
// ---------------------------------------------------------------------------

test('task 1 exercises all three selector kinds the brief names', () => {
  const selectors = taskOf('c1-selectors').checks.map((c) => c.selector);
  assert.ok(selectors.includes('#menu'), 'no id selector');
  assert.ok(selectors.includes('.special'), 'no class selector');
  assert.ok(selectors.includes('#menu a'), 'no descendant selector');
});

test('task 1 catches both over-broad selectors separately', () => {
  const checks = taskOf('c1-selectors').checks;
  // `li { font-weight: bold }` bolds the item with no class...
  assert.ok(checks.some((c) => c.selector === '#bread' && c.not === 'bold'));
  // ...and `a { color: seagreen }` recolours the link outside the menu.
  assert.ok(checks.some((c) => c.selector === 'p a' && c.not === 'seagreen'));
});

test('task 2 pins the gradient and the unit in the SOURCE, not just the computed value', () => {
  // getComputedStyle reports `rgb(...)` whatever format was typed, and px
  // whatever unit was written, so the format only survives in the source.
  const checks = taskOf('c2-text-colors').checks;
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'background-image' && c.value === 'linear-gradient'),
    'a background-color would pass the gradient requirement',
  );
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'font-size' && c.value === 'rem'),
    'writing 20px instead of 1.25rem would pass',
  );
});

test('task 2 asks whether the gradient is THERE rather than what it computes to', () => {
  // An exact match on the computed gradient breaks on `90deg` where the student
  // wrote `to bottom`, which is the same picture.
  const painted = taskOf('c2-text-colors').checks
    .find((c) => c.type === 'style' && c.prop === 'background-image');
  assert.ok(painted, 'nothing checks that a background image is actually applied');
  assert.equal(painted.not, 'none');
});

// ---------------------------------------------------------------------------
// The module around it
// ---------------------------------------------------------------------------

test('the module outro and the challenge outro describe THIS challenge', () => {
  // Six tasks and a pass mark of four. Both sentences are shown to a student
  // and both used to be written for Module 1.
  assert.match(indexSource, /challengeOutro:/, 'the module has no challenge outro of its own');
  // Scoped to the `outro:` field alone. It used to run to the end of MODULE,
  // which swept up challengeOutro and projectOutro — and once Module 2 had its
  // own project to describe, the "Module 1's copy has not leaked" guard below
  // started firing on Module 2's own honest "five milestones".
  const from = indexSource.indexOf('outro:');
  const outro = indexSource.slice(from, indexSource.indexOf('// Shown when the student PASSES', from));
  assert.match(outro, /six tasks/, 'the outro does not say how many tasks the challenge has');
  assert.match(outro, /four of the six/, 'the outro does not say what passes it');
  // The distinctive half of Module 1's copy: "five milestones that build one
  // profile page". Module 2's project styles a page rather than building one.
  assert.doesNotMatch(indexSource, /build one profile page/, "this is Module 1's project copy");
});

test('Module 2 is still unreleased', () => {
  const registry = readFileSync(fileURLToPath(new URL('../index.js', import.meta.url)), 'utf8');
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/, 'Module 2 has been released early');
});

test('the global default is untouched, so Module 1 is unaffected', () => {
  assert.equal(CHALLENGE_PASS_MARK, 4);
  assert.equal(challengePassMark(undefined), 4);
  assert.equal(challengePassMark({}), 4, 'a challenge with no passMark must fall back');
});
