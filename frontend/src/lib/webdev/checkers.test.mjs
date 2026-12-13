// Headless checks over the CSS checkers.
//
//   node src/lib/webdev/checkers.test.mjs
//
// Module 2 grades CSS, and most of grading CSS needs a browser: there is no
// getComputedStyle in Node and no layout engine to ask how wide anything ended
// up. So the checkers are deliberately split — the browser-only half is a
// two-line read (`getComputedStyle(el).getPropertyValue(prop)`,
// `el.getBoundingClientRect()`), and every DECISION made with those readings is
// a pure function that takes the reading as an argument. Those pure functions
// are what this file tests, with the same values a browser would hand them.
//
// What this still CANNOT prove: that the reading itself is right — that a
// 375px-wide frame really does trigger a max-width: 600px media query, that an
// off-screen frame has measurable layout at all. Those need a real browser:
// see pages/WebDevCheckerSelfTest.jsx, which runs the same fixtures in real
// iframes, and is temporary scaffolding to be deleted before the module ships.

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_GRADING_WIDTH,
  GRADER_DEADLINE_MS,
  LIB_MARKER,
  MAX_SETTLE_MS,
  MEASURE_READY_TIMEOUT_MS,
  WIDTH_SENSITIVE_CHECKS,
  buildSrcDoc,
  collectLibFreeCss,
  compareStyleValue,
  findCssRule,
  gradingWidth,
  normalizeText as norm,
  partitionChecks,
  relationVerdict,
} from './sandbox.js';
import { LIB_NAMES, loadLibs } from './libs.js';
import { checkSection } from './validate.js';
import { ctxFor } from '../../data/webdev/module1/miniDom.mjs';

/** Did the verdict pass? Both shapes (`true` and `{passed:false,…}`) in one. */
const ok = (verdict) => verdict === true || !!(verdict && verdict.passed);
/** The explanation a failing verdict carries. */
const why = (verdict) => (verdict && verdict.detail) || '';

// --- compareStyleValue ------------------------------------------------------
// `got` is always already-normalised, as the frame hands it over. `want` is the
// authored value already resolved through a probe element, which is why these
// tests compare "rgb(0, 100, 0)" and not "darkgreen".

test('value mode passes on an exact match and fails otherwise', () => {
  const check = { prop: 'color', value: 'darkgreen' };
  assert.equal(compareStyleValue(check, 'rgb(0, 100, 0)', 'rgb(0, 100, 0)'), true);
  const miss = compareStyleValue(check, 'rgb(0, 0, 0)', 'rgb(0, 100, 0)');
  assert.equal(ok(miss), false);
  assert.match(why(miss), /found color: rgb\(0, 0, 0\)/);
});

test('a property that is not set at all says so rather than naming nothing', () => {
  const miss = compareStyleValue({ prop: 'color', value: 'red' }, '', 'rgb(255, 0, 0)');
  assert.equal(ok(miss), false);
  assert.match(why(miss), /found color: nothing/);
});

test('not mode is the "did your rule actually win" question', () => {
  // The specificity lesson: the student's rule has to beat the one above it,
  // and the only honest way to ask that without pinning a colour is "not the
  // value it had before".
  const check = { prop: 'color', not: 'black' };
  assert.equal(compareStyleValue(check, 'rgb(255, 0, 0)', 'rgb(0, 0, 0)'), true);
  const stuck = compareStyleValue(check, 'rgb(0, 0, 0)', 'rgb(0, 0, 0)');
  assert.equal(ok(stuck), false);
  assert.match(why(stuck), /meant to change/);
});

test('approx forgives the fractional pixels layout really reports', () => {
  const check = { prop: 'padding-top', approx: 20 };
  // What a browser actually answers for `padding: 20px` after a reflow.
  assert.equal(compareStyleValue(check, '19.9969px', undefined), true);
  assert.equal(compareStyleValue(check, '20px', undefined), true);
  assert.equal(compareStyleValue(check, '21px', undefined), true);
  const off = compareStyleValue(check, '24px', undefined);
  assert.equal(ok(off), false);
  assert.match(why(off), /wants about 20/);
});

test('tolerance widens approx', () => {
  assert.equal(compareStyleValue({ prop: 'width', approx: 300, tolerance: 10 }, '308px'), true);
  assert.equal(ok(compareStyleValue({ prop: 'width', approx: 300, tolerance: 10 }, '320px')), false);
});

test('min and max bound a value, together as a range', () => {
  assert.equal(compareStyleValue({ prop: 'font-size', min: 16 }, '18px'), true);
  assert.equal(ok(compareStyleValue({ prop: 'font-size', min: 16 }, '12px')), false);
  assert.match(why(compareStyleValue({ prop: 'font-size', min: 16 }, '12px')), /at least 16/);

  assert.equal(compareStyleValue({ prop: 'width', max: 960 }, '900px'), true);
  assert.match(why(compareStyleValue({ prop: 'width', max: 960 }, '1200px')), /at most 960/);

  const range = { prop: 'line-height', min: 20, max: 40 };
  assert.equal(compareStyleValue(range, '32px'), true);
  assert.equal(ok(compareStyleValue(range, '12px')), false);
  assert.equal(ok(compareStyleValue(range, '60px')), false);
});

test('a numeric mode over a non-numeric value fails with a readable reason', () => {
  const miss = compareStyleValue({ prop: 'width', min: 100 }, 'auto');
  assert.equal(ok(miss), false);
  assert.match(why(miss), /not a measurement/);
});

test('a box check labels itself by its box, since it has no prop', () => {
  const miss = compareStyleValue({ box: 'width', approx: 300 }, '320px');
  assert.match(why(miss), /found width: 320px/);
});

// --- relationVerdict --------------------------------------------------------
// Boxes as getBoundingClientRect reports them. Two elements share a row when
// they overlap vertically; stacked ones cannot.

const row = [{ top: 100, height: 50 }, { top: 100, height: 50 }, { top: 105, height: 40 }];
const column = [{ top: 100, height: 50 }, { top: 160, height: 50 }, { top: 220, height: 50 }];

