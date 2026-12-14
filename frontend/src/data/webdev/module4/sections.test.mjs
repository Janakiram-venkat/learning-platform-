// Headless checks over the Module 4 lesson data.
//
//   node --test src/data/webdev/module4/sections.test.mjs
//
// What this CANNOT do: grade a task. Task checks read the DOM and computed
// styles inside the sandboxed frame, and there is no DOM in Node. "Starter
// fails, solution passes" — and, in this module, "every wrong route fails with
// a message that names it" — is proved separately by driving headless Chrome
// over CDP against `buildSrcDoc`, with Bootstrap injected exactly as the lesson
// page injects it. The measurements that came out of those runs are recorded in
// the authoring notes at the top of each section file.
//
// What it CAN do, and does: the structural rules, the registration, the rules
// that are easy to break and invisible once broken, and the three that are
// specific to THIS module:
//
//   1. every page that uses a Bootstrap class sets `libs: ['bootstrap']`;
//   2. no task offers a CSS tab, because the answer is a class name;
//   3. no `cssRule` check anywhere — the declarations live in Bootstrap's
//      stylesheet, which `collectLibFreeCss` deliberately hides from it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import { DEFAULT_GRADING_WIDTH, WIDTH_SENSITIVE_CHECKS } from '../../../lib/webdev/sandbox.js';
import { LIB_NAMES } from '../../../lib/webdev/libs.js';
import wd4Setup from './wd4-setup.js';
import wd4Grid from './wd4-grid.js';
import wd4Breakpoints from './wd4-breakpoints.js';
import wd4FlexUtils from './wd4-flex-utils.js';
import wd4Visibility from './wd4-visibility.js';
import wd4Spacing from './wd4-spacing.js';

// index.js is read as text rather than imported: its own imports are
// extensionless (Vite resolves those, Node does not), and the registration is
// what needs checking anyway.
const indexSource = readFileSync(fileURLToPath(new URL('./index.js', import.meta.url)), 'utf8');

const FILE_KEYS = ['html', 'css', 'js'];

const written = [wd4Setup, wd4Grid, wd4Breakpoints, wd4FlexUtils, wd4Visibility, wd4Spacing];
const pageOf = (section, id) => section.pages.find((p) => p.id === id);
const tasksOf = (section) => section.pages.filter((p) => p.type === 'task');
const proseOf = (page) => (page.blocks || []).filter((b) => b.md).map((b) => b.md).join('\n');
const allProse = (section) => section.pages.map(proseOf).join('\n');
const examplesOf = (section) => section.pages
  .flatMap((p) => (p.blocks || []).map((b, i) => [`${p.id} example #${i + 1}`, b]))
  .filter(([, b]) => b.type === 'example');

/** Every bit of HTML this section ships for a student to read or start from. */
const authoredHtml = (section) => {
  const out = [];
  section.pages.forEach((page) => {
    if (page.starter?.html) out.push([`${page.id} starter`, page.starter.html]);
    if (page.solution?.html) out.push([`${page.id} solution`, page.solution.html]);
    (page.blocks || []).forEach((b, i) => {
      if (b.type === 'example' && b.files?.html) out.push([`${page.id} example #${i + 1}`, b.files.html]);
    });
  });
  return out;
};

/** Every bit of CSS this section ships — examples only, since tasks have none. */
const authoredCss = (section) => {
  const out = [];
  section.pages.forEach((page) => {
    if (page.starter?.css) out.push([`${page.id} starter`, page.starter.css]);
    if (page.solution?.css) out.push([`${page.id} solution`, page.solution.css]);
    (page.blocks || []).forEach((b, i) => {
      if (b.type === 'example' && b.files?.css) out.push([`${page.id} example #${i + 1}`, b.files.css]);
    });
  });
  return out;
};

/** Every HTML tag name any page of this section ships, in markdown or in code. */
const tagsUsedBy = (section) => {
  const tags = new Set();
  const scan = (text) => {
    [...String(text ?? '').matchAll(/<([a-z][a-z0-9]*)[\s>/]/g)].forEach((m) => tags.add(m[1]));
  };
  section.pages.forEach((page) => {
    scan(page.prompt);
    scan(page.hint);
    ['starter', 'solution'].forEach((k) => FILE_KEYS.forEach((f) => scan(page[k]?.[f])));
    (page.blocks || []).forEach((b) => {
      scan(b.md);
      FILE_KEYS.forEach((f) => scan(b.files?.[f]));
    });
    (page.questions || []).forEach((q) => {
      scan(q.q);
      (q.options || []).forEach(scan);
      scan(q.explanation);
    });
  });
  return tags;
};

/** The HTML elements Module 1 actually taught, read off its own section files. */
const MODULE_1_TAGS = [
  'html', 'head', 'title', 'body', 'meta', 'link', 'style', 'script',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'strong', 'em', 'b', 'i', 'br', 'hr',
  'a', 'img', 'ul', 'ol', 'li', 'div',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'form', 'label', 'input', 'textarea', 'button',
];

/**
 * The allowlist for Module 4: Module 3's list, unchanged.
 *
 * Extended CUMULATIVELY per decision 4 in CLAUDEwd3-5.md, and this module adds
 * NOTHING to it — every element a Bootstrap page in Module 4 needs was either
 * taught in Module 1 or introduced in wd3-audit and wd3-images. The guard is
 * kept rather than switched off: the thing it catches is a Bootstrap example
 * copied off the internet that happens to use an element nobody has taught,
 * which is exactly the failure mode this module invites.
 */
const MODULE_3_TAGS = [...MODULE_1_TAGS,
  'header', 'nav', 'main', 'section', 'footer', 'span',
  'picture', 'source',
];
const MODULE_4_TAGS = new Set(MODULE_3_TAGS);

/**
 * The widths a Module 4 check may be measured at.
 *
 * Decision 7 in CLAUDEwd3-5.md: two grading widths module-wide, so every page
 * is one preview frame plus two measure frames. The exceptions are documented
 * per page below, and there is only one kind — the task whose lesson IS the
 * 767/768 boundary, which cannot be graded at any other pair.
 */
const GRADING_WIDTHS = [375, 992];
const WIDTH_EXCEPTIONS = {
  // The one documented exception, and the reason it cannot be avoided:
  // `col-sm-6` and `col-md-6` are INDISTINGUISHABLE at 375 (neither applies)
  // and at 992 (both do), so the only widths that can grade the difference are
  // the ones in between. 767 and 768 are one pixel apart on purpose — the task
  // IS the min-width boundary. Measured: 540 per card at 767 against 270 for
  // the bug, and 360 at 768 for both.
  'p7-boundary-task': [767, 768],
};

// --- Structure --------------------------------------------------------------

test('every written section passes the validator', () => {
  written.forEach((section) => {
    assert.deepEqual(checkSection(section), [], `${section.id} has validator problems`);
  });
});

test('every section is 10 to 15 pages long', () => {
  written.forEach((section) => {
    assert.ok(
      section.pages.length >= 10 && section.pages.length <= 15,
      `${section.id} has ${section.pages.length} pages`,
    );
  });
});

test('every section ends on a quiz, and has a mid-section check-in as well', () => {
  written.forEach((section) => {
    const last = section.pages[section.pages.length - 1];
    assert.equal(last.type, 'quiz', `${section.id} does not end on a quiz`);
    const quizzes = section.pages.filter((p) => p.type === 'quiz');
    assert.ok(quizzes.length >= 2, `${section.id} has ${quizzes.length} quiz(zes), and wants a check-in too`);
    const firstQuizAt = section.pages.findIndex((p) => p.type === 'quiz');
    assert.ok(
      firstQuizAt < section.pages.length - 2,
      `${section.id}'s check-in quiz is at the end rather than in the middle`,
    );
  });
});

test('every task in every section is required, so none can be skipped past', () => {
  written.forEach((section) => tasksOf(section)
    .forEach((p) => assert.equal(p.required, true, `${section.id} / ${p.id} is not required`)));
});

test('every task has a hint and a solution that differs from its starter', () => {
  written.flatMap(tasksOf).forEach((p) => {
    assert.ok(p.hint?.trim(), `${p.id} has no hint`);
    const changed = FILE_KEYS.some((k) => p.solution[k] != null && p.solution[k] !== p.starter[k]);
    assert.ok(changed, `${p.id}'s solution is identical to its starter`);
  });
});

test('every task has several checks, so one slip does not pass it', () => {
  written.flatMap(tasksOf).forEach((p) => {
    assert.ok(p.checks.length >= 4, `${p.id} has only ${p.checks.length} check(s)`);
  });
});

test('every task guards at least one wrong route', () => {
  written.flatMap(tasksOf).forEach((p) => {
    const guards = p.checks.filter((c) => c.not != null || c.count === 0);
    assert.ok(guards.length, `${p.id} has no "not" or count:0 guard, so a shortcut would pass it`);
  });
});

test('the guard that explains the failure is never buried under a positive check', () => {
  // The rule Module 2 settled on: the check whose message describes what the
  // student is actually looking at goes first. In this module that is always a
  // `layout` or `style` measurement, because `dom` on a class name can only say
  // "the attribute does not contain this word" — true of an empty attribute and
  // of a nearly-right one alike.
  written.flatMap(tasksOf).forEach((p) => {
    const first = p.checks[0];
    assert.ok(
      ['layout', 'style'].includes(first.type),
      `${p.id} leads with a ${first.type} check, which cannot describe what is wrong on the page`,
    );
  });
});

// --- Bootstrap mechanics ----------------------------------------------------

test('every page that uses a Bootstrap class loads Bootstrap', () => {
  // The nastiest authoring slip in this module: the page renders, every
  // Bootstrap class does nothing at all, and every layout check fails as though
  // the student had typed the markup wrong. Checked by looking for a class
  // attribute in the authored HTML rather than by trusting the author.
  const BOOTSTRAP_CLASS = /class="[^"]*\b(container|container-fluid|row|col|col-\d|col-[a-z]{2}-\d|d-|justify-content-|align-items-|order-|flex-|g-\d|gx-|gy-|[mp][tbsexy]?-\d|w-\d|h-\d|lead|border|btn)/;
  written.forEach((section) => {
    section.pages.forEach((page) => {
      if (page.type === 'task') {
        const uses = FILE_KEYS.some((k) => BOOTSTRAP_CLASS.test(page.starter?.[k] ?? ''))
          || FILE_KEYS.some((k) => BOOTSTRAP_CLASS.test(page.solution?.[k] ?? ''))
          || /class="[^"]*"/.test(page.prompt ?? '');
        if (!uses) return;
        assert.deepEqual(page.libs, ['bootstrap'], `${page.id} uses Bootstrap classes without libs: ['bootstrap']`);
      }
      (page.blocks || []).forEach((b, i) => {
        if (b.type !== 'example') return;
        assert.deepEqual(
          b.libs, ['bootstrap'],
          `${page.id} example #${i + 1} does not set libs: ['bootstrap'] — every example in this module needs it`,
        );
      });
    });
  });
});

