import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import CodeEditor from '../components/editor/CodeEditor';
import GameCanvas from '../components/game/GameCanvas';
import SeeIt from '../components/game/SeeIt';
import GetIt from '../components/game/GetIt';
import Explain from '../components/game/Explain';
import PicturePack from '../components/game/PicturePack';
import Solution from '../components/game/Solution';
import Templates from '../components/game/Templates';
import Celebration from '../components/feedback/Celebration';
import FeedbackModal from '../components/feedback/FeedbackModal';
import { useGameRunner } from '../hooks/useGameRunner';
import { useCourseContent } from '../hooks/useCourseContent';
import { useCompletionFlow } from '../hooks/useCompletionFlow';
import { useCourseLock } from '../hooks/useCoursePrerequisite';
import {
  gameStepKey, isGameStepCompleted, isGameStepUnlocked, awardXPOnce,
  getCheckedMilestones, setCheckedMilestones,
} from '../lib/progress';
import {
  Play, Square, CheckCircle2, Circle, XCircle, Loader2, Lightbulb, ArrowRight, ArrowLeft,
  ListChecks, Trophy, LayoutGrid, BookOpen,
} from 'lucide-react';

const STEP_XP = 30;
const MODULE_BONUS_XP = 60;

export default function GamePage() {
  const { courseId, moduleId, stepIndex } = useParams();
  const idx = Number(stepIndex) || 0;
  const navigate = useNavigate();

  // The game course has no lesson sidebar here, so the course document isn't needed.
  const { item: module, loading } = useCourseContent(courseId, 'module', moduleId, {
    includeCourse: false,
  });
  const { celebration, closeCelebration, feedbackOpen, closeFeedback, complete } = useCompletionFlow();
  const gate = useCourseLock(courseId);

  const [code, setCode] = useState('');
  const [starterCode, setStarterCode] = useState('');
  const [hintsShown, setHintsShown] = useState(0);
  const [checkedMilestones, setCheckedMilestonesState] = useState(() => new Set());
  const runner = useGameRunner();
  const resetResults = runner.resetResults;
  const editorPanelRef = useRef(null);

  const step = module?.steps?.[idx];
  // A step with no fixed check but a self-checked milestone list — Module 8,
  // "Your Own Game", where there's no reference solution to grade against.
  const openEnded = !step?.check && step?.milestones?.length > 0;

  // Every step is a clean slate: seed the editor, re-lock hints, and clear the
  // pass/fail ticks left over from the previous step's code.
  useEffect(() => {
    if (!step) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seed the editor from the step we just fetched
    setCode(step.starterCode || '');
    setStarterCode(step.starterCode || '');
    setHintsShown(0);
    resetResults();
    setCheckedMilestonesState(getCheckedMilestones(moduleId, idx));
  }, [step, moduleId, idx, resetResults]);

  // A typed URL shouldn't get past the course's prerequisite either — bounce
  // back to the course front door, which explains what's still missing.
  useEffect(() => {
    if (gate.locked) navigate(`/course/${courseId}/games`, { replace: true });
  }, [gate.locked, courseId, navigate]);

  // Don't let a URL skip ahead past work that hasn't been done.
  useEffect(() => {
    if (!module) return;
    if (!isGameStepUnlocked(moduleId, idx)) {
      navigate(`/course/${courseId}/module/${moduleId}/step/0`, { replace: true });
    }
  }, [module, moduleId, idx, courseId, navigate]);
  const totalSteps = module?.steps?.length || 0;
  const isLast = idx === totalSteps - 1;

  const handleRun = useCallback(() => { runner.run(code); }, [runner, code]);

  // "Put this in my editor" from the solution panel. Clearing stale pass/fail
  // ticks matters: the old results belonged to the old code.
  const handleUseSolution = useCallback((solution) => {
    setCode(solution);
    resetResults();
  }, [resetResults]);

  // Shared by both ways a step can finish: an auto-graded Check that passes,
  // or (Module 8) the student ticking off their own milestone checklist.
  const finishStep = useCallback(() => {
    // Finishing the last step ships the whole game: bonus XP and a badge.
    if (isLast) awardXPOnce(`gamemodule-${courseId}-${moduleId}`, MODULE_BONUS_XP);

    complete({
      kind: 'gameSteps',
      id: gameStepKey(moduleId, idx),
      xpKey: `gamestep-${courseId}-${moduleId}-${idx}`,
      xp: STEP_XP,
      badge: isLast
        ? { id: `game-${moduleId}`, name: `${module.title}: Shipped`, type: 'project' }
        : undefined,
      celebration: ({ firstTime, xpGained }) => (isLast
        ? {
          title: 'Game complete! 🎮',
          message: module.successMessage
            || `You built ${module.title} from an empty screen. That's a real game: go show someone.`,
          badge: `${module.title}: Shipped`,
        }
        : {
          title: 'Step complete! ✅',
          message: step.successMessage
            || `Nice! Your game does something new.${xpGained && firstTime ? ` +${xpGained} XP` : ''}`,
        }),
    });
  }, [isLast, courseId, moduleId, idx, module, step, complete]);

  const handleCheck = useCallback(async () => {
    if (!step?.check) return;
    const results = await runner.check(code, step.check);
    if (!results || !results.every((r) => r.passed)) return;
    finishStep();
  }, [runner, code, step, finishStep]);

  const toggleMilestone = useCallback((i) => {
    setCheckedMilestonesState((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      setCheckedMilestones(moduleId, idx, next);
      return next;
    });
  }, [moduleId, idx]);

  const handleMarkComplete = useCallback(() => {
    if (!openEnded) return;
    if (checkedMilestones.size < step.milestones.length) return;
    finishStep();
  }, [openEnded, checkedMilestones, step, finishStep]);

  if (!loading && !step) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
        <span className="text-5xl">🕹️</span>
        <p className="font-lab text-lg font-medium text-ink-muted">This step isn't built yet.</p>
        <Link to={`/course/${courseId}/games`} className="lab-btn rounded-md bg-pcb px-5 py-2.5 font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed">
          Back to the games
        </Link>
      </div>
    );
  }

  const hints = step?.hints || [];
  const rules = step?.check?.rules || [];
  const results = runner.results;
  const allPassed = results && results.length > 0 && results.every((r) => r.passed);

  return (
    <div className="flex w-full flex-col lg:h-[calc(100vh-64px)] lg:flex-row lg:overflow-hidden">
      <Celebration
        open={!!celebration}
        title={celebration?.title}
        message={celebration?.message}
        badge={celebration?.badge}
        onClose={() => closeCelebration(() => {
          if (isLast) navigate(`/course/${courseId}/games`);
          else navigate(`/course/${courseId}/module/${moduleId}/step/${idx + 1}`);
        })}
      />

      <FeedbackModal open={feedbackOpen} courseId={courseId} onClose={closeFeedback} />

      {/* Teaching column. Only THIS side swaps out while a step loads — the
          stage below keeps its canvas, and with it the loaded Python runtime. */}
      <div className="min-w-0 flex-1 overflow-y-auto bg-paper p-4 sm:p-6">
        {!step ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <div className="animate-float text-5xl">🎮</div>
            <p className="font-lab text-lg font-medium text-ink-muted">Loading your game…</p>
          </div>
        ) : (
        <div className="mx-auto max-w-2xl space-y-4">
          {/* Step map — always visible, so the whole game is in view */}
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-4">
              <Link to={`/course/${courseId}/games`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-pcb">
                <LayoutGrid className="h-4 w-4" /> All games
              </Link>
              <Link to={`/course/${courseId}/reference`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-pcb">
                <BookOpen className="h-4 w-4" /> Library reference
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-4xl">{module.emoji || '🎮'}</span>
              <div className="min-w-0">
                <p className="ref-tag text-pcb">{module.title} · Step {idx + 1} of {totalSteps}</p>
                <h1 className="font-lab text-2xl font-bold text-ink sm:text-3xl">{step.title}</h1>
              </div>
            </div>
            <div className="mt-4 flex gap-1.5">
              {module.steps.map((s, i) => (
                <span
                  key={i}
                  title={s.title}
                  className={`h-2 flex-1 rounded-full border border-line ${
                    isGameStepCompleted(moduleId, i) ? 'bg-pcb' : i === idx ? 'bg-signal' : 'bg-ink/10'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Beat 1 — See it */}
          {(step.seeIt?.before || step.seeIt?.after) && (
            <SeeIt before={step.seeIt.before} after={step.seeIt.after} note={step.seeIt.note} />
          )}

          {/* Beat 2 — Get it */}
          {step.getIt && (
            <GetIt
              widget={step.getIt.widget}
              title={step.getIt.title}
              beats={step.getIt.beats}
              config={step.getIt.config}
            />
          )}

          {/* Beat 3 — Decode it: what each line actually does, and why */}
          {step.explain && (
            <Explain
              title={step.explain.title}
              intro={step.explain.intro}
              lines={step.explain.lines}
            />
          )}

          {/* Beat 4 — Build it */}
          <div className="lab-panel p-4 sm:p-5">
            <h3 className="mb-3 font-lab font-semibold text-ink">Your turn</h3>
            <p className="text-lg leading-relaxed text-ink-muted">{step.brief}</p>
            {step.todo?.length > 0 && (
              <ol className="mt-4 space-y-2">
                {step.todo.map((t, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-line bg-signal text-xs font-bold text-ink">{i + 1}</span>
                    <span className="text-ink-muted">{t}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* The typeable way to get any picture on the stage */}
          <PicturePack />

          {/* Genre launchpads — only Module 8 has these */}
          <Templates templates={step.templates} onUseCode={handleUseSolution} />

          {/* Hints */}
          {hints.length > 0 && (
            <div className="lab-panel p-4 sm:p-5">
              <h3 className="mb-1 flex items-center gap-2 font-lab font-semibold text-ink">
                <Lightbulb className="h-5 w-5 fill-signal text-ink" /> Stuck? Take a hint
              </h3>
              <p className="mb-4 text-sm text-ink-muted">Try it on your own first: hints are here whenever you want one.</p>
              <ol className="space-y-3">
                {hints.slice(0, hintsShown).map((h, i) => (
                  <li key={i} className="flex items-start gap-3 rounded-md border border-line bg-white p-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-line bg-signal text-xs font-bold text-ink">{i + 1}</span>
                    <span className="text-ink-muted">{h}</span>
                  </li>
                ))}
              </ol>
              {hintsShown < hints.length ? (
                <button
                  onClick={() => setHintsShown((n) => n + 1)}
                  className={`lab-btn flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2.5 font-bold text-ink ${hintsShown > 0 ? 'mt-3' : ''}`}
                >
                  <Lightbulb className="h-4 w-4" />
                  {hintsShown === 0 ? 'Show a hint' : 'Show another hint'}
                  <span className="text-ink-faint">({hints.length - hintsShown} left)</span>
                </button>
              ) : (
                <p className="mt-3 text-sm font-medium text-ink-muted">That's every hint: you've got this! 💪</p>
              )}
            </div>
          )}

          {/* One worked answer, one click away */}
          <Solution code={step.solution} onUseCode={handleUseSolution} />

          {/* Beat 5 — what "done" means */}
          {openEnded ? (
            <div className="lab-panel p-4 sm:p-5">
              <h3 className="mb-1 flex items-center gap-2 font-lab font-semibold text-ink">
                <ListChecks className="h-5 w-5 text-pcb" /> Check yourself off
              </h3>
              <p className="mb-4 text-sm text-ink-muted">
                There's no auto-grader for an idea that's entirely yours: you decide when each of these is
                true. Be honest with yourself; the badge means more that way.
              </p>
              <ul className="space-y-2">
                {step.milestones.map((m, i) => {
                  const checked = checkedMilestones.has(i);
                  return (
                    <li key={i}>
                      <button
                        onClick={() => toggleMilestone(i)}
                        className="flex w-full items-center gap-3 text-left"
                      >
                        {checked ? <CheckCircle2 className="h-5 w-5 shrink-0 text-pcb" /> : <Circle className="h-5 w-5 shrink-0 text-ink/20" />}
                        <span className={`font-normal ${checked ? 'text-pcb' : 'text-ink-muted'}`}>{m}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <button
                onClick={handleMarkComplete}
                disabled={checkedMilestones.size < step.milestones.length}
                className="lab-btn mt-4 flex items-center gap-2 rounded-md bg-pcb px-4 py-2.5 font-semibold text-white disabled:opacity-50 hover:bg-primary-hover active:bg-primary-pressed"
              >
                <Trophy className="h-4 w-4" />
                {checkedMilestones.size < step.milestones.length
                  ? `Tick everything above (${checkedMilestones.size}/${step.milestones.length})`
                  : 'Ship it'}
              </button>
            </div>
          ) : (
            <div className="lab-panel p-4 sm:p-5">
              <h3 className="mb-1 flex items-center gap-2 font-lab font-semibold text-ink">
                <ListChecks className="h-5 w-5 text-pcb" /> Your game must…
              </h3>
              <p className="mb-4 text-sm text-ink-muted">
                We play your game for a few seconds and watch what happens. However you wrote it, if it does these
                things, it passes.
              </p>
              <ul className="space-y-2">
                {rules.map((r, i) => {
                  const passed = results?.[i]?.passed;
                  return (
                    <li key={i} className="flex items-center gap-3">
                      {passed === true ? <CheckCircle2 className="h-5 w-5 shrink-0 text-pcb" />
                        : passed === false ? <XCircle className="h-5 w-5 shrink-0 text-wire" />
                        : <Circle className="h-5 w-5 shrink-0 text-ink/20" />}
                      <span className={`font-normal ${passed === true ? 'text-pcb' : passed === false ? 'text-wire' : 'text-ink-muted'}`}>
                        {r.label}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {results && !allPassed && (
                <p className="mt-4 rounded-md bg-signal/10 p-3 text-sm font-normal text-signal-deep ring-1 ring-signal/20">
                  Not there yet: fix the red ones and check again. 💪
                </p>
              )}
              {allPassed && (
                <p className="mt-4 flex items-center gap-2 rounded-md bg-mint/10 p-3 text-sm font-semibold text-mint-deep ring-1 ring-mint/20">
                  <Trophy className="h-4 w-4" /> All good! Step complete!
                </p>
              )}
            </div>
          )}

          {/* Step-to-step navigation */}
          <div className="flex items-center justify-between gap-3 pb-4">
            {idx > 0 ? (
              <Link
                to={`/course/${courseId}/module/${moduleId}/step/${idx - 1}`}
                className="lab-btn flex items-center gap-2 rounded-md border border-pcb bg-white px-4 py-2.5 font-semibold text-pcb hover:bg-primary-tint active:bg-primary-tint-pressed"
              >
                <ArrowLeft className="h-4 w-4" /> Previous
              </Link>
            ) : <span />}
            {!isLast && isGameStepCompleted(moduleId, idx) && (
              <Link
                to={`/course/${courseId}/module/${moduleId}/step/${idx + 1}`}
                className="lab-btn flex items-center gap-2 rounded-md bg-pcb px-4 py-2.5 font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed"
              >
                Next step <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
        )}
      </div>

      {/* Stage + editor */}
      <div ref={editorPanelRef} className="z-10 flex w-full flex-col border-t border-line bg-white lg:h-full lg:w-[560px] lg:border-l lg:border-t-0">
        <div className="shrink-0 border-b border-line bg-gray-50 p-3">
          <GameCanvas
            width={runner.stageSize?.width || step?.stage?.width || 480}
            height={runner.stageSize?.height || step?.stage?.height || 360}
          />
          {runner.booting && (
            <p className="mt-2 text-center text-xs font-medium text-ink-muted">
              Booting the Python runtime (one-time download)…
            </p>
          )}
          {runner.error && (
            <pre className="mt-3 max-h-32 overflow-auto whitespace-pre-wrap rounded-md border border-wire/40 bg-wire/5 p-3 font-mono text-xs text-wire">
              {runner.error}
            </pre>
          )}
          {runner.output && !runner.error && (
            <pre className="mt-3 max-h-24 overflow-auto whitespace-pre-wrap rounded-md border border-line bg-white p-2 font-mono text-xs text-ink-muted">
              {runner.output}
            </pre>
          )}
        </div>

        <div className="flex min-h-[45vh] flex-1 flex-col bg-gray-50 px-3 pb-3">
          <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center font-lab text-lg font-bold text-ink">
              <span className="mr-2 h-3 w-3 rounded-full bg-pcb" /> game.py
            </h3>
            <div className="flex gap-2">
              {runner.running ? (
                <button
                  onClick={runner.stop}
                  className="lab-btn flex items-center rounded-md border border-pcb bg-white px-4 py-2.5 font-semibold text-pcb hover:bg-primary-tint active:bg-primary-tint-pressed"
                >
                  <Square className="mr-2 h-4 w-4" /> Stop
                </button>
              ) : (
                <button
                  onClick={handleRun}
                  disabled={runner.checking || !step}
                  title="Run (Ctrl/Cmd + Enter)"
                  className="lab-btn flex items-center rounded-md border border-pcb bg-white px-4 py-2.5 font-semibold text-pcb disabled:opacity-60 hover:bg-primary-tint active:bg-primary-tint-pressed"
                >
                  <Play className="mr-2 h-5 w-5" /> Play
                </button>
              )}
              {!openEnded && (
                <button
                  onClick={handleCheck}
                  disabled={runner.checking || !step}
                  className="lab-btn flex items-center rounded-md bg-pcb px-4 py-2.5 font-semibold text-white disabled:opacity-60 hover:bg-primary-hover active:bg-primary-pressed"
                >
                  {runner.checking ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CheckCircle2 className="mr-2 h-5 w-5" />}
                  Check
                </button>
              )}
            </div>
          </div>
          <div className="min-h-0 flex-1">
            <CodeEditor code={code} onChange={setCode} onRun={handleRun} starterCode={starterCode} filename="game.py" />
          </div>
        </div>
      </div>
    </div>
  );
}
