// Headless checks over the Module 3 lesson data.
//
//   node --test src/data/webdev/module3/sections.test.mjs
//
// What this CANNOT do: grade a task. Task checks read the DOM and computed
// styles inside the sandboxed frame, and there is no DOM in Node. "Starter
// fails, solution passes" is proved separately, by driving headless Chrome over
// CDP against `buildSrcDoc` — see the harness note in module1/sections.test.mjs
// and the authoring notes at the top of each section file, which record the
// measurements that came out of it.
//
// What it CAN do, and does: the structural rules, the registration, the two
// rules that are easy to break and invisible once broken (using an element the
// course has not taught, and markdown in a message), and the one rule specific
// to this module — NOT re-teaching Module 2.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import { DEFAULT_GRADING_WIDTH, WIDTH_SENSITIVE_CHECKS } from '../../../lib/webdev/sandbox.js';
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

const FILE_KEYS = ['html', 'css', 'js'];

const written = [wd3Audit, wd3Units, wd3Images, wd3Breakpoints, wd3FlexWrap, wd3Grid];
const pageOf = (section, id) => section.pages.find((p) => p.id === id);
const tasksOf = (section) => section.pages.filter((p) => p.type === 'task');
const proseOf = (page) => (page.blocks || []).filter((b) => b.md).map((b) => b.md).join('\n');
const allProse = (section) => section.pages.map(proseOf).join('\n');

/**
 * Every bit of CSS this section ships for a student to READ or START from:
 * example files, task starters, task solutions.
 *
 * @param {object} section
 * @returns {Array<[string, string]>} [where, css]
 */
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

/**
 * The HTML elements Module 1 actually taught, read off its own section files
 * rather than off any outline. Identical to the list module2/sections.test.mjs
 * enforces, because Module 2 introduced none of its own.
 */
const MODULE_1_TAGS = [
  'html', 'head', 'title', 'body', 'meta', 'link', 'style', 'script',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'strong', 'em', 'b', 'i', 'br', 'hr',
  'a', 'img', 'ul', 'ol', 'li', 'div',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'form', 'label', 'input', 'textarea', 'button',
];

/**
 * The allowlist for Module 3: Module 1's list plus the elements this module
 * introduces, and nothing else.
 *
 * Extended CUMULATIVELY and deliberately, per decision 4 in CLAUDEwd3-5.md. The
 * alternative — switching the guard off for this module because it now needs
 * more elements — would lose the thing it is for, which is catching an element
 * used before any page has taught it.
 *
 * `header`, `nav`, `main`, `section`, `footer` and `span` are taught in
 * wd3-audit pages 10 and 11 and graded on page 12. `picture` and `source` join
 * the list in wd3-images.
 */
const MODULE_3_TAGS = new Set([...MODULE_1_TAGS,
  'header', 'nav', 'main', 'section', 'footer', 'span',
  'picture', 'source',
]);

/** The elements this module introduces, with the page that teaches each. */
const INTRODUCED_BY = {
  header: 'p10-semantic',
  nav: 'p10-semantic',
  main: 'p10-semantic',
  section: 'p10-semantic',
  footer: 'p10-semantic',
  span: 'p11-span-and-div',
};

// --- Structure --------------------------------------------------------------

test('every written section passes the validator', () => {
  written.forEach((section) => {
    assert.deepEqual(checkSection(section), [], `${section.id} has validator problems`);
  });
});

test('every section is 10 to 15 pages long', () => {
  // The shape Module 2's sections settled on: enough room for explanation,
  // runnable examples, several tasks and two quizzes, and short enough to
  // finish in one sitting.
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
    // The check-in is in the middle, not two quizzes at the end.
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
  // A `not` check, or a pin that says "leave this alone", or a `count: 0`. Each
  // task in this module has at least one way to make the symptom go away
  // without meeting the idea — hiding the overflow, widening the box, stacking
  // the row, wrapping rather than replacing — and a positive check cannot catch
  // any of them.
  written.flatMap(tasksOf).forEach((p) => {
    const guards = p.checks.filter((c) => c.not != null || c.count === 0);
    assert.ok(guards.length, `${p.id} has no "not" or count:0 guard, so a shortcut would pass it`);
  });
});

test('the guard that explains the failure is never buried under a positive check', () => {
  // The rule Module 2 settled on: the check whose message describes what the
  // student is actually looking at goes first. A `style` or `layout` check
  // reports what it found on the page ("found font-size: 17.5px"), and a guard
  // names the mistake outright. A `cssRule` check can only say "you did not
  // write this", which is true of an empty stylesheet and of a nearly-right
  // one, so it must never lead.
  // ONE DOCUMENTED EXCEPTION. wd3-breakpoints p10 grades `hover: hover` and
  // `prefers-reduced-motion`, and neither can be measured at all: the grading
  // frame is a desktop browser so the hover query matches, which is the
  // opposite of the case the rule exists for, and reduced-motion follows an
  // operating-system setting, so the same answer would be graded differently on
  // two machines. Page 9 carries a warning block saying so. Every check on that
  // task therefore reads the source, and there is no check available that could
  // describe the page instead.
  const SOURCE_ONLY_TASKS = ['p10-non-width-task'];
  written.flatMap(tasksOf).filter((p) => !SOURCE_ONLY_TASKS.includes(p.id)).forEach((p) => {
    const first = p.checks[0];
    const describesThePage = ['layout', 'style', 'dom'].includes(first.type);
    assert.ok(
      describesThePage || first.not != null || first.count === 0,
      `${p.id} leads with a ${first.type} check, which cannot describe what is wrong`,
    );
    assert.notEqual(
      first.type, 'cssRule',
      `${p.id} leads with a source check, which says nothing about what the student is looking at`,
    );
  });
});

// --- Prerequisites ----------------------------------------------------------

test('no section uses an HTML element the course has not taught', () => {
  written.forEach((section) => {
    tagsUsedBy(section).forEach((tag) => {
      assert.ok(
        MODULE_3_TAGS.has(tag),
        `${section.id} uses <${tag}>, which the course has not taught — teach it first or pick another element`,
      );
    });
  });
});

test('every element this module introduces is taught before any task uses it', () => {
  // The rule from CLAUDE.md §10, checked against page order rather than
  // trusted. wd3-audit introduces six elements and grades them on page 12; a
  // reshuffle that moved the task above the explanation would be invisible
  // otherwise.
  Object.entries(INTRODUCED_BY).forEach(([tag, pageId]) => {
    const taughtAt = wd3Audit.pages.findIndex((p) => p.id === pageId);
    assert.ok(taughtAt !== -1, `the page said to teach <${tag}> (${pageId}) does not exist`);
    assert.match(
      proseOf(wd3Audit.pages[taughtAt]), new RegExp(`<${tag}>`),
      `${pageId} is supposed to introduce <${tag}> and never writes it out`,
    );
    const usedAt = wd3Audit.pages.findIndex(
      (p) => p.type === 'task' && new RegExp(`<${tag}[\\s>]`).test(p.solution?.html ?? ''),
    );
    if (usedAt !== -1) {
      assert.ok(taughtAt < usedAt, `<${tag}> is required by a task on page ${usedAt + 1}, before ${pageId} teaches it`);
    }
  });
});

test('no section relies on inheritance from body, because nothing has taught it', () => {
  authoredCss(wd3Audit).forEach(([where, css]) => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    [...code.matchAll(/(^|\})\s*body\s*\{([^}]*)\}/g)].map((m) => m[2]).forEach((body) => {
      assert.doesNotMatch(
        body, /(?<![-\w])(font-family|font-size|font-weight|line-height|text-align|color)\s*:/,
        `${where} sets an inherited text property on body`,
      );
    });
  });
});

test('no authored CSS points at an image file that cannot exist', () => {
  // A srcDoc frame has no base URL and the sandbox's samples are wired to
  // <img srcset>, not to CSS. A url() in a starter or an example would be a
  // rule that silently does nothing in front of a student.
  authoredCss(wd3Audit).forEach(([where, css]) => {
    assert.doesNotMatch(css, /url\s*\(/, `${where} uses url(), which cannot resolve in the sandbox`);
  });
});

// --- No Module 2 re-teaching ------------------------------------------------
//
// The whole reason Module 3 was re-angled: four of its five outlined sections
// had already been taught and two of them already GRADED. See the audit table
// in CLAUDEwd3-5.md. These three tests are the mechanical half of holding that
// line; the prose half is each section file's authoring notes.

/** The exact media conditions Module 2 Section 6 graded with a cssRule check. */
const MODULE_2_GRADED_MEDIA = ['max-width: 600px', 'min-width: 768px'];

test('no Module 3 check re-grades a media condition Module 2 already graded', () => {
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      if (c.media == null) return;
      assert.ok(
        !MODULE_2_GRADED_MEDIA.includes(c.media),
        `${page.id} grades @media (${c.media}), which Module 2 Section 6 already graded`,
      );
    });
  });
});

test('no Module 3 section re-teaches the viewport meta tag', () => {
  // Module 2 Section 6 page 1 teaches it in a tip and its wrap-up quiz examines
  // it. Repeating it here would be the clearest possible case of the drift this
  // module was re-angled to avoid.
  written.forEach((section) => {
    assert.doesNotMatch(
      allProse(section), /width=device-width/,
      `${section.id} re-teaches the viewport meta tag`,
    );
  });
});