test('sameRow passes on a row and fails on a column', () => {
  assert.equal(relationVerdict({ rel: 'sameRow', selector: '.card' }, row), true);
  const miss = relationVerdict({ rel: 'sameRow', selector: '.card' }, column);
  assert.equal(ok(miss), false);
  assert.match(why(miss), /stacked one above another/);
});

test('stacked passes on a column and fails on a row', () => {
  assert.equal(relationVerdict({ rel: 'stacked', selector: '.card' }, column), true);
  const miss = relationVerdict({ rel: 'stacked', selector: '.card' }, row);
  assert.equal(ok(miss), false);
  assert.match(why(miss), /side by side/);
});

test('a partly-wrapped row is not a row', () => {
  // Two across and one wrapped underneath. "Some of them are side by side" is
  // not the flexbox lesson passing.
  const wrapped = [{ top: 0, height: 50 }, { top: 0, height: 50 }, { top: 60, height: 50 }];
  assert.equal(ok(relationVerdict({ rel: 'sameRow', selector: '.card' }, wrapped)), false);
});

test('a relation needs two elements to relate', () => {
  for (const boxes of [[], [{ top: 0, height: 10 }], null]) {
    const miss = relationVerdict({ rel: 'sameRow', selector: '.card' }, boxes);
    assert.equal(ok(miss), false);
    assert.match(why(miss), /two or more/);
  }
});

test('an unknown rel fails loudly instead of passing', () => {
  assert.equal(ok(relationVerdict({ rel: 'diagonal', selector: 'p' }, row)), false);
});

// --- findCssRule ------------------------------------------------------------

const find = (css, check) => findCssRule(css, check, norm);

const HOVER_CSS = `
/* a comment */
.btn {
  background-color: steelblue;
  transition: background-color 0.3s ease;
}

.btn:hover {
  background-color: midnightblue;
}
`;

test('finds a rule by selector and property', () => {
  assert.equal(find(HOVER_CSS, { selector: '.btn:hover', prop: 'background-color' }), true);
  assert.equal(find(HOVER_CSS, { selector: '.btn', prop: 'transition' }), true);
});

test('matches a value as a substring, so shorthand still counts', () => {
  // `transition: background-color 0.3s ease` should satisfy "you transitioned
  // background-color", without the author having to spell the whole shorthand.
  assert.equal(find(HOVER_CSS, { selector: '.btn', prop: 'transition', value: 'background-color' }), true);
  assert.equal(find(HOVER_CSS, { selector: '.btn:hover', prop: 'background-color', value: 'midnightblue' }), true);
});

test('names which step broke when it does not find the rule', () => {
  const noSelector = find(HOVER_CSS, { selector: '.card:hover', prop: 'color' });
  assert.match(why(noSelector), /no rule for "\.card:hover"/);

  const noProp = find(HOVER_CSS, { selector: '.btn:hover', prop: 'color' });
  assert.match(why(noProp), /does not set color/);

  const wrongValue = find(HOVER_CSS, { selector: '.btn:hover', prop: 'background-color', value: 'red' });
  assert.match(why(wrongValue), /sets background-color: midnightblue/);
});

test('a commented-out rule does not count as having written it', () => {
  const css = '/* .btn:hover { background-color: red; } */\n.btn { color: blue; }';
  assert.equal(ok(find(css, { selector: '.btn:hover', prop: 'background-color' })), false);
});

test('forgives whitespace, case and combinator spacing', () => {
  const css = '.CARD   >   P{COLOR:RED}';
  assert.equal(find(css, { selector: '.CARD>P', prop: 'color' }), true);
  assert.equal(find(css, { selector: '.CARD > P', prop: 'color' }), true);
});

test('finds a selector inside a comma list', () => {
  assert.equal(find('h1,\nh2, h3 { margin: 0; }', { selector: 'h2', prop: 'margin' }), true);
});

const MEDIA_CSS = `
.nav { display: flex; flex-direction: row; }

@media (max-width: 600px) {
  .nav { flex-direction: column; }
}
`;

test('finds a rule inside the media block that was asked for', () => {
  assert.equal(find(MEDIA_CSS, {
    selector: '.nav', prop: 'flex-direction', value: 'column', media: 'max-width: 600px',
  }), true);
  // The brackets and the spacing around the colon are noise.
  assert.equal(find(MEDIA_CSS, {
    selector: '.nav', prop: 'flex-direction', media: '(max-width:600px)',
  }), true);
});

test('a rule outside the media block does not satisfy a media check', () => {
  // The selector exists, but only at full width — the student wrote the rule
  // and forgot to put it in the breakpoint, which is the mistake worth naming.
  const miss = find('.footer { text-align: left; }\n@media (max-width: 600px) { .nav { color: red; } }', {
    selector: '.footer', prop: 'text-align', media: 'max-width: 600px',
  });
  assert.equal(ok(miss), false);
  assert.match(why(miss), /but not inside @media/);
});

test('a selector inside the right block but missing the property says which', () => {
  // `.nav` is in MEDIA_CSS twice, inside the block and out. The more specific
  // complaint wins: the rule in the block is there, it just lacks `display`.
  const miss = find(MEDIA_CSS, { selector: '.nav', prop: 'display', media: 'max-width: 600px' });
  assert.equal(ok(miss), false);
  assert.match(why(miss), /inside @media \(max-width: 600px\) does not set display/);
});

test('the range syntax matches whatever the spacing around the operator is', () => {
  // Module 3 Section 4 teaches `@media (width >= 600px)` alongside the
  // min-width spelling, and the spacing around `>=` is as much noise as the
  // spacing around a combinator. Both spellings of the source and both
  // spellings of the authored condition have to agree, or a correct answer is
  // told its rule is not inside a block it is plainly inside.
  const spaced = '@media (width >= 600px) { .nav { color: red; } }';
  const tight = '@media (width>=600px) { .nav { color: red; } }';
  [spaced, tight].forEach((css) => {
    ['width >= 600px', 'width>=600px', '(width >= 600px)'].forEach((media) => {
      assert.equal(find(css, { selector: '.nav', prop: 'color', media }), true,
        `${JSON.stringify(media)} did not match ${JSON.stringify(css)}`);
    });
  });
  // ...and it is still a real comparison: a different width does not match.
  assert.equal(ok(find(spaced, { selector: '.nav', prop: 'color', media: 'width >= 700px' })), false);
  // The `<=` operator is not split into `<` plus a stray `=`.
  assert.equal(find('@media (width <= 600px) { .nav { color: red; } }',
    { selector: '.nav', prop: 'color', media: 'width<=600px' }), true);
});

