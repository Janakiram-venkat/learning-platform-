// Headless checks over the Module 3 Challenge.
//
//   node --test src/data/webdev/module3/challenge.test.mjs
//
// Four halves, in the style of module2/challenge.test.mjs:
//
//  1. Shape and registration. The same validator the sections use, plus the
//     things a reshuffle breaks silently: the task order, the pass mark, and
//     the fact that the challenge is NOT in SECTIONS.
//
//  2. Scoring. lib/webdev/challengeScore.js is pure and import-free, so the
//     pass mark, the score, the stars and the breakdown are tested directly.
//     The two numbers that matter are 3 (fail) and 4 (pass).
//
//  3. The authoring rules that are invisible once broken: an element the course
//     never taught, a `style` check on `display`, markdown in a check message, a
//     `url(...)` background, an inherited property on body, a missing `not`.
//
//  4. IT IS A REVIEW, NOT A REPEAT. Every task sets its section's question in a
//     different scenario, and this file asserts the difference against the
//     section files themselves — imported, so the assertion keeps meaning if a
//     section is later rewritten.
//
// WHAT THIS CANNOT VERIFY — a browser is required, and was used: Node has no
// layout and no getComputedStyle, so not one `style`, `layout` or `cssRule`
// check can be graded here. "Every solution passes every check, every starter
// fails at least one, and twenty wrong routes each fail with the message that
// names the mistake" was proved by driving headless Chrome over CDP against
// this file's starters and solutions, three consecutive runs. What is pinned
// below is the structure that run depends on, plus every measured number, so a
// later edit to a threshold has to be a deliberate one.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import { DEFAULT_GRADING_WIDTH, partitionChecks } from '../../../lib/webdev/sandbox.js';
import {
  CHALLENGE_PASS_MARK,
  challengeBreakdown,
  challengeDraftKey,
  challengePassMark,
  challengeStars,
  challengeTaskIds,
  scoreChallenge,
} from '../../../lib/webdev/challengeScore.js';
import challenge from './wd3-challenge.js';
import wd3Audit from './wd3-audit.js';
import wd3Units from './wd3-units.js';
import wd3Images from './wd3-images.js';
import wd3Breakpoints from './wd3-breakpoints.js';
import wd3FlexWrap from './wd3-flex-wrap.js';
import wd3Grid from './wd3-grid.js';

// index.js is read as text rather than imported: its own imports are
// extensionless (Vite resolves those, Node does not), and the registration is
// what needs checking anyway.
const indexSource = readFileSync(fileURLToPath(new URL('./index.js', import.meta.url)), 'utf8');

const taskOf = (id) => challenge.pages.find((p) => p.id === id);
const tasks = () => challenge.pages.filter((p) => p.type === 'task');
const allChecks = () => challenge.pages.flatMap((p) => p.checks || []);
const sections = [wd3Audit, wd3Units, wd3Images, wd3Breakpoints, wd3FlexWrap, wd3Grid];
const sectionPage = (id) => sections.flatMap((s) => s.pages).find((p) => p.id === id);

/** Every bit of CSS the challenge ships for a student to read or start from. */
const authoredCss = () => challenge.pages.flatMap((page) => [
  [`${page.id} starter`, page.starter?.css],
  [`${page.id} solution`, page.solution?.css],
].filter(([, css]) => css));

/** ...and every bit of HTML, for the same reasons. */
const authoredHtml = () => challenge.pages.flatMap((page) => [
  [`${page.id} starter`, page.starter?.html],
  [`${page.id} solution`, page.solution?.html],
].filter(([, html]) => html));

/**
 * The HTML elements the course has taught by the end of Module 3: Module 1's
 * list plus the eight Module 3 introduces. Copied from sections.test.mjs, which
 * is where the list is maintained — the challenge may not introduce one of its
 * own, because there is no lesson left in which to teach it.
 */