test('no task asks the student to build the page shell Module 2 graded', () => {
  // Module 2 Section 6's first graded task was `width: 100%` with a
  // `max-width: 700px` ceiling on a page wrapper. So a px max-width that a
  // Module 3 check pins has to be ALREADY IN THE STARTER — making it a "leave
  // this alone" pin rather than the thing being taught.
  written.flatMap(tasksOf).forEach((page) => {
    page.checks
      .filter((c) => c.prop === 'max-width' && (typeof c.approx === 'number' || /px$/.test(c.value ?? '')))
      .forEach((c) => {
        const want = typeof c.approx === 'number' ? c.approx : parseFloat(c.value);
        assert.match(
          page.starter.css ?? '', new RegExp(`max-width:\\s*${want}px`),
          `${page.id} asks for a max-width of ${want}px that is not already in its starter, which is Module 2's graded task again`,
        );
      });
  });
});

// --- Grading widths ---------------------------------------------------------

test('every task that grades at more than one width names them all in its prompt', () => {
  // A student reads the prompt, not the page before it, when a check surprises
  // them. A task graded at one width that happens to be the default does not
  // need to say so; a task comparing two widths absolutely does, because
  // "the cards are a row" is a different claim at each one.
  written.flatMap(tasksOf).forEach((page) => {
    const widths = new Set(
      page.checks
        .filter((c) => c.at != null || WIDTH_SENSITIVE_CHECKS.includes(c.type))
        .map((c) => c.at ?? DEFAULT_GRADING_WIDTH),
    );
    const needed = widths.size > 1
      ? [...widths]
      : [...widths].filter((w) => w !== DEFAULT_GRADING_WIDTH);
    needed.forEach((w) => assert.match(
      page.prompt, new RegExp(String(w)),
      `${page.id} grades at ${w}px and never says so`,
    ));
  });
});

test('the width switcher is pointed out, and described as presentation only', () => {
  // It is the only way to see a 375px bug on a desktop, and a student who
  // thinks it moves a verdict will chase phantom failures. Both halves have to
  // be said.
  const tip = wd3Audit.pages
    .flatMap((p) => p.blocks || [])
    .find((b) => b.type === 'tip' && /width switcher/i.test(b.md ?? ''));
  assert.ok(tip, 'nothing points out the preview width switcher');
  assert.match(tip.md, /375/, 'the tip never names the phone preset');
  assert.match(tip.md, /never change a verdict|cannot change a verdict/,
    'the tip never says the switcher cannot move a verdict');
});

test('no style check compares a display value, anywhere in the module', () => {
  // The sandbox resolves an authored value through an absolutely positioned
  // probe element, and absolute positioning BLOCKIFIES display: `inline-block`
  // resolves to `block`, so the check can neither pass when it should nor fail
  // when it should. Use `cssRule` for what was written and `layout` with
  // `rel`/`box` for whether it worked. Enforced module-wide because the symptom
  // — a correct solution being rejected — is baffling.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      assert.ok(
        !(c.type === 'style' && c.prop === 'display'),
        `${page.id} has a style check on display, which the probe element blockifies`,
      );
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

// --- Section 1: wd3-audit ---------------------------------------------------

test('wd3-audit is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd3Audit from '\.\/wd3-audit'/);
  assert.match(
    indexSource,
    /id: 'wd3-audit', title: 'What Actually Breaks', duration: '30 min', section: wd3Audit/,
  );
});

test('wd3-audit covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 3 Section 1: the recap, overflow-x as a diagnostic,
  // long words, tables and fixed-size images, min-width: 0, and the semantic
  // elements. One page each at minimum, so a reshuffle cannot quietly drop one.
  const ids = wd3Audit.pages.map((p) => p.id);
  ['p1-overflow-x', 'p3-long-words', 'p6-tables-and-images', 'p8-min-width-zero',
    'p10-semantic', 'p11-span-and-div']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
});

test('the Module 2 recap is one paragraph on the first page and nowhere else', () => {
  // The whole allowance: ONE short recap pointing back at Module 2 Section 6,
  // then new material. A second page of recap would be the drift again.
  const first = proseOf(pageOf(wd3Audit, 'p1-overflow-x'));
  assert.match(first, /Module 2 Section 6/, 'page 1 never points back at what this module assumes');
  const rest = wd3Audit.pages.slice(1).map(proseOf).join('\n');
  const mentions = [...rest.matchAll(/Module 2 Section 6/g)].length;
  assert.ok(mentions <= 2, `Module 2 Section 6 is referred back to ${mentions} more times after page 1`);
});

test('outline is taught before the overflow task invites the student to use it', () => {
  // The one new CSS property this section introduces, and it earns its place
  // because it is the only way to SEE which box sticks out. It has to be
  // explained first, and the reason it beats a border has to be the reason
  // given — a border changes the layout being measured.
  const tip = pageOf(wd3Audit, 'p1-overflow-x').blocks
    .find((b) => b.type === 'tip' && /outline/.test(b.md ?? ''));
  assert.ok(tip, 'outline is never explained');
  assert.match(tip.md, /takes up no space|no space/, 'the tip never says why outline beats border');
  const taughtAt = wd3Audit.pages.findIndex((p) => p.id === 'p1-overflow-x');
  const usedAt = wd3Audit.pages.findIndex((p) => p.id === 'p2-find-the-overflow');
  assert.ok(taughtAt < usedAt, 'the outline technique is explained after the task that uses it');
});

test('the overflow task is measured as real geometry, not read from the source', () => {
  // `max-width: 100%` in the stylesheet proves the student typed it. Only a box
  // measurement at 375 proves the banner stopped sticking out — and the two come
  // apart the moment anything else interferes.
  const checks = pageOf(wd3Audit, 'p2-find-the-overflow').checks;
  const narrow = checks.find((c) => c.type === 'layout' && c.box === 'width' && c.at === 375);
  assert.ok(narrow, 'nothing measures the banner at phone width');
  assert.ok(narrow.max <= 375, 'the ceiling is wide enough that a 900px banner would pass');
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.box === 'width' && c.at == null),
    'nothing measures the banner at desktop width, so "narrow everywhere" would pass',
  );
});

test('the overflow task cannot be passed by hiding, shrinking or deleting', () => {
  // The four wrong routes, each with its own check. Verified against real
  // variants in the browser: each one fails with the message that names it.
  const checks = pageOf(wd3Audit, 'p2-find-the-overflow').checks;
  assert.ok(
    checks.some((c) => c.selector === 'body' && c.prop === 'overflow-x' && c.not === 'hidden'),
    'nothing stops overflow-x: hidden on the body hiding the symptom',
  );
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'width' && c.value === '900px'),
    'nothing stops the student editing 900px down to 700px',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '.banner' && c.count === 1),
    'nothing stops the student deleting the banner',
  );
  assert.ok(
    checks.some((c) => c.selector === '#page' && c.approx === 700),
    'nothing stops the student widening the shell until the banner fits',
  );
});

test('the long-word task is graded by height, because width cannot see it', () => {
  // The box is 260px wide whether the word wrapped or not; what changes is how
  // tall the paragraph is. Measured: one overflowing line is 18px and four
  // wrapped ones are 72px, so a floor of 40 sits more than a line clear of
  // both — which is what makes it safe in a browser whose fonts are not these.
  const checks = pageOf(wd3Audit, 'p4-long-words-task').checks;
  const measured = checks.find((c) => c.type === 'layout' && c.box === 'height');
  assert.ok(measured, 'nothing measures whether the word actually wrapped');
  assert.ok(measured.min >= 30 && measured.min <= 60, `the height floor of ${measured.min} has no margin either side`);
  assert.equal(measured.at, 375, 'the wrap should be measured at a phone width');
});

test('the long-word task rules out break-all, which geometry cannot tell apart', () => {
  // `word-break: break-all` wraps to the same four lines, so the measurement
  // above passes it. The distinction only exists in the computed value, which
  // makes this the one check that can carry the lesson.
  const guard = pageOf(wd3Audit, 'p4-long-words-task').checks
    .find((c) => c.prop === 'word-break' && c.not === 'break-all');
  assert.ok(guard, 'nothing distinguishes overflow-wrap from the blunter word-break');
  assert.match(guard.message, /ordinary/, 'the message never says what break-all costs');
});

test('the long-word task cannot be passed by widening, hiding or shortening', () => {
  const checks = pageOf(wd3Audit, 'p4-long-words-task').checks;
  assert.ok(
    checks.some((c) => c.selector === '.note' && c.box === 'width' && c.approx === 260),
    'nothing stops the student widening the box, which cannot work and is the first thing tried',
  );
  assert.ok(
    checks.some((c) => c.selector === '.note' && c.prop === 'overflow' && c.not === 'hidden'),
    'nothing stops the student cutting the word off at the border',
  );
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.text),
    'nothing stops the student shortening the reference until it fits',
  );
});

