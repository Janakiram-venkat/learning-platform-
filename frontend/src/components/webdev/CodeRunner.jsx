import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Square, RotateCcw, Minus, Plus, Eye, TerminalSquare } from 'lucide-react';
import Terminal from '../editor/Terminal';
import { useWebRunner } from '../../hooks/useWebRunner';
import { loadCode, saveCode, clearCode } from '../../lib/webdev/storage';
import { loadLibs } from '../../lib/webdev/libs';
import { editorPath, nextRunnerId } from './editorPath';

// Monaco is ~1MB of editor. A student reading a content page shouldn't pay for
// it, so it only arrives when a runnable block actually mounts.
const MonacoEditor = lazy(() => import('@monaco-editor/react'));

const TAB_META = {
  html: { label: 'index.html', language: 'html', dot: 'bg-wire' },
  css: { label: 'style.css', language: 'css', dot: 'bg-led' },
  js: { label: 'script.js', language: 'javascript', dot: 'bg-signal' },
};

const EMPTY = { html: '', css: '', js: '' };

/**
 * The widths the preview can be shown at.
 *
 * Module 4 is about breakpoints, and the preview pane is roughly 470px wide on
 * a desktop — so without this a student learning `col-md-6` could never see two
 * columns side by side. They would read that the layout changes at 768px, watch
 * a pane that is permanently below it, and have to take the lesson's word for
 * everything.
 *
 * PRESENTATION ONLY. This moves the *visible* frame, and nothing graded is
 * measured there: `style` and `layout` checks are always split out into their
 * own hidden frames at a width the check names (see WIDTH_SENSITIVE_CHECKS and
 * partitionChecks in lib/webdev/sandbox.js). What stays in the preview is
 * `dom`, `every`, `link` and `console` — structure, attributes and terminal
 * output, none of which a viewport width can change. So this switcher cannot
 * move a verdict, and that is a property of where checks are graded rather than
 * a promise made here.
 *
 * `null` is "fit the pane", the behaviour the course has always had.
 */
const PREVIEW_WIDTHS = [null, 375, 768, 992, 1200];

/** What a width preset is called, and what it stands for. */
const WIDTH_LABEL = {
  375: 'Phone',
  768: 'Tablet',
  992: 'Laptop',
  1200: 'Desktop',
};

/**
 * A three-file code editor wired to a sandboxed live preview and a terminal.
 *
 * The one runnable surface for the whole web-dev course: lesson examples,
 * graded tasks and the mini project are all this component with different
 * props. It owns the student's edits (seeded from `starter`, autosaved under
 * `storageKey`) and runs them in an iframe that cannot see this page.
 *
 * @param {object} props
 * @param {{html?:string, css?:string, js?:string}} [props.starter] Code to start from.
 * @param {Array<'html'|'css'|'js'>} [props.tabs] Which files the student edits.
 * @param {string} [props.storageKey] Autosave id. Omit to make edits throwaway.
 * @param {Array<object>|null} [props.checks] Task checks, graded inside the frame.
 * @param {(results: Array<{index:number,passed:boolean,message:string}>) => void} [props.onCheckResults]
 * @param {boolean} [props.autoRun] Run once on mount - used by lesson examples.
 * @param {boolean} [props.readOnly] Show the code without letting it be edited.
 * @param {Array<string>} [props.libs] Libraries to load into the frame, by name
 *        — `['bootstrap']` from Module 4 onwards. Resolved here rather than in
 *        the sandbox because the bytes arrive through a dynamic `import()`; see
 *        lib/webdev/libs.js. A runner that asks for one will not run until it
 *        has arrived, because running without it would show an unstyled page
 *        and fail every check on it.
 * @param {'preview'|'terminal'} [props.initialPane] Which output pane to open
 *        on. Defaults to the preview whenever there is a page to draw. A run
 *        that errors still opens on the terminal, and the student's own click
 *        always wins.
 * @param {string} [props.label] Heading shown above the editor.
 * @param {string} [props.className] Extra classes on the outer wrapper.
 */
