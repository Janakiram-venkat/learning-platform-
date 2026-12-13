// Headless checks over the Module 3 Mini Project.
//
//   node --test src/data/webdev/module3/project.test.mjs
//
// Four halves, in the style of module2/project.test.mjs, with the third one
// different because this project's starting page is different:
//
//  1. Shape, order and registration — the same validator the sections use, plus
//     the gating, the one draft key, and the rubric being the last page. Most of
//     that is projectRules.js, which Module 1's project already tests
//     exhaustively; what is re-tested here is what THIS project asserts.
//
//  2. The authoring rules that are invisible once broken: an element the course
//     never taught, a `style` check on `display`, markdown in a check message, a
//     `url(...)` background, an inherited property on body, a missing guard.
//
//  3. ONE AUTHORED STARTER, and the page is ours. Module 2's project styled the
//     student's own Module 1 page, so it had to grade tags only and ask for its
//     own hooks; this one has no `continuesFrom`, so every class a check names
//     is guaranteed by the starter — which is asserted here, by grading the
//     starter's own markup. The starter also has to be BROKEN in all four ways
//     the milestones fix, and that is asserted too: a starter that already
//     passes a milestone is a milestone with nothing to do.
//
//  4. The frame budget. Every width-dependent check in the file is at 375 or at
//     the default 1100 and nowhere else, which is what keeps the rubric — which
//     re-grades all four milestones at once — down to three frames.
//
// WHAT THIS CANNOT VERIFY — a browser is required, and was used: Node has no
// layout and no getComputedStyle, so not one `style`, `layout` or `cssRule`
// check can be graded here. "Every milestone solution passes its milestone AND
// only m4's passes the cumulative rubric, every starter fails, and twenty-one
// wrong routes each fail with the message that names the mistake" was proved by
// driving headless Chrome over CDP, three consecutive runs, with all three
// rubric frames reporting every time.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import {
  DEFAULT_GRADING_WIDTH,
  domVerdict,
  everyVerdict,
  matchElements,
  partitionChecks,
} from '../../../lib/webdev/sandbox.js';
import {
  isPageUnlocked,
  openingPage,
  projectDraftKey,
  projectMilestoneIds,
  projectMilestones,
  projectProgress,
  projectRubricPage,
  withStartingPage,
} from '../../../lib/webdev/projectRules.js';
import project from './wd3-project.js';
import challenge from './wd3-challenge.js';
import { ctxFor } from '../module1/miniDom.mjs';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

const indexSource = read('./index.js');
const projectPagerSource = read('../../../components/lesson-engine/ProjectPager.jsx');
const projectPageSource = read('../../../pages/WebDevProjectPage.jsx');

const milestones = projectMilestones(project);
const rubric = projectRubricPage(project);
const ids = projectMilestoneIds(project);
const pageOf = (id) => project.pages.find((p) => p.id === id);
const allChecks = () => project.pages.flatMap((p) => p.checks || []);

const STARTER_PAGE = pageOf('m1-fluid-shell').starter.html;
const STARTER_CSS = pageOf('m1-fluid-shell').starter.css;
const FINISHED_PAGE = rubric.solution.html;

/** Every bit of CSS this project ships for a student to read or start from. */
const authoredCss = () => project.pages.flatMap((page) => [
  [`${page.id} starter`, page.starter?.css],
  [`${page.id} solution`, page.solution?.css],
].filter(([, css]) => css));

/** The HTML elements the course has taught by the end of Module 3. */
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