test('the table task proves the wrapper fits AND the table did not squash', () => {
  // Either half alone is satisfied by the wrong answer. "The wrapper fits" is
  // true of a table with width: 100% on it, and "the table is wide" is true of
  // the broken starter.
  const checks = pageOf(wd3Audit, 'p7-table-task').checks;
  const wrapper = checks.find((c) => c.selector === '.table-scroll' && c.box === 'width' && c.at === 375);
  const table = checks.find((c) => c.selector === 'table' && c.box === 'width' && c.at === 375);
  assert.ok(wrapper && wrapper.max <= 375, 'nothing checks that the wrapper fits a phone');
  assert.ok(table && table.min >= 380, 'nothing checks that the table kept its natural width');
  assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === '.table-scroll table'),
    'nothing checks that the table is INSIDE the wrapper rather than beside it',
  );
  ['th', 'tr'].forEach((sel) => assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === sel && typeof c.count === 'number'),
    `nothing stops the student deleting ${sel} elements until the table fits`,
  ));
});

test('the min-width task requires both halves of the fix', () => {
  // `min-width: 0` lets the box get narrow; `overflow-wrap` lets the text fit
  // the narrow box. Each alone looks like progress and neither alone is done.
  const checks = pageOf(wd3Audit, 'p9-min-width-task').checks;
  assert.ok(
    checks.some((c) => c.selector === '.main' && c.prop === 'min-width' && c.value === '0px'),
    'nothing requires min-width: 0',
  );
  assert.ok(
    checks.some((c) => c.selector === '.ref' && c.prop === 'overflow-wrap'),
    'nothing requires the text to wrap once the box is narrow',
  );
  assert.ok(
    checks.some((c) => c.selector === '.ref' && c.box === 'height'),
    'nothing measures whether the text actually fits the narrow box',
  );
});

test('the min-width task refuses the two ways of dodging it', () => {
  // Stacking the row and squashing the sidebar both make the overflow go away
  // and neither is the lesson.
  const checks = pageOf(wd3Audit, 'p9-min-width-task').checks;
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.rel === 'sameRow' && c.at === 375),
    'nothing stops flex-direction: column fixing the overflow by abandoning the row',
  );
  assert.ok(
    checks.some((c) => c.prop === 'flex-direction' && c.not === 'column'),
    'nothing names the stacking shortcut',
  );
  assert.ok(
    checks.some((c) => c.selector === '.aside' && c.approx === 120),
    'nothing stops the student shrinking the sidebar instead',
  );
});

test('a rel check never names a selector that can only match one element', () => {
  // `relationVerdict` compares two or more boxes, so a one-element selector
  // fails with "the page has only one" however good the answer is. This cost a
  // round of the browser harness once; it does not need to again.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).filter((c) => c.rel).forEach((c) => {
      const html = page.solution?.html ?? page.starter?.html ?? '';
      // A class or id used once in the solution's HTML cannot match a pair.
      const single = /^[#.][\w-]+$/.test(c.selector)
        && [...html.matchAll(new RegExp(c.selector.slice(1), 'g'))].length < 2;
      assert.ok(!single, `${page.id} has a rel check on "${c.selector}", which matches one element`);
    });
  });
});

test('the semantic task requires replacement rather than wrapping', () => {
  // The wrong route that passes every positive check: keep the divs and put a
  // <header> around them. Only a div count of zero catches it, and it goes
  // first because it is the sentence that explains what is wrong.
  const checks = pageOf(wd3Audit, 'p12-semantic-task').checks;
  assert.equal(checks[0].selector, 'div');
  assert.equal(checks[0].count, 0, 'the first check is no longer the "no divs left" guard');
  ['header', 'nav', 'main', 'footer'].forEach((tag) => assert.ok(
    checks.some((c) => c.type === 'dom' && c.selector === tag && c.count === 1),
    `nothing requires exactly one <${tag}>`,
  ));
  assert.ok(
    checks.some((c) => c.selector === 'header nav'),
    'nothing requires the nav to stay inside the header',
  );
  assert.ok(
    checks.some((c) => c.selector === 'main section' && c.count === 2),
    'nothing requires the sections to be inside the main',
  );
});

test('the semantic task proves the stylesheet started working', () => {
  // The payoff of the whole task: the CSS was already written and names
  // elements, so a correct answer is visible rather than merely structural. A
  // `dom` check cannot say that; geometry can.
  const checks = pageOf(wd3Audit, 'p12-semantic-task').checks;
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.rel === 'sameRow' && c.selector === 'nav a'),
    'nothing checks that the nav rule actually reached the links',
  );
  assert.ok(
    checks.some((c) => c.selector === '.hours' && c.box === 'width'),
    'nothing distinguishes an inline span from a block div in its place',
  );
});

test('the semantic task hands the student a stylesheet it does not ask them to change', () => {
  const page = pageOf(wd3Audit, 'p12-semantic-task');
  assert.equal(page.starter.css, page.solution.css, 'the solution changes the CSS, which the prompt says it will not');
  // Id SELECTORS only. A naive /#\w/ matches every hex colour in the file,
  // which is why this looks at what sits before each opening brace.
  const preludes = [...page.starter.css.replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/(^|\})([^{}]*)\{/g)].map((m) => m[2].trim());
  preludes.forEach((prelude) => assert.doesNotMatch(
    prelude, /#[A-Za-z_-]/,
    `the given stylesheet selects "${prelude}", so the divs would already be styled`,
  ));
  ['header', 'nav', 'main', 'section', 'footer'].forEach((sel) => assert.match(
    page.starter.css, new RegExp(`(^|\\n)${sel}[\\s,{]`),
    `the given stylesheet has no rule naming ${sel}, so replacing the div would change nothing`,
  ));
});

// --- Section 2: wd3-units ---------------------------------------------------

test('wd3-units is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd3Units from '\.\/wd3-units'/);
  assert.match(
    indexSource,
    /id: 'wd3-units', title: 'Units for Fluid Layout', duration: '30 min', section: wd3Units/,
  );
});

test('wd3-units covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 3 Section 2: vw/vh/vmin/vmax and ch, em against rem,
  // clamp()/min()/max(), and why vh is a trap on mobile browsers.
  const ids = wd3Units.pages.map((p) => p.id);
  ['p1-em-vs-rem', 'p3-viewport-units', 'p6-ch', 'p8-clamp', 'p10-min-max', 'p12-which-unit']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd3Units);
  ['vmin', 'vmax', 'clamp(', 'min(', 'max(']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('the mobile vh trap is taught, even though no task can grade it', () => {
  // An explicit syllabus bullet. It cannot be a task — see the next test — so
  // the test is here to stop a reshuffle dropping it to prose nobody wrote.
  const prose = proseOf(pageOf(wd3Units, 'p3-viewport-units'));
  assert.match(prose, /toolbar/i, 'the mobile toolbar problem is never explained');
  assert.match(prose, /dvh/, 'the newer unit that actually fixes it is never named');
  const quiz = pageOf(wd3Units, 'p5-quiz-units').questions;
  assert.ok(quiz.some((q) => /100vh/.test(q.q)), 'the vh trap is never examined');
});

test('nothing grades vh, vmin or vmax against a number, and the lesson says why', () => {
  // The hidden frame a width-sensitive check is graded in has a HEIGHT as well
  // as a width, and it is 900px because CodeRunner says so — not because this
  // lesson chose it. `10vh` measures 90px there, and `10vmin` measures 37.5 at
  // a 375px frame and 90 at a 992px one, because which axis is smaller flips
  // between the two. A check asserting either number would be grading the
  // engine. So: prose and cssRule only, and page 3 explains the limit.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      if (c.type === 'cssRule') return; // reads the source, which is fair
      const authored = `${c.value ?? ''}`;
      assert.doesNotMatch(
        authored, /\d\s*v(h|min|max)\b/,
        `${page.id} grades a vh/vmin/vmax value, which depends on the grading frame's height`,
      );
    });
  });
  const warning = pageOf(wd3Units, 'p3-viewport-units').blocks
    .find((b) => b.type === 'warning' && /vmin/.test(b.md ?? ''));
  assert.ok(warning, 'nothing explains why vh and vmin are not graded');
  assert.match(warning.md, /900/, 'the explanation never names the frame height that is the reason');
});

test('the ch task is graded as a RANGE, because ch depends on the font', () => {
  // 1ch is the width of the "0" glyph in the element's own font, and grading
  // happens in the student's browser with the student's fonts. 60ch measured
  // 480px here; an approx would be a promise this course cannot keep.
  const measured = pageOf(wd3Units, 'p7-ch-task').checks
    .find((c) => c.type === 'layout' && c.box === 'width' && c.at === 992);
  assert.ok(measured, 'nothing measures the capped paragraph');
  assert.equal(measured.approx, undefined, 'a ch width is graded with approx, which the font can break');
  assert.ok(measured.min && measured.max, 'the ch width is not graded as a range');
  assert.ok(measured.max - measured.min >= 150, 'the range is too tight to survive another font');
  // ...and it is still a real test: an uncapped paragraph is about 960px here.
  assert.ok(measured.max < 900, 'the range is so wide that an uncapped paragraph would pass');
  const tip = pageOf(wd3Units, 'p6-ch').blocks.find((b) => b.type === 'tip' && /font-dependent/.test(b.md ?? ''));
  assert.ok(tip, 'nothing warns the student that the ch check is a range and why');
});