const MODULE_3_TAGS = new Set([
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
 * The CSS properties Modules 1-3 have taught, as a `prop` a check may name.
 *
 * An allowlist rather than a denylist on purpose: the failure this guards
 * against is a challenge that grades a property no lesson taught, which reads
 * to a student as "I was asked something nobody told me", and it is invisible
 * from the shape of the check. Longhands the shorthand implies are included
 * (`padding-top` for `padding`, `border-left-width` for `border`,
 * `column-gap` for `gap`) because that is what getComputedStyle reports.
 */
const TAUGHT_PROPS = new Set([
  // Module 2: selectors, text and colour, the box model, flexbox, media queries
  'color', 'background-color', 'background-image', 'font-family', 'font-size',
  'font-weight', 'line-height', 'text-align', 'text-decoration',
  'text-decoration-line', 'letter-spacing', 'transition',
  'margin', 'margin-top', 'margin-left', 'margin-right', 'margin-bottom',
  'padding', 'padding-top', 'padding-left', 'padding-right', 'padding-bottom',
  'border', 'border-left-width', 'border-top-width', 'border-collapse',
  'width', 'height', 'max-width', 'min-width', 'box-sizing', 'display',
  'flex-direction', 'justify-content', 'align-items', 'flex-wrap', 'flex-grow',
  'gap', 'column-gap', 'row-gap',
  // Module 3
  'overflow', 'overflow-x', 'overflow-wrap', 'word-break', 'outline',
  'object-fit', 'aspect-ratio', 'flex', 'flex-basis', 'flex-shrink',
  'align-content', 'grid-template-columns', 'grid-column', 'grid-column-end',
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
  // The order is the brief: fluid type, then the grid, then the two bug hunts,
  // then the markup-heavy one, then the wrapping row. Easy first.
  assert.deepEqual(
    challenge.pages.map((p) => `${p.id}:${p.type}`),
    [
      'c1-clamp:task',
      'c2-grid:task',
      'c3-fix-overflow:task',
      'c4-fix-ladder:task',
      'c5-picture:task',
      'c6-wrap:task',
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

test('every solution differs from its starter, and only task 5 changes the HTML', () => {
  // A solution that matched its starter would be a task with nothing to do.
  // Task 5 is the one where the HTML is the exercise — a page with no wrappers
  // gains a header, a main, a section, a footer and a picture — so it is the
  // one place the two documents are allowed to differ.
  tasks().forEach((p) => {
    const differs = p.solution.css !== p.starter.css || p.solution.html !== p.starter.html;
    assert.ok(differs, `${p.id}'s solution matches its starter`);
    if (p.id === 'c5-picture') {
      assert.notEqual(p.solution.html, p.starter.html, 'task 5 should rewrite the HTML');
    } else {
      assert.equal(p.solution.html, p.starter.html, `${p.id} changes the HTML, which no check asks for`);
    }
  });
});

test('the challenge is registered but kept out of SECTIONS', () => {
  assert.match(indexSource, /import wd3Challenge from '\.\/wd3-challenge'/);
  assert.match(indexSource, /export const CHALLENGE = wd3Challenge/);
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.ok(list.includes('wd3-grid'), 'SECTIONS could not be found in index.js');
  assert.doesNotMatch(
    list, /wd3Challenge/,
    'the challenge is in SECTIONS — it would be counted as a lesson everywhere in the app',
  );
});

test('no challenge task can collide with a section task in storage', () => {
  // Section drafts are keyed "<sectionId>/<pageId>"; these are
  // "wd3-challenge/<taskId>", and no section has that id.
  for (const id of challengeTaskIds(challenge)) {
    assert.equal(challengeDraftKey(challenge.id, id), `wd3-challenge/${id}`);
  }
  assert.doesNotMatch(indexSource, /id: 'wd3-challenge'/);
  // And no task id is a section page id, which share the same `webdevPages`
  // document.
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
  // Modules 1 and 2's challenge task ids and this module's section page ids all
  // live in the same `webdevPages` document.
  const score = scoreChallenge(challenge, ['c1-skeleton', 'c1-selectors', 'p2-find-the-overflow', 'c1-clamp']);
  assert.equal(score.passed, 1);
  assert.deepEqual(score.passedIds, ['c1-clamp']);
  assert.equal(score.failedIds.length, 5);
});

test('stars: 3 for a clean sweep, 2 for one short, 1 for a bare pass, 0 for a fail', () => {
  const ids = challengeTaskIds(challenge);
  const starsAfter = (n) => challengeStars(scoreChallenge(challenge, ids.slice(0, n)));
  assert.deepEqual([3, 4, 5, 6].map(starsAfter), [0, 1, 2, 3]);
  assert.equal(starsAfter(0), 0);
});

test('the breakdown separates "tried and failed" from "never opened"', () => {
  const rows = challengeBreakdown(challenge, ['c1-clamp'], { 'c3-fix-overflow': 2 });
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

// ---------------------------------------------------------------------------
// It is a REVIEW: no new concepts, nothing untaught
// ---------------------------------------------------------------------------

test('the challenge introduces no HTML element the course has not taught', () => {
  tagsUsed().forEach((tag) => {
    assert.ok(
      MODULE_3_TAGS.has(tag),
      `the challenge uses <${tag}>, which the course never taught — and a challenge has no lesson in which to teach it`,
    );
  });
});

test('no check grades a CSS property no lesson taught', () => {
  allChecks().forEach((c) => {
    if (!c.prop) return;
    assert.ok(
      TAUGHT_PROPS.has(c.prop),
      `a check grades "${c.prop}", which Modules 1-3 never taught — add it to a lesson or drop the check`,
    );
  });
});

test('the challenge relies on no inheritance, because nothing taught it', () => {
  // The trap: `body { color: … }` and then a check on an h1, which works in a
  // browser and is unexplainable to a student who has only been taught
  // selectors.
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

test('every image names a sample the sandbox actually ships', () => {
  const SAMPLES = ['cat.jpg', 'mountain.jpg', 'logo.png'];
  authoredHtml().forEach(([where, html]) => {
    [...html.matchAll(/(?:src|srcset)="([^"]+)"/g)].forEach((m) => {
      assert.ok(
        SAMPLES.includes(m[1]),
        `${where} points at "${m[1]}", which is not one of the sandbox's samples (${SAMPLES.join(', ')})`,
      );
    });
  });
});

test('every breakpoint in the authored CSS is one a section taught', () => {
  // 600 and 992 come from wd3-breakpoints; 900 and 1000 are task 4's bug and
  // 901 is its fix. A number appearing here that no lesson introduced would be
  // a challenge asking about a decision nobody explained.
  const widths = new Set();
  authoredCss().forEach(([, css]) => {
    [...css.matchAll(/@media([^{]*)\{/g)].forEach((q) => {
      [...q[1].matchAll(/(\d+)px/g)].forEach((m) => widths.add(Number(m[1])));
    });
  });
  assert.deepEqual(
    [...widths].sort((a, b) => a - b), [600, 900, 901, 992, 1000],
    'an unexplained breakpoint appears in the challenge CSS',
  );
});

test('every check is a type the grader supports', () => {
  const supported = new Set(['dom', 'link', 'console', 'style', 'every', 'layout', 'cssRule']);
  challenge.pages.forEach((page) => {
    (page.checks || []).forEach((check) => {
      assert.ok(supported.has(check.type), `${page.id}: unknown check type "${check.type}"`);
    });
  });
});

test('no style or layout check compares a display value', () => {
  // The sandbox resolves an authored value through an absolutely positioned
  // probe, and absolute positioning blockifies display: `flex` and `grid` both
  // resolve to `block`, so the check can neither pass when it should nor fail
  // when it should. cssRule for what was written, layout for whether it worked.
  allChecks().forEach((c) => {
    assert.ok(
      !((c.type === 'style' || c.type === 'layout') && c.prop === 'display'),
      `a ${c.type} check compares display — use cssRule plus a layout rel/box instead`,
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

test('every task guards against a shortcut, by name', () => {
  // A `not` check on something that must NOT change, a `count: 0` on something
  // that must not appear, or a `forbid` on a spelling that must not be used.
  // Without one of the three, doing too much — or doing it the lazy way — looks
  // exactly like doing it right, because every positive check still passes.
  tasks().forEach((page) => {
    const guards = page.checks.filter((c) => c.not != null || c.count === 0 || c.forbid != null);
    assert.ok(
      guards.length,
      `${page.id} has no guard check, so a shortcut or an over-broad rule would pass it`,
    );
  });
});

test('no cssRule check re-grades a media condition Module 2 already graded', () => {
  // The rule the whole module was re-angled around: Module 2 Section 6 graded
  // `max-width: 600px` and `min-width: 768px` with a cssRule check, and
  // re-grading either would be the drift this module exists to avoid.
  const MODULE_2_GRADED = ['max-width: 600px', 'min-width: 768px'];
  allChecks().forEach((c) => {
    if (c.media == null) return;
    assert.ok(
      !MODULE_2_GRADED.includes(c.media),
      `a check grades @media (${c.media}), which Module 2 Section 6 already graded`,
    );
  });
});

// ---------------------------------------------------------------------------
// Grading widths, and the frames they cost
// ---------------------------------------------------------------------------

test('every width-dependent task states its grading widths in the prompt', () => {
  challenge.pages.forEach((page) => {
    const widths = new Set(
      (page.checks || []).filter((c) => c.at != null).map((c) => c.at),
    );
    // A width-sensitive check with no `at` is graded at the default, which the
    // prompt has to name too — a student who cannot tell which window a verdict
    // came from cannot act on it.
    const usesDefault = (page.checks || []).some(
      (c) => c.at == null && (c.type === 'style' || c.type === 'layout'),
    );
    if (usesDefault) widths.add(DEFAULT_GRADING_WIDTH);
    if (!widths.size) return;
    widths.forEach((w) => {
      assert.match(
        page.prompt, new RegExp(String(w)),
        `${page.id} grades at ${w}px and never says so in its prompt`,
      );
    });
  });
});

test('the tasks that need the width switcher mention it', () => {
  // The preview is about 470px, so none of the phone-width failures below is
  // visible in it at the width the task is talking about.
  ['c1-clamp', 'c2-grid', 'c3-fix-overflow'].forEach((id) => {
    assert.match(taskOf(id).prompt, /preview/i, `${id} never connects its widths to the preview`);
  });
});

test('no task needs more than four frames to grade', () => {
  // Chrome reports nothing at all for more than about four stacked cross-origin
  // frames, and a task that silently stops grading is the worst failure the
  // engine has. Four is what wd3-units p9 already ships, so it is proven.
  challenge.pages.forEach((page) => {
    const { main, groups } = partitionChecks(page.checks);
    const frames = (main ? 1 : 0) + groups.length;
    assert.ok(frames <= 4, `${page.id} needs ${frames} frames: ${groups.map((g) => g.width).join(', ')}`);
  });
});

test('the measured widths are the ones the authoring notes record', () => {
  // Every number in this challenge was measured in a real frame at these
  // widths. Moving one means re-measuring, so the set is pinned.
  const widthsOf = (id) => [...new Set(
    taskOf(id).checks.filter((c) => c.at != null).map((c) => c.at),
  )].sort((a, b) => a - b);
  assert.deepEqual(widthsOf('c1-clamp'), [375, 768]);
  assert.deepEqual(widthsOf('c2-grid'), [375, 768]);
  assert.deepEqual(widthsOf('c3-fix-overflow'), [375]);
  assert.deepEqual(widthsOf('c4-fix-ladder'), [375, 768, 960]);
  assert.deepEqual(widthsOf('c5-picture'), [375]);
  assert.deepEqual(widthsOf('c6-wrap'), [375, 660]);
});

test('no width threshold is a tight approx, because a scrollbar moves every width', () => {
  // A tall page gives the measure frame a vertical scrollbar, which takes about
  // 15px off every width: the tiles in task 2 measure 312 at a 375px frame
  // rather than 327. So a `box` threshold has to be a floor, a ceiling, or a
  // range at least 30px wide — a tight `approx` fails a correct answer.
  //
  // The two exceptions are both measured against a FIXED ceiling rather than
  // against the viewport (`min(100%, 700px)`), which a scrollbar cannot move.
  const FIXED = new Set(['.page', 'main']);
  allChecks().forEach((c) => {
    if (c.type !== 'layout' || !c.box || c.approx == null) return;
    const span = (c.tolerance ?? 1) * 2;
    assert.ok(
      span >= 16 || FIXED.has(c.selector),
      `a layout check on "${c.selector}" wants ${c.approx} within ${span / 2}px, which a scrollbar can break`,
    );
  });
});

// ---------------------------------------------------------------------------
// Task 1 — clamp()
// ---------------------------------------------------------------------------

test('task 1 is a DIFFERENT clamp fixture from the one Section 2 taught', () => {
  // wd3-units p9 clamped a hero title whose starter was a fixed 2rem. Here the
  // starter is a two-rung media ladder, so the exercise is "replace both rules
  // with one declaration" rather than "replace a compromise".
  const starter = taskOf('c1-clamp').starter.css;
  assert.match(starter, /@media \(min-width: 992px\)/, 'the two-rung ladder has gone from the starter');
  assert.doesNotMatch(starter, /clamp\(/, 'the starter already contains the answer');
  assert.notEqual(
    taskOf('c1-clamp').solution.css, sectionPage('p9-clamp-task').solution.css,
    'this is wd3-units p9 copied rather than varied',
  );
  // And a different clamp, so the three numbers are not the section's either.
  assert.match(taskOf('c1-clamp').solution.css, /clamp\(1\.25rem, 4vw, 2\.5rem\)/);
  assert.match(sectionPage('p9-clamp-task').solution.css, /clamp\(1\.5rem, 5vw, 3rem\)/);
});

test('task 1 is graded at three widths, and the middle one leads', () => {
  // Two widths are satisfied by a two-step media query, which is exactly the
  // thing clamp replaces — and the starter already lands on the 375 number, so
  // the 768 check is the only one whose failure describes the problem.
  const checks = taskOf('c1-clamp').checks;
  const sizes = checks.filter(
    (c) => c.type === 'style' && c.prop === 'font-size' && c.selector === '.headline',
  );
  assert.deepEqual(
    sizes.map((c) => [c.at ?? DEFAULT_GRADING_WIDTH, c.approx]),
    [[768, 30.72], [375, 20], [1100, 40]],
  );
  assert.equal(checks[0].at, 768, 'the 768px check should lead');
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.value === 'clamp('),
    'nothing pins the function itself, so three media queries would pass',
  );
});

test('task 1 refuses a clamp applied to everything, and body text in vw', () => {
  const checks = taskOf('c1-clamp').checks;
  assert.ok(
    checks.some((c) => c.selector === 'main h2' && c.not != null),
    'clamping every heading would pass every other check',
  );
  const lede = checks.find((c) => c.selector === '.lede');
  assert.equal(lede.approx, 16);
  // 4vw of 375 is 15, which the DEFAULT tolerance of 1 would wave through —
  // and that is the exact wrong route this check exists to catch.
  assert.equal(lede.tolerance, 0.5, 'the lede tolerance is loose enough to accept 4vw');
});

// ---------------------------------------------------------------------------
// Task 2 — the auto-fit grid
// ---------------------------------------------------------------------------

test('task 2 is a DIFFERENT grid fixture from the ones Section 6 taught', () => {
  // wd3-grid p6 built an auto-fit grid from an empty stylesheet; p8 changed one
  // word (auto-fill to auto-fit) over two cells. Here the starter is a
  // hard-coded repeat(3, 1fr) over six tiles, with a different minimum and a
  // different gap, so none of the three measured heights is a number the
  // section already gave away.
  const starter = taskOf('c2-grid').starter.css;
  assert.match(starter, /repeat\(3, 1fr\)/, 'the hard-coded count has gone from the starter');
  assert.doesNotMatch(starter, /auto-fit|auto-fill/, 'the starter already contains the answer');
  assert.match(taskOf('c2-grid').solution.css, /minmax\(260px, 1fr\)/);
  assert.match(sectionPage('p6-auto-fit-task').solution.css, /minmax\(240px, 1fr\)/);
  assert.match(starter, /gap: 20px/, 'the gap is the section\'s 16px rather than this task\'s 20px');
});

test('task 2 is graded by container height at the two widths that can tell', () => {
  // At 1100 the starter and the solution are both 279px tall — three columns
  // either way — so the 375 and 768 heights are the whole discrimination, and
  // the 1100 check has to ask a different question (tile width) instead.
  const checks = taskOf('c2-grid').checks;
  const heights = checks.filter((c) => c.box === 'height');
  assert.deepEqual(heights.map((c) => c.at), [375, 768]);
  assert.equal(heights[0].min, 700, 'the one-column height floor has moved');
  assert.deepEqual([heights[1].min, heights[1].max], [360, 520]);
  assert.equal(checks.indexOf(heights[0]), 0, 'the phone measurement should lead');
  assert.ok(
    checks.some((c) => c.box === 'width' && c.at == null && c.every),
    'nothing measures the three-column layout at laptop width',
  );
});

test('task 2 pins both halves of the track list in the source', () => {
  const rules = taskOf('c2-grid').checks.filter((c) => c.type === 'cssRule');
  assert.deepEqual(rules.map((c) => c.value), ['auto-fit', 'minmax(260px']);
  // auto-fit with no minmax lays out three fixed 260px columns and leaves the
  // rest of the row empty, which the width check catches and this names.
  assert.ok(rules.every((c) => c.prop === 'grid-template-columns'));
});

// ---------------------------------------------------------------------------
// Task 3 — the overflow bug
// ---------------------------------------------------------------------------

test('task 3 is a DIFFERENT overflow cause from the one Section 1 taught', () => {
  // wd3-audit p2 was a 900px fixed-width banner, capped with max-width: 100%.
  // Here the cause is an unconstrained IMAGE and the fix is the img rule, and
  // the prompt deliberately does not say which box it is.
  const starter = taskOf('c3-fix-overflow').starter.css;
  assert.doesNotMatch(starter, /width:\s*900px/, 'this is wd3-audit p2 copied rather than varied');
  assert.doesNotMatch(starter, /^img \{/m, 'the starter already contains the fix');
  assert.match(taskOf('c3-fix-overflow').starter.html, /width="1200" height="800"/,
    'the image has no size attributes, so there is no bug to find');
  assert.match(taskOf('c3-fix-overflow').prompt, /Find it/,
    'the prompt names the guilty element instead of making the student find it');
  assert.doesNotMatch(taskOf('c3-fix-overflow').prompt, /photograph is \d+ pixels wide/,
    'the prompt gives the diagnosis away');
});

test('task 3 leads with the measurement, and grades both halves of the img rule', () => {
  const checks = taskOf('c3-fix-overflow').checks;
  assert.equal(checks[0].box, 'width');
  assert.equal(checks[0].at, 375);
  assert.match(checks[0].message, /1200/, 'the diagnostic never says how wide the picture is');
  // max-width alone leaves a 291 by 800 tower, which fits and is still wrong.
  const tower = checks.find((c) => c.box === 'height' && c.at === 375);
  assert.deepEqual([tower.min, tower.max], [150, 300]);
  ['max-width', 'height'].forEach((prop) => {
    assert.ok(
      checks.some((c) => c.type === 'cssRule' && c.selector === 'img' && c.prop === prop),
      `nothing requires ${prop} in the img rule`,
    );
  });
});

test('task 3 refuses every way of making the symptom go away', () => {
  const checks = taskOf('c3-fix-overflow').checks;
  assert.ok(
    checks.some((c) => c.selector === 'body' && c.prop === 'overflow-x' && c.not === 'hidden'),
    'nothing stops the student hiding the overflow on the body',
  );
  assert.ok(
    checks.some((c) => c.selector === '.shot' && c.type === 'dom' && c.count === 1),
    'deleting the picture would pass every other check',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.attr === 'width' && c.attrValue === '1200'),
    'stripping the size attributes would pass',
  );
  assert.ok(
    checks.some((c) => c.selector === '.shot' && c.box === 'width' && c.min === 560),
    'a fixed width that happens to fit a phone would pass',
  );
  assert.ok(
    checks.some((c) => c.selector === '.card' && c.box === 'width'),
    'shrinking the card until the picture fits would pass',
  );
  assert.ok(
    checks.some((c) => c.selector === '.page' && c.box === 'width' && c.approx === 700),
    'resizing the shell would pass',
  );
});

// ---------------------------------------------------------------------------
// Task 4 — the breakpoint bug
// ---------------------------------------------------------------------------

test('task 4 is a DIFFERENT breakpoint bug from the one Section 4 taught', () => {
  // wd3-breakpoints p4 was two rungs in the wrong SOURCE ORDER: both conditions
  // matched and the later one won. Here the order is right and the conditions
  // do not meet, so a band of widths matches neither — the opposite mistake.
  const starter = taskOf('c4-fix-ladder').starter.css;
  const queries = [...starter.matchAll(/@media ([^{]+)\{/g)].map((m) => m[1].trim());
  assert.deepEqual(queries, ['(min-width: 600px) and (max-width: 900px)', '(min-width: 1000px)']);
  // Narrow first, so this is NOT an ordering bug.
  assert.ok(
    starter.indexOf('min-width: 600px') < starter.indexOf('min-width: 1000px'),
    'the rungs are in the wrong order, which makes this Section 4 p4 again',
  );
  // ...and the gap is real: 901 to 999 matches neither.
  assert.match(taskOf('c4-fix-ladder').solution.css, /@media \(min-width: 901px\)/);
  assert.doesNotMatch(
    sectionPage('p4-fix-the-order').starter.css, /and \(max-width/,
    'Section 4 p4 now has a bounded rung too, so the two bugs may have converged',
  );
});

test('task 4 is graded at the three rungs, and the gap leads', () => {
  const sizes = taskOf('c4-fix-ladder').checks.filter(
    (c) => c.type === 'style' && c.prop === 'font-size' && c.selector === '.price',
  );
  assert.deepEqual(sizes.map((c) => [c.at, c.approx]), [[960, 24], [768, 20], [375, 16]]);
  assert.equal(taskOf('c4-fix-ladder').checks[0].at, 960, 'the width in the gap should lead');
  assert.match(taskOf('c4-fix-ladder').checks[0].message, /901|meet/, 'the diagnostic never names the gap');
});

test('task 4 is where !important stops being on the student\'s honour', () => {
  // Section 4 p4's prompt had to say "no check can tell the difference" about
  // exactly this, because at the time none could. The `forbid` option is why
  // this one does not have to.
  const forced = taskOf('c4-fix-ladder').checks.find((c) => c.forbid != null);
  assert.ok(forced, 'nothing rejects !important, so the lazy route passes everything');
  assert.equal(forced.type, 'cssRule', 'only a cssRule check can see how a declaration was spelled');
  assert.equal(forced.forbid, '!important');
  assert.equal(forced.selector, '.price');
  assert.equal(forced.value, undefined, 'a value would narrow it to one of the three declarations');
  assert.match(taskOf('c4-fix-ladder').prompt, /!important/, 'the prompt never rules it out');
  // And the section it comes from still says what it says, which is the
  // sentence this check retires.
  assert.match(sectionPage('p4-fix-the-order').prompt, /on your honour/);
});

test('task 4 keeps all three rungs and refuses a widened selector', () => {
  const checks = taskOf('c4-fix-ladder').checks;
  ['1rem', '1.25rem'].forEach((value) => {
    assert.ok(
      checks.some((c) => c.type === 'cssRule' && c.value === value),
      `deleting the ${value} rung would pass`,
    );
  });
  assert.ok(
    checks.some((c) => c.selector === '.deal p' && c.not === '24px'),
    'resizing the whole panel would pass',
  );
});

// ---------------------------------------------------------------------------
// Task 5 — the picture and the semantic shell
// ---------------------------------------------------------------------------

test('task 5 is a DIFFERENT fixture from both sections it reviews', () => {
  // wd3-images p10 built a picture inside a main that was already there;
  // wd3-audit p12 renamed five divs whose structure was already right. Here
  // there is no wrapper of any kind, so the nesting is the exercise — and the
  // two source conditions are different numbers from the section's.
  const starter = taskOf('c5-picture').starter.html;
  ['header', 'nav', 'main', 'section', 'footer', 'picture', 'source', 'div'].forEach((tag) => {
    assert.doesNotMatch(starter, new RegExp(`<${tag}[\\s>]`), `the starter already has a <${tag}>`);
  });
  assert.match(taskOf('c5-picture').solution.html, /min-width: 900px/);
  assert.match(taskOf('c5-picture').solution.html, /min-width: 500px/);
  assert.match(sectionPage('p10-picture-task').prompt, /min-width: 768px/);
  assert.match(sectionPage('p10-picture-task').prompt, /min-width: 400px/);
});

test('task 5 grades the structure, the order and the alt, with dom checks', () => {
  const checks = taskOf('c5-picture').checks;
  const dom = checks.filter((c) => c.type === 'dom');
  ['header nav a', 'main section', 'footer p', 'main', 'picture > source', 'picture > source + img']
    .forEach((sel) => {
      assert.ok(dom.some((c) => c.selector === sel), `nothing checks for "${sel}"`);
    });
  // Exactly one main, because "the main content" is not a thing a page has two of.
  assert.equal(dom.find((c) => c.selector === 'main').count, 1);
  // Widest source first, which is the half a student gets wrong without noticing.
  assert.ok(
    dom.some((c) => /^source\[media="\(min-width: 900px\)"\] \+ source/.test(c.selector) && c.count === 1),
    'nothing catches the sources written narrow-first',
  );
  // The alt belongs on the img and nowhere else.
  assert.ok(dom.some((c) => c.selector === 'picture > img' && c.attr === 'alt' && c.attrNonEmpty));
  assert.ok(dom.some((c) => c.selector === 'source[alt]' && c.count === 0));
});

test('task 5 measures what it honestly can, and only at 375', () => {
  // A matching <source> asks for a file the sandbox has no copy of, so from
  // 500px up the browser renders the alt text — about 226px wide whatever the
  // img rule says. So the img rule is measured at 375, where no media matches,
  // and the prompt says to expect the alt text above that.
  const checks = taskOf('c5-picture').checks;
  const shot = checks.filter((c) => c.selector === '.shot');
  assert.ok(shot.length >= 2, 'the img rule is never measured at all');
  shot.forEach((c) => assert.equal(c.at, 375, 'a .shot measurement above 375 grades the alt text'));
  assert.match(taskOf('c5-picture').prompt, /alt text/, 'the prompt never warns about the broken preview');
  // The shell IS measurable at laptop width, and is the payoff of the semantic
  // half: `nav { display: flex }` only reaches a real nav.
  assert.ok(checks.some((c) => c.selector === 'nav a' && c.rel === 'sameRow'));
  assert.ok(checks.some((c) => c.selector === 'main' && c.box === 'width' && c.approx === 700));
});

// ---------------------------------------------------------------------------
// Task 6 — the wrapping row
// ---------------------------------------------------------------------------

test('task 6 is a DIFFERENT wrap fixture from the one Section 5 taught', () => {
  // wd3-flex-wrap p4 used three cards, a 300px basis, a 16px gap and a 620px
  // discriminating width. Four cards, a 320px basis and a 20px gap move the
  // reflow point to 708, so the width that proves "no media query" is 660 —
  // every number in the table is different.
  assert.match(taskOf('c6-wrap').solution.css, /flex: 1 1 320px/);
  assert.match(sectionPage('p4-shorthand-task').solution.css, /flex: 1 1 300px/);
  assert.match(taskOf('c6-wrap').starter.css, /gap: 20px/);
  assert.match(sectionPage('p4-shorthand-task').starter.css, /gap: 16px/);
  assert.equal(
    (taskOf('c6-wrap').starter.html.match(/class="menu-card"/g) || []).length, 4,
    'the row no longer has four cards',
  );
});

test('task 6 leads with the width that proves there is no media query', () => {
  // A 600px ladder reaches two cards per row at 660 and a wrapping row does
  // not, which is the only check in the task that can tell the two apart.
  const checks = taskOf('c6-wrap').checks;
  assert.equal(checks[0].at, 660);
  assert.equal(checks[0].box, 'height');
  assert.equal(checks[0].min, 480);
  assert.match(checks[0].message, /708|media query/, 'the diagnostic never names the reflow point');
  assert.match(taskOf('c6-wrap').prompt, /708/, 'the prompt never states where the row reflows');
});

test('task 6 grades all three values of the shorthand, and the source', () => {
  const checks = taskOf('c6-wrap').checks;
  ['flex-basis', 'flex-grow', 'flex-shrink'].forEach((prop) => {
    assert.ok(
      checks.some((c) => c.type === 'style' && c.selector === '.menu-card' && c.prop === prop),
      `nothing measures ${prop}`,
    );
  });
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'flex' && c.value === '320px'),
    'three separate properties would pass a task about the one line',
  );
  assert.ok(
    checks.some((c) => c.selector === '#menu-row' && c.prop === 'flex-basis' && c.not != null),
    'the shorthand on the container would pass',
  );
  assert.ok(
    checks.some((c) => c.selector === '#menu-row' && c.prop === 'flex-wrap' && c.value === 'wrap'),
    'removing the wrap would pass',
  );
});

// ---------------------------------------------------------------------------
// The module around it
// ---------------------------------------------------------------------------

test('the module outro and the challenge outro describe THIS challenge', () => {
  assert.match(indexSource, /challengeOutro:/, 'the module has no challenge outro of its own');
  const from = indexSource.indexOf('outro:');
  const outro = indexSource.slice(from, indexSource.indexOf('// Shown when the student PASSES', from));
  assert.match(outro, /six tasks/, 'the outro does not say how many tasks the challenge has');
  assert.match(outro, /four of the six/, 'the outro does not say what passes it');
  // The distinctive halves of the earlier modules' copy, neither of which is
  // true here.
  assert.doesNotMatch(indexSource, /build one profile page/, "this is Module 1's project copy");
  assert.doesNotMatch(indexSource, /style your profile page/i, "this is Module 2's project copy");
});

test('the challenge no longer calls itself unwritten', () => {
  const slice = indexSource.slice(
    indexSource.indexOf('export const CHALLENGE'),
    indexSource.indexOf('export const PROJECT'),
  );
  assert.doesNotMatch(slice, /null/, 'CHALLENGE is still null');
});

test('Module 3 is still unreleased', () => {
  const registry = readFileSync(fileURLToPath(new URL('../index.js', import.meta.url)), 'utf8');
  assert.match(registry, /MODULE_3_RELEASED\s*=\s*false/, 'Module 3 has been released early');
});

test('the global default is untouched, so Modules 1 and 2 are unaffected', () => {
  assert.equal(CHALLENGE_PASS_MARK, 4);
  assert.equal(challengePassMark(undefined), 4);
  assert.equal(challengePassMark({}), 4, 'a challenge with no passMark must fall back');
});