/** The CSS properties Modules 1-3 have taught. Kept in step with challenge.test.mjs. */
const TAUGHT_PROPS = new Set([
  'color', 'background-color', 'background-image', 'font-family', 'font-size',
  'font-weight', 'line-height', 'text-align', 'text-decoration',
  'text-decoration-line', 'letter-spacing', 'transition',
  'margin', 'margin-top', 'margin-left', 'margin-right', 'margin-bottom',
  'padding', 'padding-top', 'padding-left', 'padding-right', 'padding-bottom',
  'border', 'border-left-width', 'border-top-width', 'border-collapse',
  'width', 'height', 'max-width', 'min-width', 'box-sizing', 'display',
  'flex-direction', 'justify-content', 'align-items', 'flex-wrap', 'flex-grow',
  'gap', 'column-gap', 'row-gap',
  'overflow', 'overflow-x', 'overflow-wrap', 'word-break', 'outline',
  'object-fit', 'aspect-ratio', 'flex', 'flex-basis', 'flex-shrink',
  'align-content', 'grid-template-columns', 'grid-column', 'grid-column-end',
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

/** The verdict of one structural check against some HTML, by the sandbox's rules. */
function verdict(check, html) {
  const ctx = ctxFor(html);
  const matched = matchElements(check, ctx);
  const out = check.type === 'every'
    ? everyVerdict(check, ctx.queryAll(check.selector), matched)
    : domVerdict(check, matched);
  return out === true || !!(out && out.passed);
}

// ---------------------------------------------------------------------------
// Shape
// ---------------------------------------------------------------------------

test('the project is well-formed by the same validator sections use', () => {
  const problems = checkSection(project);
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('it is four milestones then the rubric, in the commissioned order', () => {
  // The order is the brief, and each milestone needs the one before it: there is
  // no point making the type fluid inside a shell that cannot fit the screen,
  // and no point reflowing the card row while the page is still 964px wide.
  assert.deepEqual(ids, ['m1-fluid-shell', 'm2-fluid-type', 'm3-media', 'm4-cards']);
  assert.equal(milestones.length, 4);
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

test('every milestone starts from the same page and the same stylesheet', () => {
  // ONE DOCUMENT: the starter is identical on every page, because the student's
  // draft overrides it from the moment they type. A per-milestone starter would
  // mean the editor silently disagreed with the draft on arrival.
  project.pages.forEach((p) => {
    assert.equal(p.starter.html, STARTER_PAGE, `${p.id} starts from a different page`);
    assert.equal(p.starter.css, STARTER_CSS, `${p.id} starts from a different stylesheet`);
  });
});

test('the stylesheet is cumulative, and the HTML changes exactly once', () => {
  // Each solution is the whole stylesheet as it stands at the end of that
  // milestone, because that is what the student's own editor holds by then.
  // Unlike Module 2's project this one EDITS rather than appends, so "cumulative"
  // cannot be a prefix test — what it can be is "strictly longer, and every
  // later requirement present".
  const css = project.pages.map((p) => p.solution.css);
  for (let i = 1; i < css.length; i += 1) {
    assert.ok(
      css[i].length >= css[i - 1].length,
      `the ${project.pages[i].id} stylesheet is shorter than the one before it`,
    );
  }
  assert.match(css[0], /min\(100%, 900px\)/, 'milestone 1 does not make the shell fluid');
  assert.match(css[1], /min\(100%, 900px\)/, 'milestone 2 lost milestone 1');
  assert.match(css[2], /clamp\(/, 'milestone 3 lost milestone 2');
  assert.match(css[3], /overflow-x: auto/, 'milestone 4 lost milestone 3');
  assert.equal(css[4], css[3], 'the rubric grades a different stylesheet from milestone 4');

  // The HTML changes exactly once: the table wrapper, in milestone 3.
  const html = project.pages.map((p) => p.solution.html);
  assert.equal(html[0], html[1], 'milestone 2 changes the HTML, and should not');
  assert.equal(html[1], STARTER_PAGE, 'milestones 1 and 2 are CSS-only');
  assert.notEqual(html[2], html[1], 'milestone 3 should add the table wrapper');
  assert.equal(html[3], html[2], 'milestone 4 changes the HTML, and should not');
  assert.equal(html[4], html[3], 'the rubric grades a different page from milestone 4');
});

test('the project is registered but kept out of SECTIONS', () => {
  assert.match(indexSource, /import wd3Project from '\.\/wd3-project'/);
  assert.match(indexSource, /export const PROJECT = wd3Project/);
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.doesNotMatch(list, /wd3Project/, 'the project is in SECTIONS — it would count as a lesson');
  // And it is validated on import alongside the challenge.
  assert.match(indexSource, /CHALLENGE,\s*\n\s*PROJECT,/);
});

test('project, challenge and section page ids cannot collide in storage', () => {
  assert.doesNotMatch(indexSource, /id: 'wd3-project'/); // not a section id
  const challengeIds = new Set(challenge.pages.map((p) => p.id));
  for (const page of project.pages) {
    assert.equal(challengeIds.has(page.id), false, `${page.id} is also a challenge task id`);
  }
  // One draft for the whole project, and it cannot be a section's.
  assert.equal(projectDraftKey(project.id), 'wd3-project/page');
  for (const page of project.pages) {
    assert.equal(
      projectDraftKey(project.id).includes(page.id), false,
      `the draft key mentions ${page.id}`,
    );
  }
});

// ---------------------------------------------------------------------------
// Gating, resuming and completion — the same rules the earlier projects have
// ---------------------------------------------------------------------------

test('nothing but milestone 1 is open on a fresh start', () => {
  assert.deepEqual(
    project.pages.map((p, i) => isPageUnlocked(project, [], i)),
    [true, false, false, false, false],
  );
});

test('milestone N unlocks when N-1 passes, one at a time', () => {
  for (let n = 0; n <= ids.length; n += 1) {
    const done = ids.slice(0, n);
    assert.deepEqual(
      project.pages.map((p, i) => isPageUnlocked(project, done, i)),
      project.pages.map((p, i) => i <= n),
      `unlock row after ${n} milestones`,
    );
  }
});

test('the rubric opens once every milestone has passed, and not before', () => {
  const at = project.pages.findIndex((p) => p.id === rubric.id);
  assert.equal(isPageUnlocked(project, ids.slice(0, 3), at), false);
  assert.equal(isPageUnlocked(project, ids, at), true);
});

test('a passed milestone never locks again, and resuming respects the gate', () => {
  ids.forEach((id, i) => assert.equal(isPageUnlocked(project, ids, i), true, `milestone ${i + 1}`));
  const done = ids.slice(0, 2);
  assert.equal(openingPage(project, done, 1), 1, 'back where they were');
  assert.equal(openingPage(project, done, 4), 2, 'clamped to the gate');
  assert.equal(openingPage(project, done, null), 2, 'no saved position: the gate');
  assert.equal(openingPage(project, [], null), 0);
});

test('the project is not complete until the rubric itself passes', () => {
  const all = projectProgress(project, ids);
  assert.equal(all.passed, 4);
  assert.equal(all.milestonesDone, true);
  assert.equal(all.isComplete, false, 'four milestones alone finished the project');

  const finished = projectProgress(project, [...ids, rubric.id]);
  assert.equal(finished.rubricPassed, true);
  assert.equal(finished.isComplete, true);
});

// ---------------------------------------------------------------------------
// The authored starter: ours, and broken in exactly four ways
// ---------------------------------------------------------------------------

test('the project continues nothing, so the starter is the page it ships', () => {
  // Module 2's project styles the page Module 1 built; this one needs a page
  // that is specifically broken, and the page Module 2 ends with is already
  // responsive. WebDevProjectPage only swaps the starter out when
  // `continuesFrom` is set, so a project without it is handed over untouched.
  assert.equal(project.continuesFrom, undefined);
  // The guard is in the host page, not in withStartingPage — which would
  // happily swap this starter out if it were ever handed one, so the `if` below
  // is the whole of what keeps the broken page broken.
  assert.match(projectPageSource, /if \(!authored\?\.continuesFrom\) return authored;/);
  assert.notEqual(
    withStartingPage(project, "<p>somebody else's page</p>").pages[0].starter.html,
    STARTER_PAGE,
    'withStartingPage no longer replaces the page, so that guard is not what is protecting this project',
  );
});

test('the starter is a whole document, with a head and a title', () => {
  assert.match(STARTER_PAGE, /^<!DOCTYPE html>/);
  assert.match(STARTER_PAGE, /<html lang="en">/);
  assert.match(STARTER_PAGE, /<title>/);
  assert.match(STARTER_PAGE, /<\/body>\s*<\/html>$/);
});

test('the starter page is broken in all four ways the milestones fix', () => {
  // A starter that already passes a milestone is a milestone with nothing to
  // do, and the symptom is a student pressing Run and being congratulated for
  // typing nothing.
  assert.match(STARTER_CSS, /width: 900px/, 'the shell is not fixed-width');
  assert.doesNotMatch(STARTER_CSS, /box-sizing/, 'the starter already contains milestone 1');
  assert.match(STARTER_CSS, /font-size: 40px/, 'the heading is not a fixed size');
  assert.doesNotMatch(STARTER_CSS, /clamp\(/, 'the starter already contains milestone 2');
  assert.match(STARTER_PAGE, /width="1200" height="800"/, 'the image has no size of its own');
  assert.doesNotMatch(STARTER_CSS, /max-width: 100%/, 'the starter already contains milestone 3');
  assert.doesNotMatch(STARTER_PAGE, /table-scroll/, 'the starter already has the wrapper');
  assert.match(STARTER_CSS, /\.card \{\n {2}width: 280px;/, 'the cards are not fixed-width');
  assert.doesNotMatch(STARTER_CSS, /flex-wrap/, 'the starter already contains milestone 4');
  assert.doesNotMatch(STARTER_CSS, /@media/, 'the starter already has a breakpoint in it');
  assert.doesNotMatch(STARTER_CSS, /display: grid/, 'the starter already has a grid in it');
});

test('the table is wide enough that wrapping it is the honest answer', () => {
  // Six columns of real content, which is the test milestone 3's prompt states:
  // would making this narrower destroy the content? For a table of figures,
  // yes — so it gets a scrollbar rather than being squashed.
  const ctx = ctxFor(STARTER_PAGE);
  assert.equal(ctx.queryAll('table thead th').length, 6);
  assert.equal(ctx.queryAll('table td').length, 18);
});

test('every class a check names is in the starter, or asked for in a prompt', () => {
  // The page is ours, so unlike Module 2's project every class here is
  // guaranteed — except the one hook milestone 3 asks the student to add.
  const ASKED_FOR = new Set(['table-scroll']);
  const inStarter = (name) => STARTER_PAGE.includes(`class="${name}"`)
    || new RegExp(`class="[^"]*\\b${name}\\b`).test(STARTER_PAGE);
  allChecks().forEach((check) => {
    [...String(check.selector ?? '').matchAll(/\.([\w-]+)/g)].forEach((m) => {
      assert.ok(
        inStarter(m[1]) || ASKED_FOR.has(m[1]),
        `a check selects ".${m[1]}", which the starter page does not guarantee`,
      );
    });
  });
  // ...and the hook is asked for before anything grades it.
  assert.match(pageOf('m3-media').prompt, /class="table-scroll"/, 'the wrapper is never asked for');
  const firstWrapperCheck = project.pages.findIndex((p) =>
    (p.checks || []).some((c) => String(c.selector ?? '').includes('table-scroll')));
  assert.equal(project.pages[firstWrapperCheck].id, 'm3-media');
});

test('every element a check names is in the starter page', () => {
  // The structural half of the same contract: a selector naming an element the
  // starter does not have is a selector that matches nothing, which fails with
  // "nothing on the page matches" rather than with anything useful.
  const ctx = ctxFor(FINISHED_PAGE);
  allChecks().forEach((check) => {
    const sel = String(check.selector ?? '');
    if (!sel || sel === 'body') return;
    assert.ok(
      ctx.queryAll(sel).length > 0,
      `a check selects "${sel}", which matches nothing on the finished page`,
    );
  });
});

test('no check compares exact text, so the words can be edited later', () => {
  allChecks().forEach((check) => {
    assert.equal(
      check.text, undefined,
      `a check on "${check.selector}" compares exact text, which pins the copy`,
    );
  });
});

// ---------------------------------------------------------------------------
// Prerequisites and the authoring rules
// ---------------------------------------------------------------------------

test('the project introduces no HTML element the course has not taught', () => {
  tagsUsed().forEach((tag) => {
    assert.ok(MODULE_3_TAGS.has(tag), `the project uses <${tag}>, which the course never taught`);
  });
});

test('no check grades a CSS property no lesson taught', () => {
  allChecks().forEach((c) => {
    if (!c.prop) return;
    assert.ok(
      TAUGHT_PROPS.has(c.prop),
      `a check grades "${c.prop}", which Modules 1-3 never taught`,
    );
  });
});

test('the project relies on no inheritance, because nothing taught it', () => {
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

test('every image names a sample the sandbox actually ships', () => {
  const SAMPLES = ['cat.jpg', 'mountain.jpg', 'logo.png'];
  [...FINISHED_PAGE.matchAll(/(?:src|srcset)="([^"]+)"/g)].forEach((m) => {
    assert.ok(SAMPLES.includes(m[1]), `the page points at "${m[1]}", which is not a sandbox sample`);
  });
});

test('the project loads no framework, which is the point of milestone 4', () => {
  project.pages.forEach((p) => {
    assert.equal(p.libs, undefined, `${p.id} asks for a library`);
  });
  authoredCss().forEach(([where, css]) => {
    assert.doesNotMatch(css, /bootstrap/i, `${where} mentions Bootstrap`);
  });
  assert.match(pageOf('m4-cards').prompt, /No framework/i, 'milestone 4 never says it is hand-written');
});

test('the breakpoints are the two Section 4 taught, and no others', () => {
  const widths = new Set();
  authoredCss().forEach(([, css]) => {
    [...css.matchAll(/@media([^{]*)\{/g)].forEach((q) => {
      [...q[1].matchAll(/(\d+)px/g)].forEach((m) => widths.add(Number(m[1])));
    });
  });
  assert.deepEqual([...widths].sort((a, b) => a - b), [600, 992]);
  // ...and neither is one Module 2 Section 6 already graded with a cssRule.
  const MODULE_2_GRADED = ['max-width: 600px', 'min-width: 768px'];
  allChecks().forEach((c) => {
    if (c.media == null) return;
    assert.ok(
      !MODULE_2_GRADED.includes(c.media),
      `a check grades @media (${c.media}), which Module 2 Section 6 already graded`,
    );
  });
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
  // The probe element blockifies display: `flex` and `grid` both resolve to
  // `block`, so the check can neither pass when it should nor fail when it
  // should. cssRule for what was written, layout for whether it worked.
  allChecks().forEach((c) => {
    assert.ok(
      !((c.type === 'style' || c.type === 'layout') && c.prop === 'display'),
      `a ${c.type} check compares display — use cssRule plus a layout rel/box instead`,
    );
  });
});

test('both display requirements are read from the source and measured separately', () => {
  ['m4-cards', 'rubric'].forEach((id) => {
    const checks = pageOf(id).checks;
    const written = checks.find((c) => c.prop === 'display');
    assert.ok(written, `${id} never checks for display: grid at all`);
    assert.equal(written.type, 'cssRule', `${id} checks display with a ${written.type} check`);
    assert.equal(written.media, 'min-width: 600px', 'the grid is not scoped to a breakpoint');
    // ...and the measurement that proves it took effect. Three columns of about
    // 263px can only happen in a grid of that track list.
    const measured = checks.find((c) => c.type === 'layout' && c.selector === '.card' && c.approx === 263);
    assert.ok(measured, `${id} never measures whether the three columns happened`);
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

test('every milestone guards against hiding the problem instead of fixing it', () => {
  // `overflow-x: hidden` on the body makes all four milestones LOOK finished:
  // the page stops scrolling sideways and everything that is too wide is still
  // too wide, just unreachable. It is the one shortcut that applies to the whole
  // project, so every page carries the same guard.
  project.pages.forEach((page) => {
    assert.ok(
      page.checks.some((c) => c.selector === 'body' && c.prop === 'overflow-x' && c.not === 'hidden'),
      `${page.id} would pass with an overflow-x: hidden on the body`,
    );
  });
});

test('every milestone guards against one more shortcut of its own', () => {
  // Named one at a time rather than counted, because each milestone's shortcut
  // is a different mistake and takes a different shape of check: a `not` on a
  // declaration that must survive, a pin on a size that must not move, a floor
  // under something that must not be shrunk, and a `not` on the container.
  assert.ok(
    pageOf('m1-fluid-shell').checks.some((c) => c.prop === 'margin-left' && c.not === '0px'),
    'milestone 1 would pass with the centring deleted',
  );
  assert.ok(
    pageOf('m2-fluid-type').checks.some((c) => c.selector === '.lede' && c.approx === 18),
    'milestone 2 would pass with every size made fluid',
  );
  assert.ok(
    pageOf('m3-media').checks.some((c) => c.selector === 'table' && c.min === 400),
    'milestone 3 would pass with the table made narrower',
  );
  assert.ok(
    pageOf('m4-cards').checks.some((c) => c.selector === '.cards' && c.prop === 'flex-basis' && c.not != null),
    'milestone 4 would pass with the shorthand on the container',
  );
});

test('milestone 4 is where !important is refused rather than requested', () => {
  // Two rungs in one file, and the mistake is a source-order one: a plain
  // `.card` rule written after the 992 query still wins. `!important` makes
  // both measured widths look right and leaves the order wrong, and only a
  // cssRule check can see it.
  ['m4-cards', 'rubric'].forEach((id) => {
    const forced = pageOf(id).checks.find((c) => c.forbid != null);
    assert.ok(forced, `${id} has nothing rejecting !important`);
    assert.equal(forced.type, 'cssRule');
    assert.equal(forced.forbid, '!important');
    assert.equal(forced.selector, '.card');
    assert.equal(forced.prop, 'padding');
    assert.equal(forced.value, undefined, 'a value would narrow it to one of the two declarations');
  });
  assert.match(pageOf('m4-cards').prompt, /!important/, 'the prompt never rules it out');
  assert.match(pageOf('m4-cards').hint, /later one wins/, 'the hint never explains the real cause');
});

// ---------------------------------------------------------------------------
// The grading widths, and the frames they cost
// ---------------------------------------------------------------------------

test('every width-dependent check is at 375 or at the default, and nowhere else', () => {
  // The budget the whole file is written to. A third width would take the rubric
  // to four frames, which is the edge of what Chrome reports on reliably.
  const widths = new Set(allChecks().filter((c) => c.at != null).map((c) => c.at));
  assert.deepEqual([...widths], [375], 'a check names a width other than 375');
});

test('the rubric needs exactly three frames: the preview and two widths', () => {
  // Counted rather than assumed, and confirmed in a real browser: all three
  // frames reported on three consecutive runs. `dom`, `every` and `cssRule`
  // grade in the preview; `style` and `layout` go to 1100 unless they say 375.
  const { main, groups } = partitionChecks(rubric.checks);
  assert.ok(main, 'the rubric has no preview-frame checks, which cannot be right');
  assert.deepEqual(groups.map((g) => g.width), [375, DEFAULT_GRADING_WIDTH]);
  assert.equal(1 + groups.length, 3);
});

test('no page needs more than three frames', () => {
  project.pages.forEach((page) => {
    const { main, groups } = partitionChecks(page.checks);
    const frames = (main ? 1 : 0) + groups.length;
    assert.ok(frames <= 3, `${page.id} needs ${frames} frames`);
  });
});

test('every milestone states its grading widths in its prompt', () => {
  project.pages.forEach((page) => {
    const widths = new Set((page.checks || []).filter((c) => c.at != null).map((c) => c.at));
    if ((page.checks || []).some((c) => c.at == null && (c.type === 'style' || c.type === 'layout'))) {
      widths.add(DEFAULT_GRADING_WIDTH);
    }
    widths.forEach((w) => {
      assert.match(
        page.prompt, new RegExp(String(w)),
        `${page.id} grades at ${w}px and never says so in its prompt`,
      );
    });
  });
  // ...and the one that needs the width switcher mentions it.
  assert.match(pageOf('m2-fluid-type').prompt, /width switcher/);
  assert.match(pageOf('m1-fluid-shell').prompt, /preview/i);
});

test('no width threshold is a tight approx unless it is measured off the 900px shell', () => {
  // A tall page gives the measure frame a scrollbar, which takes about 15px off
  // every width: the page measures 344 at a 375px frame rather than 359. So a
  // threshold against the VIEWPORT has to be a floor, a ceiling or a wide
  // range. The two tight ones are measured against `min(100%, 900px)`, which no
  // scrollbar can move — at 1100px, 100% of the body is 1069 either way.
  const OFF_THE_SHELL = new Set(['.page', '.card', '.cards']);
  allChecks().forEach((c) => {
    if (c.type !== 'layout' || !c.box || c.approx == null) return;
    const span = (c.tolerance ?? 1) * 2;
    assert.ok(
      span >= 16 || OFF_THE_SHELL.has(c.selector),
      `a layout check on "${c.selector}" wants ${c.approx} within ${span / 2}px, which a scrollbar can break`,
    );
  });
});

// ---------------------------------------------------------------------------
// The rubric re-grades everything
// ---------------------------------------------------------------------------

test('the rubric re-checks every milestone, by name', () => {
  const messages = rubric.checks.map((c) => c.message).join('\n');
  for (let n = 1; n <= 4; n += 1) {
    assert.match(messages, new RegExp(`Milestone ${n}:`), `the rubric says nothing about milestone ${n}`);
  }
  assert.match(messages, /The whole project:/, 'the project-wide guard is not re-run');
});

test('the rubric carries EVERY milestone check, not a sample of them', () => {
  // Stronger than Module 2's version, which could only compare by (selector,
  // prop). Here the milestone checks and the rubric's copies are the same
  // objects with a prefixed message, so the comparison can be exact — and that
  // is what makes "deleting a rule the rubric forgot about" impossible rather
  // than merely unlikely.
  const strip = ({ message, ...rest }) => JSON.stringify(rest);
  const rubricKeys = new Set(rubric.checks.map(strip));
  milestones.forEach((page) => {
    page.checks.forEach((c) => {
      // The one legitimate exception: a milestone's own extra guard, which is a
      // diagnostic about how that milestone was done rather than a requirement
      // of the finished page.
      if (c.selector === '.cards' && c.not != null) return;
      assert.ok(
        rubricKeys.has(strip(c)),
        `the rubric never re-checks ${page.id}'s ${c.type} on "${c.selector}" (${c.prop ?? c.box ?? c.rel})`,
      );
    });
  });
});

test('the rubric also checks the page itself survived being reflowed', () => {
  // Four milestones of editing over a page the student can also edit. A table
  // deleted on the way to milestone 4 leaves half the stylesheet selecting
  // nothing, and these are the items that say so.
  const content = rubric.checks.filter(isGradable);
  const selectors = content.map((c) => c.selector);
  ['h1', 'main h2', 'img', 'table thead th', 'table td', '.cards .card', 'footer p']
    .forEach((s) => assert.ok(selectors.includes(s), `the rubric never checks ${s} is still there`));
  // And they pass on the finished page, which is the page they describe.
  const failed = content.filter((c) => !verdict(c, FINISHED_PAGE)).map((c) => c.message);
  assert.deepEqual(failed, [], `the rubric's own finished page fails: ${failed.join(' | ')}`);
});

test('the rubric content checks pass on the starter too, except the one hook', () => {
  // They grade the page, not the stylesheet, so they must already be true of
  // what the student walked in with — on day one, before any CSS changes. The
  // exception is the table wrapper, which milestone 3 asks for.
  const hookFree = (c) => !String(c.selector).includes('table-scroll');
  const content = rubric.checks.filter((c) => isGradable(c) && hookFree(c));
  assert.ok(content.length >= 7, 'the content half of the rubric has gone missing');
  const failed = content.filter((c) => !verdict(c, STARTER_PAGE)).map((c) => c.selector);
  assert.deepEqual(failed, [], `a content item fails on the starter page: ${failed.join(', ')}`);
  // ...and the hook check must NOT pass on day one, or milestone 3 has nothing
  // to ask for.
  const hook = rubric.checks.find((c) => c.selector === '.table-scroll table');
  assert.ok(hook, 'the rubric does not re-check the table wrapper');
  assert.equal(verdict(hook, STARTER_PAGE), false, 'the starter already has the wrapper');
  assert.equal(verdict(hook, FINISHED_PAGE), true);
});

test('deleting content is caught by the rubric, item by item', () => {
  const fails = (html, selector) => {
    const check = rubric.checks.find((c) => isGradable(c) && c.selector === selector);
    assert.ok(check, `no rubric item selects ${selector}`);
    assert.equal(verdict(check, html), false, `deleting ${selector} was accepted`);
  };
  fails(FINISHED_PAGE.replace(/<th>Guarantee<\/th>/, ''), 'table thead th');
  fails(FINISHED_PAGE.replace(/ *<div class="card">\n *<h3>Second-hand<\/h3>[\s\S]*?<\/div>\n/, ''), '.cards .card');
  fails(FINISHED_PAGE.replace(/ *<img class="shot"[\s\S]*?height="800">\n/, ''), 'img');
  fails(FINISHED_PAGE.replace(/<h1>[^<]*<\/h1>/, ''), 'h1');
  fails(FINISHED_PAGE.replace(/<footer>[\s\S]*?<\/footer>/, ''), 'footer p');
});

// ---------------------------------------------------------------------------
// The module around it
// ---------------------------------------------------------------------------

test('what becomes of the page comes from the project, not from the pager', () => {
  // It used to be a literal in ProjectPager promising that Module 2 would style
  // the page — true of exactly one project and silently wrong on every other,
  // which is the same bug challengeOutro and projectOutro were extracted to fix.
  assert.ok(project.completeNote, 'this project has no completeNote of its own');
  assert.match(projectPagerSource, /project\.completeNote/);
  assert.doesNotMatch(
    projectPagerSource, /Module \d picks it up/,
    "a module is still named in the pager's own copy",
  );
  // Module 3's page is not picked up by anybody, so it must not say it is.
  assert.doesNotMatch(project.completeNote, /Module \d/);
});

test('the celebration copy comes from the module, not from the page component', () => {
  assert.match(projectPageSource, /projectOutro\(\{ module, moduleNumber, progress \}\)/);
  assert.match(indexSource, /projectOutro:/, 'Module 3 has no project outro of its own');
  const outro = indexSource.slice(indexSource.indexOf('projectOutro:'));
  assert.match(outro, /fits any screen/, 'the project outro does not describe this project');
});

test('the module no longer calls its project unwritten', () => {
  const slice = indexSource.slice(indexSource.indexOf('export const PROJECT'));
  assert.doesNotMatch(slice.split('\n')[0], /null/, 'PROJECT is still null');
  assert.doesNotMatch(indexSource, /still being written/);
});

test('the module outro names a project of four milestones', () => {
  const from = indexSource.indexOf('challengeOutro:');
  const outro = indexSource.slice(from, indexSource.indexOf('projectOutro:', from));
  assert.match(outro, /four milestones/, 'the challenge outro does not say how long the project is');
  assert.equal(milestones.length, 4, 'the outro and the project disagree about the milestone count');
});

test('Module 3 is still unreleased', () => {
  const registry = read('../index.js');
  assert.match(registry, /MODULE_3_RELEASED\s*=\s*false/, 'Module 3 has been released early');
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/, 'Module 2 has been released by this change');
});