test('the clamp task is graded at THREE widths, including the middle one', () => {
  // Two widths are satisfied by a two-step media query, which is exactly the
  // thing clamp exists to replace. 38.4px at 768 is a value only a continuous
  // function produces, so that is the check that carries the lesson — and it
  // goes first.
  const checks = pageOf(wd3Units, 'p9-clamp-task').checks;
  const widths = new Set(checks.filter((c) => c.at).map((c) => c.at));
  [375, 768, 992].forEach((w) => assert.ok(widths.has(w), `the clamp task never measures at ${w}px`));
  assert.equal(checks[0].at, 768, 'the middle width is not the leading check');
  assert.equal(checks[0].approx, 38.4, 'the middle measurement is not 5vw of 768');
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.value === 'clamp('),
    'nothing requires clamp() itself, so three media queries would pass',
  );
});

test('the clamp task catches a fixed middle value, which is the usual mis-write', () => {
  // `clamp(1.5rem, 2rem, 3rem)` is legal CSS that collapses to 2rem, and the
  // symptom is "my clamp does not scale".
  const guard = pageOf(wd3Units, 'p9-clamp-task').checks
    .find((c) => c.not === '32px' && c.at === 768);
  assert.ok(guard, 'nothing catches a clamp whose middle value cannot grow');
  assert.match(guard.message, /middle value/, 'the message never names the mistake');
});

test('every fluid-unit task reads the unit from the source as well as measuring it', () => {
  // getComputedStyle reports px whatever you wrote, so two hard-coded sizes in
  // two media queries can hit both measured widths. The unit only survives in
  // the stylesheet, which makes a cssRule check mandatory rather than optional
  // on every one of these.
  const wanted = {
    'p2-em-task': 'rem',
    'p4-vw-task': 'vw',
    'p7-ch-task': 'ch',
    'p9-clamp-task': 'clamp(',
    'p11-min-task': 'min(',
  };
  Object.entries(wanted).forEach(([id, unit]) => {
    assert.ok(
      pageOf(wd3Units, id).checks.some((c) => c.type === 'cssRule' && c.value === unit),
      `${id} never checks the source for ${unit}, so a hard-coded px value would pass`,
    );
  });
});

test('the em task keeps the compounding card, so the fix is not to abolish em', () => {
  // The card's 1.25em is correct and is pinned both ways: the computed 20px and
  // the em in the source. Without those, "delete the em that is compounding" is
  // the obvious move and it misses the lesson, which is that em has a right use
  // and font sizes are not it.
  const checks = pageOf(wd3Units, 'p2-em-task').checks;
  assert.ok(
    checks.some((c) => c.selector === '.card' && c.prop === 'font-size' && c.approx === 20),
    'nothing pins the card at 20px',
  );
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.selector === '.card' && c.value === 'em'),
    'nothing stops the student taking the em off the card instead',
  );
  // And the good use of em survives in the badge's padding.
  assert.match(
    pageOf(wd3Units, 'p2-em-task').solution.css, /padding: 0\.25em/,
    'the solution has no em left in it at all, which teaches the wrong lesson',
  );
});

test('the min() task distinguishes min from max, which is the trap', () => {
  // `max(100%, 640px)` is the same line with one word changed and it is a floor:
  // it overflows a phone. Only the narrow measurement can tell them apart.
  const checks = pageOf(wd3Units, 'p11-min-task').checks;
  assert.ok(
    checks.some((c) => c.box === 'width' && c.at === 375 && c.max <= 375),
    'nothing catches max() being written where min() was meant',
  );
  const named = checks.find((c) => c.not === '640px' && c.at === 375);
  assert.ok(named, 'nothing explains the min/max mix-up in a message');
  assert.match(named.message, /larger|floor/, 'the message never says what max() does differently');
});

test('wd3-units sets no body text in a viewport unit, in any example or solution', () => {
  // The tip on page 3 says not to, and an example that did it anyway would
  // teach the opposite of what the tip says. Headings are fair game; `.lede`,
  // `.prose`, `.footnote` and bare `p` are not.
  const bodySelectors = /(^|\})\s*(p|\.lede|\.prose|\.footnote)\s*\{([^}]*)\}/g;
  authoredCss(wd3Units).forEach(([where, css]) => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    [...code.matchAll(bodySelectors)].forEach((m) => {
      assert.doesNotMatch(
        m[3], /font-size\s*:[^;]*\dv(w|h|min|max)/,
        `${where} sets body text in a viewport unit, which the lesson says not to do`,
      );
    });
  });
});

// --- Section 3: wd3-images --------------------------------------------------

test('wd3-images is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd3Images from '\.\/wd3-images'/);
  assert.match(
    indexSource,
    /id: 'wd3-images', title: 'Responsive Images and Media', duration: '30 min', section: wd3Images/,
  );
});

test('wd3-images covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 3 Section 3: max-width: 100% with height: auto,
  // object-fit and aspect-ratio, srcset/sizes and picture/source.
  const ids = wd3Images.pages.map((p) => p.id);
  ['p1-fluid-images', 'p3-object-fit', 'p6-aspect-ratio', 'p8-srcset', 'p9-picture',
    'p11-which-approach']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd3Images);
  ['srcset', 'sizes', 'object-position', 'aspect-ratio']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('nothing grades srcset on an img, because the sandbox owns that attribute', () => {
  // `applySample` in lib/webdev/sandbox.js supplies the sample pictures by
  // OVERWRITING each img's srcset with a data URI, and `attrOf` only mirrors
  // `src` back. Measured: a `dom` check for `img[srcset]` passes on every page
  // that uses a sample image, student or no student, and a student's own srcset
  // on an img cannot be read back at all. Either way the check would be
  // grading the engine. <source> elements are untouched, which is why the
  // graded task is a <picture>.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      const onAnImg = /(^|[\s>+~])img\b/.test(c.selector ?? '') && !/source/.test(c.selector ?? '');
      const readsSrcset = c.attr === 'srcset' || /img\[srcset/.test(c.selector ?? '');
      assert.ok(
        !(onAnImg && readsSrcset),
        `${page.id} grades srcset on an img, which the sandbox overwrites`,
      );
    });
  });
});

test('the srcset page says why it has no task, and names the reason', () => {
  const warning = pageOf(wd3Images, 'p8-srcset').blocks
    .find((b) => b.type === 'warning' && /srcset/.test(b.md ?? ''));
  assert.ok(warning, 'nothing explains why srcset cannot be previewed or graded here');
  assert.match(warning.md, /overwritten|rewriting/, 'the explanation never says the sandbox rewrites srcset');
  assert.match(warning.md, /picture/, 'the warning never points at the technique that CAN be graded');
  assert.equal(
    pageOf(wd3Images, 'p8-srcset').type, 'content',
    'the srcset page has become a task, which cannot be graded honestly',
  );
});

test('the picture page warns that the sources will not render in the preview', () => {
  // Measured: the <source> elements are visually ignored and the <img>
  // fallback's sample is what renders, because the sources point at names with
  // no base URL and the img is the only element applySample rewrites. A student
  // who does not know this will think their media conditions are broken.
  const tip = pageOf(wd3Images, 'p9-picture').blocks
    .find((b) => b.type === 'tip' && /fallback/.test(b.md ?? ''));
  assert.ok(tip, 'nothing warns the student that the sources do not render');
  assert.match(tip.md, /not a bug in your markup|is not a bug/, 'the tip never reassures the student');
  assert.match(pageOf(wd3Images, 'p10-picture-task').prompt, /structure/,
    'the task never says it grades structure rather than appearance');
});

test('the picture task grades the order of the sources, which nothing else can see', () => {
  // First match wins, so the sources have to be widest first. Narrow-first
  // means the wide crop is never used at any width and nothing says so. An
  // adjacent-sibling selector is the only way a dom check can assert an order.
  const checks = pageOf(wd3Images, 'p10-picture-task').checks;
  const order = checks.find((c) => /\+ source/.test(c.selector ?? ''));
  assert.ok(order, 'nothing checks that the sources are in the right order');
  assert.match(order.message, /first media condition that matches|first.*matches/,
    'the message never explains why the order matters');
  const imgLast = checks.find((c) => /source \+ img/.test(c.selector ?? ''));
  assert.ok(imgLast, 'nothing checks that the img comes after the sources');
});

test('the picture task requires the img, and the alt on it rather than on a source', () => {
  const checks = pageOf(wd3Images, 'p10-picture-task').checks;
  assert.ok(
    checks.some((c) => c.selector === 'picture > img' && c.count === 1),
    'nothing requires the img inside the picture',
  );
  assert.ok(
    checks.some((c) => c.selector === 'picture > img' && c.attr === 'alt' && c.attrNonEmpty),
    'nothing requires a non-empty alt on the img',
  );
  assert.ok(
    checks.some((c) => c.selector === 'source[alt]' && c.count === 0),
    'nothing stops the alt going on a source, where it does nothing',
  );
});

test('the picture task grades nothing width-sensitive, and says so', () => {
  // Every check is structural, so the task needs no measure frame at all —
  // which is the point: the structure of a picture is a fact about the HTML.
  const page = pageOf(wd3Images, 'p10-picture-task');
  page.checks.forEach((c) => assert.equal(
    c.type, 'dom',
    `the picture task has a ${c.type} check, and only structure can be graded here`,
  ));
  assert.match(page.prompt, /none of them depends on the window width/,
    'the prompt never says the checks are width-independent');
});