test('every library a page asks for exists in the registry', () => {
  written.flatMap((s) => s.pages).forEach((page) => {
    [page, ...(page.blocks || [])].forEach((carrier) => {
      (carrier.libs || []).forEach((name) => assert.ok(
        LIB_NAMES.includes(name),
        `${page.id} asks for the library "${name}", which does not exist`,
      ));
    });
  });
});

test('no task offers a CSS tab, because the answer is a class name', () => {
  // The decision this module is built on: a Bootstrap task is graded on class
  // names, and a CSS tab invites a student to reach the same geometry by
  // writing the declarations by hand — which is a correct page and a missed
  // lesson, and which every `dom` check in the module exists to refuse. Taking
  // the tab away makes the refusal a rule rather than a trap. (A `<style>` block
  // inside the HTML is still possible, and is what the dom checks catch.)
  written.flatMap(tasksOf).forEach((p) => {
    assert.deepEqual(p.tabs, ['html'], `${p.id} offers tabs ${JSON.stringify(p.tabs)}`);
    assert.equal(p.starter.css, undefined, `${p.id} ships starter CSS`);
    assert.equal(p.solution.css, undefined, `${p.id} ships solution CSS`);
  });
});

test('no check anywhere in the module reads the stylesheet', () => {
  // `cssRule` asks "did you write this rule?", and in this module the rules
  // live in Bootstrap's stylesheet rather than the student's — which
  // `collectLibFreeCss` correctly hides from it. So a cssRule check here can
  // only ever report "there is no rule for .col-md-6 in your CSS", which is
  // true of every correct answer. A `dom` check on the class name is the honest
  // question.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c, i) => assert.notEqual(
      c.type, 'cssRule',
      `${page.id} check #${i + 1} is a cssRule check, and this module's declarations are not in the student's CSS`,
    ));
  });
});

test('every task proves its class names worked, by geometry', () => {
  // A `dom` check on `.container` proves a string is in an attribute. Whether
  // the page is 960 pixels wide is a different question, and it is the one that
  // matters — so every task carries at least one real measurement as well.
  written.flatMap(tasksOf).forEach((p) => {
    assert.ok(
      p.checks.some((c) => c.type === 'layout' && (c.box || c.rel)),
      `${p.id} never measures any real geometry, so a class name is all it proves`,
    );
    assert.ok(
      p.checks.some((c) => c.type === 'dom' && /\./.test(c.selector ?? '')),
      `${p.id} never checks a class name, so hand-written CSS would pass it`,
    );
  });
});

test('no interact check and no modal appears in Module 4', () => {
  // Both are Module 5. An interact check here would be a component this module
  // has not taught, graded by a mechanism it has not explained.
  written.forEach((section) => {
    section.pages.forEach((page) => {
      (page.checks || []).forEach((c) => assert.notEqual(
        c.type, 'interact', `${page.id} uses an interact check, which is Module 5's`,
      ));
    });
    // `data-bs-toggle` may be NAMED — wd4-setup page 2 uses it to show which
    // attribute Bootstrap 4 spelled differently, which is the single most
    // useful thing to know when copying an answer off the internet. What is
    // out of bounds is the markup itself.
    assert.doesNotMatch(allProse(section), /modal-dialog|modal-content|class="modal/,
      `${section.id} teaches modal markup, which is Module 5 Section 4`);
  });
});

// --- Grading widths ---------------------------------------------------------

test('every check is measured at 375 or 992, or at a documented exception', () => {
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      if (c.at == null) return;
      const allowed = [...GRADING_WIDTHS, ...(WIDTH_EXCEPTIONS[page.id] || [])];
      assert.ok(
        allowed.includes(c.at),
        `${page.id} grades at ${c.at}px, and this module standardises on ${GRADING_WIDTHS.join(' and ')}`,
      );
    });
  });
});

test('no width-sensitive check is left at the default width', () => {
  // DEFAULT_GRADING_WIDTH is 1100, which is above every Bootstrap breakpoint
  // and is not one of this module's two widths — so a check that forgot its
  // `at` is measured somewhere no prompt mentions.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c, i) => {
      if (!WIDTH_SENSITIVE_CHECKS.includes(c.type)) return;
      assert.notEqual(
        c.at, undefined,
        `${page.id} check #${i + 1} is width-sensitive and names no width, so it is graded at ${DEFAULT_GRADING_WIDTH}`,
      );
    });
  });
});

test('every task that grades at more than one width names them all in its prompt', () => {
  written.flatMap(tasksOf).forEach((page) => {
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

test('no style check compares a display value, anywhere in the module', () => {
  // The sandbox resolves an authored value through an absolutely positioned
  // probe element, and absolute positioning BLOCKIFIES display. Enforced
  // module-wide, as in Modules 2 and 3 — and it bites harder here, where
  // `d-flex` and `d-none` are two of the classes being taught.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      assert.ok(
        !(c.type === 'style' && c.prop === 'display'),
        `${page.id} has a style check on display, which the probe element blockifies`,
      );
    });
  });
});

test('a rel check never names a selector that can only match one element', () => {
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).filter((c) => c.rel).forEach((c) => {
      const html = page.solution?.html ?? page.starter?.html ?? '';
      const single = /^[#.][\w-]+$/.test(c.selector)
        && [...html.matchAll(new RegExp(c.selector.slice(1), 'g'))].length < 2;
      assert.ok(!single, `${page.id} has a rel check on "${c.selector}", which matches one element`);
    });
  });
});

// --- Prose and quizzes ------------------------------------------------------

test('no section uses an HTML element the course has not taught', () => {
  written.forEach((section) => {
    tagsUsedBy(section).forEach((tag) => {
      assert.ok(
        MODULE_4_TAGS.has(tag),
        `${section.id} uses <${tag}>, which the course has not taught — teach it first or pick another element`,
      );
    });
  });
});

