// Headless checks over the web-dev course registry.
//
//   node --test src/data/webdev/registry.test.mjs
//
// The registry is the only place that knows the modules form a sequence, so
// these are the questions that cannot be answered inside one module folder:
// does "next" cross a module boundary, and does the release flag actually keep
// an unfinished module out of sight?
//
// index.js cannot be imported here — it imports the module folders, which
// import React-flavoured section files with extensionless specifiers that Vite
// resolves and Node does not. So the registry is read as TEXT and the pure
// logic is re-derived from the same data the script-facing literals expose.
// That is exactly what scripts/sync-webdev-course.mjs does, and for the same
// reason; this test also pins the literals that script depends on.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

const registrySource = read('./index.js');
const module1Source = read('./module1/index.js');
const module2Source = read('./module2/index.js');
const module3Source = read('./module3/index.js');
const module4Source = read('./module4/index.js');
const module5Source = read('./module5/index.js');

/** The same literal-extraction the sync script uses, so both agree or both fail. */
function extract(source, name) {
  const m = source.match(new RegExp(`export const ${name} = ([\\s\\S]*?);\\r?\\n`));
  assert.ok(m, `could not find "export const ${name}"`);
  const body = m[1].replace(/section:\s*[A-Za-z_$][\w$]*/g, 'section: null');
  return new Function(`return (${body});`)();
}

const RELEASED = {
  2: extract(registrySource, 'MODULE_2_RELEASED'),
  3: extract(registrySource, 'MODULE_3_RELEASED'),
  4: extract(registrySource, 'MODULE_4_RELEASED'),
  5: extract(registrySource, 'MODULE_5_RELEASED'),
};

const of = (source) => ({ MODULE: extract(source, 'MODULE'), SECTIONS: extract(source, 'SECTIONS') });
const module1 = of(module1Source);
const module2 = of(module2Source);
const module3 = of(module3Source);
const module4 = of(module4Source);
const module5 = of(module5Source);

/**
 * getNextSection, re-derived over whichever modules are visible.
 *
 * Mirrors the registry's own implementation: one flat ordered list of the
 * visible modules' sections, each tagged with its module.
 */
function nextSection(id, modules) {
  const flat = modules.flatMap((m) => m.SECTIONS.map((s) => ({ ...s, moduleId: m.MODULE.moduleId })));
  const i = flat.findIndex((s) => s.id === id);
  if (i === -1) return null;
  const next = flat[i + 1];
  if (!next) return null;
  return { ...next, crossesModule: next.moduleId !== flat[i].moduleId };
}

const JUST_MODULE_1 = [module1];
/** Every module in the course, in teaching order — what DEV shows. */
const BOTH = [module1, module2];
const ALL = [module1, module2, module3, module4, module5];
const UNRELEASED = [2, 3, 4, 5];
const lastOf = (m) => m.SECTIONS[m.SECTIONS.length - 1].id;

// --- The release flags ------------------------------------------------------

test('every module after the first is unreleased, so production shows Module 1 only', () => {
  // These are the assertions that fail loudly on release, which is the point:
  // flipping a flag should make someone come and read this file.
  UNRELEASED.forEach((n) => {
    assert.equal(
      RELEASED[n], false,
      `MODULE_${n}_RELEASED is true — if Module ${n} is genuinely finished, update this test; `
      + 'otherwise an unfinished module is now visible to students.',
    );
  });
});

test('each flag is a plain boolean literal, because the sync script reads it as text', () => {
  UNRELEASED.forEach((n) => {
    assert.match(
      registrySource,
      new RegExp(`export const MODULE_${n}_RELEASED = (true|false);`),
      'the sync script extracts this with a regex — an expression here breaks the backend stubs',
    );
  });
});

test('dev still sees every module, so each phase can be reviewed in a browser', () => {
  UNRELEASED.forEach((n) => {
    assert.match(
      registrySource,
      new RegExp(`released: MODULE_${n}_RELEASED \\|\\| !!import\\.meta\\.env\\?\\.DEV`),
      `Module ${n} must stay visible in dev, or the phase-by-phase browser review has nothing to open`,
    );
  });
});

