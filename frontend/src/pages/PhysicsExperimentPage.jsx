import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Hourglass, ListTree, AlertTriangle, CheckCircle2 } from 'lucide-react';
import LessonWidget from '../components/lesson/LessonWidget';
import { getExperiment } from '../data/physics';

/* ---------------------------------------------------------------------------
   One physics lesson: the simulator plus the teaching around it.

   Layout: a sticky nav bar carries the breadcrumb and prev/next so a student
   never has to scroll back to move on; the simulator takes the full sheet
   width because it manages its own internal split; and the prose below runs
   in a two-column grid with a contents rail, so a wide screen fills with
   content rather than a metre of margin.

   Public, like the course hub: no account, no backend.
--------------------------------------------------------------------------- */

const PHYSICS_LED = '#0369A1';

/* One side of the prev/next pair. An unbuilt neighbour still renders — as a
   dead signpost rather than a link — so the syllabus reads as continuous
   instead of dead-ending at the last finished lesson. */
function NavArrow({ lesson, dir }) {
  if (!lesson) return <span className="min-w-0 flex-1" />;
  const back = dir === 'prev';
  const align = back ? 'justify-start text-left' : 'justify-end text-right';

  const inner = (
    <>
      {back && <ArrowLeft className="h-4 w-4 shrink-0" />}
      <span className="min-w-0">
        <span className="ref-tag block text-ink-faint">{back ? 'Previous' : 'Next'}</span>
        <span className="block truncate font-semibold">{lesson.title}</span>
      </span>
      {!back && <ArrowRight className="h-4 w-4 shrink-0" />}
    </>
  );

  if (!lesson.ready) {
    return (
      <span
        title="This experiment is still being built"
        className={`flex min-w-0 flex-1 cursor-not-allowed items-center gap-2 text-ink-faint ${align}`}
      >
        {inner}
      </span>
    );
  }

  return (
    <Link
      to={`/course/physics/${lesson.id}`}
      className={`flex min-w-0 flex-1 items-center gap-2 text-ink-muted transition-colors hover:text-pcb ${align}`}
    >
      {inner}
    </Link>
  );
}

/* Prose section: a heading, paragraphs, and an optional pulled-out formula. */
function Section({ section }) {
  return (
    <section className="mb-10 last:mb-0">
      <h2 className="font-lab mb-3 text-2xl font-bold text-ink">{section.heading}</h2>
      {section.body?.map((p, i) => (
        <p key={i} className="mb-3 text-lg leading-relaxed text-ink-muted">{p}</p>
      ))}

      {section.formula && (
        <div className="my-5 rounded-lg border border-line bg-well px-6 py-5 text-center">
          <p className="font-mono-lab text-2xl font-semibold tracking-wide text-signal sm:text-3xl">
            {section.formula}
          </p>
          {section.formulaNote && (
            <p className="mt-3 font-mono-lab text-xs leading-relaxed text-white/60">{section.formulaNote}</p>
          )}
        </div>
      )}

      {section.after?.map((p, i) => (
        <p key={i} className="mb-3 text-lg leading-relaxed text-ink-muted">{p}</p>
      ))}
    </section>
  );
}

/* The worked example, as a comparison table on wide screens and stacked
   cards on narrow ones — a table that scrolls sideways on a phone is worse
   than no table. */