test('no authored CSS points at an image file that cannot exist', () => {
  written.forEach((section) => {
    authoredCss(section).forEach(([where, css]) => {
      assert.doesNotMatch(css, /url\s*\(/, `${where} uses url(), which cannot resolve in the sandbox`);
    });
  });
});

test('no check message or example caption uses markdown', () => {
  // TaskPage drops `message` straight into a <span> and RunnableExample drops
  // `caption` straight into a <figcaption>; only `prompt`, `hint` and `md` go
  // through react-markdown. So a backtick or a ** shows up literally.
  written.forEach((section) => {
    section.pages.forEach((page) => {
      (page.checks || []).forEach((c, i) => {
        assert.doesNotMatch(
          c.message, /`|\*\*/,
          `${section.id} / ${page.id} check #${i + 1} has markdown in its message`,
        );
      });
      (page.blocks || []).forEach((b) => {
        if (b.type !== 'example' || !b.caption) return;
        assert.doesNotMatch(
          b.caption, /`|\*\*/,
          `${section.id} / ${page.id} has markdown in a caption`,
        );
      });
    });
  });
});

test('every example says what to look at, and every one is runnable', () => {
  written.forEach((section) => {
    examplesOf(section).forEach(([where, b]) => {
      assert.ok(b.caption && b.caption.length > 60, `${where} has a one-line caption`);
      assert.ok(FILE_KEYS.some((k) => b.files?.[k]?.trim()), `${where} has no code`);
    });
  });
});

test('every quiz question has four options and an explanation for the answer', () => {
  written.flatMap((s) => s.pages).filter((p) => p.type === 'quiz').forEach((page) => {
    assert.ok(page.questions.length >= 4, `${page.id} has only ${page.questions.length} questions`);
    page.questions.forEach((q, i) => {
      assert.equal(q.options.length, 4, `${page.id} question #${i + 1} has ${q.options.length} options`);
      assert.ok(q.explanation.length > 80, `${page.id} question #${i + 1} has a one-line explanation`);
      assert.doesNotMatch(
        q.options.join(' '), /all of the above|none of the above/i,
        `${page.id} question #${i + 1} has an "all of the above" option`,
      );
    });
  });
});

// --- No re-teaching of Modules 2 and 3 --------------------------------------
//
// Module 4's whole job is "Bootstrap's way of doing the things you can already
// do". The line to hold is that it says what a class does in terms the student
// already has and then shows the class — rather than teaching flexbox, grid or
// breakpoints over again under new names.

test('no section re-teaches flexbox, grid or media queries from scratch', () => {
  // The mechanical half: no example, starter or solution in this module may
  // contain the declarations Modules 2 and 3 graded. A page may NAME them in
  // prose — "d-flex is display: flex" is the sentence that makes the class
  // learnable — but writing them out as the student's code would be Module 2
  // again. The one allowance is a deliberate side-by-side comparison, which is
  // why the pattern is checked against authored CSS rather than against prose.
  const RETAUGHT = [/display:\s*grid/, /grid-template/, /@media/, /flex-wrap/, /flex-basis/];
  written.forEach((section) => {
    authoredCss(section).forEach(([where, css]) => {
      const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
      RETAUGHT.forEach((pattern) => assert.doesNotMatch(
        code, pattern, `${where} writes out ${pattern}, which Modules 2 and 3 already taught and graded`,
      ));
    });
  });
});

test('no task asks the student to write a media query', () => {
  // Module 3 Section 4 graded breakpoint ladders twice. Here the breakpoints
  // are in the class names, and a task that wanted an @media block would be
  // both re-teaching and unanswerable — there is no CSS tab to write it in.
  written.flatMap(tasksOf).forEach((page) => {
    assert.doesNotMatch(page.prompt, /@media/, `${page.id} asks for a media query`);
    (page.checks || []).forEach((c) => assert.equal(
      c.media, undefined, `${page.id} grades a media condition, which belongs to Module 3`,
    ));
  });
});

test('the viewport meta tag is not re-taught', () => {
  written.forEach((section) => {
    assert.doesNotMatch(
      allProse(section), /width=device-width/,
      `${section.id} re-teaches the viewport meta tag, which Module 2 Section 6 taught`,
    );
  });
});

// --- Section 1: wd4-setup ---------------------------------------------------

test('wd4-setup is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd4Setup from '\.\/wd4-setup'/);
  assert.match(
    indexSource,
    /id: 'wd4-setup', title: 'Loading a Framework', duration: '25 min', section: wd4Setup/,
  );
});

test('wd4-setup covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 4 Section 1: what a framework is and what it costs,
  // how Bootstrap gets onto a page, container against container-fluid, and what
  // the reset silently changes.
  const ids = wd4Setup.pages.map((p) => p.id);
  ['p1-what-a-framework', 'p2-loading-it', 'p3-the-reset', 'p5-containers',
    'p7-what-a-container-is-not', 'p9-the-cost']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
});

test('the real link and script tags are taught, and said to be absent here', () => {
  // An explicit syllabus bullet, and the one thing about this module that is
  // genuinely different from a real project. Both halves have to be said: the
  // tag a real page needs, and the fact that typing it here does nothing.
  const prose = proseOf(pageOf(wd4Setup, 'p2-loading-it'));
  assert.match(prose, /<link rel="stylesheet"/, 'the stylesheet link is never written out');
  assert.match(prose, /<script src=/, 'the script tag is never written out');
  assert.match(prose, /end of the body/, 'the page never says where the script goes');
  const warning = pageOf(wd4Setup, 'p2-loading-it').blocks
    .find((b) => b.type === 'warning' && /link/.test(b.md ?? ''));
  assert.ok(warning, 'nothing says the editor has no link tag');
  assert.match(warning.md, /injected|preloaded/, 'the warning never says how Bootstrap reaches the frame');
  assert.match(warning.md, /class name you got wrong/,
    'the warning never draws the practical conclusion for debugging');
});

test('no task grades the link tag, which would grade a tag that does nothing', () => {
  tasksOf(wd4Setup).forEach((page) => {
    (page.checks || []).forEach((c) => assert.doesNotMatch(
      c.selector ?? '', /^link/, `${page.id} grades a link tag, which has no effect in this sandbox`,
    ));
  });
});

test('the reset is given as measurements, not as a claim', () => {
  // Four things change on a page with no Bootstrap classes in it, and each is a
  // number that came out of the real frame. A table of adjectives would be
  // unfalsifiable and would rot silently when Bootstrap moved.
  const prose = proseOf(pageOf(wd4Setup, 'p3-the-reset'));
  ['border-box', '8px', '27.6', '36.9', 'rgb(13, 110, 253)']
    .forEach((n) => assert.ok(prose.includes(n), `the reset page never gives ${n}`));
  assert.match(prose, /Module 2 Section 4/, 'the page never says the box-sizing lesson is already done');
  assert.match(prose, /Module 3 Section 2/, 'the fluid heading size is never connected to what taught it');
});

test('the container widths are given as the five real numbers', () => {
  const prose = proseOf(pageOf(wd4Setup, 'p5-containers'));
  ['540', '720', '960', '1140'].forEach((n) => assert.ok(
    prose.includes(n), `the container page never gives the ${n} cap`,
  ));
  ['576', '768', '992', '1200'].forEach((n) => assert.ok(
    prose.includes(n), `the container page never names the ${n} breakpoint`,
  ));
  assert.match(prose, /Module 3 Section 4/, 'nothing connects the ladder to the one Module 3 built');
});

test('the width switcher is pointed out, and described as presentation only', () => {
  // In this module it is not a convenience: the preview pane is about 470
  // pixels, which is below every Bootstrap breakpoint, so a container looks
  // like no container and Section 3's column classes do nothing at all.
  const tip = wd4Setup.pages
    .flatMap((p) => p.blocks || [])
    .find((b) => b.type === 'tip' && /width switcher/i.test(b.md ?? ''));
  assert.ok(tip, 'nothing points out the preview width switcher');
  assert.match(tip.md, /470/, 'the tip never says how narrow the preview pane actually is');
  assert.match(tip.md, /never change a verdict|cannot change a verdict/,
    'the tip never says the switcher cannot move a verdict');
});

test('the container task is graded at the only width where it is visible', () => {
  // Below 576 a container IS the full window width, so "did you add one" cannot
  // be seen at 375 — the 375 check is there to refuse a hard-coded width, and
  // the 992 measurement is what proves the class.
  const checks = pageOf(wd4Setup, 'p6-container-task').checks;
  const wide = checks.find((c) => c.at === 992 && c.selector === '#listing' && c.box === 'width');
  assert.ok(wide && wide.approx === 960, 'nothing measures the 960px cap at 992');
  const narrow = checks.find((c) => c.at === 375 && c.selector === '#listing' && c.box === 'width');
  assert.ok(narrow && narrow.max <= 380, 'nothing refuses a hard-coded 960px width at phone width');
  assert.match(narrow.message, /no maximum below 576/, 'the narrow message never explains why it is there');
});

test('the container task refuses every shortcut that reaches 960px', () => {
  // Four of them, each verified in the browser against a real variant: a
  // <style> block of your own, a hard-coded width, divs wrapped round the
  // landmarks, and container-fluid.
  const checks = pageOf(wd4Setup, 'p6-container-task').checks;
  ['main.container', 'header.container', 'footer.container'].forEach((sel) => assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === sel && c.count === 1),
    `nothing requires the class on ${sel}`,
  ));
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === 'div' && c.count === 0),
    'nothing stops the landmarks being wrapped in divs instead',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '.container-fluid' && c.count === 0),
    'nothing names container-fluid as the wrong answer here',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '.container' && c.count === 3),
    'nothing stops an extra container being added around the three',
  );
});

test('the fluid task separates 960 from 992 with a floor that survives a scrollbar', () => {
  // The tightest threshold in the section. A container is 960 at a 992px frame
  // and a container-fluid is 992 — or 977, if the page is tall enough to give
  // the frame a vertical scrollbar. 968 is the midpoint and separates them
  // either way; anything higher would fail a correct answer on a tall page.
  const checks = pageOf(wd4Setup, 'p8-fluid-task').checks;
  const floor = checks.find((c) => c.selector === '#banner' && c.at === 992 && c.min != null);
  assert.ok(floor, 'nothing measures the banner at 992');
  assert.ok(floor.min > 960 && floor.min <= 977,
    `a floor of ${floor.min} either accepts a container or rejects a fluid one on a tall page`);
  assert.ok(
    checks.some((c) => c.selector === '#listing' && c.approx === 960),
    'nothing pins the listing, so making the whole page fluid would pass',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === 'header.container' && c.count === 0),
    'nothing catches both classes being left on the header at once',
  );
});

test('the nested-container bug is graded by the doubled gutter, not by the width', () => {
  // Measured, and it is the reason this task exists in this shape: a container
  // inside a container is NOT wider than a plain block would be — the inner one
  // measures 936 either way, because its parent's content box is 936 and its
  // own cap is 960. What doubles is the padding, so the paragraph inside is 912
  // instead of 936 and the section's own padding-left is 12 instead of 0.
  const checks = pageOf(wd4Setup, 'p10-nested-task').checks;
  const padding = checks.find((c) => c.type === 'style' && c.prop === 'padding-left' && c.selector === '#intro');
  assert.ok(padding && padding.approx === 0, 'nothing measures the second gutter itself');
  const text = checks.find((c) => c.selector === '#intro p' && c.at === 992);
  assert.ok(text && text.approx === 936, 'nothing measures what the doubled gutter costs the text');
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '.container .container' && c.count === 0),
    'nothing names the mistake as a container inside a container',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === 'section#intro' && c.count === 1),
    'nothing stops the student deleting the section instead of fixing its class',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === 'main.container' && c.count === 1),
    'nothing stops the OUTER container being removed instead, which also hides the symptom',
  );
});

test('the nesting warning is given before the task that is about it', () => {
  const warning = pageOf(wd4Setup, 'p7-what-a-container-is-not').blocks
    .find((b) => b.type === 'warning' && /container inside a container/.test(b.md ?? ''));
  assert.ok(warning, 'nothing warns against nesting containers');
  assert.match(warning.md, /912/, 'the warning never gives the measured cost');
  assert.match(warning.md, /container-fluid/, 'the warning never names the one legitimate nesting');
  const taught = wd4Setup.pages.findIndex((p) => p.id === 'p7-what-a-container-is-not');
  const used = wd4Setup.pages.findIndex((p) => p.id === 'p10-nested-task');
  assert.ok(taught < used, 'the nesting warning comes after the task about it');
});

test('the cost of a framework is stated, not implied', () => {
  // A section on loading a framework that never said what it costs would be
  // advertising. Four specific costs, and the honest "when is it right".
  const prose = proseOf(pageOf(wd4Setup, 'p9-the-cost'));
  ['227KB', '78KB'].forEach((n) => assert.ok(prose.includes(n), `the cost page never gives ${n}`));
  assert.match(prose, /class soup|Class soup/, 'the class-attribute cost is never named');
  assert.match(prose, /wrong answer/, 'the page never says when a framework is the wrong choice');
  assert.match(prose, /still have to learn the CSS|understanding it/,
    'the page never says a framework is not a shortcut past understanding CSS');
});

// --- Section 2: wd4-grid ----------------------------------------------------

test('wd4-grid is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd4Grid from '\.\/wd4-grid'/);
  assert.match(
    indexSource,
    /id: 'wd4-grid', title: 'Rows and Twelve Columns', duration: '30 min', section: wd4Grid/,
  );
});

test('wd4-grid covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 4 Section 2: .row and .col, col-6/col-4 and
  // equal-width auto columns, and what happens past twelve.
  const ids = wd4Grid.pages.map((p) => p.id);
  ['p1-row-and-col', 'p3-twelve', 'p6-gutters', 'p8-past-twelve', 'p10-nesting']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd4Grid);
  ['col-6', 'col-4', 'col-8', 'add up to twelve']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('wd4-grid says what row and col ARE, in one sentence each', () => {
  // The line between "Bootstrap's way of doing it" and re-teaching Module 2.
  // A row is a wrapping flex container and a col is a flex item with a basis of
  // zero; saying so is what makes the classes learnable rather than magic, and
  // saying more than that would be Module 2 Section 5 again.
  const prose = proseOf(pageOf(wd4Grid, 'p1-row-and-col'));
  assert.match(prose, /display: flex/, 'the page never says what a row is');
  assert.match(prose, /flex: 1 0 0%/, 'the page never says what a col is');
  assert.match(prose, /Module 2 Section 5/, 'the page never points back at what taught flexbox');
  assert.match(prose, /Module 3 Section 5/, 'the page never points back at what taught the shorthand');
});