test('a non-width media feature is matched the same way', () => {
  // Module 3 Section 4 also teaches orientation, hover and
  // prefers-reduced-motion. None of them can be graded by measuring anything,
  // so cssRule is the only checker that can see them at all.
  const css = [
    '@media (orientation: landscape) { .a { color: red; } }',
    '@media (hover: hover) { .b { color: red; } }',
    '@media (prefers-reduced-motion: reduce) { .c { color: red; } }',
  ].join('\n');
  assert.equal(find(css, { selector: '.a', prop: 'color', media: 'orientation: landscape' }), true);
  assert.equal(find(css, { selector: '.b', prop: 'color', media: 'hover:hover' }), true);
  assert.equal(find(css, { selector: '.c', prop: 'color', media: 'prefers-reduced-motion: reduce' }), true);
});

test('a compound media condition matches with or without its brackets', () => {
  // A breakpoint ladder's middle rung is `(min-width: 768px) and (max-width:
  // 991px)`, and the brackets are stripped on both sides.
  const css = '@media (min-width: 768px) and (max-width: 991px) { .a { color: red; } }';
  ['min-width: 768px) and (max-width: 991px', 'min-width:768px and max-width:991px']
    .forEach((media) => assert.equal(find(css, { selector: '.a', prop: 'color', media }), true));
});

test('without a media condition, a rule anywhere counts', () => {
  assert.equal(find(MEDIA_CSS, { selector: '.nav', prop: 'flex-direction', value: 'column' }), true);
});

test('a media block is taken whole, not cut at its first inner rule', () => {
  const css = '@media (max-width: 600px) { .a { color: red; } .b { color: blue; } }\n.c { color: green; }';
  assert.equal(find(css, { selector: '.b', prop: 'color', media: 'max-width: 600px' }), true);
  // ...and the rule after the block is still reachable, so the walk resumed in
  // the right place rather than swallowing the rest of the file.
  assert.equal(find(css, { selector: '.c', prop: 'color' }), true);
});

test('empty CSS fails rather than throwing', () => {
  for (const css of ['', null, undefined]) {
    assert.equal(ok(find(css, { selector: '.btn', prop: 'color' })), false);
  }
});

// --- findCssRule: forbid ----------------------------------------------------
//
// The one thing no other checker can ask: "...and you did not write it like
// THAT". `!important` makes a broken cascade or a broken breakpoint ladder
// render correctly, so every computed value a `style` check could read is
// right and the bug the task is about is untouched.

/** A ladder whose top rung is forced rather than ordered. */
const IMPORTANT_CSS = [
  '.price { font-size: 1rem; }',
  '@media (min-width: 600px) { .price { font-size: 1.25rem !important; } }',
  '@media (min-width: 1000px) { .price { font-size: 1.5rem; } }',
].join('\n');

test('forbid rejects a declaration written with the spelling it names', () => {
  assert.equal(
    ok(find(IMPORTANT_CSS, { selector: '.price', prop: 'font-size', forbid: '!important' })),
    false,
  );
  // ...and the same check passes once it is taken out.
  assert.equal(
    find(IMPORTANT_CSS.replace(' !important', ''), { selector: '.price', prop: 'font-size', forbid: '!important' }),
    true,
  );
});

test('forbid looks at the WHOLE stylesheet, not just the first clean rule', () => {
  // The reason the walk cannot stop early. A ladder's base rule is clean and
  // the `!important` is up in a media block, so a check that returned on the
  // first match would pass the exact stylesheet it exists to reject.
  const out = find(IMPORTANT_CSS, { selector: '.price', prop: 'font-size', forbid: '!important' });
  assert.equal(ok(out), false, 'the clean base declaration satisfied the check');
  assert.match(why(out), /!important/, 'the failure never names what was rejected');
  assert.match(why(out), /1\.25rem/, 'the failure never quotes the declaration it found');
});

test('forbid still requires the declaration to be there at all', () => {
  // It is an extra condition, not a replacement for the question.
  const missing = find('.price { color: red; }', { selector: '.price', prop: 'font-size', forbid: '!important' });
  assert.equal(ok(missing), false);
  assert.match(why(missing), /does not set font-size/);
});

test('forbid combines with value and media, and keeps rejecting', () => {
  const check = { selector: '.price', prop: 'font-size', value: '1.25rem', media: 'min-width: 600px', forbid: '!important' };
  assert.equal(ok(find(IMPORTANT_CSS, check)), false, 'a forced declaration satisfied a media-scoped check');
  assert.equal(find(IMPORTANT_CSS.replace(' !important', ''), check), true);
});

test('forbid is case- and space-insensitive, like every other match here', () => {
  for (const spelling of ['!IMPORTANT', '! important', '!important']) {
    const css = `.price { font-size: 1rem ${spelling}; }`;
    assert.equal(
      ok(find(css, { selector: '.price', prop: 'font-size', forbid: '!important' })),
      // "! important" with a space is not valid CSS and does not apply, so the
      // only spellings that must be caught are the two that do.
      spelling === '! important',
      `${spelling} was handled wrongly`,
    );
  }
});

test('a check with no forbid is unaffected by any of this', () => {
  // The old behaviour, pinned: the first matching declaration still wins and
  // the walk still stops there.
  assert.equal(find(IMPORTANT_CSS, { selector: '.price', prop: 'font-size' }), true);
  assert.equal(find(HOVER_CSS, { selector: '.btn:hover', prop: 'background-color' }), true);
});