function WorkedExample({ data }) {
  return (
    <section className="mb-10">
      <h2 className="font-lab mb-3 text-2xl font-bold text-ink">{data.heading}</h2>
      <p className="mb-5 text-lg leading-relaxed text-ink-muted">{data.intro}</p>

      <div className="overflow-hidden rounded-lg border border-line">
        {/* Header row, wide screens only. */}
        <div className="hidden border-b border-line bg-ink px-4 py-2.5 sm:grid sm:grid-cols-[1.4fr_0.8fr_1.2fr_1fr_0.8fr] sm:gap-3">
          {['Setup', 'Force', 'Area', 'Working', 'Pressure'].map((h) => (
            <span key={h} className="ref-tag text-white/60">{h}</span>
          ))}
        </div>

        {data.rows.map((row) => (
          <div
            key={row.label}
            className={`grid gap-1 border-b border-line px-4 py-3 last:border-b-0 sm:grid-cols-[1.4fr_0.8fr_1.2fr_1fr_0.8fr] sm:items-center sm:gap-3 ${
              row.highlight ? 'bg-signal/20' : 'bg-white'
            }`}
          >
            <span className="font-lab font-bold text-ink">{row.label}</span>
            <span className="font-mono-lab text-sm text-ink-muted">
              <span className="ref-tag mr-2 text-ink-faint sm:hidden">Force</span>{row.force}
            </span>
            <span className="font-mono-lab text-sm text-ink-muted">
              <span className="ref-tag mr-2 text-ink-faint sm:hidden">Area</span>{row.area}
            </span>
            <span className="font-mono-lab text-sm text-ink-muted">
              <span className="ref-tag mr-2 text-ink-faint sm:hidden">Working</span>{row.working}
            </span>
            <span className="font-lab font-bold text-pcb">
              <span className="ref-tag mr-2 text-ink-faint sm:hidden">Pressure</span>{row.result}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-5 text-lg leading-relaxed text-ink-muted">{data.outro}</p>
    </section>
  );
}

export default function PhysicsExperimentPage() {
  const { experimentId } = useParams();
  const exp = getExperiment(experimentId);

  if (!exp) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-6 py-24 text-center">
        <span className="text-5xl" aria-hidden>🧪</span>
        <p className="font-lab text-lg font-medium text-ink-muted">That experiment does not exist.</p>
        <Link to="/course/physics" className="rounded-md bg-pcb px-5 py-2.5 font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed">
          Back to Physics
        </Link>
      </div>
    );
  }

  const { block, content } = exp;

  // An unbuilt lesson still gets a real page: the syllabus context and the
  // way onward, rather than a dead end that loses the student's place.
  if (!block) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 py-16">
        <Link to="/course/physics" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition-colors hover:text-pcb">
          <ArrowLeft className="h-4 w-4" /> Physics
        </Link>
        <p className="ref-tag text-ink-muted">
          Module {exp.module.id} · {exp.module.title} · Lesson {exp.number}
        </p>
        <h1 className="font-lab mt-1 text-3xl font-bold text-ink sm:text-4xl">{exp.title}</h1>
        <div className="mt-8 flex items-start gap-3 rounded-lg border border-dashed border-line bg-white p-6">
          <Hourglass className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint" />
          <div>
            <p className="font-lab text-lg font-bold text-ink">Still on the bench</p>
            <p className="mt-1 font-medium text-ink-muted">
              This experiment is written into the syllabus but not built yet. It
              lands here as soon as it is wired up.
            </p>
          </div>
        </div>
        <div className="mt-8 flex items-center justify-between gap-6 border-t border-line pt-6">
          <NavArrow lesson={exp.prev} dir="prev" />
          <NavArrow lesson={exp.next} dir="next" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-paper text-ink">
      {/* ============ Sticky nav bar ============
          Carries the way back and the way onward at all times, so moving
          between experiments never means scrolling to find a link. */}
      <div className="sticky top-0 z-30 w-full border-b border-line bg-surface-subtle backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-3">
          <Link
            to="/course/physics"
            className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-ink-muted transition-colors hover:text-pcb"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Physics</span>
          </Link>
          <span className="ref-tag hidden min-w-0 flex-1 truncate text-ink-faint md:block">
            {exp.module.emoji} {exp.module.title} · Lesson {exp.number}
          </span>
          <span className="ref-tag ml-auto shrink-0 text-ink-faint md:ml-0">
            {exp.position.index} / {exp.position.total}
          </span>
          <div className="flex shrink-0 items-center gap-1">
            {exp.prev?.ready ? (
              <Link
                to={`/course/physics/${exp.prev.id}`}
                title={exp.prev.title}
                aria-label={`Previous: ${exp.prev.title}`}
                className="rounded-md border border-line bg-white p-2 text-ink transition-colors hover:bg-pcb hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
            ) : (
              <span className="rounded-md border border-line p-2 text-ink/25" aria-hidden><ArrowLeft className="h-4 w-4" /></span>
            )}
            {exp.next?.ready ? (
              <Link
                to={`/course/physics/${exp.next.id}`}
                title={exp.next.title}
                aria-label={`Next: ${exp.next.title}`}
                className="rounded-md border border-line bg-white p-2 text-ink transition-colors hover:bg-pcb hover:text-white"
              >
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <span className="rounded-md border border-line p-2 text-ink/25" aria-hidden><ArrowRight className="h-4 w-4" /></span>
            )}
          </div>
        </div>
      </div>

      {/* ============ Title + the simulator ============ */}
      <section className="bench-grid w-full border-b border-line py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-6">
          <p className="ref-tag text-pcb">
            Class 8 · Module {exp.module.id} · {exp.module.title}
          </p>
          <h1 className="font-lab mt-1 text-3xl font-bold text-ink sm:text-4xl">
            <span aria-hidden>{exp.module.emoji}</span> {exp.title}
          </h1>
          {block.hook && (
            <p className="mt-3 max-w-3xl text-xl font-medium text-ink-muted">{block.hook}</p>
          )}
          {content?.summary && (
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-muted">{content.summary}</p>
          )}

          {/* The widget declares its own container query for the internal
              scene/readout split, so it gets the full sheet width here. */}
          <div className="@container">
            <LessonWidget block={block} />
          </div>
        </div>
      </section>

      {/* ============ Teaching content + contents rail ============ */}
      <section className="w-full bg-paper py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
            {/* --- Prose column --- */}
            <div className="min-w-0">
              {content ? (
                <>
                  {content.sections?.map((s) => <Section key={s.heading} section={s} />)}

                  {content.examples && <WorkedExample data={content.examples} />}

                  {content.misconception && (
                    <div className="mb-10 flex items-start gap-4 rounded-lg border border-line bg-wire/10 p-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line bg-wire text-white">
                        <AlertTriangle className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-lab text-lg font-bold text-ink">{content.misconception.heading}</h3>
                        <p className="mt-1 text-lg leading-relaxed text-ink-muted">{content.misconception.body}</p>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                block.takeaway && (
                  <div className="rounded-lg border border-line bg-white p-5">
                    <p className="ref-tag text-ink-muted">Takeaway</p>
                    <p className="mt-1 font-lab text-lg font-bold text-ink">{block.takeaway}</p>
                  </div>
                )
              )}

              {/* Footer nav, for a reader who got here by scrolling. */}
              <div className="mt-4 flex items-center justify-between gap-6 border-t border-line pt-6">
                <NavArrow lesson={exp.prev} dir="prev" />
                <NavArrow lesson={exp.next} dir="next" />
              </div>
            </div>

            {/* --- Sticky rail: recap + where you are in the module --- */}
            <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
              {content?.recap && (
                <div className="mb-6 rounded-lg border border-line bg-white p-5">
                  <p className="ref-tag mb-3 text-ink-muted">Remember this</p>
                  <ul className="space-y-2.5">
                    {content.recap.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-ink-muted">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-pcb" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-lg border border-line bg-white p-5">
                <p className="ref-tag mb-3 flex items-center gap-1.5 text-ink-muted">
                  <ListTree className="h-3.5 w-3.5" /> Module {exp.module.id} · {exp.module.title}
                </p>
                <ol className="space-y-1">
                  {exp.moduleLessons.map((l) => {
                    const num = String(l.number).padStart(2, '0');
                    if (l.current) {
                      return (
                        <li
                          key={l.id}
                          aria-current="page"
                          className="relative flex items-center gap-2.5 overflow-hidden rounded-md border border-line bg-surface-subtle px-3 py-2"
                        >
                          <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: PHYSICS_LED }} />
                          <span className="ml-1 font-mono-lab text-xs text-ink-muted">{num}</span>
                          <span className="flex-1 font-lab text-sm font-bold text-ink">{l.title}</span>
                        </li>
                      );
                    }
                    if (!l.ready) {
                      return (
                        <li key={l.id} className="flex items-center gap-2.5 px-3 py-2 opacity-60">
                          <span className="font-mono-lab text-xs text-ink-faint">{num}</span>
                          <span className="flex-1 text-sm font-medium text-ink-muted">{l.title}</span>
                          <Hourglass className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                        </li>
                      );
                    }
                    return (
                      <li key={l.id}>
                        <Link
                          to={`/course/physics/${l.id}`}
                          className="flex items-center gap-2.5 rounded-md px-3 py-2 transition-colors hover:bg-pcb/10"
                        >
                          <span className="font-mono-lab text-xs text-ink-muted">{num}</span>
                          <span className="flex-1 text-sm font-semibold text-ink-muted">{l.title}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                        </Link>
                      </li>
                    );
                  })}
                </ol>
                <Link
                  to="/course/physics"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-pcb hover:text-white"
                >
                  All modules <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
