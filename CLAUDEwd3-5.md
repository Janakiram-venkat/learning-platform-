Modules 3-5 Syllabus: Responsive Design and Bootstrap
Web Dev course, learning platform. Modules 3, 4 and 5 follow the same shape as Modules 1 and 2: sections with tasks, questions and the live editor, then a Module Challenge and a Mini Project. Assumes moduleIds 103, 104 and 105 and section ids like wd3-..., wd4-..., wd5-....

> **NOTE ON PROVENANCE.** The original hand-written text of this syllabus was
> never committed to the repository — the file did not exist when Modules 3-5
> were planned, and `git log --all` has no record of it. The "Original
> syllabus" section below is therefore **reconstructed from CLAUDE.md section 8**,
> which is the only description of Modules 3-5 the repo contained. If you have
> the original text, paste it over that section; the "Final agreed syllabus"
> section is the one that governs the build either way.
>
> One detail of the original that is known but not reconstructable from
> CLAUDE.md: it specified Bootstrap's modal using `data-toggle` / `data-target`,
> which is Bootstrap 4 spelling and requires jQuery. That decision was revisited
> during planning — see Decision 1 below.

---

## Original syllabus (reconstructed from CLAUDE.md section 8)

Section list per module, as originally outlined:

**Module 3 — Responsive Design Foundations**
• Why Responsive? Fixed vs Fluid
• Viewport Meta Tag & Mobile-First
• CSS Units for Responsive Design
• Intro to Media Queries
• Flexbox for Responsive Layouts
• (project: mini) Reflow a Fixed Card

**Module 4 — Bootstrap Grid System**
• Breakpoints & the 12-Column Grid
• Column Sizing per Breakpoint
• Combining Grid with Flexbox Utilities
• Responsive Visibility Utilities
• Responsive Spacing & Sizing Utilities
• (project: mini) Responsive Hero Section

**Module 5 — Bootstrap Components & Polished UI**
• Gradients & Custom Buttons
• Google Fonts + Typography at Scale
• The Bootstrap Modal Component
• Responsive Images Inside Modals & Cards
• Accessibility Basics for Responsive UI
• (project: capstone) Full Responsive Page Rebuild

---

## Final agreed syllabus

Agreed 2026-12-07, after an overlap audit against the Module 2 that actually
shipped. This section supersedes the outline above wherever they differ.

### Why Module 3 was re-angled

`CLAUDE.md` section 8 was written before Module 2 was built, and Module 2 did
not ship what section 8 describes. The Module 2 that exists is
`CLAUDEwd2.md`'s CSS Fundamentals: six sections, **no Bootstrap and no
JavaScript**. Two consequences:

1. **Module 4 introduces Bootstrap from zero.** Nothing before it has mentioned
   a framework, a CDN, or a container.
2. **Four of Module 3's five outlined sections were already taught**, and two of
   them were already *graded*:

   | Outlined Module 3 section | Already taught | Verdict |
   | --- | --- | --- |
   | Why Responsive? Fixed vs Fluid | `wd2-responsive` p1 | dropped as a section; one recap paragraph in `wd3-audit` |
   | Viewport Meta Tag & Mobile-First | `wd2-responsive` p1 tip (viewport), p6 + graded task p10 (mobile-first) | dropped as a section |
   | CSS Units for Responsive Design | `wd2-text-colors` taught px/rem/% | kept, re-angled |
   | Intro to Media Queries | `wd2-responsive` p3-p4, two graded tasks | kept, re-angled as breakpoint *systems* |
   | Flexbox for Responsive Layouts | `wd2-flexbox` entirely, incl. wrap and grow | kept, re-angled as wrap-as-strategy |

   The two freed slots go to responsive images and CSS Grid, both new.
   `CLAUDEwd2.md` explicitly deferred Grid with "could go in a later module" —
   this is that module.

### Module 3 — Responsive Design Foundations (moduleId 103)

Section 1: What actually breaks (wd3-audit)
• One recap paragraph on fixed vs fluid, pointing back to Module 2 Section 6
• `overflow-x` as a diagnostic: finding what is making the page scroll sideways
• Long words and `overflow-wrap` / `word-break`
• Why tables and fixed-size images break every phone layout
• `min-width: 0` on a flex item
• **Semantic HTML introduced here:** `<header>`, `<nav>`, `<main>`, `<section>`,
  `<footer>`, `<span>`. Module 1 never taught these and Module 2 worked around
  their absence with `<div id="navbar">`; Bootstrap's navbar and modal are
  impractical without them.

Section 2: Units for fluid layout (wd3-units)
• `vw`, `vh`, `vmin`, `vmax`, `ch`
• `em` versus `rem` — Module 2 taught `rem` only
• `clamp()`, `min()`, `max()` for type that scales without a media query
• Why `vh` is a trap on mobile browsers

