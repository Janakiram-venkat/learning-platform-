// Headless checks over the Module 2 lesson data.
//
//   node --test src/data/webdev/module2/sections.test.mjs
//
// What this CANNOT do: grade a task. Task checks read the DOM and computed
// styles inside the sandboxed frame, and there is no DOM in Node. Proving
// "starter fails, solution passes" needs a browser — see module1/sections.test.mjs
// for the same caveat.
//
// What it CAN do, and does: the structural rules, the registration, and the one
// rule that is easy to break and invisible when broken — using a selector the
// course has not taught yet.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { checkSection } from '../../../lib/webdev/validate.js';
import { DEFAULT_GRADING_WIDTH } from '../../../lib/webdev/sandbox.js';
import wd2Intro from './wd2-intro.js';
import wd2Selectors from './wd2-selectors.js';
import wd2TextColors from './wd2-text-colors.js';
import wd2BoxModel from './wd2-box-model.js';
import wd2Flexbox from './wd2-flexbox.js';
import wd2Responsive from './wd2-responsive.js';

// index.js is read as text rather than imported: its own imports are
// extensionless (Vite resolves those, Node does not), and the registration is
// what needs checking anyway.
const indexSource = readFileSync(fileURLToPath(new URL('./index.js', import.meta.url)), 'utf8');

const FILE_KEYS = ['html', 'css', 'js'];

const written = [wd2Intro, wd2Selectors, wd2TextColors, wd2BoxModel, wd2Flexbox, wd2Responsive];
const pageOf = (section, id) => section.pages.find((p) => p.id === id);
const tasksOf = (section) => section.pages.filter((p) => p.type === 'task');

/**
 * Every bit of CSS this section ships for a student to READ or START from:
 * example files, task starters, task solutions. Hints are markdown and are
 * covered separately where it matters.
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
 * rather than off the outline. Module 2 may not introduce one of its own
 * without teaching it first, and the cheapest way to enforce that is to compare
 * against this list.
 */
const MODULE_1_TAGS = new Set([
  'html', 'head', 'title', 'body', 'meta', 'link', 'style', 'script',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'strong', 'em', 'b', 'i', 'br', 'hr',
  'a', 'img', 'ul', 'ol', 'li', 'div',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'form', 'label', 'input', 'textarea', 'button',
]);

// --- Structure --------------------------------------------------------------

test('every written section passes the validator', () => {
  written.forEach((section) => {
    assert.deepEqual(checkSection(section), [], `${section.id} has validator problems`);
  });
});

test('wd2-intro is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd2Intro from '\.\/wd2-intro'/);
  assert.match(indexSource, /id: 'wd2-intro', title: 'Intro to CSS', duration: '25 min', section: wd2Intro/);
});

test('wd2-intro covers all four syllabus bullets', () => {
  // CLAUDEwd2.md Section 1: what CSS is, the three ways to add it, rule
  // anatomy, comments. One page each at minimum, so a reshuffle cannot quietly
  // drop one.
  const ids = wd2Intro.pages.map((p) => p.id);
  ['p1-what-css-is', 'p2-rule-anatomy', 'p5-three-places', 'p7-comments']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
});

test('every task in every section is required, so none can be skipped past', () => {
  written.forEach((section) => tasksOf(section)
    .forEach((p) => assert.equal(p.required, true, `${section.id} / ${p.id} is not required`)));
});

test('every task solution actually differs from its starter', () => {
  written.flatMap(tasksOf).forEach((p) => {
    const changed = ['html', 'css', 'js'].some(
      (k) => p.solution[k] != null && p.solution[k] !== p.starter[k],
    );
    assert.ok(changed, `${p.id}'s solution is identical to its starter`);
  });
});

test('every task has a hint, because every one of them can be got stuck on', () => {
  written.flatMap(tasksOf).forEach((p) => assert.ok(p.hint?.trim(), `${p.id} has no hint`));
});

// --- Progressive dependency -------------------------------------------------