test('the sync script knows about every module folder', () => {
  // A module missing from the script's own list would be invisible to the
  // dashboard's course list forever after its flag was flipped — and the
  // symptom would be a course that has a module in the sidebar and not in the
  // catalogue.
  const script = read('../../../scripts/sync-webdev-course.mjs');
  ['module1', 'module2', 'module3', 'module4', 'module5'].forEach((dir) => {
    assert.ok(script.includes(`dir: '${dir}'`), `${dir} is missing from the sync script`);
  });
  UNRELEASED.forEach((n) => {
    assert.ok(
      script.includes(`MODULE_${n}_RELEASED`),
      `the sync script does not read MODULE_${n}_RELEASED, so that module would be published early`,
    );
  });
});

// --- The module boundary ----------------------------------------------------

test('within a module, next is simply the following section', () => {
  const next = nextSection(module1.SECTIONS[0].id, BOTH);
  assert.equal(next.id, module1.SECTIONS[1].id);
  assert.equal(next.crossesModule, false);
});

test('while Module 2 is hidden, Module 1 has no next section at its last one', () => {
  // The regression that matters: Module 1's last section must behave exactly as
  // it did when Module 1 was the whole course. null is what the lesson page
  // reads as "end of module" and turns into the Module Challenge signpost.
  assert.equal(nextSection(lastOf(module1), JUST_MODULE_1), null);
});

test('once Module 2 is visible, next crosses the boundary into its first section', () => {
  const next = nextSection(lastOf(module1), BOTH);
  assert.equal(next.id, module2.SECTIONS[0].id);
  assert.equal(next.moduleId, module2.MODULE.moduleId);
  assert.equal(
    next.crossesModule, true,
    'crossesModule is what stops the lesson page auto-advancing past the Module Challenge',
  );
});

test('the last section of the last visible module has no next, either way', () => {
  assert.equal(nextSection(lastOf(module2), BOTH), null);
  assert.equal(nextSection(lastOf(module5), ALL), null);
});

test('next crosses every module boundary in turn, once they are all visible', () => {
  // What a dev browser sees. Each of these is a place the lesson page has to
  // congratulate the student on finishing a module and still hand them a link
  // onward, which is what `crossesModule` is read for.
  for (let i = 0; i < ALL.length - 1; i += 1) {
    const next = nextSection(lastOf(ALL[i]), ALL);
    assert.equal(next.id, ALL[i + 1].SECTIONS[0].id, `module ${i + 1} does not lead into module ${i + 2}`);
    assert.equal(next.moduleId, ALL[i + 1].MODULE.moduleId);
    assert.equal(next.crossesModule, true);
  }
});

test('an unknown section id has no next section rather than the first one', () => {
  assert.equal(nextSection('wd9-nonexistent', BOTH), null);
});

// --- Module identity --------------------------------------------------------

test('module ids stay clear of the other courses sharing the progress keys', () => {
  // completedAssignments/completedProjects are keyed "module<N>" with no course
  // prefix, so a webdev moduleId of 1 or 2 would read Python's progress as its
  // own. See module1/index.js.
  assert.deepEqual(ALL.map((m) => m.MODULE.moduleId), [101, 102, 103, 104, 105]);
});

test('every section id across the course is unique', () => {
  const ids = ALL.flatMap((m) => m.SECTIONS.map((s) => s.id));
  assert.equal(new Set(ids).size, ids.length, 'two sections share an id, so they share progress');
});

test('section ids are prefixed by their module, which is how they are read at a glance', () => {
  ALL.forEach((m, i) => {
    m.SECTIONS.forEach((s) => assert.match(s.id, new RegExp(`^wd${i + 1}-`)));
  });
});

test('Module 2 announces the six sections the syllabus lists, in order', () => {
  assert.deepEqual(module2.SECTIONS.map((s) => s.id), [
    'wd2-intro',
    'wd2-selectors',
    'wd2-text-colors',
    'wd2-box-model',
    'wd2-flexbox',
    'wd2-responsive',
  ]);
});

// --- Modules 3-5: announced, not yet written --------------------------------

test('Module 3 announces the six re-angled sections, in order', () => {
  // The re-angle matters enough to pin: the agreed Module 3 is NOT the one in
  // CLAUDE.md §8, which re-taught wd2-responsive. "Why Responsive?" and
  // "Viewport Meta Tag & Mobile-First" are deliberately absent — if either
  // reappears here, something has been planned off the stale outline again.
  // See CLAUDEwd3-5.md.
  assert.deepEqual(module3.SECTIONS.map((s) => s.id), [
    'wd3-audit',
    'wd3-units',
    'wd3-images',
    'wd3-breakpoints',
    'wd3-flex-wrap',
    'wd3-grid',
  ]);
});

