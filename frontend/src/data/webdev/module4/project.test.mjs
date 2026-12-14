// Headless checks over the Module 4 Mini Project.
//
//   node --test src/data/webdev/module4/project.test.mjs
//
// Five halves, in the style of module3/project.test.mjs with the third and
// fourth specific to this module:
//
//  1. Shape, order and registration — the same validator the sections use, plus
//     the gating, the one draft key, and the rubric being the last page. Most of
//     that is projectRules.js, which Module 1's project already tests
//     exhaustively; what is re-tested here is what THIS project asserts.
//
//  2. THE STARTER CARRIES NO CLASS ATTRIBUTE AT ALL, which is the premise: every
//     milestone is "add the right classes", so a check may name any Bootstrap
//     class it likes and "it is not there" is never ambiguous. The starter also
//     has to be missing all five milestones, because a starter that already
//     passes a milestone is a milestone with nothing to do.
//
//  3. THE MODULE 4 RULES: `libs: ['bootstrap']` on every page, `tabs: ['html']`
//     and no CSS anywhere, no `cssRule` check, dom checks on the class names
//     PLUS real geometry on every milestone, and visibility graded by the box
//     rather than by a style check on `display`.
//
//  4. THE FRAME BUDGET. Every width-dependent check in the file is at 375 or
//     992 and nowhere else, which is what keeps the rubric — which re-grades
//     all five milestones at once — down to three frames.
//
//  5. The rubric re-grades every milestone, and the page itself survived being
//     styled.
//
// WHAT THIS CANNOT VERIFY — a browser is required, and was used: Node has no
// layout and no getComputedStyle, so not one `style` or `layout` check can be
// graded here. "Every milestone solution passes its milestone, every starter
// fails, the cumulative rubric passes over the finished page and fails over
// every intermediate one, and thirty-five wrong routes each fail with a message
// that names the mistake" was proved by driving headless Chrome over CDP, three
// consecutive runs with identical verdicts, 58 of 58 rows each time. The
// rubric's three frames were counted and proved separately: 54 of 54 checks
// reported on three consecutive runs with all three frames mounted on one page.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import {
  DEFAULT_GRADING_WIDTH,
  SAMPLE_IMAGE_NAMES,
  WIDTH_SENSITIVE_CHECKS,
  domVerdict,
  everyVerdict,
  matchElements,
  partitionChecks,
} from '../../../lib/webdev/sandbox.js';
import { LIB_NAMES } from '../../../lib/webdev/libs.js';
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
import project from './wd4-project.js';
import challenge from './wd4-challenge.js';
import wd4Setup from './wd4-setup.js';
import wd4Grid from './wd4-grid.js';
import wd4Breakpoints from './wd4-breakpoints.js';
import wd4FlexUtils from './wd4-flex-utils.js';
import wd4Visibility from './wd4-visibility.js';
import wd4Spacing from './wd4-spacing.js';
import { ctxFor } from '../module1/miniDom.mjs';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

const indexSource = read('./index.js');
const projectPagerSource = read('../../../components/lesson-engine/ProjectPager.jsx');
const projectPageSource = read('../../../pages/WebDevProjectPage.jsx');

const sections = [wd4Setup, wd4Grid, wd4Breakpoints, wd4FlexUtils, wd4Visibility, wd4Spacing];
const milestones = projectMilestones(project);
const rubric = projectRubricPage(project);
const ids = projectMilestoneIds(project);
const pageOf = (id) => project.pages.find((p) => p.id === id);
const allChecks = () => project.pages.flatMap((p) => p.checks || []);

const STARTER_PAGE = pageOf('m1-container-row').starter.html;
const FINISHED_PAGE = rubric.solution.html;

/** The HTML elements the course has taught by the end of Module 4. */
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

