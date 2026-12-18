import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { courseService } from '../services/api';
import { Lock, Gamepad2, CheckCircle2, ArrowRight, BookOpen } from 'lucide-react';
import {
  countGameStepsDone, isGameModuleUnlocked,
} from '../lib/progress';
import { usePrerequisite } from '../hooks/useCoursePrerequisite';
import CourseLocked from '../components/course/CourseLocked';

// The game course's front door: one card per module, each one a whole game.
export default function GameCoursePage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const gate = usePrerequisite(course?.prerequisite);

  useEffect(() => {
    let active = true;
    courseService.getCourse(courseId)
      .then((res) => { if (active) setCourse(res.data.data); })
      .catch(() => { /* handled by the empty state below */ })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [courseId]);

  if (loading || gate.checking) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-24">
        <div className="animate-float text-5xl">🎮</div>
        <p className="font-lab text-lg font-medium text-ink-muted">Loading the arcade…</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
        <span className="text-5xl">🕹️</span>
        <p className="font-lab text-lg font-medium text-ink-muted">This course isn't ready yet.</p>
        <Link to="/" className="lab-btn rounded-md bg-pcb px-5 py-2.5 font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed">Back to Quests</Link>
      </div>
    );
  }

  // The whole course sits behind the prerequisite, so the module map isn't even
  // rendered until it's met — there's nothing here to tease.
  if (gate.locked) {
    return (
      <CourseLocked
        title={course.title}
        emoji={course.emoji}
        done={gate.done}
        required={gate.required}
        prerequisite={gate.prerequisite}
      />
    );
  }

  return (
    <div className="bench-grid flex-1 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-sm border border-line bg-white px-3 py-1 ref-tag text-ink">
            <span className="led" style={{ color: '#FE632A' }} /> TRK-GAME
          </span>
          <h1 className="font-lab text-3xl font-bold text-ink sm:text-4xl">{course.title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-ink-muted">{course.description}</p>
          {course.prerequisite?.note && (
            <p className="mx-auto mt-3 max-w-xl text-sm font-medium text-ink-muted">
              Before you start: {course.prerequisite.note}
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              to={`/course/${courseId}/reference`}
              className="lab-btn inline-flex items-center gap-2 rounded-md border border-pcb bg-white px-4 py-2.5 font-semibold text-pcb hover:bg-primary-tint active:bg-primary-tint-pressed"
            >
              <BookOpen className="h-4 w-4" /> The stage library: every tool, explained
            </Link>
            <Link
              to="/manual"
              className="lab-btn inline-flex items-center gap-2 rounded-md bg-pcb px-4 py-2.5 font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed"
            >
              <Gamepad2 className="h-4 w-4" /> The game dev manual
            </Link>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {course.modules?.map((m, idx) => {
            const moduleKey = `module${m.moduleId ?? m.id}`;
            const total = m.stepCount ?? m.steps?.length ?? 0;
            const done = countGameStepsDone(moduleKey, total);
            const unlocked = isGameModuleUnlocked(course, idx);
            const complete = total > 0 && done >= total;
            const ready = total > 0;

            const inner = (
              <>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <span className="text-4xl">{m.emoji || '🎮'}</span>
                  {complete ? (
                    <CheckCircle2 className="h-6 w-6 text-pcb" />
                  ) : !unlocked || !ready ? (
                    <Lock className="h-5 w-5 text-ink/30" />
                  ) : (
                    <Gamepad2 className="h-6 w-6 text-wire" />
                  )}
                </div>
                <p className="ref-tag text-pcb">Game {idx + 1}</p>
                <h2 className="font-lab text-xl font-bold text-ink">{m.title}</h2>
                <p className="mt-2 min-h-[3rem] text-sm text-ink-muted">{m.tagline}</p>

                {ready ? (
                  <>
                    <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full border border-line bg-ink/10">
                      <div
                        className="h-full bg-pcb transition-all"
                        style={{ width: `${total ? (done / total) * 100 : 0}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-ink-muted">{done} of {total} steps built</p>
                  </>
                ) : (
                  <p className="mt-4 text-xs font-bold uppercase tracking-wide text-ink-faint">Coming soon</p>
                )}
              </>
            );

            const base = 'lab-panel block p-5 text-left';
            if (!ready || !unlocked) {
              return (
                <div
                  key={moduleKey}
                  title={ready ? 'Finish the game before this one to unlock it' : 'Not built yet'}
                  className={`${base} cursor-not-allowed opacity-55`}
                >
                  {inner}
                </div>
              );
            }
            return (
              <Link key={moduleKey} to={`/course/${courseId}/module/${moduleKey}/step/0`} className={base}>
                {inner}
                <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-pcb">
                  {done > 0 ? 'Keep building' : 'Start building'} <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