// --- gradingWidth -----------------------------------------------------------
//
// The rule that keeps the visible preview's own width out of grading. The
// preview is a pane in a 1024px-capped sheet — about 469px on a desktop, and
// about 940px below the `lg` breakpoint where the panes unstack. Grading a
// width-sensitive check there means a `@media (max-width: 600px)` rule is
// permanently active, and that two students get two verdicts for one file.

test('a width-sensitive check defaults to the documented desktop width', () => {
  for (const type of WIDTH_SENSITIVE_CHECKS) {
    assert.equal(gradingWidth({ type, selector: 'p', prop: 'color' }), DEFAULT_GRADING_WIDTH);
  }
});

test('the default width is a real desktop width, above any breakpoint taught here', () => {
  // 600px is the single most common breakpoint anyone teaches, and 768 and 900
  // are close behind. All three have to be comfortably below the default, or a
  // task's full-width check grades inside its own mobile branch.
  assert.ok(DEFAULT_GRADING_WIDTH > 900, `${DEFAULT_GRADING_WIDTH} is not above a 900px breakpoint`);
});

test('a check a width cannot change stays in the preview frame', () => {
  // console especially: the preview is the frame whose console the student's
  // own code wrote to, so moving it would grade an empty terminal.
  for (const type of ['dom', 'console', 'link', 'every', 'cssRule']) {
    assert.equal(gradingWidth({ type, selector: 'p' }), null, `${type} should not be re-measured`);
  }
});

test('an explicit "at" overrides the default, on any check type', () => {
  assert.equal(gradingWidth({ type: 'layout', at: 375 }), 375);
  assert.equal(gradingWidth({ type: 'style', at: 375 }), 375);
  assert.equal(gradingWidth({ type: 'dom', at: 375 }), 375);
  // Authored as a string by mistake — the validator rejects it, but the
  // partition must not then produce a NaN-wide frame.
  assert.equal(gradingWidth({ type: 'dom', at: '375' }), 375);
});

// --- partitionChecks --------------------------------------------------------

test('no checks means nothing to report', () => {
  for (const checks of [null, undefined, []]) {
    assert.deepEqual(partitionChecks(checks), { main: null, groups: [], reporters: 0 });
  }
});

test('structure-only checks are one frame, exactly as they always were', () => {
  // The whole of Module 1 is this case.
  const checks = [{ type: 'dom', selector: 'h1' }, { type: 'console', contains: 'hi' }];
  const { main, groups, reporters } = partitionChecks(checks);
  assert.equal(reporters, 1);
  assert.deepEqual(groups, []);
  assert.equal(main.length, 2);
});

test('a style check alone is graded at the default width, not in the preview', () => {
  // This is the regression the self-test caught: Module 1's CSS tasks and every
  // CSS task in Module 2 land here.
  const { main, groups, reporters } = partitionChecks([
    { type: 'style', selector: 'h1', prop: 'color', value: 'red' },
  ]);
  assert.equal(main, null, 'nothing is left for the preview to grade');
  assert.deepEqual(groups.map((g) => g.width), [DEFAULT_GRADING_WIDTH]);
  assert.equal(reporters, 1);
});

test('every check keeps its authored position', () => {
  const { main, groups } = partitionChecks([
    { type: 'dom', selector: 'h1' },
    { type: 'layout', selector: '.nav', at: 375 },
    { type: 'style', selector: 'p', prop: 'color' },
  ]);
  assert.deepEqual(main.map((c) => c.__index), [0], 'only the dom check stays behind');
  assert.deepEqual(groups.map((g) => g.width), [375, DEFAULT_GRADING_WIDTH]);
  assert.deepEqual(groups[0].checks.map((c) => c.__index), [1]);
  assert.deepEqual(groups[1].checks.map((c) => c.__index), [2]);
});

test('one extra frame per distinct width, in ascending order', () => {
  const { main, groups, reporters } = partitionChecks([
    { type: 'layout', selector: '.nav', at: 900 },
    { type: 'dom', selector: 'h1' },
    { type: 'layout', selector: '.nav', at: 375 },
    { type: 'style', selector: '.nav', prop: 'display', at: 375 },
  ]);
  assert.deepEqual(groups.map((g) => g.width), [375, 900]);
  assert.equal(groups[0].checks.length, 2);
  assert.equal(groups[1].checks.length, 1);
  assert.equal(main.length, 1);
  assert.equal(reporters, 3, 'the preview frame plus one per width');
});

test('an explicit "at" equal to the default shares that frame rather than adding one', () => {
  const { groups, reporters } = partitionChecks([
    { type: 'style', selector: 'p', prop: 'color' },
    { type: 'layout', selector: 'p', prop: 'width', at: DEFAULT_GRADING_WIDTH },
  ]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].checks.length, 2);
  assert.equal(reporters, 1);
});

test('when every check needs another width, the preview grades nothing', () => {
  const { main, groups, reporters } = partitionChecks([{ type: 'layout', selector: '.nav', at: 375 }]);
  assert.equal(main, null, 'a null payload is what stops the preview reporting at all');
  assert.equal(groups.length, 1);
  assert.equal(reporters, 1);
});

test('a mixed task splits into exactly the frames it needs', () => {
  const { main, groups, reporters } = partitionChecks([
    { type: 'layout', selector: '.row', prop: 'flex-direction', value: 'column', at: 375 },
    { type: 'style', selector: '.row', prop: 'display', value: 'flex' },
    { type: 'dom', selector: '.row', minCount: 1 },
    { type: 'cssRule', selector: '.row', prop: 'gap' },
  ]);
  assert.deepEqual(main.map((c) => c.__index), [2, 3], 'dom and cssRule read no layout');
  assert.deepEqual(groups.map((g) => g.width), [375, DEFAULT_GRADING_WIDTH]);
  assert.equal(reporters, 3);
});

test('partitioning does not mutate the authored checks', () => {
  const checks = [{ type: 'layout', selector: '.nav', at: 375 }];
  partitionChecks(checks);
  assert.deepEqual(checks, [{ type: 'layout', selector: '.nav', at: 375 }]);
});