test('object-fit is graded by its computed value and the box, never by the crop', () => {
  // Measured: the element's box is 160 by 120 whether the value is fill, cover
  // or contain. The property changes how the picture is painted inside the
  // box, and no checker can look at a raster. So: the computed value, which is
  // reliable, plus the box geometry, which proves the thumbnails match.
  const checks = pageOf(wd3Images, 'p4-object-fit-task').checks;
  const computed = checks.find((c) => c.type === 'style' && c.prop === 'object-fit' && c.value === 'cover');
  assert.ok(computed, 'nothing checks object-fit at all');
  assert.ok(
    checks.some((c) => c.box === 'width' && c.approx === 160 && c.every),
    'nothing proves every thumbnail is the same width',
  );
  assert.ok(
    checks.some((c) => c.box === 'height' && c.approx === 120 && c.every),
    'nothing proves every thumbnail is the same height',
  );
  const warning = pageOf(wd3Images, 'p3-object-fit').blocks
    .find((b) => b.type === 'warning' && /cannot measure/.test(b.md ?? ''));
  assert.ok(warning, 'nothing tells the student the crop itself is not measurable');
});

test('the object-fit task rules out contain, which also stops the distortion', () => {
  const guard = pageOf(wd3Images, 'p4-object-fit-task').checks
    .find((c) => c.prop === 'object-fit' && c.not === 'contain');
  assert.ok(guard, 'nothing distinguishes cover from contain, and both stop the stretching');
  assert.match(guard.message, /empty space/, 'the message never says what contain costs');
});

test('the fluid-image task requires BOTH declarations and catches each half alone', () => {
  // max-width alone leaves the photo squeezed to the right width and still 800
  // tall; height: auto alone does nothing at all, because the width is still
  // 1200. Each half is a bug you can find on real sites.
  const checks = pageOf(wd3Images, 'p2-fluid-image-task').checks;
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'max-width' && c.value === '100%'),
    'nothing requires max-width: 100%',
  );
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'height' && c.value === 'auto'),
    'nothing requires height: auto',
  );
  const squashed = checks.find((c) => c.box === 'height' && c.at === 375 && c.max <= 300);
  assert.ok(squashed, 'nothing catches the max-width-only version, which is the half-done one');
  assert.match(squashed.message, /tower|squeezed/, 'the message never describes what it looks like');
});

test('the fluid-image task catches width: 100% by watching the small logo', () => {
  // On a big photo width and max-width behave identically, so the difference
  // only shows on an image that is already smaller than its container. That is
  // what the 160px logo is in the fixture for.
  const guard = pageOf(wd3Images, 'p2-fluid-image-task').checks
    .find((c) => c.selector === '.logo' && c.box === 'width');
  assert.ok(guard, 'nothing watches the logo, so width: 100% would pass');
  assert.equal(guard.approx, 160, 'the logo is not pinned at its own size');
  assert.match(guard.message, /instruction|limit/, 'the message never explains the difference');
});

test('every image threshold at 992 has room for the grading frame scrollbar', () => {
  // Measured, and it cost a round of the harness: a tall page gives the hidden
  // frame a vertical scrollbar, which takes ~15px off every width — so the same
  // correct answer measures 944 or 929 depending on how tall the rest of the
  // page happens to be. Any width check at 992 therefore has to be a floor or
  // a range at least 30px wide, never an approx with a tight tolerance.
  wd3Images.pages.flatMap((p) => (p.checks || []).map((c) => [p.id, c]))
    // Only measurements derived from the container's width are affected. The
    // 160px logo has a size of its own and a scrollbar cannot move it.
    .filter(([, c]) => c.box === 'width' && c.at === 992 && c.approx != null && c.approx >= 300)
    .forEach(([id, c]) => assert.ok(
      (c.tolerance ?? 1) >= 16,
      `${id} measures a width at 992 with a tolerance of ${c.tolerance ?? 1}, which a frame scrollbar can break`,
    ));
});

test('every example and solution caps its images, so no page teaches the bug', () => {
  // Page 1's rule is the one thing from this section a student should end up
  // writing reflexively. An example that forgot it would be a page that scrolls
  // sideways in a section about not scrolling sideways.
  wd3Images.pages.forEach((page) => {
    const sources = [];
    if (page.solution?.css) sources.push([`${page.id} solution`, page.solution.css, page.solution.html]);
    (page.blocks || []).forEach((b, i) => {
      if (b.type === 'example' && b.files?.css) {
        sources.push([`${page.id} example #${i + 1}`, b.files.css, b.files.html]);
      }
    });
    sources.forEach(([where, css, html]) => {
      // Only where nothing ELSE constrains the width. A page that gives its
      // images an explicit `width` in CSS — the thumbnail fixtures do — is
      // already holding them to a size, and the cap would change nothing.
      if (!/width="1200"/.test(html ?? '')) return;
      if (/^\s*width:\s*\d+px/m.test(css)) return;
      assert.match(
        css, /max-width:\s*100%/,
        `${where} shows a 1200px image without capping it`,
      );
    });
  });
});

// --- Section 4: wd3-breakpoints ---------------------------------------------

test('wd3-breakpoints is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd3Breakpoints from '\.\/wd3-breakpoints'/);
  assert.match(
    indexSource,
    /id: 'wd3-breakpoints', title: 'Breakpoint Systems', duration: '30 min', section: wd3Breakpoints/,
  );
});

test('wd3-breakpoints covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 3 Section 4: three or more breakpoints in one
  // stylesheet, min-width ladders without overlap, source order, the range
  // syntax, and the non-width features.
  const ids = wd3Breakpoints.pages.map((p) => p.id);
  ['p1-ladder', 'p3-source-order', 'p6-choosing', 'p7-range-syntax', 'p9-non-width']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd3Breakpoints);
  ['orientation', 'hover: hover', 'prefers-reduced-motion', 'width >= 600px']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('wd3-breakpoints introduces the 992 and 1200 Module 4 will need', () => {
  // An explicit syllabus bullet, and the reason is worth stating: they are two
  // of Bootstrap's four, so meeting them as ordinary media queries first means
  // the framework looks familiar rather than magical.
  const prose = allProse(wd3Breakpoints);
  ['992', '1200'].forEach((w) => assert.ok(prose.includes(w), `${w} is never mentioned`));
  assert.match(prose, /Bootstrap/, 'nothing says where 992 and 1200 come from');
  assert.ok(
    wd3Breakpoints.pages.some((p) => (p.checks || []).some((c) => c.media === 'min-width: 992px')),
    'the 992 breakpoint is taught but never graded',
  );
  assert.ok(
    wd3Breakpoints.pages.some((p) => (p.checks || []).some((c) => c.at === 1200)),
    'nothing is measured at 1200, so the top of the ladder is never tested',
  );
});

test('every ladder task is graded at three widths, one per rung', () => {
  // A two-rung ladder graded at two widths proves nothing about the third rung,
  // and the third rung is where the source-order bug hides. Measured: the wide
  // rung written first gives 12 / 24 / 24 instead of 12 / 24 / 48, and only the
  // 1200 measurement can see it.
  ['p2-ladder-task', 'p4-fix-the-order', 'p8-range-task'].forEach((id) => {
    const widths = new Set((pageOf(wd3Breakpoints, id).checks || [])
      .filter((c) => c.at).map((c) => c.at));
    assert.ok(widths.size >= 3, `${id} is graded at ${widths.size} width(s), and a ladder has three rungs`);
    assert.ok(widths.has(375), `${id} never measures the default rung`);
    assert.ok(widths.has(1200), `${id} never measures the top rung, which is where the order bug hides`);
  });
});

test('every ladder task leads with the top rung, which is the rung that goes missing', () => {
  // The ordering bug removes the WIDEST layout, and that is the one a student is
  // least likely to be looking at. Its failure message is the one that explains
  // the whole section, so it goes first.
  ['p2-ladder-task', 'p4-fix-the-order', 'p8-range-task'].forEach((id) => {
    const first = pageOf(wd3Breakpoints, id).checks[0];
    assert.equal(first.at, 1200, `${id} does not lead with the 1200px measurement`);
    assert.match(first.message, /24/, `${id}'s leading message never names the value a wrong order produces`);
  });
});

test('the fix-the-order task really is broken in the documented way', () => {
  // The starter has to have the two blocks in the wrong order, with both
  // conditions correct — or the task is a different task.
  const css = pageOf(wd3Breakpoints, 'p4-fix-the-order').starter.css;
  const wide = css.indexOf('min-width: 992px');
  const narrow = css.indexOf('min-width: 600px');
  assert.ok(wide !== -1 && narrow !== -1, 'one of the two rungs is missing from the starter');
  assert.ok(wide < narrow, 'the starter is already in the right order, so there is nothing to fix');
  assert.match(css, /padding:\s*48px/, 'the 992 rung no longer sets 48px');
  assert.match(css, /padding:\s*24px/, 'the 600 rung no longer sets 24px');
  // ...and the solution is the same file with the blocks swapped, nothing else.
  const fixed = pageOf(wd3Breakpoints, 'p4-fix-the-order').solution.css;
  assert.ok(
    fixed.indexOf('min-width: 600px') < fixed.indexOf('min-width: 992px'),
    'the solution does not put the narrower rung first',
  );
  assert.equal(
    css.replace(/\s+/g, '').length, fixed.replace(/\s+/g, '').length,
    'the solution changes more than the order of the two blocks',
  );
});