test('no breakpoint class appears anywhere in wd4-grid', () => {
  // Section 3's subject. Teaching col-md-6 here would make this section's whole
  // argument — that an unqualified column is a fraction at every width — both
  // unnecessary and confusing.
  authoredHtml(wd4Grid).forEach(([where, html]) => {
    assert.doesNotMatch(
      html, /\bcol-(sm|md|lg|xl|xxl)-/,
      `${where} uses a breakpoint column class, which is Section 3`,
    );
  });
});

test('wd4-grid is honest that its layouts break on a phone', () => {
  // The section is deliberately incomplete, and a student who does not know
  // that will reasonably conclude the grid is bad at phones. Both the warning
  // and the closing quiz have to say so, and both have to name the fix.
  const warning = pageOf(wd4Grid, 'p3-twelve').blocks
    .find((b) => b.type === 'warning' && /every width/.test(b.md ?? ''));
  assert.ok(warning, 'nothing warns that unqualified columns do not reflow');
  assert.match(warning.md, /125/, 'the warning never gives the measured width of a third of a phone');
  assert.match(warning.md, /col-12 col-md-4/, 'the warning never names the real spelling');
  assert.ok(
    pageOf(wd4Grid, 'p12-quiz-wrap-up').questions.some((q) => /col-4/.test(q.q) && /375/.test(q.explanation)),
    'the closing quiz never examines the phone problem',
  );
});

test('the negative margin is taught with its arithmetic, before the bug it causes', () => {
  // Section 1 page 7 promised the container's 12 pixels of padding were there
  // to meet something. This is the something, and the two have to agree.
  const prose = proseOf(pageOf(wd4Grid, 'p6-gutters'));
  assert.match(prose, /margin-left: -12px/, 'the negative margin is never written out');
  assert.match(prose, /24/, 'the page never says where the visible gutter comes from');
  assert.match(prose, /Section 1 page 7/, 'the page never closes the loop with the container padding');
  const warning = pageOf(wd4Grid, 'p6-gutters').blocks
    .find((b) => b.type === 'warning' && /overflow/.test(b.md ?? ''));
  assert.ok(warning, 'nothing warns about a row outside a container');
  assert.match(warning.md, /1016/, 'the warning never gives the measured overflow');
  const taught = wd4Grid.pages.findIndex((p) => p.id === 'p6-gutters');
  const used = wd4Grid.pages.findIndex((p) => p.id === 'p7-no-row-task');
  assert.ok(taught < used, 'the gutter arithmetic comes after the task that depends on it');
});

test('every column task separates a real row from a bare d-flex', () => {
  // The measurement that makes this module honest: a row gives 320 and any
  // other flex container gives 312, because only a row has the negative
  // margin. A floor or a wide tolerance would accept both.
  ['p2-row-task', 'p7-no-row-task'].forEach((id) => {
    const c = pageOf(wd4Grid, id).checks
      .find((x) => x.box === 'width' && x.at === 992 && x.approx === 320);
    assert.ok(c, `${id} never measures the 320px column width at 992`);
    assert.ok(c.tolerance != null && c.tolerance < 8,
      `${id} measures 320 with a tolerance of ${c.tolerance}, which also accepts the 312 a d-flex gives`);
    assert.ok(c.every, `${id} measures one column rather than all of them`);
  });
  assert.ok(
    pageOf(wd4Grid, 'p7-no-row-task').checks.some((c) => c.selector === '.d-flex' && c.count === 0),
    'the fix-the-bug task never names d-flex as the wrong answer',
  );
});

test('the equal-width columns are a range at 375 and an approx at 992', () => {
  // An equal-width `col` has a flex-basis of 0, so at 375 the longest word in
  // the cell can hold it open — measured 122.6 with the titles this section
  // ships and 125 with short ones. A tight approx there would be grading the
  // student's font. At 992 there is room and 320 is pure arithmetic.
  ['p2-row-task', 'p7-no-row-task'].forEach((id) => {
    const narrow = pageOf(wd4Grid, id).checks.find((c) => c.box === 'width' && c.at === 375);
    assert.ok(narrow, `${id} never measures at phone width`);
    assert.equal(narrow.approx, undefined, `${id} grades an equal-width col with approx at 375`);
    assert.ok(narrow.min && narrow.max, `${id}'s 375 width check is not a range`);
    assert.ok(narrow.max - narrow.min >= 60, `${id}'s 375 range is too tight to survive another font`);
    assert.ok(narrow.max < 300, `${id}'s 375 range is so wide that a full-width block would pass`);
  });
  // col-N is a straight percentage and IS exact at both widths, which is why
  // the six-column task can use an approx at 375 where the others cannot.
  const exact = pageOf(wd4Grid, 'p9-wrap-task').checks.find((c) => c.box === 'width' && c.at === 375);
  assert.equal(exact.approx, 125, 'the col-4 task does not pin the exact third of a phone screen');
});

test('the wrapping task is graded by the height of the row', () => {
  // Width alone cannot tell "six thirds" from "two rows of three": both give
  // 320. The row's height is what says how many lines there are — 80 for one,
  // 160 for two, 240 for three — and a rel check cannot describe a wrapped row
  // at all.
  const checks = pageOf(wd4Grid, 'p9-wrap-task').checks;
  const height = checks.find((c) => c.selector === '#films' && c.box === 'height' && c.at === 992);
  assert.ok(height, 'nothing measures how many lines the row wrapped onto');
  assert.ok(height.min > 80 && height.max < 240,
    `a window of ${height.min} to ${height.max} does not separate one line from three`);
  assert.ok(
    checks.some((c) => c.selector === '.row' && c.count === 1),
    'nothing stops two fixed rows of three being used instead of one wrapping row',
  );
  assert.ok(
    checks.some((c) => c.selector === '.film.col' && c.count === 0),
    'nothing catches a plain col being left on beside the sized one',
  );
});

test('the mixing task keeps the two plain columns untouched', () => {
  // The lesson is "name the one column you care about": sizing all three is a
  // correct-looking page and three decisions that have to keep agreeing.
  const checks = pageOf(wd4Grid, 'p11-feature-task').checks;
  assert.ok(
    checks.some((c) => c.selector === '.film.col' && c.count === 2),
    'nothing requires the other two columns to stay as plain cols',
  );
  assert.ok(
    checks.some((c) => c.selector === '.feature.col' && c.count === 0),
    'nothing catches col and col-6 both being left on the feature',
  );
  const others = checks.find((c) => c.selector === '.film.col' && c.approx === 240);
  assert.ok(others && others.every, 'nothing measures what the plain columns were left with');
});

test('rows nested inside columns are taught before nothing grades them', () => {
  // Nesting is real and useful and this section does NOT grade it: the inner
  // row's numbers are correct geometry but the task would be "copy this shape",
  // and the Mini Project exercises it in context. So it has to be taught
  // properly in prose, with the measurement.
  const prose = proseOf(pageOf(wd4Grid, 'p10-nesting'));
  assert.match(prose, /320 pixels inside/, 'the nested measurement is never given');
  assert.match(prose, /starts its count again from twelve|count starts again/,
    'the page never says the inner row counts its own twelve');
  assert.match(prose, /container`?[\s\S]{0,12}inside a[\s\S]{0,12}`?container/,
    'the page never contrasts this with the nesting that does not work');
});

// --- Section 3: wd4-breakpoints ---------------------------------------------

test('wd4-breakpoints is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd4Breakpoints from '\.\/wd4-breakpoints'/);
  assert.match(
    indexSource,
    /id: 'wd4-breakpoints', title: 'Column Sizing per Breakpoint', duration: '30 min', section: wd4Breakpoints/,
  );
});

test('wd4-breakpoints covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 4 Section 3: the 576/768/992/1200 ladder, the
  // col-12 col-md-6 col-lg-4 shape, and the min-width consequence that "below
  // md" means 767.
  const ids = wd4Breakpoints.pages.map((p) => p.id);
  ['p1-the-infix', 'p3-the-four', 'p6-min-width', 'p8-pairing', 'p10-leaving-things-out']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd4Breakpoints);
  ['col-12 col-md-6 col-lg-4', 'col-sm-6', 'col-md', 'mobile-first']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('wd4-breakpoints gives all four breakpoint numbers and where they came from', () => {
  const prose = proseOf(pageOf(wd4Breakpoints, 'p3-the-four'));
  ['576', '768', '992', '1200'].forEach((n) => assert.ok(prose.includes(n), `the ${n} breakpoint is never named`));
  ['sm', 'md', 'lg', 'xl'].forEach((i) => assert.ok(
    new RegExp(`\`${i}\``).test(prose), `the ${i} infix is never named`,
  ));
  assert.match(prose, /no `xs` infix|There is no `xs`/, 'the page never explains why there is no xs');
  assert.match(prose, /Module 3 Section 4/, 'nothing says 992 and 1200 were already met as media queries');
});

test('the min-width rule is stated once and not re-taught', () => {
  // Module 3 Section 4 taught min-width ladders and graded two conditions. This
  // section restates the rule in a sentence and spends its pages on the infix.
  const prose = proseOf(pageOf(wd4Breakpoints, 'p6-min-width'));
  assert.match(prose, /min-width/, 'the page never states the rule the whole section rests on');
  assert.match(prose, /767/, 'the page never gives the width "below md" actually means');
  assert.match(prose, /Module 3 Section 4/, 'the page never points back at what taught the ladder');
  // ...and nowhere in the module is a media query written out as student code.
  authoredHtml(wd4Breakpoints).forEach(([where, html]) => assert.doesNotMatch(
    html, /@media/, `${where} writes a media query, which Module 3 Section 4 already graded`,
  ));
});

