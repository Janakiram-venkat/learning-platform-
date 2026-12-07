// The libraries a lesson page can load into its sandbox frame.
//
// Module 4 teaches Bootstrap, and a frame cannot fetch it. A `srcDoc` frame has
// no base URL, so no relative path resolves; it has an opaque origin, so a
// `blob:` URL made by this page is unreadable inside it (verified: the
// stylesheet silently does not apply). An absolute CDN `<link>` DOES work —
// a sandboxed frame is origin-isolated, not network-isolated — and is still the
// wrong answer, because then grading depends on the network. A slow or failed
// fetch produces exactly the zero-geometry failure mode documented in
// CodeRunner: `rel: 'sameRow'` reads "stacked" over a page that is obviously a
// row, every `max-width` query is active at once, and all of it looks like a
// student mistake rather than a broken lesson.
//
// So the bytes are bundled and injected as text. Three properties that matters
// for:
//
//   DETERMINISTIC — the same Bootstrap every run, on every machine, offline.
//   LAZY          — each entry is behind a dynamic import(), so Vite puts it in
//                   its own chunk. A student reading Module 1 never fetches
//                   227KB of CSS they have no use for.
//   OPT-IN        — a page asks by name with `libs: ['bootstrap']`. Nothing is
//                   injected into a page that did not ask.
//
// The injection itself is `buildSrcDoc`'s job; this file only answers "what is
// the text". The split is deliberate: buildSrcDoc stays synchronous and
// Node-testable, and this is the only async part.

/**
 * Where each library's source comes from.
 *
 * `?raw` hands Vite's import the file as a string rather than as a stylesheet
 * to inject into THIS document — which would style the lesson page itself, not
 * the student's frame.
 *
 * Adding one is one entry here plus its name in {@link LIB_NAMES}. Keeping the
 * two lists separate is what lets `validate.js` reject a typo'd lib name at
 * authoring time without importing any of these chunks.
 */
const LOADERS = {
  bootstrap: async () => {
    const [css, js] = await Promise.all([
      import('bootstrap/dist/css/bootstrap.min.css?raw'),
      import('bootstrap/dist/js/bootstrap.bundle.min.js?raw'),
    ]);
    return { css: css.default, js: js.default };
  },

  // 'fonts' is NOT registered yet, on purpose. Module 5 Section 2 wants Inter
  // and Source Serif bundled as base64 @font-face, and which two faces those
  // are is still provisional — so the decision stays in one place rather than
  // being spread through lesson data. When it lands it is one entry here:
  //
  //   fonts: async () => ({ css: (await import('./fonts/faces.css?raw')).default }),
  //
  // ...and 'fonts' added to LIB_NAMES. Until then an authored `libs: ['fonts']`
  // is reported by validate.js as an unknown library, which is correct.
};

/**
 * Every library name a page may ask for.
 *
 * Exported as a plain array so `validate.js` can check an authored name against
 * it with no dynamic import and no bundler, which is what keeps the validator
 * runnable from a plain Node test script.
 *
 * @type {string[]}
 */
export const LIB_NAMES = Object.keys(LOADERS);

/**
 * Resolved library text, by name. A lesson page mounts several runners and the
 * student presses Run repeatedly; none of that should re-decode 300KB.
 *
 * @type {Map<string, Promise<{css?: string, js?: string}>>}
 */
const cache = new Map();

/** @param {string} name @returns {Promise<{css?: string, js?: string}>} */
function loadOne(name) {
  if (!cache.has(name)) {
    const loader = LOADERS[name];
    if (!loader) return Promise.reject(new Error(`Unknown webdev lib "${name}"`));
    // Cached as the PROMISE, not the result, so two runners mounting at once
    // share one fetch rather than racing to start two.
    cache.set(name, loader());
  }
  return cache.get(name);
}

/**
 * The combined source for a page's libraries, ready for `buildSrcDoc`'s `libs`.
 *
 * Returns `null` for a page that asked for nothing, which is the shape
 * `buildSrcDoc` reads as "inject nothing" — so the common case costs an
 * already-resolved promise and no string work at all.
 *
 * Concatenated in the order the page listed them, because a library that
 * overrides another has to come second.
 *
 * @param {string[]|null|undefined} names
 * @returns {Promise<{css: string, js: string}|null>}
 */
export async function loadLibs(names) {
  const wanted = (names || []).filter(Boolean);
  if (!wanted.length) return null;

  const parts = await Promise.all(wanted.map(loadOne));
  return {
    css: parts.map((p) => p.css || '').filter(Boolean).join('\n'),
    js: parts.map((p) => p.js || '').filter(Boolean).join('\n;\n'),
  };
}