/** The computed properties this module has verified can be read back honestly. */
const READABLE_PROPS = new Set([
  'justify-content', 'align-items', 'flex-direction', 'order',
  'gap', 'column-gap', 'row-gap',
  'margin', 'margin-top', 'margin-left', 'margin-right', 'margin-bottom',
  'padding', 'padding-top', 'padding-left', 'padding-right', 'padding-bottom',
  'width', 'height',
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

/** Which checks MiniDOM can answer. The CSS and geometry ones need a browser. */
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

/** Every Bootstrap class name on an element, by id, in some HTML. */
const classesOn = (html, id) =>
  (html.match(new RegExp(`id="${id}"[^>]*class="([^"]*)"`))?.[1] ?? '').split(/\s+/).filter(Boolean);

// ---------------------------------------------------------------------------
// Shape
// ---------------------------------------------------------------------------

test('the project is well-formed by the same validator sections use', () => {
  const problems = checkSection(project);
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('it is five milestones then the rubric, in the commissioned order', () => {
  // The order is the brief, and each milestone needs the one before it: there
  // are no columns to size until there is a row, nothing to align until there
  // are two columns, and no gutter worth seeing until the row can wrap.
  assert.deepEqual(ids, ['m1-container-row', 'm2-columns', 'm3-align', 'm4-nav', 'm5-spacing']);
  assert.equal(milestones.length, 5);
  assert.equal(rubric.id, 'rubric');
  assert.equal(project.pages.at(-1).id, rubric.id);
  assert.equal(project.pages.filter((p) => p.role === 'rubric').length, 1);
});

test('every page carries a prompt, a hint and a solution', () => {
  for (const page of project.pages) {
    assert.ok(page.prompt.length > 120, `${page.id}: thin prompt`);
    assert.ok(page.hint && page.hint.length > 40, `${page.id}: thin hint`);
    const bullets = page.hint.split('\n').filter((l) => l.startsWith('- ')).length;
    assert.ok(bullets >= 1 && bullets <= 2, `${page.id}: ${bullets} hints, expected 1-2`);
    assert.ok(page.solution?.html, `${page.id}: no solution HTML`);
  }
});

test('every page is required, so no milestone can be skipped past', () => {
  // The opposite of the challenge, where every task is walkable-past. A project
  // milestone gates the next one, which only works if it is required.
  project.pages.forEach((p) => assert.equal(p.required, true, `${p.id} is not required`));
});

test('every milestone starts from the same page', () => {
  // ONE DOCUMENT: the starter is identical on every page, because the student's
  // draft overrides it from the moment they type. A per-milestone starter would
  // mean the editor silently disagreed with the draft on arrival.
  project.pages.forEach((p) => {
    assert.equal(p.starter.html, STARTER_PAGE, `${p.id} starts from a different page`);
  });
});

test('the solutions are cumulative, and the markup never changes', () => {
  // Milestone N's solution is the page as it stands at the END of milestone N,
  // because that is what the student's own editor holds by then. And since
  // every milestone is a class name, the markup underneath has to be identical
  // all the way through — a solution that moved an element would be grading one
  // page and showing another.
  const stripClasses = (html) => html.replace(/ class="[^"]*"/g, '');
  project.pages.forEach((p) => {
    assert.equal(
      stripClasses(p.solution.html), stripClasses(STARTER_PAGE),
      `${p.id}'s solution changes more than the class attributes`,
    );
  });
  // Each milestone adds classes and takes none away.
  const classCount = (html) => (html.match(/class="/g) || []).length;
  const counts = project.pages.map((p) => classCount(p.solution.html));
  for (let i = 1; i < counts.length; i += 1) {
    assert.ok(counts[i] >= counts[i - 1], `${project.pages[i].id} carries fewer class attributes than the page before it`);
  }
  // And the named rungs survive to the end, which is what the rubric re-grades.
  assert.deepEqual(classesOn(FINISHED_PAGE, 'hero'), ['container', 'py-5']);
  assert.deepEqual(classesOn(FINISHED_PAGE, 'hero-row'), ['row', 'g-4', 'align-items-center']);
  assert.deepEqual(classesOn(FINISHED_PAGE, 'hero-media'), ['col-12', 'col-md-5']);
  assert.deepEqual(classesOn(FINISHED_PAGE, 'hero-text'), ['col-12', 'col-md-7', 'd-flex', 'flex-column', 'gap-3']);
  assert.deepEqual(classesOn(FINISHED_PAGE, 'menu-nav'), ['d-md-none']);
  assert.deepEqual(classesOn(FINISHED_PAGE, 'full-nav'), ['d-none', 'd-md-block']);
  assert.deepEqual(classesOn(FINISHED_PAGE, 'shot'), ['w-100']);
  assert.equal(rubric.solution.html, pageOf('m5-spacing').solution.html,
    'the rubric grades a different page from milestone 5');
});

test('the project is registered but kept out of SECTIONS', () => {
  assert.match(indexSource, /import wd4Project from '\.\/wd4-project'/);
  assert.match(indexSource, /export const PROJECT = wd4Project/);
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.doesNotMatch(list, /wd4Project/, 'the project is in SECTIONS — it would count as a lesson');
  // And it is validated on import alongside the challenge.
  assert.match(indexSource, /CHALLENGE,\s*\n\s*PROJECT,/);
});

test('project, challenge and section page ids cannot collide in storage', () => {
  assert.doesNotMatch(indexSource, /id: 'wd4-project'/); // not a section id
  const challengeIds = new Set(challenge.pages.map((p) => p.id));
  const sectionIds = new Set(sections.flatMap((s) => s.pages.map((p) => p.id)));
  for (const page of project.pages) {
    assert.equal(challengeIds.has(page.id), false, `${page.id} is also a challenge task id`);
    assert.equal(sectionIds.has(page.id), false, `${page.id} is also a section page id`);
  }
  // One draft for the whole project, and it cannot be a section's.
  assert.equal(projectDraftKey(project.id), 'wd4-project/page');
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
    [true, false, false, false, false, false],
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
// The starter: ours, unstyled, and missing all five milestones
// ---------------------------------------------------------------------------

test('the project continues nothing, so the starter is the page it ships', () => {
  // Module 2's project styles the page Module 1 built; this one needs a page
  // with no Bootstrap on it at all, and the page Module 3's project ends with is
  // a hand-written responsive stylesheet. WebDevProjectPage only swaps the
  // starter out when `continuesFrom` is set, so a project without it is handed
  // over untouched.
  assert.equal(project.continuesFrom, undefined);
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

test('the starter carries NO class attribute at all, which is the whole premise', () => {
  // Not an empty one, not a class of the student's own: none. That is what lets
  // a check name any Bootstrap class it likes — every one of them is something
  // the student added, so "the class is not there" is never ambiguous.
  assert.doesNotMatch(STARTER_PAGE, /class=/, 'the starter already carries a class attribute');
  assert.doesNotMatch(STARTER_PAGE, /<style/i, 'the starter ships a style block');
  assert.doesNotMatch(STARTER_PAGE, /style="/i, 'the starter ships an inline style attribute');
});

test('the starter is missing all five milestones, so none of them is free', () => {
  // A starter that already passes a milestone is a milestone with nothing to
  // do, and the symptom is a student pressing Run and being congratulated for
  // typing nothing. Read off the class attributes rather than off the text —
  // "row" is a substring of the id "hero-row", and an id is not a class.
  const classesIn = (html) => new Set(
    [...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean),
  );
  assert.equal(classesIn(STARTER_PAGE).size, 0, 'the starter already carries classes');
  // ...and each milestone introduces classes the one before it did not have, so
  // no milestone is a repeat of its predecessor either.
  let previous = classesIn(STARTER_PAGE);
  milestones.forEach((page) => {
    const now = classesIn(page.solution.html);
    const added = [...now].filter((c) => !previous.has(c));
    assert.ok(added.length >= 1, `${page.id} adds no class its predecessor did not already have`);
    previous = now;
  });
  // ...and the picture has no size attributes, so it really is 240px wide until
  // milestone 5 says otherwise.
  assert.doesNotMatch(STARTER_PAGE, /<img[^>]*width=/, 'the picture has a width attribute');
  assert.doesNotMatch(STARTER_PAGE, /<img[^>]*height=/, 'the picture has a height attribute');
});

test('every hook a check needs is an id in the starter, so the markup never changes', () => {
  const ctx = ctxFor(STARTER_PAGE);
  ['#hero', '#hero-row', '#hero-media', '#hero-text', '#shot', '#menu-nav', '#full-nav',
    '#lede', '#cta', '#brand', '#colophon', '#masthead',
  ].forEach((sel) => {
    assert.equal(ctx.queryAll(sel).length, 1, `the starter has no ${sel}`);
  });
  // No check may name an element the starter does not have.
  const finished = ctxFor(FINISHED_PAGE);
  allChecks().forEach((check) => {
    const sel = String(check.selector ?? '');
    if (!sel || sel === 'body' || check.count === 0) return;
    // A class selector cannot be resolved against the starter — the classes are
    // the exercise — so the finished page is what these are checked against.
    assert.ok(
      finished.queryAll(sel).length > 0,
      `a check selects "${sel}", which matches nothing on the finished page`,
    );
  });
});

test('every class a check names is asked for in a prompt, and vice versa', () => {
  // The project's version of the challenge's contract. The starter has no
  // classes, so a check naming one is naming something the student must have
  // added — which means the prompt has to have asked for it.
  const prompts = project.pages.map((p) => `${p.prompt}\n${p.hint}`).join('\n');
  const named = new Set();
  [...FINISHED_PAGE.matchAll(/class="([^"]*)"/g)]
    .flatMap((m) => m[1].split(/\s+/))
    .forEach((c) => named.add(c));
  named.forEach((cls) => {
    assert.ok(prompts.includes(cls), `the finished page uses "${cls}" and no prompt mentions it`);
    const checked = allChecks().some(
      (c) => c.type === 'dom' && c.count !== 0 && String(c.selector).includes(`.${cls}`),
    );
    assert.ok(checked, `the finished page uses "${cls}" and no dom check names it`);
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
// The Module 4 rules
// ---------------------------------------------------------------------------

test('every page loads Bootstrap, and asks for nothing else', () => {
  project.pages.forEach((p) => {
    assert.deepEqual(p.libs, ['bootstrap'], `${p.id} does not set libs: ['bootstrap']`);
    p.libs.forEach((name) => assert.ok(LIB_NAMES.includes(name), `${p.id} asks for "${name}"`));
  });
});

test('no page offers a CSS tab, because every milestone is a class name', () => {
  project.pages.forEach((p) => {
    assert.deepEqual(p.tabs, ['html'], `${p.id} offers tabs ${JSON.stringify(p.tabs)}`);
    assert.equal(p.starter.css, undefined, `${p.id} ships starter CSS`);
    assert.equal(p.solution.css, undefined, `${p.id} ships solution CSS`);
    assert.equal(p.starter.js, undefined, `${p.id} ships starter JS`);
  });
});

test('no check anywhere reads the stylesheet', () => {
  project.pages.forEach((page) => {
    (page.checks || []).forEach((c, i) => assert.notEqual(
      c.type, 'cssRule',
      `${page.id} check #${i + 1} is a cssRule check, and this module's declarations are not in the student's CSS`,
    ));
  });
});

test('every check is a type the grader supports, and none is an interact', () => {
  const supported = new Set(['dom', 'link', 'console', 'style', 'every', 'layout']);
  project.pages.forEach((page) => {
    (page.checks || []).forEach((check) => {
      assert.ok(supported.has(check.type), `${page.id}: unexpected check type "${check.type}"`);
    });
  });
});

test('every milestone proves its class names worked, by geometry', () => {
  milestones.forEach((p) => {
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

test('visibility is graded by the box and never by a display value', () => {
  allChecks().forEach((c) => {
    assert.ok(
      !((c.type === 'style' || c.type === 'layout') && c.prop === 'display'),
      `a ${c.type} check compares display, which the probe element blockifies`,
    );
  });
  const nav = pageOf('m4-nav').checks;
  const zero = nav.filter((c) => c.type === 'layout' && c.box === 'width' && c.max === 0);
  assert.deepEqual(zero.map((c) => c.at).sort((a, b) => a - b), [375, 992]);
  const shown = nav.filter((c) => c.type === 'layout' && c.box === 'width' && c.min === 100);
  assert.deepEqual(shown.map((c) => c.at).sort((a, b) => a - b), [375, 992]);
  assert.ok(
    nav.some((c) => c.type === 'dom' && c.selector === '.invisible' && c.count === 0),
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

test('no milestone asks for CSS, a media query, or an untaught element', () => {
  project.pages.forEach((page) => {
    assert.doesNotMatch(page.prompt, /@media/, `${page.id} asks for a media query`);
    (page.checks || []).forEach((c) => assert.equal(
      c.media, undefined, `${page.id} grades a media condition, which belongs to Module 3`,
    ));
  });
  tagsUsed().forEach((tag) => {
    assert.ok(MODULE_4_TAGS.has(tag), `the project uses <${tag}>, which the course never taught`);
  });
});

test('the one image is a sample the sandbox actually ships, and it is named', () => {
  const srcs = [...FINISHED_PAGE.matchAll(/(?:src|srcset)="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(srcs, ['mountain.jpg'], 'the page points at something else, or at more than one thing');
  assert.ok(SAMPLE_IMAGE_NAMES.includes('mountain.jpg'));
  // 240 by 160, which is what makes milestone 5's w-100 worth asking for, and
  // the authoring notes say so.
  const notes = read('./wd4-project.js').slice(0, 6000);
  assert.match(notes, /mountain\.jpg/, 'the authoring notes do not say which sample is used');
  assert.match(notes, /240 by\s*\n?\/\/\s*160|240 by 160/, 'the notes do not record the sample size');
});

test('every milestone guards against a shortcut, by name', () => {
  milestones.forEach((page) => {
    const guards = page.checks.filter((c) => c.not != null || c.count === 0);
    assert.ok(
      guards.length >= 1,
      `${page.id} has no guard check, so a shortcut or a nearly-right class would pass it`,
    );
  });
});

test('the guard that explains the failure is never buried under a positive check', () => {
  milestones.forEach((p) => {
    assert.ok(
      ['layout', 'style'].includes(p.checks[0].type),
      `${p.id} leads with a ${p.checks[0].type} check, which cannot describe what is wrong on the page`,
    );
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

// ---------------------------------------------------------------------------
// The grading widths, and the frames they cost
// ---------------------------------------------------------------------------

test('every width-dependent check is at 375 or 992, and nowhere else', () => {
  // The budget the whole file is written to. A third width would take the rubric
  // to four frames, which is the edge of what Chrome reports on reliably — and
  // the challenge's four-width task is the documented exception, not a
  // precedent.
  const widths = new Set(allChecks().filter((c) => c.at != null).map((c) => c.at));
  assert.deepEqual([...widths].sort((a, b) => a - b), [375, 992]);
});

test('no width-sensitive check is left at the default width', () => {
  project.pages.forEach((page) => {
    (page.checks || []).forEach((c, i) => {
      if (!WIDTH_SENSITIVE_CHECKS.includes(c.type)) return;
      assert.notEqual(
        c.at, undefined,
        `${page.id} check #${i + 1} is width-sensitive and names no width, so it is graded at ${DEFAULT_GRADING_WIDTH}`,
      );
    });
  });
});

test('the rubric needs exactly three frames: the preview and two widths', () => {
  // Counted rather than assumed, and confirmed in a real browser: all three
  // frames reported all 54 checks on three consecutive runs, mounted on one
  // page. `dom` and `every` grade in the preview; `style` and `layout` go to
  // the width they name.
  const { main, groups } = partitionChecks(rubric.checks);
  assert.ok(main, 'the rubric has no preview-frame checks, which cannot be right');
  assert.deepEqual(groups.map((g) => g.width), [375, 992]);
  assert.equal(1 + groups.length, 3);
});

test('no page needs more than three frames', () => {
  project.pages.forEach((page) => {
    const { main, groups } = partitionChecks(page.checks);
    const frames = (main ? 1 : 0) + groups.length;
    assert.ok(frames <= 3, `${page.id} needs ${frames} frames`);
  });
});

test('every milestone states its grading widths, and points at the switcher', () => {
  project.pages.forEach((page) => {
    const widths = new Set((page.checks || []).filter((c) => c.at != null).map((c) => c.at));
    widths.forEach((w) => {
      assert.match(
        page.prompt, new RegExp(String(w)),
        `${page.id} grades at ${w}px and never says so in its prompt`,
      );
    });
  });
  // The preview pane is about 470px, below every Bootstrap breakpoint, so in
  // this module the switcher is not a convenience.
  assert.match(pageOf('m1-container-row').prompt, /width switcher/);
  assert.match(pageOf('m2-columns').prompt, /preview/i);
  assert.match(pageOf('rubric').prompt, /375px.*992px|992px/s);
});

test('no column or picture width is a floor, because the plausible wrong answer is close', () => {
  // 400 against 480 (two halves) and 376 against 346 (padding on all four sides
  // of the hero) are the numbers that separate a right answer from a reasonable
  // wrong one, so these are an `approx` with a small tolerance rather than a
  // floor. The page is short enough that the frame has no scrollbar to move
  // them; the two full-width ranges are measured against the viewport and are
  // deliberately wide.
  const TIGHT = new Set(['#hero-media', '#hero-text', '#shot', '#hero']);
  allChecks().forEach((c) => {
    if (c.type !== 'layout' || c.box !== 'width' || c.approx == null) return;
    assert.ok(TIGHT.has(c.selector), `an approx width on "${c.selector}" is not one of the measured ones`);
    assert.ok(
      (c.tolerance ?? 1) <= 8,
      `a width on "${c.selector}" allows ${c.tolerance}px, which accepts the wrong answer`,
    );
  });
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

test('the rubric carries EVERY milestone check, not a sample of them', () => {
  // The milestone checks and the rubric's copies are the same objects with a
  // prefixed message, so the comparison can be exact — and that is what makes
  // "deleting a class the rubric forgot about" impossible rather than merely
  // unlikely.
  const strip = ({ message, ...rest }) => JSON.stringify(rest);
  const rubricKeys = new Set(rubric.checks.map(strip));
  milestones.forEach((page) => {
    page.checks.forEach((c) => {
      assert.ok(
        rubricKeys.has(strip(c)),
        `the rubric never re-checks ${page.id}'s ${c.type} on "${c.selector}" (${c.prop ?? c.box ?? c.rel})`,
      );
    });
  });
  // ...and nothing but the content checks is new in the rubric.
  const milestoneKeys = new Set(milestones.flatMap((p) => p.checks.map(strip)));
  const extra = rubric.checks.filter((c) => !milestoneKeys.has(strip(c)));
  assert.ok(extra.every(isGradable), 'the rubric adds a measurement no milestone ever asked for');
});

/**
 * The rubric's CONTENT items: the ones it adds on its own, rather than the
 * milestone checks it re-runs. Those are the items that ask whether the page
 * is still the page, and they are the only ones that can be graded in Node.
 */
const contentChecks = () => {
  const strip = ({ message, ...rest }) => JSON.stringify(rest);
  const milestoneKeys = new Set(milestones.flatMap((p) => p.checks.map(strip)));
  return rubric.checks.filter((c) => isGradable(c) && !milestoneKeys.has(strip(c)));
};

test('the rubric also checks the page itself survived being styled', () => {
  // Five milestones of adding classes to a page the student can also edit. A
  // heading deleted on the way to milestone 5 leaves half the class names
  // describing nothing, and these are the items that say so.
  const content = contentChecks();
  const selectors = content.map((c) => c.selector);
  ['#hero h1', '#lede', '#cta', 'img', '#shot', '#full-nav a', '#menu-nav a', '#brand', 'footer p']
    .forEach((s) => assert.ok(selectors.includes(s), `the rubric never checks ${s} is still there`));
  // And they pass on the finished page, which is the page they describe.
  const failed = content.filter((c) => !verdict(c, FINISHED_PAGE)).map((c) => c.message);
  assert.deepEqual(failed, [], `the rubric's own finished page fails: ${failed.join(' | ')}`);
});

test('the rubric content checks pass on the starter too, because they grade the page', () => {
  // They grade the markup, not the classes, so they must already be true of
  // what the student walked in with — on day one, before a single class is
  // added. Nothing in this project asks for a new element, so there is no
  // exception to make.
  const content = contentChecks();
  assert.ok(content.length >= 9, 'the content half of the rubric has gone missing');
  const failed = content.filter((c) => !verdict(c, STARTER_PAGE)).map((c) => c.selector);
  assert.deepEqual(failed, [], `a content item fails on the starter page: ${failed.join(', ')}`);
});

test('deleting content is caught by the rubric, item by item', () => {
  const fails = (html, selector) => {
    const check = rubric.checks.find((c) => isGradable(c) && c.selector === selector);
    assert.ok(check, `no rubric item selects ${selector}`);
    assert.equal(verdict(check, html), false, `deleting ${selector} was accepted`);
  };
  fails(FINISHED_PAGE.replace(/ *<h1>[\s\S]*?<\/h1>\n/, ''), '#hero h1');
  fails(FINISHED_PAGE.replace(/ *<p id="lede">[\s\S]*?<\/p>\n/, ''), '#lede');
  fails(FINISHED_PAGE.replace(/ *<a id="cta"[\s\S]*?<\/a>\n/, ''), '#cta');
  fails(FINISHED_PAGE.replace(/ *<img id="shot"[\s\S]*?>\n/, ''), 'img');
  fails(FINISHED_PAGE.replace('        <a href="#lessons">Lessons</a>\n', ''), '#full-nav a');
  fails(FINISHED_PAGE.replace(/<footer[\s\S]*?<\/footer>/, ''), 'footer p');
  // ...and emptying the alt text, which is not a deletion and is just as bad.
  fails(FINISHED_PAGE.replace('alt="A kayak on the water at first light"', 'alt=""'), 'img');
});

// ---------------------------------------------------------------------------
// The module around it
// ---------------------------------------------------------------------------

test('what becomes of the page comes from the project, not from the pager', () => {
  assert.ok(project.completeNote, 'this project has no completeNote of its own');
  assert.match(projectPagerSource, /project\.completeNote/);
  assert.doesNotMatch(
    projectPagerSource, /Module \d picks it up/,
    "a module is still named in the pager's own copy",
  );
  // Module 5 is not released, so nothing here may promise it.
  assert.doesNotMatch(project.completeNote, /Module \d/);
});

test('the celebration copy comes from the module, and promises no unreleased module', () => {
  assert.match(projectPageSource, /projectOutro\(\{ module, moduleNumber, progress \}\)/);
  assert.match(indexSource, /projectOutro:/, 'Module 4 has no project outro of its own');
  const outro = indexSource.slice(indexSource.indexOf('projectOutro:'));
  assert.match(outro, /hero section/, 'the project outro does not describe this project');
  // The thing that would be wrong: pointing a student at Module 5, which the
  // sidebar does not show them. The released-aware "what comes next" sentence is
  // sectionOutro's job, because the registry can tell it whether the next module
  // exists.
  ['outro:', 'challengeOutro:', 'projectOutro:'].forEach((key) => {
    const from = indexSource.indexOf(key);
    const text = indexSource.slice(from, indexSource.indexOf('};', from));
    const sentence = text.slice(0, text.indexOf('\n  ', 20));
    assert.doesNotMatch(sentence, /Module 5/, `${key} promises Module 5, which is not released`);
  });
  // ...and Module 3's ending was given the same treatment, for the same reason.
  const module3 = read('../module3/index.js');
  assert.doesNotMatch(
    module3.slice(module3.indexOf('projectOutro:')), /Module 4/,
    "Module 3's project outro still promises Module 4, which is not released either",
  );
});

test('the module no longer calls its project unwritten', () => {
  const slice = indexSource.slice(indexSource.indexOf('export const PROJECT'));
  assert.doesNotMatch(slice.split('\n')[0], /null/, 'PROJECT is still null');
  assert.doesNotMatch(indexSource, /still being written/);
});

test('the module outro names a project of five milestones', () => {
  const from = indexSource.indexOf('challengeOutro:');
  const outro = indexSource.slice(from, indexSource.indexOf('projectOutro:', from));
  assert.match(outro, /five\s*' \+\s*'?milestones|five milestones/, 'the challenge outro does not say how long the project is');
  assert.equal(milestones.length, 5, 'the outro and the project disagree about the milestone count');
  // The sidebar only draws a Mini Project link when the project exists, so the
  // module must advertise one.
  assert.match(indexSource, /hasProject: true/);
});

test('the last section still points at the mini project, and says what it builds', () => {
  const last = wd4Spacing.pages.at(-2); // p11, before the wrap-up quiz
  const prose = (last.blocks || []).filter((b) => b.md).map((b) => b.md).join('\n');
  assert.match(prose, /Mini Project/, 'the last section no longer points at the project');
  assert.match(prose, /hero section/);
});

test('Module 4 is still unreleased, and Modules 1-3 are untouched by this change', () => {
  const registry = read('../index.js');
  assert.match(registry, /MODULE_4_RELEASED\s*=\s*false/, 'Module 4 has been released early');
  assert.match(registry, /MODULE_3_RELEASED\s*=\s*false/);
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/);
  assert.match(registry, /MODULE_5_RELEASED\s*=\s*false/);
});