test('the fix-the-order task pins both conditions, so neither can be rewritten', () => {
  // Giving the 600 rung an upper end also fixes the symptom and is a genuine
  // alternative taught on page 3 — just not this exercise. Pinning both
  // conditions with cssRule closes it off, and closes off deleting a rung too.
  const checks = pageOf(wd3Breakpoints, 'p4-fix-the-order').checks;
  ['min-width: 600px', 'min-width: 992px'].forEach((media) => assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.media === media),
    `nothing pins the @media (${media}) condition`,
  ));
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.value === '12px' && c.media == null),
    'nothing pins the default rung outside both queries',
  );
});

test('the !important route is called out in prose, since no check can refuse it', () => {
  // Measured: `!important` on the 992 rule produces 12 / 24 / 48 — identical to
  // the real fix at all three widths. cssRule has no `not`, and `value: '48px'`
  // matches `48px !important` by substring, so this one genuinely cannot be
  // graded. It is named in the warning and in the prompt instead.
  const warning = pageOf(wd3Breakpoints, 'p3-source-order').blocks
    .find((b) => b.type === 'warning' && /!important/.test(b.md ?? ''));
  assert.ok(warning, 'nothing warns against the !important fix');
  assert.match(warning.md, /sledgehammer|do not control/, 'the warning never says when !important IS for');
  assert.match(
    pageOf(wd3Breakpoints, 'p4-fix-the-order').prompt, /!important/,
    'the task never mentions the one wrong route its checks cannot catch',
  );
});

test('the range-syntax task reads the spelling from the source', () => {
  // The min-width version produces identical numbers at all three widths —
  // verified against a variant in the browser — so only a cssRule check can
  // tell the two apart, and the task is about the spelling.
  const checks = pageOf(wd3Breakpoints, 'p8-range-task').checks;
  ['width >= 600px', 'width >= 992px'].forEach((media) => assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.media === media),
    `nothing checks for an @media (${media}) block`,
  ));
  assert.match(
    pageOf(wd3Breakpoints, 'p8-range-task').prompt, /width>=600px/,
    'the prompt never tells the student the tighter spacing is accepted too',
  );
});

test('the range page says the new spelling does not fix the overlap', () => {
  // It looks like it might, and it cannot: changing the spelling of a condition
  // cannot change which widths it is true at. A band is what fixes the overlap.
  const warning = pageOf(wd3Breakpoints, 'p7-range-syntax').blocks
    .find((b) => b.type === 'warning' && /order/.test(b.md ?? ''));
  assert.ok(warning, 'nothing warns that the range syntax does not fix source order');
  assert.match(warning.md, /band/, 'the warning never says what does fix the overlap');
});

test('no non-width media feature is ever graded by measurement', () => {
  // Measured, and each for a different reason — page 9's warning block goes
  // through all three. `orientation` IS determinable in the grading frame and
  // must still not be used: the frame is 900px tall, so a 375px frame is
  // portrait and a 992px one is landscape, which is a fact about the grader.
  // `hover: hover` MATCHES there, because it is a desktop browser, so a
  // measurement would confirm the opposite of what the rule is for. And
  // `prefers-reduced-motion` follows an operating-system setting, so the same
  // answer would be graded differently on two machines.
  const NON_WIDTH = /(orientation|hover|prefers-reduced-motion|prefers-color-scheme)/;
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      if (c.type === 'cssRule') return; // reads the source, which is the honest half
      assert.doesNotMatch(
        c.media ?? '', NON_WIDTH,
        `${page.id} measures a non-width media feature, which cannot be graded honestly`,
      );
    });
  });
  const warning = pageOf(wd3Breakpoints, 'p9-non-width').blocks
    .find((b) => b.type === 'warning' && /orientation/.test(b.md ?? ''));
  assert.ok(warning, 'nothing explains why the non-width features are not graded');
  ['orientation', 'hover', 'prefers-reduced-motion'].forEach((f) => assert.ok(
    warning.md.includes(f), `the warning never gives the reason for ${f}`,
  ));
  assert.match(warning.md, /900/, 'the orientation reason never names the frame height');
});

test('the non-width task is graded entirely from the source, and says so', () => {
  const page = pageOf(wd3Breakpoints, 'p10-non-width-task');
  const media = page.checks.filter((c) => c.media != null);
  assert.ok(media.length >= 2, 'the task grades fewer than two of the non-width queries');
  media.forEach((c) => assert.equal(
    c.type, 'cssRule',
    `the non-width task measures @media (${c.media}), which cannot be graded honestly`,
  ));
  assert.match(page.prompt, /reads your stylesheet/, 'the prompt never admits what it is doing');
  assert.match(page.prompt, /limitation/, 'the prompt never says this is weaker than measuring');
});

test('the non-width task requires the plain version as well as the two queries', () => {
  // "Write the ordinary version first and let the queries take things away" is
  // the lesson, and the pins are what stop the student deleting the transition
  // instead of turning it off for the readers who asked.
  const checks = pageOf(wd3Breakpoints, 'p10-non-width-task').checks;
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'transition' && c.media == null),
    'nothing requires the plain transition outside both queries',
  );
  assert.ok(
    checks.some((c) => c.selector === '.card' && c.prop === 'background-color' && c.value),
    'nothing stops the hover colour replacing the card background rather than adding to it',
  );
});

// --- Section 5: wd3-flex-wrap -----------------------------------------------

test('wd3-flex-wrap is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd3FlexWrap from '\.\/wd3-flex-wrap'/);
  assert.match(
    indexSource,
    /id: 'wd3-flex-wrap', title: 'Responsive Without Media Queries', duration: '25 min', section: wd3FlexWrap/,
  );
});

test('wd3-flex-wrap covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 3 Section 5: flex-basis and the flex: 1 1 300px
  // shorthand, wrap as a deliberate strategy rather than an overflow fallback,
  // and align-content.
  const ids = wd3FlexWrap.pages.map((p) => p.id);
  ['p1-flex-basis', 'p3-shorthand', 'p6-wrap-strategy', 'p7-min-width-zero', 'p9-align-content']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd3FlexWrap);
  ['flex-basis', 'flex: 1 1 300px', 'align-content', 'flex-shrink']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('wd3-flex-wrap re-grades nothing Module 2 already graded on its own', () => {
  // wd2-flexbox graded display:flex, flex-wrap, gap, justify-content,
  // align-items and flex-grow. Those appear here in STARTERS, as the material
  // the student is building on, and as pins saying "this was already correct" —
  // but no task's lesson is one of them. The mechanical half of that: every
  // flex property a check asks for POSITIVELY is either new to this section or
  // is being pinned in a starter the student did not write.
  const NEW_HERE = ['flex-basis', 'flex', 'align-content', 'flex-shrink'];
  tasksOf(wd3FlexWrap).forEach((page) => {
    // A task that requires the `flex` shorthand may check each of the three
    // values it sets: that is grading one new declaration through its computed
    // parts, not re-grading flex-grow on its own.
    const gradesShorthand = page.checks.some((c) => c.type === 'cssRule' && c.prop === 'flex');
    const positives = page.checks.filter((c) => c.not == null && /^flex|^align-content/.test(c.prop ?? ''));
    assert.ok(positives.length, `${page.id} checks no flex property at all`);
    positives.forEach((c) => {
      if (NEW_HERE.includes(c.prop)) return;
      if (gradesShorthand && ['flex-grow', 'flex-shrink'].includes(c.prop)) return;
      // Anything else has to be present in the starter already, which makes the
      // check a pin rather than the task's lesson.
      assert.match(
        page.starter.css, new RegExp(c.prop.replace('-', '-')),
        `${page.id} grades ${c.prop} as its lesson, and Module 2 already graded that`,
      );
    });
  });
});

test('how many cards per row is graded by the container height, never by rel', () => {
  // `rel` can only say "all in one row" or "none in a row", which is exactly
  // wrong for a wrapped grid of two rows — and the card widths at the three
  // interesting widths come out 327 / 352 / 304, too close together to grade
  // safely. The container's height is 420 / 275 / 129, which is crisp.
  tasksOf(wd3FlexWrap).forEach((page) => {
    page.checks.filter((c) => c.rel).forEach(() => assert.fail(
      `${page.id} uses a rel check, which cannot describe a wrapped grid of two rows`,
    ));
  });
  ['p2-basis-task', 'p4-shorthand-task', 'p8-wont-wrap-task'].forEach((id) => {
    const heights = pageOf(wd3FlexWrap, id).checks
      .filter((c) => c.selector === '#cards' && c.box === 'height');
    assert.ok(heights.length >= 2, `${id} measures the container height at ${heights.length} width(s)`);
  });
});