Section 3: Responsive images and media (wd3-images)
• `max-width: 100%` with `height: auto`
• `object-fit` and `aspect-ratio`
• `srcset` / `sizes` and `<picture>` / `<source>` — taught in prose and graded
  structurally; see the sandbox note below
• **Semantic HTML:** `<picture>`, `<source>`

Section 4: Breakpoint systems (wd3-breakpoints)
• Three or more breakpoints in one stylesheet without them fighting
• `min-width` ladders that do not overlap
• Source order, restated for a three-step ladder
• Non-width queries: `orientation`, `hover: hover`, `prefers-reduced-motion`
• Introduces the 992 and 1200 breakpoints Module 4 will need, alongside the
  600/768 pair inherited from Module 2

Section 5: Responsive without media queries (wd3-flex-wrap)
• `flex-basis`, and the `flex: 1 1 300px` shorthand — Module 2 taught
  `flex-grow` on its own and never the shorthand
• `flex-wrap` as a deliberate layout strategy rather than an overflow fallback
• `align-content`

Section 6: CSS Grid for responsive layout (wd3-grid)
• `display: grid`, `grid-template-columns`, `gap`
• `repeat(auto-fit, minmax(240px, 1fr))`
• `grid-column` spans

Module Challenge (wd3-challenge) — six tasks, passMark 4, two "fix the bug":
1. Fluid type with `clamp()`
2. An `auto-fit` grid
3. **Fix the bug:** a `100vw` element causing horizontal scroll (the scrollbar)
4. **Fix the bug:** two `min-width` queries in the wrong source order, so the
   narrow one never wins
5. A three-breakpoint ladder, graded at 375 and 992
6. A wrapping card row with no media query at all

Mini Project (wd3-project) — "Reflow a fixed card", four milestones plus rubric:
1. Make the 900px shell fluid
2. Fluid type and spacing
3. Stop the image overflowing
4. The card row wraps, then becomes a grid

Starter: newly authored HTML — a deliberately broken 900px fixed-width card page
with a too-wide image and a fixed-width table. **No `continuesFrom`:** the
project needs a specifically broken page, and the Module 2 profile page is
already responsive by its milestone 5.

### Module 4 — Bootstrap Grid System (moduleId 104)

Section 1: Loading a framework (wd4-setup)
• What a CSS framework is, and what it costs
• How Bootstrap gets onto a page: the `<link>` in the real world, preloaded here
• `container` versus `container-fluid`
• What Bootstrap's reset silently changes about a page you already styled
  (global `box-sizing: border-box`, zeroed body margin, new heading sizes)

Section 2: Rows and twelve columns (wd4-grid)
• `.row` and `.col`
• `.col-6`, `.col-4` and equal-width auto columns
• What happens past twelve

Section 3: Column sizing per breakpoint (wd4-breakpoints)
• The 576 / 768 / 992 / 1200 ladder
• `col-12 col-md-6 col-lg-4`: one element, several widths
• Bootstrap breakpoints are `min-width`-based, so "below md" means 767 and less

Section 4: Grid plus flex utilities (wd4-flex-utils)
• `d-flex` over Module 2's `display: flex`
• `justify-content-*`, `align-items-*`, `order-*`
• `flex-md-row` and friends: direction per breakpoint

Section 5: Responsive visibility utilities (wd4-visibility)
• `d-none`, `d-md-block`, and the pairs that actually work
• The mobile-nav-versus-desktop-nav pattern
• The honest caveat: hiding content is not responsive design

Section 6: Spacing and sizing utilities (wd4-spacing)
• The `m` / `p` scale and what each step is in pixels
• Responsive variants: `mt-md-4`
• Gutters: `g-*`, `gx-*`, `gy-*`
• `w-*` and `h-*` sizing

Module Challenge (wd4-challenge) — six tasks, passMark 4, two "fix the bug":
1. Container, row, two columns
2. `col-12 col-md-6 col-lg-4`, graded at 375 and 992
3. **Fix the bug:** columns not inside a `.row`, so the negative-margin gutters
   are missing and the columns overflow
4. **Fix the bug:** `d-md-none` where `d-none d-md-block` was meant, so the
   element is visible at both widths
5. Flex utilities for a centred, space-between header
6. The four-breakpoint task — 576/768/992/1200, four measure frames.
   **Allowed only if the four-frame fixture on /webdev-checks passes reliably
   in a real browser; otherwise cut to two widths.**

Mini Project (wd4-project) — "Responsive hero section", five milestones plus
rubric:
1. Container and row
2. Columns per breakpoint
3. Flex utilities for vertical alignment
4. The nav visibility swap
5. The spacing scale and gutters