test('no class or id selector appears anywhere — Section 2 teaches those', () => {
  // The rule from CLAUDE.md §10: never use a concept before its prerequisite
  // lesson has taught it. This section is element selectors only, and a stray
  // `.card` in a check or an example would teach by accident.
  const selectors = [];
  wd2Intro.pages.forEach((page) => {
    (page.checks || []).forEach((c) => c.selector && selectors.push([page.id, c.selector]));
  });
  assert.ok(selectors.length, 'no checks found at all, which cannot be right');

  selectors.forEach(([pageId, selector]) => {
    assert.doesNotMatch(
      selector, /[.#][A-Za-z_-]/,
      `${pageId} has a class/id selector "${selector}" — Section 1 is element selectors only`,
    );
  });
});

test('no authored CSS uses a class or id selector either', () => {
  // The examples and starters teach by being read, so they are held to the
  // same rule as the checks.
  const sources = [];
  wd2Intro.pages.forEach((page) => {
    if (page.starter?.css) sources.push([`${page.id} starter`, page.starter.css]);
    if (page.solution?.css) sources.push([`${page.id} solution`, page.solution.css]);
    (page.blocks || []).forEach((b, i) => {
      if (b.type === 'example' && b.files?.css) sources.push([`${page.id} example #${i + 1}`, b.files.css]);
    });
  });

  sources.forEach(([where, css]) => {
    // Strip comments first: prose inside one is not a selector.
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    // A selector is whatever sits before a `{`. Only those are checked, so a
    // decimal in a value (`line-height: 1.6`) is not mistaken for a class.
    const preludes = [...code.matchAll(/(^|\})([^{}]*)\{/g)].map((m) => m[2].trim());
    preludes.forEach((prelude) => {
      assert.doesNotMatch(
        prelude, /[.#][A-Za-z_-]/,
        `${where} selects "${prelude}" — Section 1 is element selectors only`,
      );
    });
  });
});

test('wd2-selectors uses no box-model or layout property', () => {
  // Those are genuinely later CONCEPTS — the box model is Section 4, flexbox is
  // Section 5 — and this section's lesson is selectors, so a property the
  // student cannot read yet is noise. Colour and font properties are fair game
  // as vehicles: Module 1 already used them unexplained, and a selector has to
  // change something visible to be demonstrated at all.
  //
  // Scoped to wd2-selectors on purpose: wd2-intro's "look what CSS can do"
  // example uses one decorative `padding` on the body, which predates this rule
  // and is not worth churning a shipped section over.
  const banned = /\b(padding|margin|border|display|flex|flex-direction|position|width|height)\s*:/;
  const sources = [];
  wd2Selectors.pages.forEach((page) => {
    if (page.starter?.css) sources.push([`${page.id} starter`, page.starter.css]);
    if (page.solution?.css) sources.push([`${page.id} solution`, page.solution.css]);
    (page.blocks || []).forEach((b, i) => {
      if (b.type === 'example' && b.files?.css) sources.push([`${page.id} example #${i + 1}`, b.files.css]);
    });
  });
  sources.forEach(([where, css]) => {
    assert.doesNotMatch(css, banned, `${where} uses a property taught in a later section`);
  });
});

test('wd2-selectors is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd2Selectors from '\.\/wd2-selectors'/);
  assert.match(
    indexSource,
    /id: 'wd2-selectors', title: 'Selectors and the Cascade', duration: '30 min', section: wd2Selectors/,
  );
});

test('wd2-selectors covers all four syllabus bullets', () => {
  // CLAUDEwd2.md Section 2: element/class/id selectors, grouping and
  // descendant/child, pseudo-classes, specificity and the cascade.
  const ids = wd2Selectors.pages.map((p) => p.id);
  ['p2-class-and-id', 'p5-combining', 'p7-pseudo-classes', 'p9-specificity']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
});

test('wd2-selectors is where the class attribute is introduced', () => {
  // Module 1 never used `class` once — it taught `id` (form labels, link
  // anchors) and nothing else. So this section has to teach the attribute as
  // well as the selector, and page 2 is where that happens.
  const page = pageOf(wd2Selectors, 'p2-class-and-id');
  const prose = page.blocks.filter((b) => b.md).map((b) => b.md).join('\n');
  assert.match(prose, /class="special"/, 'the class attribute is never shown in HTML form');
  assert.match(prose, /\.special/, 'the class selector is never shown in CSS form');
});

// --- The specificity task ---------------------------------------------------

test('the losing rule really does lose: a class against an id', () => {
  const css = pageOf(wd2Selectors, 'p10-specificity-bug').starter.css;
  // An id rule setting the colour...
  assert.match(css, /#todays-special\s*\{[^}]*color:\s*black/, 'the id rule no longer sets a colour');
  // ...and the student's class rule, which cannot beat it.
  assert.match(css, /\.highlight\s*\{[^}]*color:\s*crimson/, 'the losing class rule is gone');
  // The class rule must come LAST, or the task does not demonstrate that
  // source order loses to specificity.
  assert.ok(
    css.indexOf('.highlight') > css.indexOf('#todays-special'),
    'the class rule must be last in the file, or "it is last and still loses" is not shown',
  );
});

test('the specificity task leads with its `not` check, which is what explains the bug', () => {
  // `not` fails with "found color: rgb(0, 0, 0), which is the value this is
  // meant to change" — the sentence that tells a student their rule is losing
  // rather than merely wrong. A `value` check first would bury it.
  const checks = pageOf(wd2Selectors, 'p10-specificity-bug').checks;
  assert.equal(checks[0].type, 'style');
  assert.equal(checks[0].not, 'black', 'the first check is no longer the `not` diagnostic');
  assert.equal(checks[1].value, 'crimson', 'the second check should pin the target colour');
});

test('the specificity task cannot be passed by deleting the rule that beats you', () => {
  // The #todays-special rule also sets font-size, and a check pins it. Without
  // that, "delete the competition" passes the task without meeting the idea.
  const page = pageOf(wd2Selectors, 'p10-specificity-bug');
  assert.match(page.starter.css, /font-size:\s*30px/);
  assert.ok(
    page.checks.some((c) => c.prop === 'font-size' && c.approx === 30),
    'nothing stops the student deleting the id rule instead of out-specifying it',
  );
});

test('hover is checked with cssRule, because nothing computed can see a hover state', () => {
  const checks = pageOf(wd2Selectors, 'p8-pseudo-task').checks;
  const hover = checks.find((c) => c.selector?.includes(':hover'));
  assert.ok(hover, 'the pseudo-class task never checks the :hover rule');
  assert.equal(
    hover.type, 'cssRule',
    'a style check for :hover would grade a state the page is not in, and always fail',
  );
});

test('each pseudo-class and descendant task guards against the over-broad selector', () => {
  // The failure mode these tasks exist to teach is `li` instead of
  // `li:first-child`, and `a` instead of `#menu a`. Both pass the positive
  // check by accident, so each task needs a `not` check on an element the
  // narrow selector must NOT reach.
  ['p6-combining-task', 'p8-pseudo-task'].forEach((id) => {
    const checks = pageOf(wd2Selectors, id).checks;
    assert.ok(
      checks.some((c) => c.not != null),
      `${id} has no "not" check, so an over-broad selector would pass it`,
    );
  });
});

test('no example caption uses markdown, because captions are not rendered as markdown', () => {
  // RunnableExample drops `caption` straight into a <figcaption> as text — only
  // `md` blocks go through react-markdown. So a backtick or a ** in a caption
  // shows up literally on the page. All 22 of Module 1's captions are plain
  // prose; this keeps Module 2 honest about the same convention.
  written.forEach((section) => {
    section.pages.forEach((page) => {
      (page.blocks || []).forEach((b) => {
        if (b.type !== 'example' || !b.caption) return;
        assert.doesNotMatch(
          b.caption, /`|\*\*/,
          `${section.id} / ${page.id} has markdown in a caption, which renders literally`,
        );
      });
    });
  });
});

test('the CSS examples never use an HTML comment, which page 7 warns about', () => {
  wd2Intro.pages.forEach((page) => {
    (page.blocks || []).forEach((b) => {
      if (b.type === 'example' && b.files?.css) {
        assert.doesNotMatch(b.files.css, /<!--/, `${page.id} has an HTML comment inside CSS`);
      }
    });
  });
});

// --- The two bug-fix tasks --------------------------------------------------

test('the broken stylesheet really is broken in the two documented ways', () => {
  const css = pageOf(wd2Intro, 'p8-fix-the-stylesheet').starter.css;
  // A missing semicolon, which takes the declaration AFTER it down too...
  assert.match(css, /color:\s*navy\s*\n/, 'the missing semicolon has been "tidied" away');
  // ...and a rule commented out.
  assert.match(css, /\/\*\s*p\s*\{[\s\S]*?\}\s*\*\//, 'the commented-out p rule is gone');
});

test('the inline-styles task starts with style attributes and ends with none', () => {
  const page = pageOf(wd2Intro, 'p6-move-inline-out');
  assert.match(page.starter.html, /style="/, 'the starter has no inline styles to move');
  assert.doesNotMatch(page.solution.html, /style="/, 'the solution still has an inline style');
  // The check that makes the task the task: the two style checks pass on the
  // starter already, because getComputedStyle reports the inline style too.
  assert.ok(
    page.checks.some((c) => c.type === 'dom' && c.count === 0),
    'nothing enforces that the style attributes were actually removed',
  );
});

// --- Section 3: wd2-text-colors ---------------------------------------------

test('wd2-text-colors is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd2TextColors from '\.\/wd2-text-colors'/);
  assert.match(
    indexSource,
    /id: 'wd2-text-colors', title: 'Text, Colors and Backgrounds', duration: '30 min', section: wd2TextColors/,
  );
});

test('wd2-text-colors covers all four syllabus bullets', () => {
  // CLAUDEwd2.md Section 3: the text properties, colour formats, units, and
  // backgrounds. One page each at minimum, so a reshuffle cannot drop one.
  const ids = wd2TextColors.pages.map((p) => p.id);
  ['p1-text-properties', 'p3-color-formats', 'p6-units', 'p8-readable-text', 'p10-backgrounds']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
});

test('wd2-text-colors uses no box-model or layout property', () => {
  // padding/margin/border/width/height/display are Section 4 and flexbox is
  // Section 5. A property the student cannot read yet is noise, and this is the
  // rule that is invisible once broken.
  const banned = /\b(padding|margin|border|box-sizing|display|flex|flex-direction|justify-content|align-items|gap|position)\s*:/;
  authoredCss(wd2TextColors).forEach(([where, css]) => {
    assert.doesNotMatch(css, banned, `${where} uses a property taught in a later section`);
  });
});

test('wd2-text-colors introduces no HTML element Module 1 did not teach', () => {
  // Module 1 never used <nav>, <section>, <header>, <footer> or <span>, so this
  // section cannot either — the outline's wording is not the curriculum.
  tagsUsedBy(wd2TextColors).forEach((tag) => {
    assert.ok(
      MODULE_1_TAGS.has(tag),
      `wd2-text-colors uses <${tag}>, which the course has not taught — teach it first or pick another element`,
    );
  });
});

test('wd2-text-colors relies on no inheritance, because nothing has taught it', () => {
  // The trap this guards: `body { font-family: ... }` and then checking an h1,
  // which works in a browser and is unexplainable to a student who has only
  // been taught selectors. Where several elements want one font, the section
  // uses a grouped selector instead.
  authoredCss(wd2TextColors).forEach(([where, css]) => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const bodyRules = [...code.matchAll(/(^|\})\s*body\s*\{([^}]*)\}/g)].map((m) => m[2]);
    bodyRules.forEach((body) => {
      assert.doesNotMatch(
        // The lookbehind keeps `background-color` out of it: a background is
        // painted on the body itself and inherits nothing.
        body, /(?<![-\w])(font-family|font-size|font-weight|line-height|text-align|color)\s*:/,
        `${where} sets an inherited text property on body, which only works through inheritance`,
      );
    });
  });
});

test('no background-image in wd2-text-colors points at a file that cannot exist', () => {
  // A srcDoc frame has no base URL, and the sandbox's sample images are wired
  // to <img srcset>, not to CSS. So `url(...)` is taught in prose only, and
  // everything RUNNABLE uses a gradient. A url() in a starter or a solution
  // would be a rule that silently does nothing in front of a student.
  authoredCss(wd2TextColors).forEach(([where, css]) => {
    assert.doesNotMatch(
      css, /url\s*\(/,
      `${where} uses url(), which cannot resolve in the sandbox — use a linear-gradient`,
    );
  });
});

test('the url() half of background-image is still taught, and says why it will not run', () => {
  const page = pageOf(wd2TextColors, 'p10-backgrounds');
  const prose = page.blocks.filter((b) => b.md).map((b) => b.md).join('\n');
  assert.match(prose, /url\(/, 'background-image: url(...) is never shown at all');
  assert.ok(
    page.blocks.some((b) => b.type === 'tip' && /no image files/.test(b.md)),
    'nothing explains why the examples use gradients rather than files',
  );
});

test('every colour-format and unit task pins the FORMAT, not just the computed value', () => {
  // getComputedStyle reports `rgb(181, 101, 29)` whether you typed the hex, the
  // rgb() or a name that matched, and reports px whatever unit you wrote. So
  // the format only survives in the source: each of these tasks needs cssRule
  // checks alongside its style checks, or "write it in rem" is unenforceable.
  ['p4-color-formats-task', 'p7-units-task'].forEach((id) => {
    const checks = pageOf(wd2TextColors, id).checks;
    assert.ok(
      checks.filter((c) => c.type === 'cssRule').length >= 2,
      `${id} grades only computed values, so writing px for rem (or a name for a hex) would pass`,
    );
  });
});

test('every wd2-text-colors task guards against an over-broad selector', () => {
  // Each of these tasks can be passed by styling MORE than was asked — `p`
  // instead of `.tagline`, a group instead of one heading — because the wanted
  // element is inside the wrong answer. A `not` check on an element that must
  // not move is the only thing that catches it.
  tasksOf(wd2TextColors).forEach((page) => {
    assert.ok(
      page.checks.some((c) => c.not != null),
      `${page.id} has no "not" check, so an over-broad selector would pass it`,
    );
  });
});

test('the readability task refuses centred body text, which is the trap it teaches', () => {
  const page = pageOf(wd2TextColors, 'p9-readability-task');
  const guard = page.checks.find((c) => c.prop === 'text-align' && c.not != null);
  assert.ok(guard, 'nothing stops `p { text-align: center }` passing the tagline check');
  assert.equal(guard.selector, '#hours', 'the guard should watch a paragraph that must NOT move');
});

test('every wd2-text-colors section ends on a quiz', () => {
  // The shape every section in this module shares: a quiz is the last page.
  written.forEach((section) => {
    const last = section.pages[section.pages.length - 1];
    assert.equal(last.type, 'quiz', `${section.id} does not end on a quiz`);
  });
});

// --- Section 4: wd2-box-model -----------------------------------------------

test('wd2-box-model is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd2BoxModel from '\.\/wd2-box-model'/);
  assert.match(
    indexSource,
    /id: 'wd2-box-model', title: 'The Box Model', duration: '30 min', section: wd2BoxModel/,
  );
});

test('wd2-box-model covers all four syllabus bullets', () => {
  // CLAUDEwd2.md Section 4: the four layers, width/height plus box-sizing,
  // display block/inline/inline-block, margin collapsing and margin: auto.
  const ids = wd2BoxModel.pages.map((p) => p.id);
  ['p1-four-layers', 'p3-width-height', 'p4-box-sizing', 'p7-display', 'p9-collapse-and-auto']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
});

test('wd2-box-model uses no flexbox, which is the next section', () => {
  // `display` is introduced here with block/inline/inline-block only. The pill
  // row on page 8 is a row *because* inline-block keeps it in one, and reaching
  // for flex would both spoil that and use a concept the student cannot read.
  const banned = /(display\s*:\s*(inline-)?flex|flex-direction|flex-wrap|justify-content|align-items|flex-grow|(^|[\s;{])gap\s*:)/;
  authoredCss(wd2BoxModel).forEach(([where, css]) => {
    assert.doesNotMatch(css, banned, `${where} uses flexbox, which Section 5 teaches`);
  });
});

test('wd2-box-model introduces no HTML element Module 1 did not teach', () => {
  tagsUsedBy(wd2BoxModel).forEach((tag) => {
    assert.ok(
      MODULE_1_TAGS.has(tag),
      `wd2-box-model uses <${tag}>, which the course has not taught — teach it first or pick another element`,
    );
  });
});

test('wd2-box-model relies on no inheritance, because nothing has taught it', () => {
  authoredCss(wd2BoxModel).forEach(([where, css]) => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    [...code.matchAll(/(^|\})\s*body\s*\{([^}]*)\}/g)].map((m) => m[2]).forEach((body) => {
      assert.doesNotMatch(
        body, /(?<![-\w])(font-family|font-size|font-weight|line-height|text-align|color)\s*:/,
        `${where} sets an inherited text property on body`,
      );
    });
  });
});

// --- The box-sizing bug task ------------------------------------------------

test('the overflow bug really overflows: 300 of width in a 300px column', () => {
  // The brief's requirement: one "fix the bug" task where content-box makes a
  // box overflow. The starter has to actually overflow, or the preview the
  // student is asked to look at shows nothing wrong.
  const css = pageOf(wd2BoxModel, 'p5-overflow-bug').starter.css;
  assert.match(css, /#column\s*\{[^}]*width:\s*300px/, 'the column is no longer 300px');
  assert.match(css, /\.card\s*\{[^}]*width:\s*300px/, 'the card is no longer 300px');
  assert.match(css, /\.card\s*\{[^}]*padding:\s*20px/, 'the card has no padding, so it would fit');
  assert.match(css, /\.card\s*\{[^}]*border:\s*2px/, 'the card has no border');
  assert.doesNotMatch(css, /box-sizing/, 'the starter already contains the fix');
});

test('the overflow bug is measured as real geometry, not as a computed width', () => {
  // A `style` check on `width` reports the declared 300px even while the box
  // renders at 344, so the task would pass before it was fixed. Only a layout
  // box measurement sees the overflow.
  const checks = pageOf(wd2BoxModel, 'p5-overflow-bug').checks;
  const measured = checks.find((c) => c.type === 'layout' && c.box === 'width');
  assert.ok(measured, 'nothing measures what the card really renders at');
  assert.equal(measured.approx, 300);
});

test('the overflow bug cannot be passed by shrinking the width or deleting the padding', () => {
  // The two shortcuts that make the symptom go away without the idea: change
  // 300 to 256, or delete the padding and border. Each needs its own check.
  const checks = pageOf(wd2BoxModel, 'p5-overflow-bug').checks;
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'width' && c.value === '300px'),
    'nothing stops the student shrinking the width to 256px',
  );
  assert.ok(
    checks.some((c) => c.prop === 'padding-left' && c.approx === 20),
    'nothing stops the student deleting the padding',
  );
  assert.ok(
    checks.some((c) => c.prop === 'border-left-width' && c.approx === 2),
    'nothing stops the student deleting the border',
  );
  assert.ok(
    checks.some((c) => c.prop === 'box-sizing' && c.value === 'border-box'),
    'nothing requires the actual fix',
  );
});

// --- display and margins ----------------------------------------------------

test('the display task asks whether the pills ended up in a row, not what was typed', () => {
  // `display: inline-block` in the source proves the student typed it. A
  // `rel: sameRow` measurement proves the row happened — and those come apart
  // the moment anything else (a width, a stray `display: block`) interferes.
  const checks = pageOf(wd2BoxModel, 'p8-display-task').checks;
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.rel === 'sameRow'),
    'nothing checks that the pills are actually side by side',
  );
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.box === 'width' && c.approx === 120),
    'nothing measures the pills rendered width, so an inline element would pass',
  );
});

test('the centering task leads with the check that explains the failure', () => {
  // "I wrote margin: 0 auto and nothing happened" is the failure students hit,
  // and it happens when the box has no width: auto then resolves to 0. The
  // `not: 0px` check is the one whose message says so, so it goes first.
  const checks = pageOf(wd2BoxModel, 'p10-centering-task').checks;
  assert.equal(checks[0].prop, 'margin-left');
  assert.equal(checks[0].not, '0px', 'the first check is no longer the auto-margin diagnostic');
  assert.match(checks[0].message, /width/, 'the diagnostic does not mention the missing width');
});

test('the centering task cannot be passed with a hard-coded margin', () => {
  const checks = pageOf(wd2BoxModel, 'p10-centering-task').checks;
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'margin' && c.value === 'auto'),
    'a hard-coded margin-left would centre the box at 1100px and pass every check',
  );
});

test('margin collapsing is taught and examined, even though no task can measure it', () => {
  // No checker can measure the gap between two boxes, so this bullet is
  // deliberately content plus quiz rather than a task. The test is here so a
  // later reshuffle cannot drop it entirely.
  const prose = pageOf(wd2BoxModel, 'p9-collapse-and-auto').blocks
    .filter((b) => b.md).map((b) => b.md).join('\n');
  assert.match(prose, /collaps/i, 'margin collapsing is never explained');
  const quiz = pageOf(wd2BoxModel, 'p11-quiz-wrap-up').questions;
  assert.ok(
    quiz.some((q) => /collaps/i.test(q.explanation)),
    'margin collapsing is never examined',
  );
});

test('no style check in this module compares a `display` value', () => {
  // The sandbox resolves an authored value through an absolutely positioned
  // probe element (see resolveStyle in lib/webdev/sandbox.js), and absolute
  // positioning BLOCKIFIES display: `inline-block` resolves to `block`, so a
  // `style` check on display can neither pass when it should nor fail when it
  // should. The answer is a `cssRule` check for what was written plus a
  // `layout` check for what happened, which is what page 8 does. This test
  // exists because the symptom — a correct solution failing — is baffling.
  written.flatMap((s) => s.pages).forEach((page) => {
    (page.checks || []).forEach((c) => {
      assert.ok(
        !(c.type === 'style' && c.prop === 'display'),
        `${page.id} has a style check on display, which the probe element blockifies`,
      );
    });
  });
});

test('the display task guards the universal-selector route by geometry', () => {
  // `* { display: inline-block }` makes the pills work and takes the wrapper
  // with it. A `not` check on the wrapper display cannot say so (see above),
  // so the tell is that the wrapper shrinks to fit its contents.
  const guard = pageOf(wd2BoxModel, 'p8-display-task').checks
    .find((c) => c.selector === '#links');
  assert.ok(guard, 'nothing watches the wrapper at all');
  assert.equal(guard.type, 'layout');
  assert.equal(guard.box, 'width');
});

test('every wd2-box-model task guards against an over-broad selector', () => {
  // Two documented exceptions. p5's wrong routes are not "you styled the wrong
  // element" but "you changed the wrong number", so it is guarded by pins on
  // the width, padding, border and column. p8's guard has to be a measurement
  // rather than a `not`, because `display` cannot be compared — both are
  // covered by their own tests above.
  tasksOf(wd2BoxModel)
    .filter((page) => !['p5-overflow-bug', 'p8-display-task'].includes(page.id))
    .forEach((page) => {
      assert.ok(
        page.checks.some((c) => c.not != null),
        `${page.id} has no "not" check, so styling too much would pass it`,
      );
    });
});

test('the overflow bug cannot be passed by widening the column either', () => {
  const checks = pageOf(wd2BoxModel, 'p5-overflow-bug').checks;
  assert.ok(
    checks.some((c) => c.type === 'layout' && c.selector === '#column' && c.approx === 300),
    'widening the column until the card fits would pass every other check',
  );
});

// --- Section 5: wd2-flexbox -------------------------------------------------

test('wd2-flexbox is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd2Flexbox from '\.\/wd2-flexbox'/);
  assert.match(
    indexSource,
    /id: 'wd2-flexbox', title: 'Layout with Flexbox', duration: '30 min', section: wd2Flexbox/,
  );
});

test('wd2-flexbox covers all four syllabus bullets', () => {
  // CLAUDEwd2.md Section 5: display flex plus direction and wrapping;
  // justify-content, align-items and gap; flex-grow and sizing; a navbar and a
  // card row.
  const ids = wd2Flexbox.pages.map((p) => p.id);
  ['p1-why-flexbox', 'p3-justify-align-gap', 'p5-navbar-task', 'p6-wrap', 'p7-grow', 'p8-card-row-task']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
});

test('wd2-flexbox teaches every flex property the syllabus names', () => {
  const prose = wd2Flexbox.pages.flatMap((p) => (p.blocks || []))
    .filter((b) => b.md).map((b) => b.md).join('\n');
  ['display: flex', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'gap', 'flex-grow']
    .forEach((prop) => assert.match(prose, new RegExp(prop.replace(/[:]/g, ':')), `${prop} is never explained`));
});

test('wd2-flexbox uses no CSS Grid, media query or transition', () => {
  // Grid is out of scope for the whole module (CLAUDEwd2.md), and media
  // queries and transitions are Section 6.
  const banned = /(display\s*:\s*(inline-)?grid|grid-template|@media|transition\s*:)/;
  authoredCss(wd2Flexbox).forEach(([where, css]) => {
    assert.doesNotMatch(css, banned, `${where} uses something from Section 6 or outside the module`);
  });
});

test('wd2-flexbox introduces no HTML element Module 1 did not teach', () => {
  // Specifically: there is no <nav>. Module 1 never taught it, so the navbar
  // here is a div with links in it.
  tagsUsedBy(wd2Flexbox).forEach((tag) => {
    assert.ok(
      MODULE_1_TAGS.has(tag),
      `wd2-flexbox uses <${tag}>, which the course has not taught — teach it first or pick another element`,
    );
  });
});

test('text-decoration is taught before the navbar task requires it', () => {
  // The one non-flex property this section introduces. A navbar is a syllabus
  // bullet and nobody ships underlined navbar links, so the alternative was a
  // task producing something no one would keep — but it has to be explained
  // first, which happens in a tip on page 3.
  const page = pageOf(wd2Flexbox, 'p3-justify-align-gap');
  assert.ok(
    page.blocks.some((b) => b.type === 'tip' && /text-decoration/.test(b.md)),
    'text-decoration is used in the navbar but never explained',
  );
  const taught = wd2Flexbox.pages.findIndex((p) => p.id === 'p3-justify-align-gap');
  const used = wd2Flexbox.pages.findIndex((p) => p.id === 'p5-navbar-task');
  assert.ok(taught < used, 'the explanation comes after the task that needs it');
});

test('every wd2-flexbox task asks whether the items really ended up in a row', () => {
  // `display: flex` in the source only proves the student typed it.
  // flex-direction, a width, or a stray wrap can all still leave the items
  // stacked, so real geometry is the only honest answer. This is the rule the
  // whole section's grading rests on.
  tasksOf(wd2Flexbox).forEach((page) => {
    assert.ok(
      page.checks.some((c) => c.type === 'layout' && c.rel === 'sameRow'),
      `${page.id} never measures whether the items are side by side`,
    );
  });
});

test('every wd2-flexbox task reads display from the source, never from a computed value', () => {
  // The blockification trap from Section 4, restated for the section that
  // would hit it hardest. A `style` check on display cannot work; the
  // module-wide test above forbids it, and this one requires the replacement.
  tasksOf(wd2Flexbox).forEach((page) => {
    const display = page.checks.filter((c) => c.prop === 'display');
    assert.ok(display.length, `${page.id} never checks for display: flex at all`);
    display.forEach((c) => assert.equal(
      c.type, 'cssRule',
      `${page.id} checks display with a ${c.type} check, which the probe element blockifies`,
    ));
  });
});

test('the card row proves flex-grow worked, not just that it was typed', () => {
  // `flex-grow: 1` with no leftover space to share looks identical to no
  // flex-grow at all. At the 1100px grading width three grown cards come out
  // around 350px each, so a measurement is what separates the two.
  const checks = pageOf(wd2Flexbox, 'p8-card-row-task').checks;
  assert.ok(
    checks.some((c) => c.prop === 'flex-grow' && c.approx === 1),
    'nothing checks flex-grow at all',
  );
  const grown = checks.find((c) => c.type === 'layout' && c.box === 'width');
  assert.ok(grown, 'nothing measures whether the cards actually grew');
  assert.ok(grown.min >= 300, 'the width floor is low enough that an ungrown 220px card would pass');
});

test('the navbar task requires a flex container inside a flex container', () => {
  // The structural idea the navbar exists to teach: #nav-links is an item of
  // one container and the container of another at the same time. A single
  // `display: flex` on #navbar leaves the three links stacked.
  const checks = pageOf(wd2Flexbox, 'p5-navbar-task').checks;
  ['#navbar', '#nav-links'].forEach((sel) => {
    assert.ok(
      checks.some((c) => c.type === 'cssRule' && c.selector === sel && c.prop === 'display'),
      `the navbar task never requires display: flex on ${sel}`,
    );
  });
});

test('the fix-the-layout task really is broken in the two documented ways', () => {
  const page = pageOf(wd2Flexbox, 'p10-fix-the-layout');
  // Bug one: a direction that means the opposite of what was wanted.
  assert.match(page.starter.css, /flex-direction:\s*column/, 'the column bug has been tidied away');
  // Bug two: `gap` on the item, where it is silently ignored.
  assert.match(
    page.starter.css, /\.card\s*\{[^}]*gap:\s*16px/,
    'the misplaced gap is gone, so only one bug is left',
  );
  assert.doesNotMatch(
    page.starter.css, /#cards\s*\{[^}]*gap:/,
    'the container already has the gap, so there is nothing to move',
  );
  // And the decorations, which the prompt promises are correct, really are.
  ['padding: 16px', 'border: 2px solid', 'flex-grow: 1'].forEach((decl) => {
    assert.ok(page.starter.css.includes(decl), `the starter is missing ${decl}`);
  });
});

test('the fix-the-layout task names the misplaced gap before it asks for the right one', () => {
  // "The gap is on the wrong element" is the sentence that explains what the
  // student is looking at. A positive check first would bury it.
  const checks = pageOf(wd2Flexbox, 'p10-fix-the-layout').checks;
  const wrong = checks.findIndex((c) => c.selector === '.card' && c.not === '16px');
  const right = checks.findIndex((c) => c.selector === '#cards' && c.approx === 16);
  assert.ok(wrong !== -1, 'nothing points out that the gap is still on .card');
  assert.ok(wrong < right, 'the diagnostic comes after the positive check, so it is buried');
});

test('every wd2-flexbox task guards against the container/item mix-up', () => {
  tasksOf(wd2Flexbox).forEach((page) => {
    assert.ok(
      page.checks.some((c) => c.not != null),
      `${page.id} has no "not" check, so a property on the wrong element would pass it`,
    );
  });
});

// --- Section 6: wd2-responsive ----------------------------------------------

test('wd2-responsive is registered, and its title matches the sidebar entry', () => {
  assert.match(indexSource, /import wd2Responsive from '\.\/wd2-responsive'/);
  assert.match(
    indexSource,
    /id: 'wd2-responsive', title: 'Responsive Design and Finishing Touches', duration: '25 min', section: wd2Responsive/,
  );
});

test('wd2-responsive covers all four syllabus bullets', () => {
  // CLAUDEwd2.md Section 6: viewport meta tag with flexible widths and
  // max-width; media queries and mobile-first; transition and :hover; simple
  // debugging tips.
  const ids = wd2Responsive.pages.map((p) => p.id);
  ['p1-flexible-widths', 'p3-media-queries', 'p6-mobile-first', 'p7-transition-hover', 'p9-debugging']
    .forEach((id) => assert.ok(ids.includes(id), `missing the "${id}" page`));
});

test('the viewport meta tag is shown, not merely mentioned', () => {
  const prose = pageOf(wd2Responsive, 'p1-flexible-widths').blocks
    .filter((b) => b.md).map((b) => b.md).join('\n');
  assert.match(prose, /width=device-width/, 'the viewport tag is never written out');
});

test('wd2-responsive introduces no HTML element Module 1 did not teach', () => {
  tagsUsedBy(wd2Responsive).forEach((tag) => {
    assert.ok(
      MODULE_1_TAGS.has(tag),
      `wd2-responsive uses <${tag}>, which the course has not taught — teach it first or pick another element`,
    );
  });
});

test('wd2-responsive relies on no inheritance, because nothing has taught it', () => {
  authoredCss(wd2Responsive).forEach(([where, css]) => {
    const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
    [...code.matchAll(/(^|\})\s*body\s*\{([^}]*)\}/g)].map((m) => m[2]).forEach((body) => {
      assert.doesNotMatch(
        body, /(?<![-\w])(font-family|font-size|font-weight|line-height|text-align|color)\s*:/,
        `${where} sets an inherited text property on body`,
      );
    });
  });
});

test('wd2-responsive teaches the two breakpoints the brief names, and only those', () => {
  // 600px (phone/tablet) and 768px (tablet/laptop). A third invented number
  // would be one more thing for a student to wonder about.
  const widths = new Set();
  authoredCss(wd2Responsive).forEach(([, css]) => {
    [...css.matchAll(/@media\s*\(\s*(?:min|max)-width:\s*(\d+)px/g)].forEach((m) => widths.add(m[1]));
  });
  assert.ok(widths.size, 'no media query appears in any authored CSS');
  [...widths].forEach((w) => assert.ok(
    ['300', '600', '768'].includes(w),
    `an unexplained ${w}px breakpoint appears — the course teaches 600 and 768 (300 is only used in an example that shows a query switching off)`,
  ));
});

// --- The grading width, which has to be stated in the lesson ----------------

test('the lesson says where the checks are graded, and names both widths', () => {
  // The preview pane is about 470px, so a `max-width: 600px` query is ALWAYS
  // active in it: a student watching the preview sees their phone layout while
  // the checks grade the desktop one. Without this paragraph the section is
  // actively confusing, which is why it is tested rather than trusted.
  const page = pageOf(wd2Responsive, 'p3-media-queries');
  const warning = page.blocks.find((b) => b.type === 'warning' && /1100/.test(b.md));
  assert.ok(warning, 'nothing in the media-query page explains the 1100px grading width');
  assert.match(warning.md, /375/, 'the narrow grading width is never mentioned');
  assert.match(warning.md, /preview/i, 'the warning never connects this to the preview pane');
  // And the number has to be the one the engine actually uses.
  assert.match(
    warning.md, new RegExp(String(DEFAULT_GRADING_WIDTH)),
    'the lesson states a grading width that is not DEFAULT_GRADING_WIDTH',
  );
});

test('every width-sensitive task repeats the grading note in its prompt', () => {
  // A student reads the prompt, not the page before it, when a check surprises
  // them. Both media-query tasks say which widths they are graded at.
  ['p4-media-query-task', 'p10-mobile-first-task'].forEach((id) => {
    assert.match(
      pageOf(wd2Responsive, id).prompt, /1100/,
      `${id} never tells the student its checks are graded at 1100px`,
    );
  });
});

// --- Media queries are graded at two widths, or they prove nothing ----------

test('every media-query task is graded at BOTH widths', () => {
  // "Stacked at 375" is satisfied by a student who stacked them everywhere,
  // and "a row at 1100" by a student who never wrote a query at all. Only
  // both halves together say anything.
  ['p4-media-query-task', 'p10-mobile-first-task'].forEach((id) => {
    const checks = pageOf(wd2Responsive, id).checks;
    assert.ok(
      checks.some((c) => c.at === 375),
      `${id} never measures the narrow layout`,
    );
    assert.ok(
      checks.some((c) => (c.type === 'layout' || c.type === 'style') && c.at == null),
      `${id} never measures the wide layout`,
    );
  });
});

test('every media-query task pins WHERE the declaration was written', () => {
  // `cssRule` with `media` is the only checker that can tell "inside the
  // query" from "everywhere" — a measurement at two widths narrows it down but
  // cannot name the mistake.
  const wanted = {
    'p4-media-query-task': 'max-width: 600px',
    'p10-mobile-first-task': 'min-width: 768px',
  };
  Object.entries(wanted).forEach(([id, media]) => {
    assert.ok(
      pageOf(wd2Responsive, id).checks.some((c) => c.type === 'cssRule' && c.media === media),
      `${id} never checks for a rule inside @media (${media})`,
    );
  });
});

test('the mobile-first task requires the phone layout to be the DEFAULT', () => {
  // Otherwise a desktop-first answer — row by default, column in a max-width
  // query — produces the same two layouts and passes, and the page's whole
  // argument goes untested.
  const checks = pageOf(wd2Responsive, 'p10-mobile-first-task').checks;
  assert.ok(
    checks.some((c) => c.type === 'cssRule' && c.prop === 'flex-direction'
      && c.value === 'column' && c.media == null),
    'nothing requires the column to be the default, outside any query',
  );
  assert.ok(
    checks.some((c) => c.prop === 'flex-grow' && c.at === 375 && c.approx === 0),
    'nothing stops flex-grow being set everywhere and then worked around',
  );
});

// --- :hover and transition --------------------------------------------------

test('hover and transition are read from the source, because nothing computed can see them', () => {
  // The page is not being hovered, and a transition is a promise about a
  // change that has not happened. Section 2 established this for :hover; this
  // is where transition joins it.
  const checks = pageOf(wd2Responsive, 'p8-hover-task').checks;
  const hover = checks.find((c) => c.selector === '.button:hover');
  assert.ok(hover, 'the task never checks the hover rule');
  assert.equal(hover.type, 'cssRule', 'a style check for :hover grades a state the page is not in');

  const transition = checks.find((c) => c.prop === 'transition');
  assert.ok(transition, 'the task never checks the transition');
  assert.equal(transition.type, 'cssRule', 'a transition cannot be measured, only read');
  assert.equal(
    transition.selector, '.button',
    'the transition must be checked on the base rule, not on :hover — that is the lesson',
  );
});

test('every wd2-responsive task guards against an over-broad selector', () => {
  tasksOf(wd2Responsive).forEach((page) => {
    assert.ok(
      page.checks.some((c) => c.not != null),
      `${page.id} has no "not" check, so styling too much would pass it`,
    );
  });
});

// --- The module is now complete ---------------------------------------------

test('every section in the module is written, and every one ends on a quiz', () => {
  // Scoped to the SECTIONS array, so the prose above it can still explain what
  // a null section would have meant.
  const list = indexSource.slice(
    indexSource.indexOf('export const SECTIONS'),
    indexSource.indexOf('export const CHALLENGE'),
  );
  assert.ok(list.includes('wd2-responsive'), 'SECTIONS could not be found in index.js');
  assert.doesNotMatch(
    list, /section: null/,
    'a section is still unwritten, so SECTIONS has a null in it',
  );
  assert.equal(written.length, 6, 'the module should have six written sections');
  written.forEach((section) => {
    const last = section.pages[section.pages.length - 1];
    assert.equal(last.type, 'quiz', `${section.id} does not end on a quiz`);
  });
});

test('Module 2 is still unreleased', () => {
  // MODULE_2_RELEASED is the one line Phase 11 flips, and nothing in the
  // content phases may touch it.
  const registry = readFileSync(fileURLToPath(new URL('../index.js', import.meta.url)), 'utf8');
  assert.match(registry, /MODULE_2_RELEASED\s*=\s*false/, 'Module 2 has been released early');
});

// --- Check messages are plain text, not markdown ----------------------------

test('no check message uses markdown, because messages are not rendered as markdown', () => {
  // components/lesson-engine/TaskPage.jsx drops `message` straight into a
  // <span> as text — only `prompt` and `hint` go through the Markdown block.
  // So a backtick or a ** in a message shows up literally in front of a
  // student. All of Module 1's messages are plain prose; this keeps Module 2
  // honest about the same convention, and it is exactly the rule the example
  // captions already follow.
  written.forEach((section) => {
    section.pages.forEach((page) => {
      (page.checks || []).forEach((c, i) => {
        assert.doesNotMatch(
          c.message, /`|\*\*/,
          `${section.id} / ${page.id} check #${i + 1} has markdown in its message, which renders literally`,
        );
      });
    });
  });
});