test('the shorthand task is graded at 620, which is what refuses a media query', () => {
  // The most interesting check in the section. With a 300px basis and a 16px
  // gap, two cards need 616px of content box — a 664px window — so a wrapping
  // row reflows at 664 and a 600/992 ladder reflows at 600. At 620 they
  // disagree: wrap gives one card per row (420px tall) and the ladder gives two
  // (275px). Measured both ways in the browser, and it is the only check here
  // that can refuse a media-query answer to a no-media-query task.
  const checks = pageOf(wd3FlexWrap, 'p4-shorthand-task').checks;
  const discriminating = checks.find((c) => c.at === 620);
  assert.ok(discriminating, 'the shorthand task never measures at 620');
  assert.equal(checks[0].at, 620, 'the 620 check does not lead, so the message that matters is buried');
  assert.equal(discriminating.selector, '#cards');
  assert.equal(discriminating.box, 'height');
  assert.ok(discriminating.min >= 360, 'the 620 floor is low enough that a two-row ladder would pass it');
  assert.match(discriminating.message, /664/, 'the message never says where a wrapping row actually reflows');
  assert.match(
    pageOf(wd3FlexWrap, 'p4-shorthand-task').prompt, /620/,
    'the prompt never tells the student about the 620 check',
  );
});

test('the shorthand task requires all three values, each with its own check', () => {
  // flex: 1 (basis 0) never wraps; flex: 0 1 300px never fills a row; and
  // flex: 1 0 300px overflows a narrow screen instead of wrapping. Each is a
  // different wrong answer and each needs its own message.
  const checks = pageOf(wd3FlexWrap, 'p4-shorthand-task').checks;
  [['flex-basis', 300], ['flex-grow', 1], ['flex-shrink', 1]].forEach(([prop, want]) => {
    const c = checks.find((x) => x.prop === prop && x.approx === want);
    assert.ok(c, `nothing checks the computed ${prop}`);
  });
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'flex' && c.value === '300px'),
    'nothing requires the shorthand, so three separate properties would pass',
  );
});

test('the flex: 1 trap is taught before the task that is about it', () => {
  // `flex: 1` resets the basis to 0, not auto, and a basis of 0 never asks for
  // enough room to be worth wrapping — so a flex-wrap that never wraps is
  // almost always this. Measured: three cards come out 155px wide at 375
  // instead of one per row.
  const taught = wd3FlexWrap.pages.findIndex((p) => p.id === 'p3-shorthand');
  const used = wd3FlexWrap.pages.findIndex((p) => p.id === 'p8-wont-wrap-task');
  assert.ok(taught !== -1 && taught < used, 'the shorthand trap is explained after the task about it');
  const prose = proseOf(wd3FlexWrap.pages[taught]);
  assert.match(prose, /basis it resets to is \*\*`0`\*\*|resets to is/, 'the page never says what flex: 1 resets the basis to');
  assert.match(prose, /155/, 'the page never gives the measured symptom');
  // ...and the starter really is broken in that way.
  assert.match(
    pageOf(wd3FlexWrap, 'p8-wont-wrap-task').starter.css, /flex:\s*1;/,
    'the fix-the-bug starter does not contain the flex: 1 bug',
  );
  assert.match(
    pageOf(wd3FlexWrap, 'p8-wont-wrap-task').starter.css, /flex-wrap:\s*wrap/,
    'the starter has no flex-wrap, so the bug is a different bug',
  );
});

test('align-content is graded as "did the rows stop stretching" plus the value', () => {
  // The only measurable half: in a 420px container the default stretches the
  // two rows to 202px each and flex-start leaves them at 129. center, flex-end
  // and space-between all measure 129 too, so the computed value is what
  // separates those — `layout` measures a box and cannot see a position.
  const checks = pageOf(wd3FlexWrap, 'p10-align-content-task').checks;
  const stretched = checks.find((c) => c.selector === '.card' && c.box === 'height');
  assert.ok(stretched, 'nothing measures whether the rows stopped stretching');
  assert.ok(stretched.max > 129 && stretched.max < 202, `a max of ${stretched.max} does not separate 129 from 202`);
  assert.equal(stretched.at, 768, 'the stretch should be measured where there are two rows');
  assert.ok(
    checks.some((c) => c.prop === 'align-content' && c.value === 'flex-start' && c.selector === '#cards'),
    'nothing checks the computed align-content, so center would pass',
  );
});

test('the align-content task refuses both mix-ups and the removed height', () => {
  const checks = pageOf(wd3FlexWrap, 'p10-align-content-task').checks;
  assert.ok(
    checks.some((c) => c.selector === '.card' && c.prop === 'align-content' && c.not),
    'nothing catches align-content being put on the items',
  );
  assert.ok(
    checks.some((c) => c.selector === '#cards' && c.prop === 'align-items' && c.not),
    'nothing catches align-items being reached for instead',
  );
  assert.ok(
    checks.some((c) => c.selector === '#cards' && c.box === 'height' && c.approx === 420),
    'nothing stops the student removing the height, which also stops the stretching',
  );
  const warning = pageOf(wd3FlexWrap, 'p9-align-content').blocks
    .find((b) => b.type === 'warning' && /align-items/.test(b.md ?? ''));
  assert.ok(warning, 'nothing warns about the align-items/align-content mix-up');
});

test('min-width: 0 is revisited without being re-graded', () => {
  // wd3-audit page 9 already grades it. Page 7 here covers the interaction with
  // flex-basis, which is new, and the quiz examines it — but no task in this
  // section may grade the declaration again.
  const prose = proseOf(pageOf(wd3FlexWrap, 'p7-min-width-zero'));
  assert.match(prose, /min-width: 0/, 'page 7 never mentions min-width: 0');
  assert.match(prose, /does not fight the 300px basis|does not fight/, 'the basis interaction is never explained');
  tasksOf(wd3FlexWrap).forEach((page) => {
    page.checks.forEach((c) => assert.ok(
      !(c.prop === 'min-width' && c.not == null),
      `${page.id} re-grades min-width, which wd3-audit page 9 already graded`,
    ));
  });
  assert.ok(
    pageOf(wd3FlexWrap, 'p11-quiz-wrap-up').questions.some((q) => /min-width/.test(q.explanation)),
    'the min-width interaction is never examined',
  );
});

test('the wrap-strategy page makes the argument against a ladder concretely', () => {
  // Three claims, each of which is the reason to prefer wrapping, and the
  // third is the strongest and least obvious.
  const prose = proseOf(pageOf(wd3FlexWrap, 'p6-wrap-strategy'));
  assert.match(prose, /664/, 'the page never says where a wrapping row actually reflows');
  assert.match(prose, /sidebar/, 'the page never makes the container-versus-window argument');
  assert.match(prose, /added|eleven/, 'the page never says what happens when a card is added');
  // ...and it is honest about when a query is still needed.
  assert.match(prose, /You need a query|still need a breakpoint/, 'the page never says when a query IS right');
});

// --- Section 6: wd3-grid ----------------------------------------------------

test('wd3-grid is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd3Grid from '\.\/wd3-grid'/);
  assert.match(
    indexSource,
    /id: 'wd3-grid', title: 'CSS Grid for Responsive Layout', duration: '30 min', section: wd3Grid/,
  );
});

test('wd3-grid covers every syllabus bullet', () => {
  // CLAUDEwd3-5.md Module 3 Section 6: display: grid, grid-template-columns
  // and gap; repeat(auto-fit, minmax(240px, 1fr)); grid-column spans.
  const ids = wd3Grid.pages.map((p) => p.id);
  ['p1-grid-basics', 'p3-repeat', 'p4-auto-fit', 'p7-auto-fill', 'p9-spans', 'p11-grid-vs-flex']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
  const prose = allProse(wd3Grid);
  ['grid-template-columns', 'repeat(auto-fit, minmax(240px, 1fr))', 'grid-column', 'minmax(']
    .forEach((thing) => assert.ok(prose.includes(thing), `${thing} is never explained`));
});

test('no check compares a resolved grid track list', () => {
  // Computed grid-template-columns is a RESOLVED list of pixels:
  // `repeat(3, 1fr)` reports back as "304px 304px 304px" at a 992px frame. So
  // it cannot tell 1fr from 33% from 304px, and resolving an authored track
  // list through an absolutely positioned probe element has the same problem
  // `display` does. Every "which track definition is this" question in this
  // section is answered by `cssRule` on the source plus geometry on the result.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      if (c.prop !== 'grid-template-columns') return;
      assert.equal(
        c.type, 'cssRule',
        `${page.id} grades grid-template-columns with a ${c.type} check, and the computed value is a resolved pixel list`,
      );
    });
  });
});

test('wd3-grid reads display from the source and proves the result by geometry', () => {
  // The blockification rule from Module 2 Section 4, restated for the second
  // display value this course teaches.
  tasksOf(wd3Grid).forEach((page) => {
    const display = page.checks.filter((c) => c.prop === 'display');
    if (!display.length) return;
    display.forEach((c) => assert.equal(
      c.type, 'cssRule',
      `${page.id} checks display with a ${c.type} check, which the probe element blockifies`,
    ));
  });
  ['p2-grid-task', 'p6-auto-fit-task'].forEach((id) => {
    const checks = pageOf(wd3Grid, id).checks;
    assert.ok(
      checks.some((c) => c.type === 'cssRule' && c.prop === 'display' && c.value === 'grid'),
      `${id} never requires display: grid`,
    );
    assert.ok(
      checks.some((c) => c.type === 'layout'),
      `${id} never measures whether the grid actually happened`,
    );
  });
});