// --- MiniDOM selectors ------------------------------------------------------
// Module 2's checks name classes and ids constantly, and MiniDOM used to throw
// on both. These are the selector forms the module relies on.

const PAGE = `
<body>
  <nav class="nav">
    <ul>
      <li class="item active"><a href="#a">One</a></li>
      <li class="item"><a href="#b">Two</a></li>
    </ul>
  </nav>
  <main id="content">
    <div class="card"><p>Inner</p></div>
    <div class="card wide"><p>Wider</p></div>
    <p>Loose</p>
  </main>
</body>`;

const q = (selector) => ctxFor(PAGE).queryAll(selector);

test('matches by class, including one class of several', () => {
  assert.equal(q('.card').length, 2);
  assert.equal(q('.wide').length, 1);
  assert.equal(q('li.item.active').length, 1);
  assert.equal(q('.item').length, 2);
});

test('matches by id', () => {
  assert.equal(q('#content').length, 1);
  assert.equal(q('#content').pop().tag, 'main');
  assert.equal(q('#nope').length, 0);
});

test('class and id matching is case-sensitive, as it is in a browser', () => {
  assert.equal(q('.CARD').length, 0);
  assert.equal(q('#CONTENT').length, 0);
  // Tag names are not: HTML folds those.
  assert.equal(q('MAIN').length, 1);
});

test('descendant and child combinators differ', () => {
  assert.equal(q('.card p').length, 2);
  assert.equal(q('.card > p').length, 2);
  assert.equal(q('#content > p').length, 1, 'only the loose paragraph is a direct child');
  assert.equal(q('#content p').length, 3);
  assert.equal(q('nav > li').length, 0, 'the li is a grandchild, not a child');
  assert.equal(q('nav li').length, 2);
});

test('a descendant chain backtracks instead of committing to one ancestor', () => {
  // The old matcher walked up once and decremented greedily. Here the outer
  // div is the only ".box" that leads anywhere, and the inner one must not
  // consume the match.
  const nested = ctxFor('<div class="box"><div class="box"><span>hi</span></div></div>');
  assert.equal(nested.queryAll('.box .box span').length, 1);
});

test('a comma list is a union, with no element counted twice', () => {
  assert.equal(q('nav, p').length, 4, 'one nav plus three paragraphs');
  // Both branches match the same two elements; a real querySelectorAll returns
  // each once.
  assert.equal(q('.card, div').length, 2);
});

test('an unsupported selector throws rather than matching nothing', () => {
  // Matching nothing would turn a broken check into a passing test, which is
  // the one failure mode MiniDOM exists to prevent.
  for (const selector of ['a[href]', 'li + li', 'p ~ p', 'li:first-child']) {
    assert.throws(() => q(selector), /MiniDOM/, `"${selector}" should not be silently accepted`);
  }
});

// --- The injected shim ------------------------------------------------------

test('the shim carries the real checkers, not stale copies', () => {
  const doc = buildSrcDoc({
    html: '<p class="x">hi</p>',
    css: '.x { color: red; }',
    checks: [
      { type: 'style', selector: '.x', prop: 'color', value: 'red', message: 'a' },
      { type: 'layout', selector: '.x', rel: 'sameRow', message: 'b' },
      { type: 'cssRule', selector: '.x', prop: 'color', message: 'c' },
    ],
    runId: 1,
  });
  for (const fn of [compareStyleValue, relationVerdict, findCssRule]) {
    assert.ok(doc.includes(fn.toString()), `${fn.name} is not the injected version`);
  }
});

