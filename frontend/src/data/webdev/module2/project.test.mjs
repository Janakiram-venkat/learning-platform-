// Headless checks over the Module 2 Mini Project.
//
//   node --test src/data/webdev/module2/project.test.mjs
//
// Four halves, and the third is the one this project lives or dies by:
//
//  1. Shape, order and registration — the same validator the sections use,
//     plus the gating, the one draft key, and the rubric being the last page.
//     Most of that is projectRules.js, which Module 1's project already tests
//     exhaustively; what is re-tested here is only what this project asserts
//     for itself.
//
//  2. The authoring rules that are invisible once broken: an HTML element the
//     course never taught, a `style` check on `display`, markdown in a check
//     message, a `url(...)` background, a declaration on `body` that only works
//     through inheritance, a missing `not` check.
//
//  3. BOTH STARTERS. This project styles the student's own Module 1 page when
//     they have one and a shipped reference page when they do not, so every
//     check has to grade the two identically. The test for that is not a
//     comparison of the two pages — it is that the reference page satisfies
//     MODULE 1'S OWN RUBRIC, which is the contract the milestones were written
//     against. Module 1's project is imported here (and nowhere in the app) to
//     grade it with that rubric's real checks.
//
//  4. The runtime swap: withStartingPage, which is pure, and the wiring in
//     WebDevProjectPage that calls it.
//
// WHAT THIS CANNOT VERIFY — a browser is required, and was used: Node has no
// layout and no getComputedStyle, so not one `style`, `layout` or `cssRule`
// check can be graded here. "Every solution passes its milestone and the
// cumulative rubric, on BOTH starter pages, and every wrong route fails with
// the message that names the mistake" was proved by driving headless Chrome
// over CDP. What is pinned below is the structure that run depends on.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import { domVerdict, everyVerdict, matchElements } from '../../../lib/webdev/sandbox.js';
import {
  isPageUnlocked,
  openingPage,
  projectDraftKey,
  projectMilestoneIds,
  projectMilestones,
  projectProgress,
  projectRubricPage,
  unlockedThrough,
  withStartingPage,
} from '../../../lib/webdev/projectRules.js';
import project from './wd2-project.js';
import challenge from './wd2-challenge.js';
// Module 1's project, for ONE purpose: grading this project's reference page
// against that project's rubric. Nothing in the app imports across modules.
import module1Project from '../module1/wd1-project.js';
import { ctxFor } from '../module1/miniDom.mjs';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

const indexSource = read('./index.js');
const projectPageSource = read('../../../pages/WebDevProjectPage.jsx');

const milestones = projectMilestones(project);
const rubric = projectRubricPage(project);
const ids = projectMilestoneIds(project);
const pageOf = (id) => project.pages.find((p) => p.id === id);
const allChecks = () => project.pages.flatMap((p) => p.checks || []);

/** Every bit of CSS this project ships for a student to read or start from. */
const authoredCss = () => project.pages.flatMap((page) => [
  [`${page.id} starter`, page.starter?.css],
  [`${page.id} solution`, page.solution?.css],
].filter(([, css]) => css));

/** The HTML elements Module 1 actually taught. Copied from sections.test.mjs. */
const MODULE_1_TAGS = new Set([
  'html', 'head', 'title', 'body', 'meta', 'link', 'style', 'script',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'strong', 'em', 'b', 'i', 'br', 'hr',
  'a', 'img', 'ul', 'ol', 'li', 'div',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'form', 'label', 'input', 'textarea', 'button',
]);

/** Every HTML tag name this project ships, in markdown or in code. */
const tagsUsed = () => {
  const tags = new Set();
  const scan = (text) => {
    [...String(text ?? '').matchAll(/<([a-z][a-z0-9]*)[\s>/]/g)].forEach((m) => tags.add(m[1]));
  };
  project.pages.forEach((page) => {
    scan(page.prompt);
    scan(page.hint);
    ['starter', 'solution'].forEach((k) => ['html', 'css', 'js'].forEach((f) => scan(page[k]?.[f])));
  });
  return tags;
};