test('the width switcher is called essential here, and still presentation only', () => {
  // The preview pane is below every breakpoint this section teaches, so a
  // correct answer and an empty one look identical in it. That has to be said
  // outright, in this section, before the first task.
  const tip = pageOf(wd4Breakpoints, 'p1-the-infix').blocks
    .find((b) => b.type === 'tip' && /width switcher/i.test(b.md ?? ''));
  assert.ok(tip, 'the section that most needs the switcher never mentions it');
  assert.match(tip.md, /470/, 'the tip never says how narrow the preview pane is');
  assert.match(tip.md, /below `md`|below every breakpoint/, 'the tip never says the pane is below the breakpoints');
  assert.match(tip.md, /never change a verdict|cannot change a verdict/,
    'the tip never says the switcher cannot move a verdict');
  const taughtAt = wd4Breakpoints.pages.findIndex((p) => p.id === 'p1-the-infix');
  const firstTask = wd4Breakpoints.pages.findIndex((p) => p.type === 'task');
  assert.ok(taughtAt < firstTask, 'the switcher is pointed out after the first task needs it');
});

test('every ladder task grades the narrow rung as stacked and the wide one as a row', () => {
  // The honest pair. A width alone can be reached by a hard-coded number; "the
  // cards are stacked at 375 and side by side at 992" is the layout itself, and
  // it is what the infix is for.
  ['p2-md-task', 'p4-ladder-task', 'p9-sidebar-task'].forEach((id) => {
    const checks = pageOf(wd4Breakpoints, id).checks;
    assert.ok(
      checks.some((c) => c.rel === 'stacked' && c.at === 375),
      `${id} never checks that the narrow layout is stacked`,
    );
    assert.ok(
      checks.some((c) => c.rel === 'sameRow' && c.at === 992),
      `${id} never checks that the wide layout is a row`,
    );
    assert.ok(
      checks.some((c) => c.type === 'dom' && /col-(md|lg)-/.test(c.selector ?? '')),
      `${id} never checks for a breakpoint class, so a hand-written media query would pass`,
    );
  });
});

test('every ladder task refuses a class with no infix in it', () => {
  // The single most common mistake: `col-6` where `col-md-6` was meant, which
  // is a half on a phone too. The 375 width check catches it and a dom guard
  // names it.
  ['p2-md-task', 'p4-ladder-task'].forEach((id) => {
    const checks = pageOf(wd4Breakpoints, id).checks;
    const narrow = checks.find((c) => c.box === 'width' && c.at === 375);
    assert.ok(narrow && narrow.min >= 300, `${id} does not require full width at 375`);
    assert.ok(
      checks.some((c) => c.type === 'dom' && c.count === 0 && /\.col(-\d|\b)/.test(c.selector ?? '')),
      `${id} has no guard against an unqualified column class`,
    );
  });
});

test('the boundary task is the only one graded at 767 and 768, and says why', () => {
  // The documented exception in WIDTH_EXCEPTIONS above. Its prompt has to carry
  // the reason, because a student who sees two unfamiliar widths will otherwise
  // assume the module changed its mind.
  const page = pageOf(wd4Breakpoints, 'p7-boundary-task');
  const widths = new Set(page.checks.filter((c) => c.at != null).map((c) => c.at));
  assert.deepEqual([...widths].sort((a, b) => a - b), [767, 768]);
  assert.match(page.prompt, /767/, 'the prompt never names the narrow grading width');
  assert.match(page.prompt, /768/, 'the prompt never names the wide grading width');
  assert.match(page.prompt, /indistinguishable|neither applies/,
    'the prompt never says why 375 and 992 cannot grade this');
  // ...and no other task in the module borrows those widths.
  written.flatMap((s) => s.pages).filter((p) => p.id !== 'p7-boundary-task').forEach((p) => {
    (p.checks || []).forEach((c) => assert.ok(
      c.at == null || GRADING_WIDTHS.includes(c.at),
      `${p.id} also grades at ${c.at}, and the boundary widths are one task's exception`,
    ));
  });
});

test('the boundary task cannot be passed by deleting the wide rung', () => {
  // Taking `col-sm-6` off entirely makes the 767 measurement correct and leaves
  // a page that never goes two across. The 768 check is what refuses it, and it
  // is the reason the task needs both widths rather than just the narrow one.
  const checks = pageOf(wd4Breakpoints, 'p7-boundary-task').checks;
  const wide = checks.find((c) => c.at === 768 && c.box === 'width');
  assert.ok(wide && wide.approx === 360, 'nothing pins the half-row width at 768');
  assert.match(wide.message, /gone altogether/, 'the 768 message never names the deletion route');
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '.film.col-sm-6' && c.count === 0),
    'nothing catches col-sm-6 being left on beside the fix',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '.film.col-md-6' && c.count === 2),
    'nothing requires the corrected infix',
  );
  // The starter really is broken in the documented way.
  assert.match(pageOf(wd4Breakpoints, 'p7-boundary-task').starter.html, /col-sm-6/,
    'the starter does not contain the sm/md mix-up');
});

test('the sm-against-md band is given as a table of measurements', () => {
  // It is the only way to make "these look identical at the two sizes you
  // check" land. Both ends of the band and the width in the middle.
  const prose = proseOf(pageOf(wd4Breakpoints, 'p6-min-width'));
  ['270', '540', '360'].forEach((n) => assert.ok(
    prose.includes(n), `the sm/md comparison never gives the ${n} measurement`,
  ));
  assert.match(prose, /576 and 767/, 'the page never names the band the bug lives in');
  const warning = pageOf(wd4Breakpoints, 'p6-min-width').blocks
    .find((b) => b.type === 'warning' && /up to this width/.test(b.md ?? ''));
  assert.ok(warning, 'nothing says there is no max-width infix');
  assert.match(warning.md, /col-6 col-md-12/, 'the warning never shows how to invert a ladder');
});

test('the pairing rule is stated per breakpoint, not once', () => {
  // Section 2's "add up to twelve" applies at EVERY rung, and a pair that is
  // wrong at one rung is a layout that is correct at the other two.
  const prose = proseOf(pageOf(wd4Breakpoints, 'p8-pairing'));
  assert.match(prose, /come to twelve/, 'the page never restates the twelve rule');
  assert.match(prose, /fourteen/, 'the page never shows what a wrong pair does');
  assert.ok(
    pageOf(wd4Breakpoints, 'p9-sidebar-task').checks
      .some((c) => c.selector === '#extras' && c.approx === 240 && /twelve/.test(c.message)),
    'the sidebar task never explains the pairing in a message',
  );
});

test('leaving out col-12 is taught as a nuance and deliberately not graded', () => {
  // Measured identical at 375, 767, 768 and 992, because Bootstrap's `.row > *`
  // already sets width: 100%. There is no measurement that could tell them
  // apart, so the task checks require col-12 as a dom fact and the prose
  // explains that the reason is the reader rather than the browser.
  const prose = proseOf(pageOf(wd4Breakpoints, 'p10-leaving-things-out'));
  assert.match(prose, /identical at every one|identical at every width/,
    'the page never says the two render the same');
  assert.match(prose, /width: 100%/, 'the page never gives the reason they render the same');
  assert.match(prose, /Write it anyway/, 'the page never says what to do about it');
  ['p4-ladder-task', 'p9-sidebar-task'].forEach((id) => assert.ok(
    pageOf(wd4Breakpoints, id).checks.some((c) => c.type === 'dom' && /col-12/.test(c.selector ?? '')),
    `${id} does not require col-12 as a dom fact, which is the only way it can be required`,
  ));
});

test('wd4-breakpoints hands off to Sections 4 and 5 by name', () => {
  // What the grid cannot do: anything inside a column, and not existing at all.
  const prose = proseOf(pageOf(wd4Breakpoints, 'p10-leaving-things-out'));
  assert.match(prose, /Section 4/, 'the closing page never points at the flex utilities');
  assert.match(prose, /Section 5/, 'the closing page never points at the visibility utilities');
  assert.match(prose, /flexbox/, 'the closing page never says what kind of question Section 4 answers');
});

// --- Section 4: wd4-flex-utils ----------------------------------------------

test('wd4-flex-utils is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd4FlexUtils from '\.\/wd4-flex-utils'/);
  assert.match(
    indexSource,
    /id: 'wd4-flex-utils', title: 'Grid Plus Flex Utilities', duration: '30 min', section: wd4FlexUtils/,
  );
});

test('wd4-flex-utils covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 4 Section 4: d-flex over Module 2's display: flex,
  // justify-content-* / align-items- * / order-*, and flex-md-row and friends.
  const ids = wd4FlexUtils.pages.map((p) => p.id);
  ['p1-d-flex', 'p2-alignment', 'p4-direction-per-breakpoint', 'p7-order', 'p9-grid-plus-flex']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd4FlexUtils);
  ['d-flex', 'justify-content-between', 'align-items-center', 'flex-md-row', 'order-first', 'gap-3']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('wd4-flex-utils is a vocabulary, not a flexbox lesson', () => {
  // Module 2 Section 5 taught flexbox from zero and graded six of its
  // properties. The line here: each class is given as the declaration it sets,
  // in a table, with no page explaining what the declaration does.
  const prose = allProse(wd4FlexUtils);
  assert.match(prose, /Module 2 Section 5/, 'nothing points back at what taught flexbox');
  // Each utility family is presented as a class-to-declaration mapping.
  [['d-flex', 'display: flex'], ['flex-column', 'flex-direction: column'],
    ['justify-content-between', 'space-between'], ['order-first', 'order: -1']]
    .forEach(([klass, decl]) => assert.ok(
      prose.includes(klass) && prose.includes(decl),
      `${klass} is taught without saying it is ${decl}`,
    ));
});

test('the row-against-flex-row collision is called out', () => {
  // They are one letter apart in the student's head and unrelated in fact, and
  // the failure mode is a mysterious 12-pixel overhang. Verified in the
  // browser: a `row` in place of a `d-flex` does NOT put two children on one
  // line, because `.row > *` sets width: 100% and they wrap.
  const prose = proseOf(pageOf(wd4FlexUtils, 'p1-d-flex'));
  assert.match(prose, /`flex-row` is a[\s\S]{0,3}direction utility and `row` is a grid class/,
    'the two are never distinguished');
  assert.match(prose, /negative margin/, 'the page never says what a row has that flex-row does not');
  assert.ok(
    wd4FlexUtils.pages.filter((p) => p.type === 'quiz')
      .flatMap((p) => p.questions).some((q) => /flex-row/.test(q.q)),
    'the collision is never examined',
  );
});