Starter: a semantic HTML hero skeleton carrying **zero** Bootstrap classes, with
`libs: ['bootstrap']`, so every milestone is "add the right classes". No
`continuesFrom`.

### Module 5 — Bootstrap Components & Polished UI (moduleId 105)

Section 1: Buttons worth pressing (wd5-buttons)
• Gradients over `.btn`: overriding a framework without fighting it
• Button states, and `:focus-visible`

Section 2: Type at scale (wd5-type)
• Webfonts: the two bundled faces, and the real-world `<link>`
• Bootstrap's `display-*`, `.lead` and text utilities
• Readable measure at every width

Section 3: Cards (wd5-cards)
• The card component
• Card groups laid out by the Module 4 grid

Section 4: The modal (wd5-modal)
• Modal markup: `.modal`, `.modal-dialog`, `.modal-content`
• `data-bs-toggle` / `data-bs-target` / `data-bs-dismiss`
• The JS API, and the first `<script>` in this course that does something
• Graded by a simulated click — see the `interact` check below

Section 5: Images in cards and modals (wd5-images)
• `img-fluid` and the `ratio` helper
• The mobile/desktop image swap, done with visibility utilities

Section 6: Accessibility for responsive UI (wd5-a11y)
• Focus order and focus visibility
• Labels and accessible names
• Contrast
• `prefers-reduced-motion`
• Why `d-none` is not the same as "unavailable"

Module Challenge (wd5-challenge) — six tasks, passMark 4, two "fix the bug":
1. A custom gradient button over `.btn`
2. A type scale
3. **Fix the bug:** `data-toggle` instead of `data-bs-toggle` — exactly the
   Bootstrap-4 habit the original syllabus's wording would produce
4. **Fix the bug:** an image breaking its card because `img-fluid` is missing
5. A working modal, click-graded
6. An accessibility fix: a button with no accessible name

Capstone (wd5-project) — the gift-voucher page, five milestones plus rubric:
1. Page shell, nav, hero
2. The voucher cards in a responsive grid
3. Type, colour and buttons
4. The terms modal
5. The image swap and the accessibility pass

**This capstone is BLOCKED.** `CLAUDE.md` section 10 names a "gift-voucher
responsive page" as Module 5's reference sample, but no such sample exists in
the repo: there is no `docs/sample-page/`, and nothing matching "voucher" or
"gift" outside that one mention. Needed before the capstone can be built:

1. The reference page itself (HTML/CSS under `docs/sample-page/module5/`), or an
   image of it
2. Section inventory and order
3. Which Bootstrap components appear, and which are required versus decorative
4. What the modal is for — it determines the markup and therefore the checks
5. Which images, at how many breakpoints (new sandbox sample names may be needed)
6. The type and colour palette, with exact hex values, since the rubric pins them
7. Whether the capstone is a fresh build or `continuesFrom` the Module 4 project

Modules 3 and 4 complete, and Module 5's six sections and challenge, can all be
built without these.

---

## Decisions

1. **Bootstrap 5.3.3**, not 4.6. Pinned npm dependency. No jQuery (78KB of JS
   instead of 149KB), current spelling, and the whole modal path is verified to
   work inside the sandbox. This changes the original syllabus's
   `data-toggle` / `data-target` to **`data-bs-toggle` / `data-bs-target`**, and
   `ml-` / `mr-` to `ms-` / `me-`.

2. **How Bootstrap reaches the frame.** Build-time `?raw` imports behind a
   dynamic `import()`, so the bytes land in their own lazy chunk that Modules
   1-3 never fetch, injected as an inline `<style>` / `<script>` pair. Opt-in
   per page with `libs: ['bootstrap']`.

   Rejected, with reasons measured rather than assumed:
   - **A CDN `<link>`.** It *does* work — a sandboxed `srcdoc` frame has an
     opaque origin but is not network-isolated, and Bootstrap 5.3.3 loaded from
     jsdelivr and applied correctly in a spike. Rejected because grading would
     then depend on the network: a slow or failed fetch produces exactly the
     zero-geometry failure mode that makes `rel: 'sameRow'` read "stacked" over
     a page that is obviously a row, and it looks identical to a student
     mistake.
   - **A `blob:` URL from the parent.** Verified **broken**: an opaque-origin
     frame cannot read a parent-origin blob. The stylesheet silently does not
     apply.
   - **A `data:` URI `<link>`.** Verified working, and a viable fallback, but
     base64 inflates the payload by a third for no benefit over inline.
   - **`bootstrap-grid.min.css` only** (50KB instead of 227KB) for Module 4.
     Rejected: it has the grid, flex, display and spacing utilities but **not**
     `.w-*`, which Module 4 Section 6 teaches. Two different Bootstrap artifacts
     across two modules would mean Module 4 lessons teaching a Bootstrap that
     Module 5 does not load.

   Frame load time is not a factor either way: a frame with full Bootstrap
   reported ready in 4ms.