/** Which checks MiniDOM can answer. The CSS ones need a browser. */
const isGradable = (check) => check.type === 'dom' || check.type === 'every';

/** The verdict of one check against some HTML, using the sandbox's own rules. */
function verdict(check, html) {
  const ctx = ctxFor(html);
  const matched = matchElements(check, ctx);
  const out = check.type === 'every'
    ? everyVerdict(check, ctx.queryAll(check.selector), matched)
    : domVerdict(check, matched);
  return out === true || !!(out && out.passed);
}

/** The pages this project can start from: the shipped one, and a real one. */
const REFERENCE_PAGE = pageOf('m1-typography').starter.html;
const STUDENT_PAGE = projectRubricPage(module1Project).solution.html;

// ---------------------------------------------------------------------------
// Shape
// ---------------------------------------------------------------------------

test('the project is well-formed by the same validator sections use', () => {
  const problems = checkSection(project);
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('it is five milestones then the rubric, in the commissioned order', () => {
  // The order is the brief: typography, colour, spacing, the flexbox nav, the
  // phone layout. Each one needs the one before it to have somewhere to apply.
  assert.deepEqual(ids, [
    'm1-typography', 'm2-colors', 'm3-spacing', 'm4-nav', 'm5-mobile',
  ]);
  assert.equal(milestones.length, 5);
  assert.equal(rubric.id, 'rubric');
  assert.equal(project.pages.at(-1).id, rubric.id);
  assert.equal(project.pages.filter((p) => p.role === 'rubric').length, 1);
});

test('every page carries a prompt, a hint and a solution for both tabs', () => {
  for (const page of project.pages) {
    assert.ok(page.prompt.length > 120, `${page.id}: thin prompt`);
    assert.ok(page.hint && page.hint.length > 40, `${page.id}: thin hint`);
    const bullets = page.hint.split('\n').filter((l) => l.startsWith('- ')).length;
    assert.ok(bullets >= 1 && bullets <= 2, `${page.id}: ${bullets} hints, expected 1-2`);
    assert.deepEqual(page.tabs, ['html', 'css'], `${page.id}: unexpected tabs`);
    assert.ok(page.solution?.html, `${page.id}: no solution HTML`);
    assert.ok(page.solution?.css, `${page.id}: no solution CSS`);
  }
});

test('every page is required, so no milestone can be skipped past', () => {
  // The opposite of the challenge, where every task is walkable-past. A project
  // milestone gates the next one, which only works if it is required.
  project.pages.forEach((p) => assert.equal(p.required, true, `${p.id} is not required`));
});

test('every milestone starts from the same page and an empty stylesheet', () => {
  // ONE DOCUMENT: the starter is identical on every page, because the student's
  // draft overrides it from the moment they type. A per-milestone starter would
  // mean the editor silently disagreed with the draft on arrival.
  const first = pageOf('m1-typography').starter;
  project.pages.forEach((p) => {
    assert.equal(p.starter.html, first.html, `${p.id} starts from a different page`);
    assert.equal(p.starter.css, first.css, `${p.id} starts from a different stylesheet`);
  });
  assert.match(first.css, /^\/\*/, 'the starting stylesheet should open with a comment');
  assert.doesNotMatch(first.css, /\{/, 'the starting stylesheet already has a rule in it');
});

test('the stylesheet is cumulative, and the HTML grows only where a hook is needed', () => {
  // Each solution is the whole page as it stands at the end of that milestone,
  // because that is what the student's own editor holds by then.
  const css = project.pages.map((p) => p.solution.css);
  for (let i = 1; i < css.length; i += 1) {
    assert.ok(
      css[i].startsWith(css[i - 1].trimEnd()),
      `the ${project.pages[i].id} stylesheet is not the one before it plus more`,
    );
  }
  // The HTML changes exactly twice: the class in milestone 1, the nav in 4.
  const html = project.pages.map((p) => p.solution.html);
  assert.equal(html[0], html[1], 'milestone 2 changes the HTML, and should not');
  assert.equal(html[1], html[2], 'milestone 3 changes the HTML, and should not');
  assert.notEqual(html[2], html[3], 'milestone 4 should add the nav markup');
  assert.equal(html[3], html[4], 'milestone 5 changes the HTML, and should not');
  assert.equal(html[4], html[5], 'the rubric grades a different page from milestone 5');
});

test('the project is registered but kept out of SECTIONS', () => {
  assert.match(indexSource, /import wd2Project from '\.\/wd2-project'/);
  assert.match(indexSource, /export const PROJECT = wd2Project/);
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.doesNotMatch(list, /wd2Project/, 'the project is in SECTIONS — it would count as a lesson');
  // And it is validated on import alongside the challenge.
  assert.match(indexSource, /CHALLENGE,\s*\n\s*PROJECT,/);
});

test('project, challenge and section page ids cannot collide in storage', () => {
  assert.doesNotMatch(indexSource, /id: 'wd2-project'/); // not a section id
  const challengeIds = new Set(challenge.pages.map((p) => p.id));
  for (const page of project.pages) {
    assert.equal(challengeIds.has(page.id), false, `${page.id} is also a challenge task id`);
  }
  // One draft for the whole project, and it cannot be a section's.
  assert.equal(projectDraftKey(project.id), 'wd2-project/page');
  for (const page of project.pages) {
    assert.equal(
      projectDraftKey(project.id).includes(page.id), false,
      `the draft key mentions ${page.id}`,
    );
  }
});

// ---------------------------------------------------------------------------
// Gating, resuming and completion — the same rules Module 1's project has
// ---------------------------------------------------------------------------

test('nothing but milestone 1 is open on a fresh start', () => {
  assert.equal(unlockedThrough(project, []), 0);
  assert.deepEqual(
    project.pages.map((p, i) => isPageUnlocked(project, [], i)),
    [true, false, false, false, false, false],
  );
});

test('milestone N unlocks when N-1 passes, one at a time', () => {
  for (let n = 0; n <= ids.length; n += 1) {
    const done = ids.slice(0, n);
    assert.equal(unlockedThrough(project, done), n, `after ${n} milestones`);
    assert.deepEqual(
      project.pages.map((p, i) => isPageUnlocked(project, done, i)),
      project.pages.map((p, i) => i <= n),
      `unlock row after ${n} milestones`,
    );
  }
});

test('the rubric opens once every milestone has passed, and not before', () => {
  const at = project.pages.findIndex((p) => p.id === rubric.id);
  assert.equal(isPageUnlocked(project, ids.slice(0, 4), at), false);
  assert.equal(isPageUnlocked(project, ids, at), true);
});

test('a passed milestone never locks again, and resuming respects the gate', () => {
  ids.forEach((id, i) => assert.equal(isPageUnlocked(project, ids, i), true, `milestone ${i + 1}`));
  const done = ids.slice(0, 2);
  assert.equal(openingPage(project, done, 1), 1, 'back where they were');
  assert.equal(openingPage(project, done, 5), 2, 'clamped to the gate');
  assert.equal(openingPage(project, done, null), 2, 'no saved position: the gate');
  assert.equal(openingPage(project, [], null), 0);
});

test('the project is not complete until the rubric itself passes', () => {
  const all = projectProgress(project, ids);
  assert.equal(all.passed, 5);
  assert.equal(all.milestonesDone, true);
  assert.equal(all.isComplete, false, 'five milestones alone finished the project');

  const finished = projectProgress(project, [...ids, rubric.id]);
  assert.equal(finished.rubricPassed, true);
  assert.equal(finished.isComplete, true);
});

// ---------------------------------------------------------------------------
// BOTH STARTERS: the reference page honours Module 1's contract
// ---------------------------------------------------------------------------

test('the shipped reference page satisfies every item of Module 1\'s rubric', () => {
  // THE test for this project. The milestones were written against what Module
  // 1's rubric guarantees, so the fallback page has to meet that same bar — or
  // a student without a snapshot gets checks that cannot pass. Graded with
  // Module 1's own rubric checks, not a paraphrase of them.
  const module1Rubric = projectRubricPage(module1Project);
  const gradable = module1Rubric.checks.filter(isGradable);
  assert.ok(gradable.length >= 15, 'Module 1 rubric items are no longer reachable from here');

  const failed = gradable.filter((c) => !verdict(c, REFERENCE_PAGE)).map((c) => c.message);
  assert.deepEqual(
    failed, [],
    `the reference page fails Module 1's rubric, so a student with no snapshot cannot pass: ${failed.join(' | ')}`,
  );
});

test('a real finished Module 1 page satisfies it too — that is the other starter', () => {
  const module1Rubric = projectRubricPage(module1Project);
  const failed = module1Rubric.checks.filter(isGradable)
    .filter((c) => !verdict(c, STUDENT_PAGE)).map((c) => c.message);
  assert.deepEqual(failed, [], failed.join(' | '));
});

test('no check names a class or id the student was not asked to add', () => {
  // Module 1 never taught the class attribute, and the only ids on that page
  // are the form field ones — whose VALUES the student chose. So the only
  // hooks this project may select are the two it asks for itself.
  const ALLOWED = new Set(['lead', 'site-nav']);
  allChecks().forEach((check) => {
    [...String(check.selector ?? '').matchAll(/[.#]([\w-]+)/g)].forEach((m) => {
      assert.ok(
        ALLOWED.has(m[1]),
        `a check selects "${check.selector}" — "${m[1]}" is not a hook this project asks the student to add`,
      );
    });
  });
});

test('both hooks are asked for in a prompt before any check grades them', () => {
  assert.match(pageOf('m1-typography').prompt, /class="lead"/, 'the lead class is never asked for');
  assert.match(pageOf('m4-nav').prompt, /id="site-nav"/, 'the nav id is never asked for');
  // And in that order: nothing may grade #site-nav before milestone 4.
  const firstNavCheck = project.pages.findIndex((p) =>
    (p.checks || []).some((c) => String(c.selector ?? '').includes('site-nav')));
  assert.equal(project.pages[firstNavCheck].id, 'm4-nav');
});

test('no check compares exact text, because the words on that page are the student\'s', () => {
  allChecks().forEach((check) => {
    assert.equal(
      check.text, undefined,
      `a check on "${check.selector}" compares exact text, which only matches the reference page`,
    );
  });
});

test('every check grades something Module 1 guaranteed, or a hook this project added', () => {
  // The structural half of the same contract: a selector naming an element
  // Module 1's rubric never required is a selector that may match nothing.
  const GUARANTEED = new Set([
    'h1', 'h2', 'p', 'a', 'img', 'ul', 'ol', 'li', 'body', 'title',
    'table', 'thead', 'tr', 'th', 'td',
    'form', 'label', 'input', 'textarea', 'button',
  ]);
  allChecks().forEach((check) => {
    String(check.selector ?? '').split(/[\s,]+/).filter(Boolean).forEach((part) => {
      const tag = part.replace(/[.#][\w-]+/g, '');
      const hook = /[.#](lead|site-nav)/.test(part);
      assert.ok(
        hook || (tag && GUARANTEED.has(tag)),
        `a check selects "${check.selector}", and "${part}" is not guaranteed by Module 1's rubric`,
      );
    });
  });
});

// ---------------------------------------------------------------------------
// Prerequisites and the authoring rules
// ---------------------------------------------------------------------------

test('the project introduces no HTML element the course has not taught', () => {
  // Specifically: no <nav>. The nav bar is a div with links in it, as the
  // flexbox section's was.
  tagsUsed().forEach((tag) => {
    assert.ok(
      MODULE_1_TAGS.has(tag),
      `the project uses <${tag}>, which the course never taught`,
    );
  });
});

test('the project relies on no inheritance, because nothing taught it', () => {
  // The trap: `body { color: … }` and then a check on an h1, which works in a
  // browser and is unexplainable to a student who has only been taught
  // selectors. A background, a margin and a padding on body are fine — they
  // are painted on body itself and inherit nothing.
  authoredCss().forEach(([where, css]) => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    [...code.matchAll(/(^|\})\s*body\s*\{([^}]*)\}/g)].map((m) => m[2]).forEach((body) => {
      assert.doesNotMatch(
        body, /(?<![-\w])(font-family|font-size|font-weight|line-height|text-align|color)\s*:/,
        `${where} sets an inherited text property on body`,
      );
    });
  });
});

test('no background points at a file that cannot exist in the sandbox', () => {
  authoredCss().forEach(([where, css]) => {
    assert.doesNotMatch(
      css, /url\s*\(/,
      `${where} uses url(), which cannot resolve in the sandbox — use a linear-gradient`,
    );
  });
});

test('the project uses no CSS Grid, which the module never taught', () => {
  authoredCss().forEach(([where, css]) => {
    assert.doesNotMatch(css, /display\s*:\s*(inline-)?grid|grid-template/, `${where} uses CSS Grid`);
  });
});

test('the only breakpoint is 600px, which Section 6 taught', () => {
  const widths = new Set();
  authoredCss().forEach(([, css]) => {
    [...css.matchAll(/@media\s*\(\s*(?:min|max)-width:\s*(\d+)px/g)].forEach((m) => widths.add(m[1]));
  });
  assert.deepEqual([...widths], ['600'], 'an unexplained breakpoint appears in the project CSS');
});

test('every check is a type the grader supports', () => {
  const supported = new Set(['dom', 'link', 'console', 'style', 'every', 'layout', 'cssRule']);
  project.pages.forEach((page) => {
    (page.checks || []).forEach((check) => {
      assert.ok(supported.has(check.type), `${page.id}: unknown check type "${check.type}"`);
    });
  });
});

test('no style or layout check compares a display value', () => {
  // The sandbox resolves an authored value through an absolutely positioned
  // probe, and absolute positioning blockifies display: `flex` resolves to
  // `block`, so the check can neither pass when it should nor fail when it
  // should. cssRule for what was written, layout for whether it worked.
  allChecks().forEach((c) => {
    assert.ok(
      !((c.type === 'style' || c.type === 'layout') && c.prop === 'display'),
      `a ${c.type} check compares display — use cssRule plus a layout rel/box instead`,
    );
  });
});

test('display: flex is read from the source, and its effect from geometry', () => {
  ['m4-nav', 'rubric'].forEach((id) => {
    const checks = pageOf(id).checks;
    const written = checks.find((c) => c.prop === 'display');
    assert.ok(written, `${id} never checks for display: flex at all`);
    assert.equal(written.type, 'cssRule', `${id} checks display with a ${written.type} check`);
    // ...and the measurement that proves it took effect. `rel: sameRow` alone
    // cannot: three inline links in a plain div are ALREADY on one line.
    const grew = checks.find((c) => c.type === 'layout' && c.box === 'width');
    assert.ok(grew, `${id} never measures whether the nav links actually share the bar`);
    assert.ok(grew.min >= 250, 'the width floor is low enough that an inline link would pass');
  });
});

test('no check message uses markdown, because messages render as plain text', () => {
  project.pages.forEach((page) => {
    (page.checks || []).forEach((c, i) => {
      assert.doesNotMatch(
        c.message, /`|\*\*/,
        `${page.id} check #${i + 1} has markdown in its message, which renders literally`,
      );
    });
  });
});

test('every milestone guards against styling the wrong element', () => {
  // A `not` check on an element that must NOT change is the only thing that
  // catches an over-broad selector: the wanted element is inside the wrong
  // answer, so every positive check still passes.
  milestones.forEach((page) => {
    assert.ok(
      page.checks.some((c) => c.not != null),
      `${page.id} has no "not" check, so styling too much would pass it`,
    );
  });
});

test('the spacing milestone cannot be passed with one global rule', () => {
  // Three different numbers for three different jobs is what makes
  // `* { padding: … }` impossible, and the `not` check is what names it.
  const checks = pageOf('m3-spacing').checks;
  const numbers = new Set(checks.filter((c) => c.prop?.startsWith('padding')).map((c) => c.approx));
  numbers.delete(undefined);
  assert.ok(numbers.size >= 3, `only ${numbers.size} distinct padding values — a * rule could satisfy them`);
  assert.ok(
    checks.some((c) => c.selector === 'p' && c.not === '10px'),
    'nothing names the global-rule shortcut when it happens',
  );
});

// ---------------------------------------------------------------------------
// The grading widths, and the frames they cost
// ---------------------------------------------------------------------------

test('only the mobile milestone and the rubric name a second width', () => {
  const withAt = project.pages
    .filter((p) => (p.checks || []).some((c) => c.at != null))
    .map((p) => p.id);
  assert.deepEqual(withAt, ['m5-mobile', 'rubric']);
});

test('the mobile milestone states both grading widths in its prompt', () => {
  const prompt = pageOf('m5-mobile').prompt;
  assert.match(prompt, /1100/, 'the prompt never states the laptop grading width');
  assert.match(prompt, /375/, 'the prompt never states the phone grading width');
  assert.match(prompt, /preview/i, 'the prompt never connects this to what the preview shows');
  // The rubric re-grades at both widths, and says so too.
  assert.match(pageOf('rubric').prompt, /1100/);
  assert.match(pageOf('rubric').prompt, /375/);
});

test('the mobile layout is graded at BOTH widths, or it proves nothing', () => {
  // "Stacked at 375" is satisfied by a student who stacked them everywhere, and
  // "a row at 1100" by a student who never wrote a query at all.
  const checks = pageOf('m5-mobile').checks;
  assert.ok(checks.some((c) => c.at === 375 && c.rel === 'stacked'), 'the phone layout is never measured');
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.rel === 'sameRow' && c.at == null),
    'the laptop layout is never measured',
  );
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.media === 'max-width: 600px'),
    'nothing pins WHERE the declaration was written',
  );
  // And the laptop padding has to survive the query, which is the mistake that
  // looks like success: moving the 24px inside it instead of adding to it.
  assert.ok(
    checks.some((c) => c.prop === 'padding-top' && c.approx === 24 && c.at == null),
    'nothing checks that the 24px body padding survived at laptop width',
  );
});

test('the rubric needs three frames: the preview and two measure widths', () => {
  // Phase 9 found that Chrome reports nothing at all for more than about four
  // stacked cross-origin frames, so the count the rubric costs is worth
  // knowing rather than discovering. `dom` and `cssRule` grade in the preview;
  // `style` and `layout` go to 1100 unless they name their own width.
  const widthOf = (c) => (c.at != null ? c.at
    : (c.type === 'style' || c.type === 'layout') ? 1100 : null);
  const widths = new Set(rubric.checks.map(widthOf));
  assert.deepEqual([...widths].sort((a, b) => (a ?? 0) - (b ?? 0)), [null, 375, 1100]);
  // One frame per distinct width, plus the preview: three in total, two of them
  // measure frames. Well under the limit, and the same count wd2-responsive's
  // media-query tasks already ship.
  assert.equal(widths.size, 3);
});

// ---------------------------------------------------------------------------
// The rubric re-grades everything
// ---------------------------------------------------------------------------

test('the rubric re-checks every milestone, by name', () => {
  const messages = rubric.checks.map((c) => c.message).join('\n');
  for (let n = 1; n <= 5; n += 1) {
    assert.match(messages, new RegExp(`Milestone ${n}:`), `the rubric says nothing about milestone ${n}`);
  }
});

test('the rubric covers every milestone requirement, not a sample of them', () => {
  // Each milestone's positive checks, by (selector, prop), have to reappear in
  // the rubric. Without this, deleting a rule the rubric forgot about would be
  // a silent way to finish the project with a broken page.
  const key = (c) => `${c.selector}|${c.prop ?? c.box ?? c.rel}`;
  const rubricKeys = new Set(rubric.checks.map(key));
  milestones.forEach((page) => {
    page.checks
      // A `not` guard is a diagnostic, not a requirement, and three of them are
      // deliberately not repeated — the rubric carries the ones that matter.
      .filter((c) => c.not == null && c.type !== 'dom')
      .forEach((c) => {
        assert.ok(
          rubricKeys.has(key(c)),
          `the rubric never re-checks ${page.id}'s "${key(c)}"`,
        );
      });
  });
});

test('the rubric also checks the page itself survived being styled', () => {
  // Five milestones of CSS over a page the student can also edit. A table
  // deleted on the way to milestone 5 leaves half the stylesheet selecting
  // nothing, and these are the items that say so.
  const content = rubric.checks.filter((c) => c.type === 'dom' || c.type === 'every');
  const selectors = content.map((c) => c.selector);
  ['h1', 'h2', 'p', 'img', 'table td', 'table thead th', 'form input', 'form textarea']
    .forEach((s) => assert.ok(selectors.includes(s), `the rubric never checks ${s} is still there`));
});

test('the rubric content checks pass on BOTH starter pages, unstyled', () => {
  // They grade the page, not the stylesheet, so they must already be true of
  // whatever the student walked in with — on day one, before any CSS exists.
  // The one exception is the two hooks, which the milestones ask for.
  const hookFree = (c) => !String(c.selector).includes('lead') && !String(c.selector).includes('site-nav');
  const content = rubric.checks.filter((c) => isGradable(c) && hookFree(c));
  assert.ok(content.length >= 8, 'the content half of the rubric has gone missing');

  for (const [name, page] of [['the reference page', REFERENCE_PAGE], ['a real student page', STUDENT_PAGE]]) {
    const failed = content.filter((c) => !verdict(c, page)).map((c) => c.message);
    assert.deepEqual(failed, [], `${name} fails rubric content items: ${failed.join(' | ')}`);
  }
});

test('the two hooks are graded, and are absent from the starter', () => {
  // The other side of the test above: the hook checks must NOT pass on day one,
  // or the milestones that ask for them have nothing to ask.
  const hooks = rubric.checks.filter((c) => isGradable(c)
    && (String(c.selector).includes('lead') || String(c.selector).includes('site-nav')));
  assert.equal(hooks.length, 2, 'expected one rubric item for each of the two hooks');
  hooks.forEach((c) => {
    assert.equal(verdict(c, REFERENCE_PAGE), false, `"${c.message}" passes before the student adds the hook`);
    assert.equal(verdict(c, STUDENT_PAGE), false, `"${c.message}" passes before the student adds the hook`);
  });
});

test('the finished page carries both hooks, so the rubric can pass', () => {
  const finished = rubric.solution.html;
  const hooks = rubric.checks.filter((c) => isGradable(c));
  const failed = hooks.filter((c) => !verdict(c, finished)).map((c) => c.message);
  assert.deepEqual(failed, [], `the rubric's own reference page fails: ${failed.join(' | ')}`);
});

test('milestone 1 asks for exactly one lead paragraph, not a class on all of them', () => {
  const check = pageOf('m1-typography').checks.find((c) => c.selector === 'p.lead');
  assert.equal(check.count, 1, 'any number of lead paragraphs would pass');
  // Classing every paragraph is the mistake it catches.
  const allLead = REFERENCE_PAGE.replace(/<p>/g, '<p class="lead">');
  assert.equal(verdict(check, allLead), false, 'a class on every paragraph was accepted');
});

test('milestone 4 requires the nav markup before it grades any CSS', () => {
  const checks = pageOf('m4-nav').checks;
  assert.equal(checks[0].type, 'dom', 'the first check should be the one asking for the HTML');
  assert.equal(checks[0].selector, '#site-nav a');
  assert.equal(verdict(checks[0], REFERENCE_PAGE), false, 'the starter already has a nav');
  assert.equal(verdict(checks[0], pageOf('m4-nav').solution.html), true);
  // Three links, each a real link.
  assert.equal(checks[0].minCount, 3);
  assert.equal(checks[0].attr, 'href');
  const noHref = pageOf('m4-nav').solution.html.replace(/<a href="#about">/, '<a>');
  assert.equal(verdict(checks[0], noHref), false, 'a nav link with no href was accepted');
});

// ---------------------------------------------------------------------------
// The runtime swap
// ---------------------------------------------------------------------------

test('the project declares which project it continues', () => {
  assert.equal(project.continuesFrom, 'wd1-project');
  assert.equal(module1Project.id, 'wd1-project', 'the id it names is no longer Module 1\'s project');
});

test('withStartingPage replaces the HTML on every page and nothing else', () => {
  const swapped = withStartingPage(project, STUDENT_PAGE);
  assert.notEqual(swapped, project, 'the original project was mutated rather than copied');
  swapped.pages.forEach((page, i) => {
    assert.equal(page.starter.html, STUDENT_PAGE, `${page.id} did not take the new page`);
    // The css scaffold survives: a Module 1 snapshot has no stylesheet in it,
    // and an empty CSS tab with no comment in it explains nothing.
    assert.equal(page.starter.css, project.pages[i].starter.css, `${page.id} lost its CSS scaffold`);
    // And the solution is untouched — it is read, not pasted.
    assert.deepEqual(page.solution, project.pages[i].solution, `${page.id}'s solution was rewritten`);
    assert.equal(page.checks, project.pages[i].checks, `${page.id}'s checks were rebuilt`);
  });
  // The project is otherwise itself, so the pager's rules still apply.
  assert.deepEqual(projectMilestoneIds(swapped), ids);
  assert.equal(projectRubricPage(swapped).id, 'rubric');
});

test('no snapshot falls back to the shipped page rather than to an empty editor', () => {
  for (const nothing of [null, undefined, '', '   \n  ']) {
    assert.equal(
      withStartingPage(project, nothing), project,
      `withStartingPage(${JSON.stringify(nothing)}) did not fall through to the authored starter`,
    );
  }
});

test('the project page performs the swap, from the id the data names', () => {
  assert.match(projectPageSource, /loadFinishedPageById\(authored\.continuesFrom\)\?\.html/);
  assert.match(projectPageSource, /withStartingPage\(authored, /);
  // Guarded on the field, so a project that continues nothing is handed over
  // untouched.
  assert.match(projectPageSource, /if \(!authored\?\.continuesFrom\) return authored;/);
  // Read once per mount: re-reading on every render would swap the starter out
  // from under a student mid-edit.
  assert.match(projectPageSource, /useMemo\(\(\) => \{[\s\S]*?\}, \[moduleId\]\)/);
});

test('the celebration copy comes from the module, not from this page', () => {
  assert.match(projectPageSource, /projectOutro\(\{ module, moduleNumber, progress \}\)/);
  assert.doesNotMatch(projectPageSource, /profile page/, "Module 1's project copy is still inlined here");
  assert.match(indexSource, /projectOutro:/, 'Module 2 has no project outro of its own');
});

test('the module outro and challenge outro now describe a project that exists', () => {
  assert.doesNotMatch(indexSource, /still being written/, 'the module still calls its project unwritten');
  const module2Outro = indexSource.slice(indexSource.indexOf('outro:'), indexSource.indexOf('};', indexSource.indexOf('outro:')));
  assert.match(module2Outro, /Module 1/, 'nothing says whose page the project styles');
});

test('Module 2 is still unreleased', () => {
  const registry = read('../index.js');
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/, 'Module 2 has been released early');
});

test('Module 1\'s project is untouched by any of this', () => {
  // It declares no `continuesFrom`, so the swap never applies to it, and its
  // own starter is still the empty scaffold it always was.
  assert.equal(module1Project.continuesFrom, undefined);
  assert.equal(withStartingPage(module1Project, null), module1Project);
  assert.match(module1Project.pages[0].starter.html, /<!-- 1\. a <title> goes here -->|<!-- 1\. a <title> for the browser tab -->/);
  assert.deepEqual(module1Project.pages[0].tabs, ['html'], 'Module 1\'s project grew a CSS tab');
});