test('d-flex is never checked as a style, and always proved by geometry', () => {
  // The standing rule, and it bites hardest in this section: `d-flex` is the
  // one class here whose property cannot be read back. Every task that asks for
  // it proves it with a rel check instead.
  tasksOf(wd4FlexUtils).forEach((page) => {
    const asksForFlex = /d-flex/.test(page.solution.html ?? '');
    if (!asksForFlex) return;
    assert.ok(
      page.checks.some((c) => c.type === 'layout' && c.rel),
      `${page.id} asks for d-flex and never measures whether the children ended up on one line`,
    );
    assert.ok(
      page.checks.some((c) => c.type === 'dom' && /d-flex/.test(c.selector ?? '')),
      `${page.id} asks for d-flex and never checks the class name`,
    );
  });
});

test('the alignment properties ARE checked as computed values, which is legitimate', () => {
  // justify-content, align-items, flex-direction and order all report the
  // authored value back from the real element — verified in the browser. They
  // are not display, and the blanket "no style checks" reading of the rule
  // would leave this section with nothing to grade but geometry that cannot
  // tell centre from space-between.
  const checks = pageOf(wd4FlexUtils, 'p3-masthead-task').checks;
  assert.ok(
    checks.some((c) => c.type === 'style' && c.prop === 'justify-content' && c.value === 'space-between'),
    'nothing checks the computed justify-content, so centred would pass',
  );
  assert.ok(
    checks.some((c) => c.type === 'style' && c.prop === 'align-items' && c.value === 'center'),
    'nothing checks the computed align-items, so the most-forgotten class would pass',
  );
});

test('every direction task grades the narrow width as stacked and the wide one as a row', () => {
  const checks = pageOf(wd4FlexUtils, 'p6-direction-task').checks;
  assert.ok(checks.some((c) => c.rel === 'stacked' && c.at === 375), 'nothing checks the phone column');
  assert.ok(checks.some((c) => c.rel === 'sameRow' && c.at === 992), 'nothing checks the laptop row');
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '#panels.flex-md-row' && c.count === 1),
    'nothing requires the infixed direction class',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.count === 0 && /flex-row|flex-md-column/.test(c.selector ?? '')),
    'nothing catches the ladder being written upside down',
  );
});

test('the gap is graded on both axes, because gap-3 sets the shorthand', () => {
  // Measured: row-gap and column-gap are both 16 at both widths. Checking one
  // axis only would accept a gx- or gy- style half-answer.
  const checks = pageOf(wd4FlexUtils, 'p6-direction-task').checks;
  assert.ok(
    checks.some((c) => c.prop === 'row-gap' && c.approx === 16 && c.at === 375),
    'nothing checks the gap between the stacked panels',
  );
  assert.ok(
    checks.some((c) => c.prop === 'column-gap' && c.approx === 16 && c.at === 992),
    'nothing checks the gap between the side-by-side panels',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && /gap-3/.test(c.selector ?? '')),
    'nothing requires the gap class, so a margin on the panels would pass',
  );
});

test('order admits that its layout cannot be measured, in the page AND the prompt', () => {
  // A layout check measures a box and compares vertical overlap, and swapping
  // two columns changes neither — so there is no measurement that can see the
  // result. The task grades the computed order and the class names, and both
  // say so rather than implying the grader looked at the picture.
  const warning = pageOf(wd4FlexUtils, 'p7-order').blocks
    .find((b) => b.type === 'warning' && /cannot see which column/.test(b.md ?? ''));
  assert.ok(warning, 'nothing admits the grading limitation');
  assert.match(warning.md, /keyboard|screen reader/, 'the accessibility half of the warning is missing');
  assert.match(
    pageOf(wd4FlexUtils, 'p8-order-task').prompt, /swapping two columns changes no box/,
    'the prompt never admits what its checks prove',
  );
});

test('the order task pins both ends of the ladder exactly', () => {
  // Measured: order-first is -1 at every width and order-md-last is 6 from 768
  // up, so the pair is -1 at 375 and 6 at 992 and a tolerance of 0 is safe. A
  // default tolerance of 1 would let the unstyled 0 pass the -1 check.
  const checks = pageOf(wd4FlexUtils, 'p8-order-task').checks;
  const narrow = checks.find((c) => c.selector === '#poster' && c.at === 375 && c.prop === 'order');
  const wide = checks.find((c) => c.selector === '#poster' && c.at === 992 && c.prop === 'order');
  assert.ok(narrow && narrow.approx === -1 && narrow.tolerance === 0,
    'the 375 order check does not pin -1 exactly, so an unstyled 0 would pass it');
  assert.ok(wide && wide.approx === 6 && wide.tolerance === 0,
    'the 992 order check does not pin 6 exactly');
  assert.ok(
    checks.some((c) => c.selector === '.row > section:first-child#poster' && c.count === 0),
    'nothing stops the markup being reordered instead, which is the thing order exists to avoid',
  );
  assert.ok(
    checks.some((c) => c.selector === '#story' && c.prop === 'order' && c.approx === 0),
    'nothing stops both columns being given an order',
  );
});

test('the closing pattern puts the grid outside and the flex inside', () => {
  // The division worth taking away: breakpoints belong to the grid, and the
  // inside of a cell usually works at any width. Measured on the cards: one
  // line at 375 and at 992 with no infix anywhere inside the card.
  const prose = proseOf(pageOf(wd4FlexUtils, 'p9-grid-plus-flex'));
  assert.match(prose, /breakpoints[\s\S]{0,3}usually belong to the grid/, 'the division is never stated');
  assert.match(prose, /mt-auto/, 'the push-to-the-bottom pattern is never shown');
  const checks = pageOf(wd4FlexUtils, 'p10-cards-task').checks;
  assert.ok(
    checks.some((c) => c.selector === '.card' && c.box === 'width' && c.approx === 320),
    'the cards task never pins the grid half it is not supposed to change',
  );
  assert.ok(
    checks.some((c) => c.type === 'style' && c.every && c.prop === 'justify-content'),
    'the cards task grades one card rather than all three',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.count === 0 && /\.card\.d-flex/.test(c.selector ?? '')),
    'nothing catches the flex classes landing on the column instead of the head',
  );
});

// --- Section 5: wd4-visibility ----------------------------------------------

test('wd4-visibility is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd4Visibility from '\.\/wd4-visibility'/);
  assert.match(
    indexSource,
    /id: 'wd4-visibility', title: 'Responsive Visibility Utilities', duration: '25 min', section: wd4Visibility/,
  );
});

test('wd4-visibility covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 4 Section 5: d-none and d-md-block and the pairs that
  // actually work, the mobile-nav-versus-desktop-nav pattern, and the honest
  // caveat that hiding content is not responsive design.
  const ids = wd4Visibility.pages.map((p) => p.id);
  ['p1-d-none', 'p3-the-pairs', 'p6-invisible', 'p7-the-caveat', 'p9-reflow-instead']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd4Visibility);
  ['d-none d-md-block', 'd-md-none', 'invisible', 'd-md-flex']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('every visibility check is geometry, never a style check on display', () => {
  // Decision 6 in CLAUDEwd3-5.md, with no exemption. A hidden element's
  // getBoundingClientRect is 0 by 0, which says it exactly; the probe element
  // blockifies display, so a style check could not.
  wd4Visibility.pages.forEach((page) => {
    (page.checks || []).forEach((c, i) => {
      assert.ok(
        !(c.type === 'style' && /^(display|visibility)$/.test(c.prop ?? '')),
        `${page.id} check #${i + 1} reads ${c.prop} as a computed value, which the probe element cannot resolve honestly`,
      );
    });
  });
  // ...and every task that hides something measures a zero box AND a real one.
  tasksOf(wd4Visibility).forEach((page) => {
    const boxes = page.checks.filter((c) => c.type === 'layout' && c.box);
    assert.ok(boxes.length, `${page.id} measures no box at all`);
    const widths = new Set(boxes.map((c) => c.at));
    assert.ok(
      widths.size >= 2,
      `${page.id} measures the box at one width only, so "hidden everywhere" or "shown everywhere" would pass`,
    );
  });
});

test('every visibility task also checks the class names', () => {
  // Geometry alone accepts a hand-written `display: none`, which has a zero box
  // and is not the lesson. Verified against a real variant: the media-query
  // version fails only on these checks.
  tasksOf(wd4Visibility).forEach((page) => {
    assert.ok(
      page.checks.some((c) => c.type === 'dom' && /d-(none|md-none|md-block|lg-block)/.test(c.selector ?? '')),
      `${page.id} never checks a visibility class, so hand-written CSS would pass it`,
    );
  });
});

test('the invisible class is named as a wrong route wherever it would be one', () => {
  // Measured: `.invisible` keeps its box — 351 by 26 pixels, identical to the
  // visible version — so the max: 0 checks already refuse it. The dom guard is
  // what explains why, which is the part a student needs.
  ['p2-hide-task', 'p4-nav-task', 'p10-reflow-task'].forEach((id) => {
    const guard = pageOf(wd4Visibility, id).checks
      .find((c) => c.type === 'dom' && /invisible/.test(c.selector ?? '') && c.count === 0);
    assert.ok(guard, `${id} never names invisible as the wrong answer`);
    assert.match(guard.message, /box/, `${id}'s invisible guard never says what visibility: hidden leaves behind`);
  });
  const prose = proseOf(pageOf(wd4Visibility, 'p6-invisible'));
  assert.match(prose, /351 by 26|351 by 26 pixels/, 'the measured difference is never given');
  assert.match(prose, /no infixes|has no infixes/, 'the page never says invisible takes no breakpoint');
});