3. **CSS Grid is in**, as Module 3 Section 6.

4. **Semantic HTML** (`header`, `nav`, `main`, `section`, `footer`, `span`) is
   introduced in `wd3-audit`; `picture` and `source` in `wd3-images`. The tag
   allowlist each module's test file enforces is extended **cumulatively** —
   `MODULE_3_TAGS = MODULE_1_TAGS` plus the new tags — so the guard against
   using an untaught element keeps working rather than being switched off.

5. **Fonts: Inter + Source Serif**, bundled locally through the same `libs`
   mechanism. Provisional until the sample page is confirmed, so font handling
   stays swappable: the lib registry is the only place that names them.

6. **Visibility is graded by geometry**, never by a `style` check on `display`.
   A `display: none` element's `getBoundingClientRect()` is 0x0, so
   `layout box: 'width', max: 0` at the narrow width and `min: 1` at the wide
   one says it, plus a `dom` check for the utility classes themselves. There is
   no exemption — the standing rule holds module-wide. (A narrow exemption was
   technically available, because `none` and `block` both survive the probe
   element's blockification. It was declined.)

7. **Two grading widths, 375 and 992**, across all of Modules 4 and 5. Measure
   frames are created per *distinct* `at:` width, not per check, so a rubric
   page with forty checks at two widths is still two frames. Standardising on
   two keeps every page in both modules at the same frame count Module 2 had.

8. **Build order:** one module at a time — six sections, then the challenge,
   then the project — with a browser review at the end of each module.

---

## Engine work this needs

Landed before any Module 3-5 content, in this order:

1. **`allCssText()` must skip `[data-webdev-lib]`.** It concatenates every
   `<style>` on the page and `findCssRule` searches the result, so an injected
   Bootstrap would make `cssRule` checks search 227KB of Bootstrap and pass over
   an empty student stylesheet — `{ type: 'cssRule', selector: '.card', prop:
   'padding' }` would match Bootstrap's own `.card`. This fix lands first, with
   a test proving such a check fails with Bootstrap loaded.
2. **`libs` plumbing**: `lib/webdev/libs.js` registry, `buildSrcDoc({ libs })`,
   and threading through `CodeRunner` to the preview and every measure frame
   identically. A measure frame without Bootstrap would invert every verdict.
3. **The `interact` check type**, for the modal:
   `{ type: 'interact', click: '…', settle: 700, then: { … } }`. The frame
   clicks, waits, grades the nested check, then posts. Fixtures required for: a
   modal that opens, a click target that does not exist, a nested check that
   throws, and a nested check that never settles — the last three must each
   still post a failure verdict within the timeout.
4. **`link` gains `sourcePrefix`**, so `data-bs-target="#myModal"` can be
   matched against `id="myModal"`.
5. **A preview width switcher** (375 / 768 / 992 / 1200 presets above the
   preview pane). Presentation only: the preview frame grades nothing
   width-sensitive, so this cannot move a verdict.

`cssRule` is largely useless in Modules 4 and 5 and the authoring notes must say
so: the declarations live in Bootstrap's stylesheet, not the student's. Where a
Module 2 task used `cssRule` for "did you write it", a Bootstrap task uses `dom`
on a class selector — "you wrote `class="d-none d-md-block"`" is a DOM fact.

## Sandbox limits that shape the content

- **No URLs in the frame.** A `srcdoc` frame has no base URL. Images come from
  the sandbox's named samples (`cat.jpg`, `mountain.jpg`, `logo.png`), wired to
  `<img srcset>`. `applySample` *overwrites* `srcset`, so a student's own
  `srcset` or `<picture><source>` would be clobbered — which is why the graded
  image swap uses **two `<img>` elements with visibility utilities**, and
  `<picture>` / `srcset` is taught in prose and graded structurally with `dom`.
  No `background-image: url(...)` anywhere, as in Module 2.
- **Grading width.** `style` and `layout` checks are measured at 1100px unless
  the check names its own width with `at:`. `at:` accepts any positive width;
  576, 768, 992 and 1200 are all legal, and a 1300px measure frame was verified
  to lay out correctly inside a 978px viewport.
- **Measure frames stay rendered** — `opacity: 0`, `position: fixed`, `inert`.
  Never `display: none` or off-screen. See the engine comments in `CodeRunner`.
- **No `style` check on `display`**, ever (the probe element blockifies it).
- **Check messages and example captions are plain text**, not markdown.
- **Prerequisites are checked against what earlier modules actually taught**,
  read off their section files, never off an outline in this file or in
  CLAUDE.md.
