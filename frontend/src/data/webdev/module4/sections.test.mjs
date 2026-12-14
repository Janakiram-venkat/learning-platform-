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

// index.js is read as text rather than imported: its own imports are
// extensionless (Vite resolves those, Node does not), and the registration is
// what needs checking anyway.
const indexSource = readFileSync(fileURLToPath(new URL('./index.js', import.meta.url)), 'utf8');

const FILE_KEYS = ['html', 'css', 'js'];

const written = [wd4Setup];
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
const WIDTH_EXCEPTIONS = {};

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

// --- The module is not released yet -----------------------------------------

test('Module 4 is still unreleased, and no earlier module has been released', () => {
  // MODULE_4_RELEASED is the one line the release phase flips, and nothing in
  // the content phases may touch it — nor any earlier module's.
  const registry = readFileSync(fileURLToPath(new URL('../index.js', import.meta.url)), 'utf8');
  assert.match(registry, /MODULE_4_RELEASED\s*=\s*false/, 'Module 4 has been released early');
  assert.match(registry, /MODULE_3_RELEASED\s*=\s*false/, 'Module 3 has been released by a Module 4 change');
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/, 'Module 2 has been released by a Module 4 change');
});

test('the challenge and the project are still unwritten', () => {
  // Deliberately out of scope for the section phases. A stub that became a
  // section would be counted as a lesson everywhere in the app.
  assert.match(indexSource, /export const CHALLENGE = null/);
  assert.match(indexSource, /export const PROJECT = null/);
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