test('the d-md-block-without-d-none bug is taught, then graded as a fix', () => {
  // The exact bug CLAUDEwd3-5.md names for the Module Challenge, taught here
  // first. Measured: visible at 375 AND at 992, which is why the symptom is
  // "both navs are showing" rather than anything that looks like hiding.
  const prose = proseOf(pageOf(wd4Visibility, 'p1-d-none'));
  assert.match(prose, /visible at EVERY width|visible at every width/,
    'page 1 never says what d-md-block does on its own');
  const page = pageOf(wd4Visibility, 'p8-fix-the-pair-task');
  assert.match(page.starter.html, /class="d-md-block"/, 'the fix-the-bug starter does not contain the documented bug');
  // `d-md-none` contains `d-none` as a substring, so the word boundary matters.
  assert.doesNotMatch(page.starter.html, /class="[^"]*d-none/, 'the starter already has the missing class');
  assert.match(page.solution.html, /d-none d-md-block/, 'the solution is not the paired spelling');
  assert.ok(
    page.checks.some((c) => c.type === 'dom' && /d-md-block/.test(c.selector ?? '') && c.count === 1),
    'nothing stops the student deleting the d-md-block instead of pairing it',
  );
});

test('the nav swap grades exactly one nav visible at each width', () => {
  // Four checks, two per nav, because either one alone is satisfied by a wrong
  // answer: "the full nav is hidden on a phone" is true of a nav hidden
  // everywhere.
  const checks = pageOf(wd4Visibility, 'p4-nav-task').checks;
  [['#mobile-nav', 375, 'min'], ['#mobile-nav', 992, 'max'],
    ['#desktop-nav', 375, 'max'], ['#desktop-nav', 992, 'min']]
    .forEach(([selector, at, mode]) => assert.ok(
      checks.some((c) => c.selector === selector && c.at === at && c[mode] != null),
      `nothing checks that ${selector} is ${mode === 'max' ? 'hidden' : 'shown'} at ${at}`,
    ));
  assert.ok(
    checks.some((c) => c.count === 0 && /#mobile-nav\.d-none|#desktop-nav\.d-md-none/.test(c.selector ?? '')),
    'nothing catches the two navs being given each other\'s classes',
  );
});

test('the caveat page states all of what the pattern costs', () => {
  // An explicit syllabus bullet, and the section would be advertising without
  // it. Four costs, the rule of thumb, and the forward pointer.
  const prose = proseOf(pageOf(wd4Visibility, 'p7-the-caveat'));
  assert.match(prose, /in the page twice/, 'the duplication cost is never named');
  assert.match(prose, /two things to keep in sync|keep in sync/, 'the maintenance cost is never named');
  assert.match(prose, /screen reader/, 'the screen-reader question is never raised');
  assert.match(prose, /painting instruction/, 'the page never says display: none still downloads the content');
  const warning = pageOf(wd4Visibility, 'p7-the-caveat').blocks
    .find((b) => b.type === 'warning' && /decoration/.test(b.md ?? ''));
  assert.ok(warning, 'nothing gives the hide-decoration-never-content rule');
  assert.match(warning.md, /Module 5 Section 6/, 'the warning never points forward to the accessibility section');
});

test('reflowing is given as the default and hiding as the exception', () => {
  // The constructive half. Measured both ways: the hidden sidebar is 0 wide at
  // 375 and 240 at 992; the reflowed one is 375 and 240 — identical on the
  // laptop and content on the phone.
  const prose = proseOf(pageOf(wd4Visibility, 'p9-reflow-instead'));
  assert.match(prose, /col-12 col-lg-3/, 'the reflow alternative is never shown');
  assert.match(prose, /Reflowing is the|reflowing is the/, 'the page never states which is the default');
  assert.match(prose, /would I delete this/, 'the page never gives the question to ask before hiding');
  ['Module 3 Section 1', 'Module 3 Section 5'].forEach((ref) => assert.ok(
    prose.includes(ref), `the page never points at ${ref} for the tools it is recommending`,
  ));
});

test('the reflow task is a deletion, and refuses the half-done version', () => {
  // Taking only the d-none off leaves a d-lg-block that says nothing useful,
  // and it is the thing a student will do. Verified against a real variant:
  // every geometry check passes and the dom guard is what refuses it.
  const page = pageOf(wd4Visibility, 'p10-reflow-task');
  assert.match(page.starter.html, /d-none d-lg-block/, 'the starter is not hiding anything');
  assert.doesNotMatch(page.solution.html, /d-none|d-lg-block/, 'the solution still hides or reveals something');
  assert.ok(
    page.checks.some((c) => c.selector === '.d-none' && c.count === 0),
    'nothing requires the hiding to be gone',
  );
  assert.ok(
    page.checks.some((c) => c.count === 0 && /d-lg-block/.test(c.selector ?? '')),
    'nothing catches the leftover d-lg-block',
  );
  ['col-12', 'col-lg-3'].forEach((klass) => assert.ok(
    page.checks.some((c) => c.type === 'dom' && c.selector === `#extras.${klass}` && c.count === 1),
    `nothing pins the ${klass} that does the actual work`,
  ));
  assert.match(page.prompt, /deletion rather than an addition/, 'the prompt never says this is a deletion');
});

// --- Section 6: wd4-spacing -------------------------------------------------

test('wd4-spacing is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd4Spacing from '\.\/wd4-spacing'/);
  assert.match(
    indexSource,
    /id: 'wd4-spacing', title: 'Spacing and Sizing Utilities', duration: '25 min', section: wd4Spacing/,
  );
});

test('wd4-spacing covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 4 Section 6: the m/p scale with its pixel values,
  // responsive variants, the g/gx/gy gutters, and w-/h- sizing.
  const ids = wd4Spacing.pages.map((p) => p.id);
  ['p1-the-scale', 'p3-responsive-spacing', 'p4-logical-sides', 'p7-gutters', 'p9-sizing']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd4Spacing);
  ['mt-md-4', 'gx-', 'gy-', 'w-25', 'h-100', 'mx-auto']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('the spacer scale is given with its pixel values', () => {
  // The whole of what makes it learnable, and every number measured. A table of
  // rem values alone would leave the student converting in their head.
  const prose = proseOf(pageOf(wd4Spacing, 'p1-the-scale'));
  ['0.25rem', '0.5rem', '1rem', '1.5rem', '3rem'].forEach((v) => assert.ok(
    prose.includes(v), `the scale page never gives ${v}`,
  ));
  ['4', '8', '16', '24', '48'].forEach((px) => assert.ok(
    prose.includes(`**${px}**`), `the scale page never gives ${px} pixels`,
  ));
  // ...and the grammar that builds a class name out of it.
  ['`t`', '`b`', '`s`', '`e`', '`x`', '`y`'].forEach((letter) => assert.ok(
    prose.includes(letter), `the side letter ${letter} is never given`,
  ));
  assert.match(prose, /Module 2 Section 4/, 'nothing points back at what taught margin and padding');
});

test('the ms-against-ml trap is warned about, since nothing can catch it', () => {
  // `ml-3` is not a class in Bootstrap 5: it matches nothing and fails in
  // silence, which makes it the single most common thing to copy off the
  // internet and have do nothing. No check can refuse a class that is simply
  // absent, so the warning is the whole of the defence.
  const warning = pageOf(wd4Spacing, 'p1-the-scale').blocks
    .find((b) => b.type === 'warning' && /ms-/.test(b.md ?? ''));
  assert.ok(warning, 'nothing warns about the Bootstrap 4 margin spelling');
  assert.match(warning.md, /not a class/, 'the warning never says ml- matches nothing');
  assert.match(warning.md, /silen/, 'the warning never says the failure is silent');
  assert.match(
    allProse(wd4Spacing), /right-to-left|Arabic|Hebrew/,
    'nothing says why the logical sides exist at all',
  );
});

test('every spacing task measures the declaration AND something that moved', () => {
  // `style` with `approx` at a named width is how a spacer is graded — it is a
  // computed length and reports back exactly. But a class that was typed and
  // did nothing would pass that alone, so every task pairs it with geometry.
  ['p2-spacing-task', 'p6-responsive-task', 'p8-gutter-task'].forEach((id) => {
    const checks = pageOf(wd4Spacing, id).checks;
    assert.ok(
      checks.some((c) => c.type === 'style' && /^(margin|padding)/.test(c.prop ?? '') && c.approx != null && c.at != null),
      `${id} never measures a spacing value at a named width`,
    );
    assert.ok(
      checks.some((c) => c.type === 'layout' && c.box),
      `${id} never measures anything that the spacing moved`,
    );
  });
});

test('the responsive-spacing task separates the ladder from both flat answers', () => {
  // Measured: the panel is 87 tall at 375 and 126 at 992 with the ladder; a flat
  // mt-3 is 94 at 992 and a flat mt-5 is 119.5 at 375. The two height windows
  // are what refuse those without needing a third grading width.
  const checks = pageOf(wd4Spacing, 'p6-responsive-task').checks;
  const narrow = checks.find((c) => c.box === 'height' && c.at === 375);
  const wide = checks.find((c) => c.box === 'height' && c.at === 992);
  assert.ok(narrow && narrow.max <= 105, `a 375 ceiling of ${narrow?.max} would accept a flat mt-5`);
  assert.ok(wide && wide.min >= 100, `a 992 floor of ${wide?.min} would accept a flat mt-3`);
  assert.ok(
    checks.some((c) => c.prop === 'margin-top' && c.approx === 16 && c.at === 375),
    'nothing pins the phone value',
  );
  assert.ok(
    checks.some((c) => c.prop === 'margin-top' && c.approx === 48 && c.at === 992),
    'nothing pins the laptop value',
  );
  assert.ok(
    checks.some((c) => c.count === 0 && /mt-5|mt-md-3/.test(c.selector ?? '')),
    'nothing names the near-miss classes',
  );
});

test('the gutter page gives the two defaults that explain everything else', () => {
  // The horizontal gutter is ALREADY 24, so g-4 changes nothing horizontally;
  // the vertical one is ZERO, which is why a wrapped row has its lines touching.
  // Both measured, and neither is guessable from the class name.
  const prose = proseOf(pageOf(wd4Spacing, 'p7-gutters'));
  assert.match(prose, /default horizontal gutter is already 24/, 'the horizontal default is never given');
  assert.match(prose, /default vertical gutter is zero/, 'the vertical default is never given');
  assert.match(prose, /312/, 'the g-0 measurement is never given');
  assert.match(prose, /Section 2 page 6/, 'nothing connects the gutter back to where it was taken apart');
});

