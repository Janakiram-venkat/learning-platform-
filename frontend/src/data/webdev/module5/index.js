// Module 5 — Bootstrap Components and Polished UI.
//
// The module's shape, from the "Final agreed syllabus" section of
// CLAUDEwd3-5.md. Nothing is written yet: every entry in SECTIONS carries
// `section: null`, which the sidebar shows as "(coming soon)".
//
// This module is NOT visible in a production build — see MODULE_5_RELEASED in
// ../index.js.
//
// THE CAPSTONE IS BLOCKED, AND KNOWINGLY SO. CLAUDE.md §10 names a
// "gift-voucher responsive page" as this phase's reference sample, and no such
// sample exists anywhere in the repo — there is no docs/sample-page/, and
// nothing matching "voucher" or "gift" outside that one mention. The exact list
// of what is missing is in CLAUDEwd3-5.md under the capstone. The six sections
// and the Module Challenge can all be written without it; PROJECT cannot, and
// guessing a voucher page that then does not match the sample would be worse
// than leaving it null.
//
// GRADING NOTES specific to this module:
//   - THE MODAL IS GRADED THREE WAYS, because no one of them is enough.
//     `dom` for the markup (.modal, .modal-dialog, .modal-content, a
//     [data-bs-toggle="modal"] trigger); `link` with `sourcePrefix: '#'` for
//     "the trigger points at a modal that exists", since data-bs-target is
//     "#terms" and the id is "terms"; and `interact` for "it actually opens",
//     which clicks the trigger, waits for Bootstrap's 300ms transition and
//     then asks. Verified end to end in a sandboxed frame — see the
//     `interact-modal` fixture on /webdev-checks.
//   - ATTRIBUTES ARE `data-bs-*`, NOT `data-*`. Bootstrap 5 renamed them and
//     dropped jQuery. The old spelling is Challenge task 3's bug on purpose.
//   - THE IMAGE SWAP USES TWO <img> AND VISIBILITY UTILITIES, not <picture>.
//     The sandbox serves its sample images through `<img srcset>` and
//     `applySample` OVERWRITES srcset, so a student's own srcset or
//     <picture><source> would be clobbered by our own machinery. <picture> is
//     taught in Module 3's prose and graded structurally with `dom`; the
//     graded swap here is `d-md-none` / `d-none d-md-block` on two images,
//     measured as geometry at 375 and 992.
//   - FONTS ARE PROVISIONAL. wd5-type wants Inter and Source Serif bundled
//     locally through the same `libs` mechanism as Bootstrap. The lib is not
//     registered yet (see the note in lib/webdev/libs.js), so `libs:
//     ['fonts']` currently fails validation, which is correct until the faces
//     are settled. Keep the choice in that one registry entry rather than
//     spreading font names through lesson data.
//   - VISIBILITY BY GEOMETRY, never a `style` check on `display`. The probe
//     element blockifies it. A hidden element measures 0 by 0, so
//     `box: 'width', max: 0` at the narrow width and `min: 1` at the wide one
//     is how it is asked.
//   - TWO GRADING WIDTHS, 375 and 992, as in Module 4.
//
// PREREQUISITES: everything through Module 4, so the grid, the flex utilities,
// the visibility utilities and the spacing scale are all available and must not
// be re-taught. wd5-modal is the first place in this course where a <script>
// does something — Bootstrap's own, via data attributes. JavaScript proper
// starts from zero in Module 6.

/**
 * Every section in the module, written or not.
 *
 * @type {Array<{ id: string, title: string, duration: string, section: object|null }>}
 */
export const SECTIONS = [
  { id: 'wd5-buttons', title: 'Buttons Worth Pressing', duration: '25 min', section: null },
  { id: 'wd5-type', title: 'Type at Scale', duration: '30 min', section: null },
  { id: 'wd5-cards', title: 'Cards', duration: '25 min', section: null },
  { id: 'wd5-modal', title: 'The Modal', duration: '30 min', section: null },
  { id: 'wd5-images', title: 'Images in Cards and Modals', duration: '25 min', section: null },
  { id: 'wd5-a11y', title: 'Accessibility for Responsive UI', duration: '30 min', section: null },
];

/**
 * The Module Challenge — six tasks, pass mark 4, two of them "fix the bug":
 * `data-toggle` instead of `data-bs-toggle`, and an image breaking its card
 * for want of `img-fluid`. Recorded against `module105` in
 * `completedAssignments`.
 *
 * `null` until it is written.
 */
export const CHALLENGE = null;

/**
 * The phase capstone — the gift-voucher page, five milestones plus a rubric.
 *
 * `null`, and blocked rather than merely unwritten: see the note at the top of
 * this file and the list in CLAUDEwd3-5.md. `hasProject` below is still true,
 * because the module really does have one; `buildCourse` in ../index.js draws
 * the sidebar link from `hasProject && !!project`, so nothing is advertised
 * until this stops being null.
 */
export const PROJECT = null;

export const MODULE = {
  // 105. See ../module1/index.js for why these are 10x and not 1-10.
  moduleId: 105,
  title: 'Bootstrap Components and Polished UI',
  emoji: '✨',
  tagline: 'Components, type and the details that make a page look finished.',
  hasProject: true,
  outro:
    'That is every section of Module 5, and the end of the responsive phase. The Module Challenge ' +
    'is next — six tasks in the sidebar that review the whole module, and four of the six passes ' +
    'it. After it comes the capstone, where you build a complete responsive page of your own.',
  challengeOutro:
    'That is Module 5 reviewed: custom buttons over a framework, a type scale, cards, a working ' +
    'modal, responsive images and the accessibility basics. The capstone is the last piece of the ' +
    'phase — five milestones that build a full responsive page, in the sidebar.',
  projectOutro:
    'That is the whole responsive phase built into one page: a grid that reflows, a modal that ' +
    'works, images that fit and type that reads at every width. Module 6 starts JavaScript.',
};

// Author-time safety net: validate every written section once, on import.
if (import.meta.env?.DEV) {
  import('../../../lib/webdev/validate')
    .then(({ validateSections }) => {
      validateSections([
        ...SECTIONS.filter((s) => s.section).map((s) => s.section),
        CHALLENGE,
        PROJECT,
      ].filter(Boolean));
    })
    .catch(() => { /* never block the lesson on its own linter */ });
}