test('the shim still parses with the new checkers in it', () => {
  const doc = buildSrcDoc({
    html: '<p>hi</p>',
    css: 'p { color: red }',
    checks: [{ type: 'cssRule', selector: 'p', prop: 'color', message: 'm' }],
    runId: 7,
  });
  const scripts = [...doc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  for (const [i, code] of scripts.entries()) {
    assert.doesNotThrow(() => new Function(code), `script #${i + 1} does not parse`);
  }
});

test('a check carrying __index reports under that index, not its payload slot', () => {
  // The whole point of __index: a check measured in a second frame is alone in
  // its payload, and must still come back as (say) check #4 of the task.
  const doc = buildSrcDoc({
    checks: [{ type: 'dom', selector: 'p', message: 'm', __index: 3 }],
    runId: 1,
  });
  assert.match(doc, /__index/, 'the fallback reporter does not honour __index');
});

// --- The measure-frame readiness gate ---------------------------------------
// A measure frame that grades before the browser has sized and laid it out
// reports innerWidth 0, where getBoundingClientRect answers zero for every
// element and every max-width media query is active. Both produce confident,
// plausible, WRONG verdicts: a flex row reads as stacked, a 300px box measures
// 0, and the mobile branch of the student's CSS is what gets graded. These
// tests pin the gate that stops it. The browser half is /webdev-checks.

test('a measure frame is told the width it must reach before it grades', () => {
  const doc = buildSrcDoc({
    html: '<div class="row"><div class="card">a</div><div class="card">b</div></div>',
    css: '.row { display: flex }',
    checks: [{ type: 'layout', selector: '.card', rel: 'sameRow', message: 'm' }],
    runId: 1,
    measureWidth: 375,
  });
  assert.match(doc, /WANT_WIDTH = 375/, 'the frame was not told which width it is measuring at');
  assert.match(doc, /widthIsReady/, 'there is no width gate');
  assert.match(doc, /layoutIsReady/, 'there is no layout gate');
});

test('the preview frame is NOT gated, because it may legitimately have no layout', () => {
  // CodeRunner keeps the preview mounted under `display: none` while the
  // terminal pane is open. Only dom/console/link checks are ever graded there
  // and none of them can be changed by a width, so gating it would turn a
  // working console check into a timeout.
  const doc = buildSrcDoc({
    html: '<p>hi</p>',
    checks: [{ type: 'console', contains: 'hi', message: 'm' }],
    runId: 1,
  });
  assert.match(doc, /WANT_WIDTH = null/, 'the preview frame should carry no target width');
});

test('a frame that never gets its width reports failures, not verdicts', () => {
  const doc = buildSrcDoc({
    checks: [{ type: 'layout', selector: '.card', box: 'width', approx: 300, message: 'm' }],
    runId: 1,
    measureWidth: 1100,
  });
  // The deadline has to stay under the parent's own CHECKS_TIMEOUT_MS, or the
  // parent reports the generic "press Run to try again" first and the specific
  // reason — which width, and whether it was size or layout that was missing —
  // is lost.
  assert.ok(MEASURE_READY_TIMEOUT_MS < 6000, 'the in-frame deadline must beat the parent timeout');
  assert.match(doc, /postAllFailed/, 'there is no path that fails every check loudly');
  assert.match(doc, /could not be measured/, 'the loud failure carries no reason');
});

test('the gated shim still parses', () => {
  const doc = buildSrcDoc({
    html: '<p>hi</p>',
    checks: [{ type: 'layout', selector: 'p', rel: 'stacked', message: 'm' }],
    runId: 3,
    measureWidth: 900,
  });
  const scripts = [...doc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  for (const [i, code] of scripts.entries()) {
    assert.doesNotThrow(() => new Function(code), `script #${i + 1} does not parse`);
  }
});

// --- The validator ----------------------------------------------------------

const section = (checks) => ({
  id: 's', title: 'S',
  pages: [{
    id: 'p', type: 'task', prompt: 'do it',
    starter: { html: '<p>x</p>' }, solution: { html: '<p>x</p>' },
    checks,
  }],
});
/** The validator's complaints about one check, as one string. */
const complaints = (check) => checkSection(section([{ message: 'm', ...check }])).join(' | ');

test('the new check types are accepted', () => {
  assert.equal(complaints({ type: 'style', selector: 'p', prop: 'color', value: 'red' }), '');
  assert.equal(complaints({ type: 'style', selector: 'p', prop: 'padding-top', approx: 20 }), '');
  assert.equal(complaints({ type: 'layout', selector: '.card', rel: 'sameRow' }), '');
  assert.equal(complaints({ type: 'layout', selector: '.card', box: 'width', max: 400 }), '');
  assert.equal(complaints({ type: 'layout', selector: '.nav', prop: 'flex-direction', value: 'column', at: 375 }), '');
  assert.equal(complaints({ type: 'cssRule', selector: '.btn:hover', prop: 'background-color' }), '');
  assert.equal(complaints({ type: 'cssRule', selector: '.nav', prop: 'flex-direction', media: 'max-width: 600px' }), '');
});

test('a check that could never pass is caught at authoring time', () => {
  // Each of these is a mistake that produces a task a student cannot finish,
  // which is the failure mode the validator exists for.
  assert.match(complaints({ type: 'style', selector: 'p', prop: 'color' }), /nothing to compare against/);
  assert.match(complaints({ type: 'style', selector: 'p', prop: 'color', value: 'red', min: 2 }), /only min\+max combine/);
  assert.match(complaints({ type: 'style', prop: 'color', value: 'red' }), /no "selector"/);
  assert.match(complaints({ type: 'style', selector: 'p', prop: 'backgroundColor', value: 'red' }), /CSS spelling/);
  assert.match(complaints({ type: 'style', selector: 'p', prop: 'width', approx: '20px' }), /plain number/);
  assert.match(complaints({ type: 'style', selector: 'p', prop: 'width', tolerance: 2, min: 1 }), /no "approx"/);
  assert.match(complaints({ type: 'layout', selector: '.card' }), /must measure something/);
  assert.match(complaints({ type: 'layout', selector: '.card', box: 'depth', max: 9 }), /expected width or height/);
  assert.match(complaints({ type: 'layout', selector: '.card', rel: 'diagonal' }), /expected sameRow or stacked/);
  assert.match(complaints({ type: 'layout', selector: '.card', rel: 'sameRow', value: 'x' }), /a relation ignores/);
  assert.match(complaints({ type: 'layout', selector: '.card', box: 'width', value: '300px' }), /use min\/max\/approx/);
  assert.match(complaints({ type: 'layout', selector: '.card', box: 'width', prop: 'color', max: 9 }), /measures one thing/);
  assert.match(complaints({ type: 'cssRule', selector: '.btn:hover' }), /no CSS "prop"/);
  assert.match(complaints({ type: 'cssRule', selector: '.btn', prop: 'color', min: 2 }), /which it ignores/);
  assert.match(complaints({ type: 'console', contains: 'hi', at: 375 }), /only a style, layout, dom, every or interact/);
  assert.match(complaints({ type: 'dom', selector: 'p', at: -1 }), /viewport width in pixels/);
  assert.match(complaints({ type: 'dom', selector: 'p', at: '375' }), /viewport width in pixels/);
});

// ---------------------------------------------------------------------------
// Library stylesheets, and why cssRule must not see them
//
// From Module 4 the page also carries ~227KB of Bootstrap. `cssRule` answers
// "did you write this rule?" by reading every stylesheet on the page as text,
// and Bootstrap has a rule for almost everything — so without the marker a
// check for `.card { padding }` finds BOOTSTRAP's `.card` and passes over a
// completely empty student stylesheet. That is the one failure here that is
// invisible: the task goes green and the student learns nothing.
// ---------------------------------------------------------------------------

/** A stand-in for a <style> element, with the DOM API collectLibFreeCss uses. */
const styleEl = (textContent, attrs = {}) => ({
  textContent,
  hasAttribute: (name) => Object.prototype.hasOwnProperty.call(attrs, name),
});

test('a library stylesheet is not part of what the student wrote', () => {
  const styles = [
    styleEl('.card { padding: 1rem; } .btn { border-radius: 6px; }', { [LIB_MARKER]: '1' }),
    styleEl('h1 { color: navy; }'),
  ];
  const css = collectLibFreeCss(styles, LIB_MARKER);
  assert.match(css, /color: navy/);
  assert.doesNotMatch(css, /padding: 1rem/, 'Bootstrap leaked into the student CSS');
  assert.doesNotMatch(css, /border-radius/);
});

test('a cssRule check fails over an empty stylesheet even with Bootstrap loaded', () => {
  // The exact scenario above, run through the real checker rather than asserted
  // about. Bootstrap really does define `.card { padding }`; the student has
  // written nothing; the verdict has to be "no".
  const bootstrapish = '.card{padding:1rem}.row{display:flex}.col-md-6{width:50%}';
  const loaded = [styleEl(bootstrapish, { [LIB_MARKER]: '1' }), styleEl('')];

  const check = { type: 'cssRule', selector: '.card', prop: 'padding', message: 'm' };
  const verdict = findCssRule(collectLibFreeCss(loaded, LIB_MARKER), check, norm);
  assert.equal(ok(verdict), false, "the check passed on Bootstrap's own rule");
  assert.match(why(verdict), /no rule for ".card"/);

  // And it still finds the student's own rule when they write one.
  const written = [styleEl(bootstrapish, { [LIB_MARKER]: '1' }), styleEl('.card { padding: 24px; }')];
  assert.equal(ok(findCssRule(collectLibFreeCss(written, LIB_MARKER), check, norm)), true);
});

test('with no marked styles at all, every stylesheet counts — Modules 1 and 2 unchanged', () => {
  const styles = [styleEl('h1 { color: navy; }'), styleEl('p { margin: 0; }')];
  const css = collectLibFreeCss(styles, LIB_MARKER);
  assert.match(css, /color: navy/);
  assert.match(css, /margin: 0/);
});

test('the shim carries the collector, and the marker it has to match on', () => {
  // Injected by source like the other checkers, so there is one copy of the
  // rule. A stale copy here would be a cssRule check grading Bootstrap.
  const doc = buildSrcDoc({ html: '<p>x</p>', checks: [], runId: 1 });
  assert.ok(doc.includes('function collectLibFreeCss'), 'the collector is not in the shim');
  assert.ok(doc.includes(`var LIB_MARKER = "${LIB_MARKER}"`), 'the marker was not substituted');
  assert.doesNotMatch(doc, /__COLLECT_CSS__|__LIB_MARKER__/, 'a placeholder was left unreplaced');
});

// --- libs: getting Bootstrap into the frame ---------------------------------

test('a page that asks for nothing gets nothing injected', () => {
  // The marker string itself IS in the document — the shim has to know what to
  // look for. What must not be there is a tag carrying it.
  const doc = buildSrcDoc({ html: '<p>x</p>', runId: 1 });
  assert.doesNotMatch(doc, new RegExp(`<(style|script) ${LIB_MARKER}`));
});

test("library CSS goes in before the student's, so the student's rules win", () => {
  // Overriding a framework is the whole lesson of Module 5 Section 1, and on
  // equal specificity the later rule wins — so the order is the feature.
  const doc = buildSrcDoc({
    css: 'h1 { color: navy; }',
    libs: { css: '.lib { color: red; }' },
    runId: 1,
  });
  assert.ok(
    doc.indexOf('.lib { color: red; }') < doc.indexOf('h1 { color: navy; }'),
    'the student stylesheet comes first, so Bootstrap would override it',
  );
});

test("library JS goes in before the student's, so window.bootstrap exists for it", () => {
  const doc = buildSrcDoc({
    js: 'console.log(typeof bootstrap);',
    libs: { js: 'window.bootstrap = {};' },
    runId: 1,
  });
  assert.ok(
    doc.indexOf('window.bootstrap = {};') < doc.indexOf('console.log(typeof bootstrap);'),
    'the student script runs before the library it depends on',
  );
});

test('injected library source is marked, both the CSS and the JS', () => {
  const doc = buildSrcDoc({ libs: { css: '.lib{}', js: 'void 0;' }, runId: 1 });
  assert.match(doc, new RegExp(`<style ${LIB_MARKER}="1">`));
  assert.match(doc, new RegExp(`<script ${LIB_MARKER}="1">`));
});

test('a closing script tag inside library JS cannot close the tag early', () => {
  const doc = buildSrcDoc({ libs: { js: 'var s = "</script>";' }, runId: 1 });
  assert.doesNotMatch(doc, /var s = "<\/script>"/);
  assert.match(doc, /var s = "<\\\/script>"/);
});

test('every library name the registry offers is a usable name', () => {
  // A name in LIB_NAMES with no loader behind it would validate at authoring
  // time and then fail at runtime, which is the worst order for those two.
  LIB_NAMES.forEach((name) => {
    assert.equal(typeof name, 'string');
    assert.ok(name.trim(), 'an empty library name');
  });
  assert.ok(LIB_NAMES.includes('bootstrap'), 'bootstrap is not registered');
});

test('loadLibs returns null for a page that asked for nothing', async () => {
  assert.equal(await loadLibs(null), null);
  assert.equal(await loadLibs([]), null);
});

// --- interact: the one check that takes time --------------------------------

test('interact is accepted, with and without a settle and a width', () => {
  const then = { type: 'dom', selector: '.modal.show', minCount: 1 };
  assert.equal(complaints({ type: 'interact', click: '#open', then }), '');
  assert.equal(complaints({ type: 'interact', click: '#open', settle: 700, then }), '');
  assert.equal(complaints({ type: 'interact', click: '#open', at: 375, then }), '');
});

test('an interact that could never work is caught at authoring time', () => {
  const then = { type: 'dom', selector: '.modal.show', minCount: 1 };
  assert.match(complaints({ type: 'interact', then }), /no "click" selector/);
  assert.match(complaints({ type: 'interact', click: '#open' }), /no "then" check/);
  assert.match(
    complaints({ type: 'interact', click: '#open', then: { type: 'interact', click: '#b', then } }),
    /nests another interact/,
  );
  assert.match(
    complaints({ type: 'interact', click: '#open', settle: MAX_SETTLE_MS + 1, then }),
    /may wait at most/,
  );
  assert.match(complaints({ type: 'interact', click: '#open', settle: 'soon', then }), /expected a number/);
  // The width belongs on the interact, which is what the parent reads.
  assert.match(
    complaints({ type: 'interact', click: '#open', then: { ...then, at: 375 } }),
    /put "at" on the interact itself/,
  );
});

test('the nested check is held to every rule a top-level one is', () => {
  assert.match(
    complaints({ type: 'interact', click: '#open', then: { type: 'layout', selector: '.modal' } }),
    /must measure something/,
  );
  assert.match(
    complaints({ type: 'interact', click: '#open', then: { type: 'style', selector: '.modal', prop: 'color' } }),
    /nothing to compare against/,
  );
});

test('an interact is as width-sensitive as the check it wraps', () => {
  const click = '#open';
  // A structural question needs no particular width, so it stays in the preview
  // frame — one frame, exactly as a dom check always was.
  assert.equal(gradingWidth({
    type: 'interact', click, then: { type: 'dom', selector: '.modal.show' },
  }), null);
  // A geometric one does, and gets the documented desktop width rather than the
  // ~470px preview pane.
  assert.equal(gradingWidth({
    type: 'interact', click, then: { type: 'layout', selector: '.modal', box: 'width', min: 1 },
  }), DEFAULT_GRADING_WIDTH);
  // And an explicit width on the interact still wins.
  assert.equal(gradingWidth({
    type: 'interact', click, at: 375, then: { type: 'dom', selector: '.modal.show' },
  }), 375);
});

test('an interact check is partitioned into the frame its inner check needs', () => {
  const { main, groups, reporters } = partitionChecks([
    { type: 'dom', selector: '.modal' },
    { type: 'interact', click: '#open', then: { type: 'dom', selector: '.modal.show' } },
    { type: 'interact', click: '#open', at: 375, then: { type: 'dom', selector: '.modal.show' } },
  ]);
  assert.equal(main.length, 2, 'the width-agnostic interact should stay in the preview frame');
  assert.deepEqual(groups.map((g) => g.width), [375]);
  assert.equal(reporters, 2);
});

test("the grader deadline clears one interact check and stays under the parent's", () => {
  // The three numbers have to stack up or a frame goes quiet: a measure frame
  // may spend MEASURE_READY_TIMEOUT_MS being sized, then GRADER_DEADLINE_MS
  // grading, and the parent must still be listening.
  assert.ok(
    GRADER_DEADLINE_MS > MAX_SETTLE_MS,
    'the grader gives up before a single interact check could finish',
  );
  assert.ok(
    MEASURE_READY_TIMEOUT_MS + GRADER_DEADLINE_MS < 9000,
    "a slow measure frame would outlive the parent's CHECKS_TIMEOUT_MS and be reported as silent",
  );
});

test('the shim carries the interact runner, and still parses with it', () => {
  const doc = buildSrcDoc({
    html: '<p>x</p>',
    checks: [{ type: 'interact', click: '#open', then: { type: 'dom', selector: '.modal.show' }, message: 'm' }],
    runId: 7,
    measureWidth: 992,
  });
  assert.ok(doc.includes('function runInteract'), 'the interact runner is not in the shim');
  assert.ok(doc.includes(`var MAX_SETTLE_MS = ${MAX_SETTLE_MS}`), 'the settle cap was not substituted');
  assert.ok(doc.includes(`var GRADER_DEADLINE_MS = ${GRADER_DEADLINE_MS}`), 'the deadline was not substituted');
  assert.doesNotMatch(doc, /__MAX_SETTLE__|__GRADER_DEADLINE__/, 'a placeholder was left unreplaced');

  const scripts = [...doc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  for (const [i, code] of scripts.entries()) {
    assert.doesNotThrow(() => new Function(code), `script #${i + 1} does not parse`);
  }
});

// --- link: pointing at an id with a # in front ------------------------------

test('link accepts a sourcePrefix, and rejects a non-string one', () => {
  const base = { type: 'link', selector: 'label', attr: 'for', target: 'input', targetAttr: 'id' };
  assert.equal(complaints(base), '');
  assert.equal(complaints({ ...base, sourcePrefix: '#' }), '');
  assert.match(complaints({ ...base, sourcePrefix: 1 }), /expected a string like "#"/);
});

// --- cssRule: the forbid field ----------------------------------------------

test('forbid validates on a cssRule check and nowhere else', () => {
  assert.equal(complaints({ type: 'cssRule', selector: '.price', prop: 'font-size', forbid: '!important' }), '');
  assert.match(
    complaints({ type: 'cssRule', selector: '.price', prop: 'font-size', forbid: '' }),
    /empty "forbid"/,
  );
  // On anything else it is a field nothing reads, which would silently permit
  // the very thing it was written to reject.
  assert.match(
    complaints({ type: 'style', selector: '.price', prop: 'font-size', value: '1rem', forbid: '!important' }),
    /only a cssRule check reads/,
  );
  assert.match(
    complaints({ type: 'dom', selector: '.price', forbid: '!important' }),
    /only a cssRule check reads/,
  );
});

// --- libs: the authoring guard ----------------------------------------------

/** The validator's complaints about a task page carrying these libs. */
const libComplaints = (libs) => checkSection({
  id: 's', title: 'S',
  pages: [{
    id: 'p', type: 'task', prompt: 'do it', libs,
    starter: { html: '<p>x</p>' }, solution: { html: '<p>x</p>' },
    checks: [{ type: 'dom', selector: 'p', message: 'm' }],
  }],
}).join(' | ');

test('a real library name validates and a typo does not', () => {
  // The slip this exists for: the page renders, every Bootstrap class does
  // nothing, and every layout check fails as though the markup were wrong.
  assert.equal(libComplaints(['bootstrap']), '');
  assert.equal(libComplaints(undefined), '');
  assert.match(libComplaints(['bootsrap']), /does not exist/);
  assert.match(libComplaints(['bootstrap', 'bootstrap']), /same library twice/);
  assert.match(libComplaints([]), /empty "libs" array/);
  // Not registered yet, deliberately — see the note in libs.js.
  assert.match(libComplaints(['fonts']), /does not exist/);
});