test('the auto-fit task is graded at the width where a fixed count differs', () => {
  // Measured: repeat(3, 1fr) is 275px tall at 375, at 768 AND at 992 —
  // identical, because a grid does not reflow on its own. auto-fit is
  // 857 / 420 / 275. So 375 is the width that tells them apart, and it leads.
  const checks = pageOf(wd3Grid, 'p6-auto-fit-task').checks;
  assert.equal(checks[0].at, 375, 'the auto-fit task does not lead with the 375 measurement');
  assert.ok(checks[0].min >= 600, 'the 375 floor is low enough that a fixed three-column grid would pass');
  const widths = new Set(checks.filter((c) => c.at).map((c) => c.at));
  [375, 768, 992].forEach((w) => assert.ok(widths.has(w), `the auto-fit task never measures at ${w}`));
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.value === 'auto-fit'),
    'nothing requires auto-fit, so a count plus two media queries would pass',
  );
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && /minmax\(240px/.test(c.value ?? '')),
    'nothing requires the minmax, and auto-fit alone has nothing to count',
  );
});

test('the auto-fill page and task rest on the measured difference', () => {
  // With six items and three columns the two keywords are IDENTICAL at every
  // width. They only differ when there are fewer items than tracks: measured at
  // 992 with two cells, auto-fill gives 304px cells and auto-fit gives 464px,
  // with the third track resolving to 0px. That is why page 8's fixture has two
  // cells in it and not six.
  const prose = proseOf(pageOf(wd3Grid, 'p7-auto-fill'));
  assert.match(prose, /304/, 'the page never gives the auto-fill measurement');
  assert.match(prose, /464/, 'the page never gives the auto-fit measurement');
  assert.match(prose, /identical/, 'the page never says the two are the same with enough items');
  const page = pageOf(wd3Grid, 'p8-fix-the-gallery');
  assert.equal(
    (page.starter.html.match(/class="cell"/g) || []).length, 2,
    'the fix-the-gallery fixture does not have exactly two cells, so the two keywords behave the same',
  );
  assert.match(page.starter.css, /auto-fill/, 'the starter does not contain the auto-fill bug');
  const measured = page.checks.find((c) => c.box === 'width' && c.at === 992);
  assert.ok(measured && measured.min >= 400 && measured.min < 464,
    'the 992 floor does not separate the 304 cells from the 464 ones');
});

test('the fix-the-gallery task refuses a hard-coded count at the narrow width', () => {
  // repeat(2, 1fr) makes these two cells fill a laptop row and is a claim about
  // how many pieces there are. At 375 it gives two columns of 155 where
  // auto-fit gives one of 312, which is what catches it.
  const narrow = pageOf(wd3Grid, 'p8-fix-the-gallery').checks
    .find((c) => c.box === 'width' && c.at === 375);
  assert.ok(narrow, 'nothing measures the gallery at phone width');
  assert.ok(narrow.min >= 250, 'the 375 floor is low enough that two 155px columns would pass');
  assert.match(narrow.message, /hard-coded/, 'the message never names the mistake');
});

test('the span task grades the overflow trap first, and requires both halves', () => {
  // Measured: at 375 an auto-fit grid has one column, so `span 2` makes the
  // grid create a second implicit column and the spanning cell comes out 363px
  // inside a 327px container. It is the half everybody forgets, so it leads.
  const checks = pageOf(wd3Grid, 'p10-span-task').checks;
  assert.equal(checks[0].at, 375, 'the span task does not lead with the overflow measurement');
  assert.ok(checks[0].max <= 340, 'the 375 ceiling is high enough that a 363px overflow would pass');
  assert.match(checks[0].message, /invent|extra column|second column/, 'the message never explains the overflow');
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.value === 'span 2' && c.media == null),
    'nothing requires the span itself',
  );
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.value === 'span 1' && c.media === 'width < 600px'),
    'nothing requires the narrow reset, without which the span overflows a phone',
  );
});

test('the span task uses the range syntax rather than a Module 2 condition', () => {
  // `(width < 600px)` is the Section 4 spelling and is NOT one of the two
  // conditions Module 2 graded, so the reset can be graded without
  // re-grading Module 2 — see MODULE_2_GRADED_MEDIA above.
  const reset = pageOf(wd3Grid, 'p10-span-task').checks.find((c) => c.media != null);
  assert.ok(reset, 'the span task grades no media condition at all');
  assert.match(reset.media, /width\s*<\s*600px/, 'the reset is not written in the range syntax');
  assert.ok(!MODULE_2_GRADED_MEDIA.includes(reset.media), 'the reset re-grades a Module 2 condition');
  assert.match(
    pageOf(wd3Grid, 'p10-span-task').prompt, /width < 600px/,
    'the prompt never states the condition the check looks for',
  );
});

test('the span task stops every cell being featured', () => {
  const guard = pageOf(wd3Grid, 'p10-span-task').checks
    .find((c) => c.selector === '.cell' && c.not != null);
  assert.ok(guard, 'nothing catches the span being put on .cell rather than on .feature');
  const ordinary = pageOf(wd3Grid, 'p10-span-task').checks
    .find((c) => c.selector === '.cell:last-child' && c.box === 'width');
  assert.ok(ordinary, 'nothing checks that an ordinary cell stayed one column wide');
  assert.equal(ordinary.approx, 304);
});

test('wd3-grid closes the module by naming what the six sections add up to', () => {
  // The last content page of the last section is the only place that can, and
  // the thread running through sections 2, 5 and 6 is the thing worth leaving
  // a student with.
  const prose = proseOf(pageOf(wd3Grid, 'p11-grid-vs-flex'));
  assert.match(prose, /not media queries/, 'the closing page never states the module\'s argument');
  assert.match(prose, /Module Challenge/, 'the closing page never says what comes next');
  assert.match(prose, /Module 4/, 'the closing page never points at the next module');
  // ...and it is honest about when flexbox is still the answer.
  assert.match(prose, /navbar/, 'the closing page never says what flexbox is still for');
});

// --- The module is now complete ---------------------------------------------

test('all six sections are written, and SECTIONS has no nulls left', () => {
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.ok(list.includes('wd3-grid'), 'SECTIONS could not be found in index.js');
  assert.doesNotMatch(list, /section: null/, 'a section is still unwritten');
  assert.equal(written.length, 6, 'the module should have six written sections');
});

test('no section uses a CSS feature a LATER section teaches', () => {
  // The real prerequisite rule, and it is about what the code DOES rather than
  // about what the prose says. A page is welcome to point forward — wd3-audit
  // page 6 deliberately promises that Section 3 will fix the image problem,
  // and wd3-images page 1 picks that promise up — but no example, starter or
  // solution may USE something the student has not met.
  //
  // Read as: by the time you reach section N, everything on the left of its row
  // is still in the future.
  const FORWARD = {
    'wd3-audit': [
      /clamp\(/, /\d\s*(vw|vh|vmin|vmax)/, /\d\s*ch/,
      /object-fit/, /aspect-ratio/,
      /flex-basis/, /(^|[\s;{])flex:/, /align-content/,
      /display:\s*grid/, /grid-template/,
    ],
    'wd3-units': [
      /object-fit/, /aspect-ratio/,
      /flex-basis/, /(^|[\s;{])flex:/, /align-content/,
      /display:\s*grid/, /grid-template/,
    ],
    'wd3-images': [
      /flex-basis/, /(^|[\s;{])flex:/, /align-content/,
      /display:\s*grid/, /grid-template/,
    ],
    'wd3-breakpoints': [
      /flex-basis/, /align-content/, /display:\s*grid/, /grid-template/,
    ],
    'wd3-flex-wrap': [/display:\s*grid/, /grid-template/],
    'wd3-grid': [],
  };

  written.forEach((section) => {
    const banned = FORWARD[section.id];
    assert.ok(banned, `${section.id} has no forward-feature list, so nothing is checked`);
    authoredCss(section).forEach(([where, css]) => {
      const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
      banned.forEach((pattern) => assert.doesNotMatch(
        code, pattern,
        `${where} uses ${pattern} , which a later section of this module teaches`,
      ));
    });
  });
});

// --- The module is not released yet -----------------------------------------

test('Module 3 is still unreleased, and Module 2 has not been released either', () => {
  // MODULE_3_RELEASED is the one line the release phase flips, and nothing in
  // the content phases may touch it — nor Module 2's.
  const registry = readFileSync(fileURLToPath(new URL('../index.js', import.meta.url)), 'utf8');
  assert.match(registry, /MODULE_3_RELEASED\s*=\s*false/, 'Module 3 has been released early');
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/, 'Module 2 has been released by a Module 3 change');
});

test('the module metadata still says six sections, with a challenge and a project', () => {
  // The challenge and the project are both built and registered, and their own
  // shapes are asserted in challenge.test.mjs and project.test.mjs. What this
  // guards is the thing those two files cannot see: that neither of them became
  // a SECTION on the way in, which would count it as a lesson everywhere in
  // the app.
  assert.match(indexSource, /export const CHALLENGE = wd3Challenge/);
  assert.match(indexSource, /export const PROJECT = wd3Project/);
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.equal([...list.matchAll(/id: 'wd3-/g)].length, 6, 'SECTIONS no longer lists six sections');
});