test('g-5 is warned about rather than graded, with the measurement', () => {
  // It sets the horizontal gutter to 48, so the row pulls back 24 each side
  // while its container pads 12 — a row 1008 wide inside a 992 page. No task
  // asks for it and the largest gutter graded is g-4.
  const warning = pageOf(wd4Spacing, 'p7-gutters').blocks
    .find((b) => b.type === 'warning' && /g-5/.test(b.md ?? ''));
  assert.ok(warning, 'nothing warns that g-5 overflows its container');
  assert.match(warning.md, /1008/, 'the warning never gives the measured overflow');
  tasksOf(wd4Spacing).forEach((page) => assert.doesNotMatch(
    page.solution.html, /\bg-5\b/, `${page.id} asks for g-5, which overflows an ordinary container`,
  ));
  assert.ok(
    pageOf(wd4Spacing, 'p8-gutter-task').checks.some((c) => c.count === 0 && /g-5/.test(c.selector ?? '')),
    'the gutter task does not refuse g-5',
  );
});

test('the gutter task grades both axes and the column width', () => {
  // Three separate facts, and each one alone is satisfied by a wrong answer:
  // gy-4 gives the vertical gutter and leaves the columns touching sideways,
  // and a margin on the cards gives a similar picture with space outside the
  // first and last.
  const checks = pageOf(wd4Spacing, 'p8-gutter-task').checks;
  assert.ok(
    checks.some((c) => c.selector === '.film' && c.prop === 'padding-left' && c.approx === 12),
    'nothing grades the horizontal gutter',
  );
  assert.ok(
    checks.some((c) => c.selector === '.film' && c.prop === 'margin-top' && c.approx === 24),
    'nothing grades the vertical gutter',
  );
  assert.ok(
    checks.some((c) => c.selector === '#films' && c.prop === 'margin-top' && c.approx === -24),
    'nothing grades the negative margin that cancels it',
  );
  const width = checks.find((c) => c.box === 'width' && c.at === 992);
  assert.ok(width && width.approx === 320 && width.tolerance < 4,
    'the 320 column width is not pinned tightly enough to refuse the 312 that g-0 gives');
  assert.match(pageOf(wd4Spacing, 'p8-gutter-task').starter.html, /row g-0/,
    'the starter does not have its gutters turned off');
});

test('the sizing classes are distinguished from the spacing scale and the grid', () => {
  // The numbers look alike and mean different things: w-50 is half and p-5 is
  // 48 pixels. And w- takes no infix, which is worth knowing before spending
  // ten minutes looking for w-md-50.
  const prose = proseOf(pageOf(wd4Spacing, 'p9-sizing'));
  assert.match(prose, /percentages, not steps|percentage/, 'the page never says these are percentages');
  assert.match(prose, /no infixes|w-md-50/, 'the page never says the sizing classes take no breakpoint');
  assert.match(prose, /column class/, 'the page never draws the line against the grid');
  ['234', '468', '702', '936'].forEach((n) => assert.ok(
    prose.includes(n), `the sizing page never gives the ${n} measurement`,
  ));
});

test('the centring task measures the auto margin itself', () => {
  // Unusual and worth using: an auto margin resolves to a real number once the
  // browser has worked it out — measured at 234 each side of a 468px box in a
  // 936px container — so "is this centred" is a measurement rather than an
  // inference from the class name.
  const checks = pageOf(wd4Spacing, 'p10-sizing-task').checks;
  ['margin-left', 'margin-right'].forEach((prop) => assert.ok(
    checks.some((c) => c.type === 'style' && c.prop === prop && c.approx === 234 && c.at === 992),
    `nothing measures the resolved ${prop}, so one-sided centring would pass`,
  ));
  const narrow = checks.find((c) => c.box === 'width' && c.at === 375);
  assert.ok(narrow && narrow.approx === 175.5, 'nothing measures the narrow half, which is what refuses a pixel width');
  assert.ok(
    checks.some((c) => c.count === 0 && /col-6/.test(c.selector ?? '')),
    'nothing catches a column class being used in place of a sizing class',
  );
});

test('the section says when to stop using utilities', () => {
  // The counterweight to a section that is entirely utilities, and it is the
  // same argument Section 1 page 9 made about the framework as a whole.
  const prose = proseOf(pageOf(wd4Spacing, 'p11-when-not-to'));
  assert.match(prose, /wants a name/, 'nothing says when a class list should become a rule');
  assert.match(prose, /padding on the parent/, 'the padding-over-margin habit is never given');
});

test('wd4-spacing closes the module and points at what comes next', () => {
  // The last content page of the last section is the only place that can.
  const prose = proseOf(pageOf(wd4Spacing, 'p11-when-not-to'));
  assert.match(prose, /That is Module 4/, 'the closing page never says the module is over');
  assert.match(prose, /Module Challenge/, 'the closing page never says what comes next');
  assert.match(prose, /Mini Project/, 'the closing page never mentions the project');
  assert.match(prose, /Module 5/, 'the closing page never points at the next module');
  // All six sections are named in the summary, so a reshuffle cannot drop one.
  ['Loading a framework', 'Rows and twelve columns', 'Column sizing per breakpoint',
    'Flex utilities', 'Visibility utilities', 'Spacing and sizing']
    .forEach((title) => assert.ok(prose.includes(title), `the summary never names "${title}"`));
});

// --- The module is complete ------------------------------------------------

test('all six sections are written, and SECTIONS has no nulls left', () => {
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.ok(list.includes('wd4-spacing'), 'SECTIONS could not be found in index.js');
  assert.doesNotMatch(list, /section: null/, 'a section is still unwritten');
  assert.equal(written.length, 6, 'the module should have six written sections');
});

test('no section uses a Bootstrap class a LATER section teaches', () => {
  // The real prerequisite rule, and it is about what the code DOES rather than
  // what the prose says. A page may point forward — wd4-grid page 3 promises
  // that Section 3 will fix the phone problem, and wd4-flex-utils page 9 shows
  // the mt-auto card pattern as a named preview — but no example, starter or
  // solution may USE a class the student has not met.
  //
  // Read as: by the time you reach section N, everything on the left of its row
  // is still in the future.
  const FORWARD = {
    'wd4-setup': [
      /\brow\b/, /\bcol(-|")/, /\bd-flex\b/, /\bjustify-content-/, /\bflex-(row|column)\b/,
      /\bd-none\b/, /\b[mp][tbsexy]?-\d/, /\bg[xy]?-\d/, /\bw-\d/,
    ],
    'wd4-grid': [
      /\bcol-(sm|md|lg|xl|xxl)-/, /\bd-flex\b/, /\bjustify-content-/, /\bflex-(row|column)\b/,
      /\bd-none\b/, /\b[mp][tbsexy]?-\d/, /\bg[xy]?-\d/, /\bw-\d/,
    ],
    'wd4-breakpoints': [
      /\bd-flex\b/, /\bjustify-content-/, /\bflex-(row|column)\b/,
      /\bd-none\b/, /\b[mp][tbsexy]?-\d/, /\bg[xy]?-\d/, /\bw-\d/,
    ],
    // Section 4 may NAME h-100 and mt-auto in a tip — that is prose. What it may
    // not do is put a numbered spacer or a gutter into a runnable file.
    'wd4-flex-utils': [/\bd-none\b/, /\b[mp][tbsexy]?-\d/, /\bg[xy]?-\d/, /\bw-\d/],
    'wd4-visibility': [/\b[mp][tbsexy]?-\d/, /\bg[xy]?-\d/, /\bw-\d/],
    'wd4-spacing': [],
  };

  // THREE DOCUMENTED EXEMPTIONS, all in wd4-setup, and all the same idea: that
  // section's job is to show what a framework page looks like BEFORE any of it
  // has been taught. Page 1 opens with a page styled entirely by class names,
  // page 7 needs a visible box to show that a container is not a layout, and
  // page 9 puts a utility-class header beside the hand-written equivalent to
  // make the cost argument. Each of those captions says the classes are
  // explained later, and none of them is a task.
  const SHOWCASE = ['p1-what-a-framework', 'p7-what-a-container-is-not', 'p9-the-cost'];

  written.forEach((section) => {
    const banned = FORWARD[section.id];
    assert.ok(banned, `${section.id} has no forward-feature list, so nothing is checked`);
    authoredHtml(section)
      .filter(([where]) => !SHOWCASE.some((id) => where.startsWith(`${id} `)))
      .forEach(([where, html]) => {
      // Only the class attributes: the prose and the comments are allowed to
      // point forward, and page 1 of wd4-setup shows a Bootstrap page on
      // purpose before anything has been taught.
      const classes = [...html.matchAll(/class="([^"]*)"/g)].map((m) => m[1]).join(' ');
      banned.forEach((pattern) => assert.doesNotMatch(
        classes, pattern,
        `${where} uses ${pattern} , which a later section of this module teaches`,
      ));
    });
  });
});

// --- The module is not released yet -----------------------------------------

test('Module 4 is still unreleased, and no earlier module has been released', () => {
  // MODULE_4_RELEASED is the one line the release phase flips, and nothing in
  // the content phases may touch it — nor any earlier module's.
  const registry = readFileSync(fileURLToPath(new URL('../index.js', import.meta.url)), 'utf8');
  assert.match(registry, /MODULE_4_RELEASED\s*=\s*false/, 'Module 4 has been released early');
  assert.match(registry, /MODULE_3_RELEASED\s*=\s*false/, 'Module 3 has been released by a Module 4 change');
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/, 'Module 2 has been released by a Module 4 change');
});

test('the challenge and the project are registered outside SECTIONS', () => {
  // Whether they are written or not, neither may become a section: a section is
  // counted as a lesson everywhere in the app (sidebar, course progress,
  // `completedLessons`), and these two are an assignment and a project. Their
  // own content rules are tested in challenge.test.mjs and project.test.mjs.
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.doesNotMatch(list, /wd4Challenge|wd4Project/, 'the challenge or the project is in SECTIONS');
  assert.match(indexSource, /export const CHALLENGE = (wd4Challenge|null)/);
  assert.match(indexSource, /export const PROJECT = (wd4Project|null)/);
});

test('every written section is registered, and the unwritten ones still say so', () => {
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.equal([...list.matchAll(/id: 'wd4-/g)].length, 6, 'SECTIONS no longer lists six sections');
  written.forEach((s) => assert.match(
    list, new RegExp(`id: '${s.id}'[^\\n]*section: wd4`),
    `${s.id} is written but not wired into SECTIONS`,
  ));
  assert.equal(
    [...list.matchAll(/section: null/g)].length, 6 - written.length,
    'the number of unwritten sections does not match the number of section files',
  );
});