test('Module 4 announces the six Bootstrap grid sections, in order', () => {
  assert.deepEqual(module4.SECTIONS.map((s) => s.id), [
    'wd4-setup',
    'wd4-grid',
    'wd4-breakpoints',
    'wd4-flex-utils',
    'wd4-visibility',
    'wd4-spacing',
  ]);
});

test('Module 5 announces the six component sections, in order', () => {
  assert.deepEqual(module5.SECTIONS.map((s) => s.id), [
    'wd5-buttons',
    'wd5-type',
    'wd5-cards',
    'wd5-modal',
    'wd5-images',
    'wd5-a11y',
  ]);
});

test('every section of Modules 3-5 is announced but unwritten', () => {
  // The state this phase leaves them in. A section with `section: null` shows
  // as "(coming soon)" in the sidebar and lands on a panel that says so — the
  // point being that the shape of the course is visible before the content is.
  [module3, module4, module5].forEach((m) => {
    m.SECTIONS.forEach((s) => {
      assert.equal(s.section, null, `${s.id} is written — update this test when it is`);
      assert.ok(s.title?.trim(), `${s.id} has no title for the sidebar to draw`);
      assert.match(s.duration, /^\d+ min$/, `${s.id} has no duration`);
    });
  });
});

test("Module 5's capstone is null because it is blocked, not merely unwritten", () => {
  // CLAUDE.md §10 names a gift-voucher reference sample that does not exist in
  // this repo. The module still declares hasProject, because it really does
  // have one; buildCourse draws the sidebar link from `hasProject && !!project`
  // so nothing is advertised until the sample arrives. See CLAUDEwd3-5.md for
  // the list of what is missing.
  assert.match(module5Source, /export const PROJECT = null;/);
  assert.equal(module5.MODULE.hasProject, true);
  assert.match(module5Source, /blocked/i, 'the reason the capstone is null is not written down');
});

test("Module 1's end-of-module copy survived the move into module data", () => {
  // It used to be a string literal inside WebDevLessonPage. Generalising it
  // during the refactor would have silently downgraded Module 1's ending, which
  // names what its challenge and project actually are.
  assert.match(module1.MODULE.outro, /every section of Module 1/);
  assert.match(module1.MODULE.outro, /six tasks/);
  assert.match(module1.MODULE.outro, /five milestones/);
});

test('every module carries the outro the lesson page shows at its last section', () => {
  // Without it the student finishes a module's sections and gets an empty
  // celebration body — the one place the course would otherwise just stop.
  ALL.forEach(({ MODULE }) => {
    assert.ok(MODULE.outro?.trim(), `module ${MODULE.moduleId} has no outro`);
  });
});

test('every module carries the other two outros, and a title the sidebar can draw', () => {
  // challengeOutro and projectOutro are read by lib/webdev/outro.js the moment
  // a challenge is passed or a project finished. A module missing one shows a
  // celebration with an empty body at exactly its proudest moment.
  ALL.forEach(({ MODULE }) => {
    assert.ok(MODULE.challengeOutro?.trim(), `module ${MODULE.moduleId} has no challengeOutro`);
    assert.ok(MODULE.projectOutro?.trim(), `module ${MODULE.moduleId} has no projectOutro`);
    assert.ok(MODULE.title?.trim(), `module ${MODULE.moduleId} has no title`);
    assert.ok(MODULE.tagline?.trim(), `module ${MODULE.moduleId} has no tagline`);
    assert.ok(MODULE.emoji?.trim(), `module ${MODULE.moduleId} has no emoji`);
  });
});

// --- What the registry owns -------------------------------------------------

test('course-level metadata lives in the registry, not in a module', () => {
  assert.equal(extract(registrySource, 'COURSE').courseId, 'webdev');
  assert.doesNotMatch(
    module1Source, /export const COURSE/,
    'COURSE moved to the registry — two copies would drift',
  );
});

test('navigation is not also implemented per-module', () => {
  // The whole point of the registry: one getNextSection. A second one inside a
  // module folder cannot see the next module and would quietly disagree.
  [module1Source, module2Source, module3Source, module4Source, module5Source].forEach((source) => {
    assert.doesNotMatch(source, /export function getNextSection/);
    assert.doesNotMatch(source, /export function buildCourse/);
    assert.doesNotMatch(source, /export const COURSE/);
  });
});