export default function CodeRunner({
  starter = EMPTY,
  tabs = ['html'],
  storageKey,
  checks = null,
  onCheckResults,
  autoRun = false,
  readOnly = false,
  initialPane,
  libs,
  label,
  className = '',
}) {
  const activeTabs = tabs.length ? tabs : ['html'];

  // This runner's own Monaco namespace. Without it, a page with two runners
  // (task + solution, or two examples) hands both the same model path and they
  // share one buffer - see editorPath.js.
  const [runnerId] = useState(nextRunnerId);

  // The same id also namespaces this runner's DOM ids. A page routinely mounts
  // more than one runner, and `id` must be unique in a document: two runners
  // sharing one literal id is invalid HTML, and every aria-controls or
  // aria-labelledby pointing at that id resolves to whichever element happens
  // to come first - so a screen reader announces the wrong editor for the
  // second runner's tabs. Every id below goes through here.
  const domId = (name) => `${name}-${runnerId}`;

  // Starter is authored data and never changes for a given page, but it arrives
  // as a fresh object literal each render - memoise on its contents so the
  // effects below don't re-fire forever.
  const starterKey = JSON.stringify(starter);
  const baseline = useMemo(
    () => ({ ...EMPTY, ...starter }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- starterKey is the stable identity of `starter`
    [starterKey],
  );

  const [files, setFiles] = useState(() => ({ ...baseline, ...(storageKey ? loadCode(storageKey) : null) }));
  const [tab, setTab] = useState(activeTabs[0]);
  const [fontSize, setFontSize] = useState(14);
  // How wide to show the preview. `null` is "fit the pane" — see PREVIEW_WIDTHS.
  const [previewWidth, setPreviewWidth] = useState(null);

  // The library source for this runner, once it has arrived.
  //
  // Three states, and they are not the same: `null` is "nothing asked for", a
  // resolved object is "here it is", and `undefined` is "asked for, still
  // loading". Only the last one must block a run — running a Bootstrap page
  // without Bootstrap draws an unstyled page and fails every check on it, which
  // looks exactly like a student mistake.
  const libKey = libs?.length ? libs.join(',') : '';
  // Stored keyed by what was asked for, and DERIVED rather than reset in an
  // effect: a page that asks for nothing is `null` from the first render, with
  // no second render to get there, and a page that changes its libs is back to
  // "still loading" immediately rather than one render later holding the
  // previous page's Bootstrap.
  const [loaded, setLoaded] = useState(null);
  const [libError, setLibError] = useState(null);
  const libAssets = libKey
    ? (loaded?.key === libKey ? loaded.assets : undefined)
    : null;
  const libsReady = libAssets !== undefined;

  useEffect(() => {
    if (!libKey) return undefined;
    let live = true;
    loadLibs(libKey.split(','))
      .then((assets) => { if (live) setLoaded({ key: libKey, assets }); })
      // A failed chunk is the one case where there is nothing useful to do but
      // say so. Falling back to "run it anyway" would grade a page that is
      // missing the framework the task is about.
      .catch((e) => { if (live) setLibError(e?.message || String(e)); });
    return () => { live = false; };
  }, [libKey]);
  // The student's explicit pane choice, cleared on every run so the automatic
  // choice below gets to decide again for the new output.
  const [paneChoice, setPaneChoice] = useState(null);

  const {
    iframeRef, srcDoc, frameKey, lines, running, title,
    measureFrames, setMeasureRef,
    run, stop, reset: resetRunner, handleFrameLoad,
  } = useWebRunner({ onChecks: onCheckResults });

  // Which output pane to show, derived rather than stored: a pure HTML/CSS
  // block has nothing to say in a terminal, a JS console exercise has nothing
  // to *show*, and an error beats a silently blank preview either way. An
  // explicit click always wins.
  const errored = lines.some((l) => l.type === 'err');
  // "Has something to show" is about the HTML, not about whether there's an
  // HTML *tab*: a CSS-only exercise still edits a real page, and opening it on
  // an empty terminal would hide the very thing being styled.
  const hasPage = activeTabs.includes('html') || !!files.html?.trim();
  const pane = paneChoice
    ?? (errored ? 'terminal' : initialPane ?? (hasPage ? 'preview' : 'terminal'));

  // A new page means new starter code and a clean runner.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-seed the editors when the page's starter code changes
    setFiles({ ...baseline, ...(storageKey ? loadCode(storageKey) : null) });
    setTab(activeTabs[0]);
    setPaneChoice(null);
    resetRunner();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- activeTabs is derived from props and stable per page
  }, [baseline, storageKey, resetRunner]);

  // Autosave, debounced: typing shouldn't hit localStorage on every keystroke.
  useEffect(() => {
    if (!storageKey || readOnly) return undefined;
    const t = setTimeout(() => saveCode(storageKey, files), 400);
    return () => clearTimeout(t);
  }, [files, storageKey, readOnly]);

  const filesRef = useRef(files);
  useEffect(() => { filesRef.current = files; }, [files]);

  const checksRef = useRef(checks);
  useEffect(() => { checksRef.current = checks; }, [checks]);

  const libsRef = useRef(libAssets);
  useEffect(() => { libsRef.current = libAssets; }, [libAssets]);

  const handleRun = useCallback(() => {
    if (libsRef.current === undefined) return; // still loading; the effect below runs it
    setPaneChoice(null);
    run(filesRef.current, checksRef.current, libsRef.current);
  }, [run]);

  // Examples render already-run, so the student sees the result before reading
  // on. Keyed on the starter so navigating between pages re-runs the new one,
  // and on `libsReady` so a page that is waiting for Bootstrap runs the moment
  // it arrives rather than once, early, without it.
  useEffect(() => {
    if (!autoRun || !libsReady) return;
    handleRun();
  }, [autoRun, handleRun, baseline, libsReady]);

  const handleReset = () => {
    if (
      JSON.stringify(files) !== JSON.stringify(baseline) &&
      !window.confirm('Reset this code back to the starter? Your changes will be lost.')
    ) return;
    setFiles(baseline);
    if (storageKey) clearCode(storageKey);
  };

  const setActiveFile = (value) => setFiles((prev) => ({ ...prev, [tab]: value ?? '' }));

  // --- The preview width switcher ------------------------------------------
  //
  // A chosen width is bigger than the pane it has to appear in, so something
  // has to give, and there are only two honest options:
  //
  //   SCROLL — show the frame at its real size and let the pane scroll. Every
  //            pixel is true, and at 1200px in a 470px pane the student sees a
  //            third of the page and has to drag to find the rest. For "are
  //            these columns side by side?" that is the one question it cannot
  //            answer.
  //   SCALE  — shrink the rendered frame to fit. The whole layout is visible at
  //            once, the text is small, and nothing about the frame's own
  //            viewport changes: `transform` is applied by the embedder AFTER
  //            layout, so `window.innerWidth` inside the frame is still the
  //            chosen width and every media query resolves against it.
  //
  // Scale is the default, because the layout is the thing being taught. The
  // percentage is shown rather than hidden, and "Actual size" switches to
  // scroll for anyone who wants to read the text.
  const previewBoxRef = useRef(null);
  const [fitToPane, setFitToPane] = useState(true);
  const [box, setBox] = useState({ w: 0, h: 0 });
  // The preview box only exists once something has run, and measures zero while
  // the terminal pane is the one on screen — so both are what the observer below
  // has to re-attach on.
  const hasPreview = !!srcDoc;

  useEffect(() => {
    const el = previewBoxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, [hasPreview, pane]);

  const fitScale = previewWidth && box.w ? Math.min(1, box.w / previewWidth) : 1;
  const scale = fitToPane ? fitScale : 1;
  const scaled = previewWidth != null && scale < 1;

  const frameStyle = previewWidth == null
    ? { width: '100%', height: '100%', border: 0, display: 'block' }
    : {
      width: `${previewWidth}px`,
      // Undo the scale on the height as well, so a shrunk frame still fills the
      // pane vertically instead of leaving a band of empty white under it.
      height: scaled ? `${Math.max(box.h, 1) / scale}px` : '100%',
      transform: scaled ? `scale(${scale})` : undefined,
      transformOrigin: 'top left',
      border: 0,
      display: 'block',
    };

  const widthBtn = (active) =>
    'rounded px-1.5 py-0.5 text-[11px] font-bold transition-colors ' +
    'focus-visible:outline-2 focus-visible:outline-pcb ' +
    (active ? 'bg-ink text-white' : 'text-ink/50 hover:bg-ink/10 hover:text-ink');

  // Ctrl/Cmd+Enter runs, from inside the editor.
  const handleMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => handleRun());
  };

  const toolBtn =
    'flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink/60 transition-colors ' +
    'hover:bg-ink/8 hover:text-ink focus-visible:outline-2 focus-visible:outline-pcb disabled:opacity-40';

  const paneBtn = (active) =>
    'flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-bold transition-colors ' +
    'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-pcb ' +
    (active ? 'border-pcb text-pcb' : 'border-transparent text-ink/45 hover:text-ink');

  return (
    <div className={`relative overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-[4px_4px_0_rgba(27,27,27,0.9)] ${className}`}>
      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-pcb px-3 py-2">
        <span className="font-lab text-sm font-bold text-white">{label || 'Try it'}</span>
        <div className="flex items-center gap-2">
          {running && (
            <button
              onClick={stop}
              className="flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-3 py-1.5 text-xs font-extrabold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" /> Stop
            </button>
          )}
          <button
            onClick={handleRun}
            disabled={!libsReady}
            title={libsReady ? 'Run (Ctrl/Cmd + Enter)' : 'Loading Bootstrap…'}
            className="flex items-center gap-1.5 rounded-lg border-2 border-ink bg-signal px-4 py-1.5 text-xs font-extrabold text-ink transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" /> {libsReady ? 'Run' : 'Loading…'}
          </button>
        </div>
      </div>

      {/* A library that never arrived. Said out loud rather than run around,
          because a Bootstrap page without Bootstrap fails every check on it and
          looks like the student's mistake. */}
      {libError && (
        <p role="alert" className="border-b-2 border-ink bg-wire/15 px-3 py-2 text-xs font-bold text-ink">
          This exercise needs Bootstrap and it could not be loaded ({libError}). Reload the page —
          nothing you have written has been lost.
        </p>
      )}

      {/* Editor left, output right; stacked on anything narrower than lg. */}
      <div className="flex flex-col lg:flex-row">
        {/* --- Editor --- */}
        <div className="flex min-w-0 flex-col border-b-2 border-ink/15 lg:w-1/2 lg:border-b-0 lg:border-r-2">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-1 border-b border-ink/10 bg-paper px-2 py-1">
            <div role="tablist" aria-label="Files" className="flex items-center gap-0.5">
              {activeTabs.map((id) => {
                const meta = TAB_META[id];
                const active = tab === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    id={domId(`file-tab-${id}`)}
                    aria-selected={active}
                    aria-controls={domId('file-editor')}
                    onClick={() => setTab(id)}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-pcb ${
                      active ? 'bg-ink/10 text-ink' : 'text-ink/45 hover:text-ink'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${meta.dot}`} aria-hidden="true" />
                    {meta.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-0.5">
              <button onClick={() => setFontSize((f) => Math.max(11, f - 1))} className={toolBtn} aria-label="Smaller text">
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="w-5 text-center text-xs font-bold text-ink/40">{fontSize}</span>
              <button onClick={() => setFontSize((f) => Math.min(24, f + 1))} className={toolBtn} aria-label="Larger text">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {!readOnly && (
                <>
                  <span className="mx-1 h-4 w-px bg-ink/10" />
                  <button onClick={handleReset} className={toolBtn} title="Reset to starter code">
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div id={domId('file-editor')} role="tabpanel" aria-labelledby={domId(`file-tab-${tab}`)} className="h-[280px] lg:h-[340px]">
            <Suspense fallback={<div className="flex h-full items-center justify-center bg-[#1e1e1e] text-sm font-bold text-white/40">Loading editor…</div>}>
              <MonacoEditor
                height="100%"
                path={editorPath(runnerId, TAB_META[tab].label)}
                language={TAB_META[tab].language}
                value={files[tab] ?? ''}
                // A read-only runner has nothing to report: keeping the
                // listener off means it can never write its `value` back over
                // another editor's text.
                onChange={readOnly ? undefined : setActiveFile}
                onMount={handleMount}
                theme="vs-dark"
                options={{
                  readOnly,
                  fontSize,
                  minimap: { enabled: false },
                  fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
                  wordWrap: 'on',
                  scrollBeyondLastLine: false,
                  padding: { top: 12, bottom: 12 },
                  tabSize: 2,
                  lineNumbers: 'on',
                  bracketPairColorization: { enabled: true },
                  autoClosingBrackets: 'always',
                  renderLineHighlight: 'all',
                  automaticLayout: true,
                  scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
                }}
              />
            </Suspense>
          </div>
        </div>

        {/* --- Output --- */}
        <div className="flex min-w-0 flex-col lg:w-1/2">
          <div role="tablist" aria-label="Output" className="flex shrink-0 items-center border-b border-ink/10 bg-paper px-2">
            <button
              role="tab"
              id={domId('pane-tab-preview')}
              aria-selected={pane === 'preview'}
              aria-controls={domId('output-pane')}
              onClick={() => setPaneChoice('preview')}
              className={paneBtn(pane === 'preview')}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Preview
            </button>
            <button
              role="tab"
              id={domId('pane-tab-terminal')}
              aria-selected={pane === 'terminal'}
              aria-controls={domId('output-pane')}
              onClick={() => setPaneChoice('terminal')}
              className={paneBtn(pane === 'terminal')}
            >
              <TerminalSquare className="h-3.5 w-3.5" aria-hidden="true" /> Terminal
              {errored
                ? <span className="h-1.5 w-1.5 rounded-full bg-wire" aria-label="has errors" />
                // Clicking a link in the preview answers in the terminal, which
                // is the wrong pane to be looking at. Say that something landed.
                : pane !== 'terminal' && lines.length > 0 && (
                  <span
                    className="rounded-full bg-pcb px-1.5 text-[10px] font-extrabold leading-4 text-white"
                    aria-label={`${lines.length} new terminal messages`}
                  >
                    {lines.length}
                  </span>
                )}
            </button>
          </div>

          <div
            id={domId('output-pane')}
            role="tabpanel"
            aria-labelledby={domId(`pane-tab-${pane}`)}
            className="h-[280px] bg-white lg:h-[340px]"
          >
            {/* Both panes stay mounted: switching to the terminal must not
                reload the preview (and restart the student's script). */}
            <div className={`h-full ${pane === 'preview' ? '' : 'hidden'}`}>
              {srcDoc ? (
                <div className="flex h-full flex-col">
                  {/* A mock browser tab. <title> is invisible inside the frame,
                      so without this there is nowhere to see what it does. */}
                  <div className="flex shrink-0 items-center gap-1.5 border-b border-ink/10 bg-ink/5 px-2 py-1">
                    <span className="flex max-w-[70%] items-center gap-1.5 rounded-t-md border border-ink/12 border-b-0 bg-white px-2.5 py-1">
                      <span className="h-2 w-2 shrink-0 rounded-sm bg-ink/25" aria-hidden="true" />
                      <span className="truncate text-[11px] font-bold text-ink/70">
                        {title ? title : <span className="italic text-ink/35">Untitled page</span>}
                      </span>
                    </span>
                  </div>

                  {/* Width presets. Presentation only — see PREVIEW_WIDTHS. */}
                  <div
                    role="group"
                    aria-label="Preview width"
                    className="flex shrink-0 flex-wrap items-center gap-0.5 border-b border-ink/10 bg-paper px-2 py-1"
                  >
                    {PREVIEW_WIDTHS.map((w) => (
                      <button
                        key={w ?? 'fit'}
                        onClick={() => setPreviewWidth(w)}
                        aria-pressed={previewWidth === w}
                        title={w == null ? 'As wide as this pane' : `${WIDTH_LABEL[w]} — ${w} pixels wide`}
                        className={widthBtn(previewWidth === w)}
                      >
                        {w == null ? 'Fit' : `${w}`}
                      </button>
                    ))}
                    {scaled && (
                      <button
                        onClick={() => setFitToPane(false)}
                        title="Show the preview at its real size and scroll instead of shrinking it"
                        className="ml-auto rounded px-1.5 py-0.5 text-[11px] font-bold text-ink/45 hover:bg-ink/10 hover:text-ink focus-visible:outline-2 focus-visible:outline-pcb"
                      >
                        {Math.round(scale * 100)}% — actual size
                      </button>
                    )}
                    {previewWidth != null && !fitToPane && (
                      <button
                        onClick={() => setFitToPane(true)}
                        title="Shrink the preview so the whole width fits in the pane"
                        className="ml-auto rounded px-1.5 py-0.5 text-[11px] font-bold text-ink/45 hover:bg-ink/10 hover:text-ink focus-visible:outline-2 focus-visible:outline-pcb"
                      >
                        100% — fit to pane
                      </button>
                    )}
                  </div>

                  <div
                    ref={previewBoxRef}
                    className={`min-h-0 flex-1 bg-white ${scaled ? 'overflow-hidden' : 'overflow-auto'}`}
                  >
                    <iframe
                      key={frameKey}
                      ref={iframeRef}
                      title="Live preview of your page"
                      srcDoc={srcDoc}
                      onLoad={handleFrameLoad}
                      sandbox="allow-scripts"
                      style={frameStyle}
                      className="bg-white"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center px-6 text-center text-sm font-semibold text-ink/40">
                  Press&nbsp;<span className="rounded border border-ink/20 bg-paper px-1.5 py-0.5 font-mono-lab text-xs">Run</span>&nbsp;to see your page.
                </div>
              )}
            </div>
            <div className={`h-full ${pane === 'terminal' ? '' : 'hidden'}`}>
              <Terminal
                lines={lines}
                running={running}
                waiting={false}
                onSubmit={() => {}}
                emptyHint="console.log(…) output shows up here."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Measure frames — the same page, rendered again at a fixed width so a
          check can ask what it looks like on a phone. Not a second preview: a
          media query responds to the viewport, so the only way to read the
          mobile branch of one is to be in a viewport that narrow.

          Hidden with `opacity: 0`, and positioned `fixed` inside the viewport,
          which looks like a strange way to hide something and is the whole
          point. Chrome does not run the rendering lifecycle for a cross-origin
          frame it is not rendering — and a sandboxed frame is cross-origin by
          design here. Any of `display: none`, zero height, `visibility:
          hidden` or parking it at `left: -9999px` puts the frame in exactly
          that state, where it still reports the right `innerWidth` but answers
          getBoundingClientRect with zeroes. That is the worst possible failure
          for this component: every element measures 0x0, so no two of them
          overlap, and "are these cards in a row?" comes back "no" over a page
          that is obviously a row. `opacity: 0` is the one way to make
          something invisible that keeps it rendered, and `fixed` keeps it in
          the viewport even when the task itself has been scrolled past.

          So it is an invisible overlay while a run is in flight. `inert` is
          what makes that safe: no pointer events, no focus, and out of the
          accessibility tree, so neither a mouse, the Tab key nor a screen
          reader can reach it. */}
      {measureFrames.length > 0 && (
        <div
          // `inert` is a standard HTML attribute; React 19 passes it through.
          inert={true}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 opacity-0"
        >
          {measureFrames.map(({ width, srcDoc: doc, key }) => (
            <iframe
              key={key}
              ref={(el) => setMeasureRef(key, el)}
              title={`Measuring your page at ${width} pixels wide`}
              srcDoc={doc}
              sandbox="allow-scripts"
              tabIndex={-1}
              style={{ width: `${width}px`, height: '900px', border: 0 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
