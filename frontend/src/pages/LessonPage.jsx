import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseService, quizService } from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import CodeEditor from '../components/editor/CodeEditor';
import Terminal from '../components/editor/Terminal';
import { useCodeRunner } from '../hooks/useCodeRunner';
import { useCourseContent } from '../hooks/useCourseContent';
import { courseLanguage, languageMeta, editorFilename } from '../constants/languages';
import { useCompletionFlow } from '../hooks/useCompletionFlow';
import Celebration from '../components/feedback/Celebration';
import FeedbackModal from '../components/feedback/FeedbackModal';
import { getUnlockedLessonIds, awardXPOnce, lessons as completedLessons } from '../lib/progress';
import LessonBlock from '../components/lesson/LessonBlock';
import RichText from '../components/lesson/RichText';
import LabRunner from '../components/lab/LabRunner';
import SignInModal from '../components/auth/SignInModal';
import { useAuth } from '../context/AuthContext';
import { Play, CheckCircle2, XCircle, Lightbulb, Menu, X, Lock, ChevronLeft, ChevronRight } from 'lucide-react';

export default function LessonPage() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { course, item: lesson, loading } = useCourseContent(courseId, 'lesson', lessonId);
  const {
    celebration, setCelebration, closeCelebration,
    feedbackOpen, closeFeedback, complete, reset: resetCompletion,
  } = useCompletionFlow();

  const [code, setCode] = useState('');
  const [starterCode, setStarterCode] = useState('');
  // The course decides the language, so the editor, the toolbar label and the
  // runner all follow it rather than each assuming Python.
  const language = courseLanguage(course);
  const runner = useCodeRunner(language);
  // `runner` is a fresh object every render; `reset` is the stable callback
  // effects can safely depend on.
  const resetRunner = runner.reset;

  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lab, setLab] = useState(null); // { data, moduleKey } — embedded in the right panel for no-code courses
  const [activeTab, setActiveTab] = useState(0);

  // Group content blocks into tabs by `heading`. Each heading starts a new
  // section; anything before the first heading becomes an intro tab. Lessons
  // with no headings collapse to a single tab and the tab strip hides itself.
  // Practice and Knowledge Check are appended as their own tabs at the end so
  // the teaching content gets the whole sheet width instead of being pushed up
  // by long practice/quiz blocks.
  const showEditor = course?.hasEditor !== false;
  const hasPracticeTab = showEditor && !!(lesson?.practice && lesson.practice.length > 0);
  const hasQuizTab = !!(lesson?.quiz && lesson.quiz.length > 0);

  const sections = useMemo(() => {
    const blocks = lesson?.content || [];
    const out = [];
    let current = null;
    blocks.forEach((b) => {
      if (b.type === 'heading') {
        current = { title: b.value, blocks: [] };
        out.push(current);
      } else {
        if (!current) {
          current = { title: 'Overview', blocks: [] };
          out.push(current);
        }
        current.blocks.push(b);
      }
    });
    // Practice and the knowledge check share one closing tab: try it, then
    // prove it. Named for whichever halves this lesson actually has.
    if (hasPracticeTab || hasQuizTab) {
      const title = hasPracticeTab && hasQuizTab ? 'Practice & Check' : hasPracticeTab ? 'Practice' : 'Knowledge Check';
      out.push({ title, kind: 'wrapup', practice: hasPracticeTab, quiz: hasQuizTab });
    }
    return out;
  }, [lesson, hasPracticeTab, hasQuizTab]);

  // Reset to the first tab whenever the lesson changes.
  // Reset to the first tab whenever the lesson changes.
  const [seenLessonId, setSeenLessonId] = useState(lessonId);
  if (seenLessonId !== lessonId) {
    setSeenLessonId(lessonId);
    setActiveTab(0);
  }
  useEffect(() => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'auto' });
  }, [lessonId]);
  const gotoTab = (i) => {
    setActiveTab(i);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- Resizable split between the lesson and the right panel (editor/lab) ---
  // `splitPct` is the lesson column's width as a % of the row; the right panel
  // takes the rest. Persisted so a student's preferred layout sticks. The
  // interactive lab needs more room than the code editor, so each panel type
  // has its own default + saved width. Only active on desktop (side-by-side).
  const SPLIT_MIN = 30;
  const SPLIT_MAX = 80;
  const isLabCourse = course?.hasEditor === false;
  const splitKey = isLabCourse ? 'lessonSplitPct:lab' : 'lessonSplitPct:editor';
  const defaultSplit = isLabCourse ? 55 : 65; // lab gets 45%, editor gets 35%
  const clampSplit = (v) => Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, v));

  const splitContainerRef = useRef(null);
  const draggingRef = useRef(false);
  const [splitPct, setSplitPct] = useState(defaultSplit);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Load the saved (or default) split once we know which panel type this course
  // uses, then persist any change back under that type's key.
  useEffect(() => {
    if (!course) return;
    const saved = parseFloat(localStorage.getItem(splitKey));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load the saved split once the course/panel type is known
    setSplitPct(Number.isFinite(saved) ? clampSplit(saved) : defaultSplit);
  }, [course, splitKey, defaultSplit]);

  useEffect(() => {
    if (course) localStorage.setItem(splitKey, String(splitPct));
  }, [splitPct, splitKey, course]);

  const startResize = useCallback((e) => {
    e.preventDefault();
    draggingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (!draggingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, pct)));
      // (clamp inlined to keep this listener free of render-scope deps)
    };
    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  // Moving to a new lesson is a clean slate for everything the student was
  // part-way through on the previous one.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the view state when the lesson changes
    setQuizResult(null);
    setQuizAnswers({});
    setSignInOpen(false);
    resetCompletion();
    resetRunner();
  }, [courseId, lessonId, resetRunner, resetCompletion]);

  // Seed the editor from the lesson once it arrives.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seed the editor from the lesson we just fetched
    setCode(lesson?.editorCode || '');
    setStarterCode(lesson?.editorCode || '');
  }, [lesson]);

  // Block direct access to a locked lesson — bounce back to the course list.
  useEffect(() => {
    if (!course) return;
    if (!getUnlockedLessonIds(course).has(lessonId)) navigate('/', { replace: true });
  }, [course, lessonId, navigate]);

  // For no-code courses (course.hasEditor === false), the right panel hosts the
  // module's Interactive Lab instead of a Python editor. Fetch it once we know
  // the course + which lesson we're on.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clear/refetch the lab when the course or lesson changes
    if (!course || !lesson) { setLab(null); return; }
    if (course.hasEditor !== false) { setLab(null); return; }
    const parent = course.modules?.find(m => m.lessons?.some(l => l.lessonId === lessonId));
    if (!parent?.hasLab) { setLab(null); return; }
    const moduleKey = `module${parent.moduleId ?? parent.id}`;
    let active = true;
    courseService.getLab(courseId, moduleKey)
      .then(res => { if (active) setLab({ data: res.data.data, moduleKey }); })
      .catch(() => { if (active) setLab(null); });
    return () => { active = false; };
  }, [course, lesson, courseId, lessonId]);

  const handleRunCode = () => runner.run(code);

  // "Try it" on a lesson code example: load it into the editor. On narrow
  // screens the editor sits below the lesson, so bring it into view too.
  const editorPanelRef = useRef(null);
  const handleTryCode = useCallback((snippet) => {
    setCode(snippet);
    if (!isDesktop) editorPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [isDesktop]);

  const handleQuizSubmit = async () => {
    if (!lesson.quiz) return;
    const answers = lesson.quiz.map((_, i) => quizAnswers[i] ?? -1);
    try {
      const res = await quizService.submitQuiz(courseId, lessonId, answers);
      setQuizResult(res.data);

      // Celebrate a perfect score with an animation (badges are earned by
      // completing whole modules, not individual quizzes).
      const { score, total } = res.data;

      // Award XP for correct answers — once per lesson so retakes don't farm.
      const gained = awardXPOnce(`quiz-${lessonId}`, score * 10);

      if (total > 0 && score === total) {
        setCelebration({
          variant: 'lesson',
          title: 'Perfect Score! 🎉',
          message: `You answered all ${total} ${total === 1 ? 'question' : 'questions'} correctly.${gained ? ` +${gained} XP earned!` : ''} Awesome work!`,
        });
      } else if (total > 0) {
        // Not all correct — gently prompt a retry. Explanations appear inline.
        setCelebration({
          variant: 'retry',
          title: 'Almost there!',
          message: `You scored ${score} / ${total}. Check the notes below each question to see why, then try again!`,
        });
      }
    } catch (err) {
      console.error("Quiz submission failed", err);
    }
  };

  const goToNext = () => {
    const allLessons = course?.modules?.flatMap(m => m.lessons || []) || [];
    const currentLessonIndex = allLessons.findIndex(l => l.lessonId === lessonId);
    const nextLesson = allLessons[currentLessonIndex + 1];

    if (nextLesson) {
      navigate(`/course/${courseId}/lesson/${nextLesson.lessonId}`);
    } else {
      navigate('/');
    }
  };

  // Every finished chapter (lesson) requires the student to be signed in before
  // moving on. Signed-in students continue straight away; otherwise we open the
  // sign-in modal and only advance once they've actually authenticated.
  const advanceToNext = () => {
    if (!user) {
      setSignInOpen(true);
      return;
    }
    goToNext();
  };

  const handleSignInClose = () => {
    setSignInOpen(false);
    // The modal closes on both success and dismissal. Only move on if the
    // student actually signed in (the auth context persists the profile).
    if (localStorage.getItem('currentUser')) {
      goToNext();
    }
  };

  // A lesson with a Knowledge Check can only be completed once every question
  // has been answered correctly (a perfect score on the most recent attempt).
  const hasQuiz = !!(lesson?.quiz && lesson.quiz.length > 0);
  const quizPassed = !hasQuiz || (!!quizResult && quizResult.total > 0 && quizResult.score === quizResult.total);

  const handleMarkComplete = () => {
    if (!quizPassed) return;
    completedLessons.mark(lessonId);

    // Did finishing this lesson complete its whole module? If so, that earns
    // the module badge — otherwise it's a plain lesson celebration.
    const parentModule = course?.modules?.find(m =>
      m.lessons?.some(l => l.lessonId === lessonId)
    );
    const done = new Set(completedLessons.all());
    const moduleDone = !!parentModule && parentModule.lessons.every(l => done.has(l.lessonId));

    complete({
      badge: moduleDone
        ? {
          id: `module-${parentModule.moduleId ?? parentModule.id}`,
          name: `${parentModule.title} Complete`,
          type: 'module',
        }
        : undefined,
      celebration: ({ badgeAwarded }) => (badgeAwarded
        ? {
          title: 'Module Complete! 🏆',
          message: `You finished "${parentModule.title}". A new badge is waiting in your profile.`,
          badge: `${parentModule.title} Complete`,
          next: true,
        }
        : {
          variant: 'lesson',
          title: 'Lesson Complete! ✅',
          message: 'Nice progress! Keep going to finish the module and earn its badge.',
          next: true,
        }),
    });
  };

  // The celebration knows whether finishing this lesson should move the student
  // on; the feedback prompt (when one is due) slots in before that happens.
  const handleCelebrationClose = () => {
    const advance = celebration?.next;
    closeCelebration(advance ? advanceToNext : undefined);
  };

  if (loading) return <div className="flex-1 flex items-center justify-center bg-paper font-lab font-semibold text-ink-muted">Loading lesson…</div>;
  if (!lesson) return <div className="flex-1 flex items-center justify-center bg-paper font-lab font-semibold text-ink-muted">Lesson not found.</div>;

  // No-code courses (e.g. AI Fundamentals) opt out of the Python editor panel
  // via "hasEditor": false in course.json. Coding courses default to showing it.
  // `showEditor` is derived above (needed for the tab list).
  const showRightPanel = showEditor || (!showEditor && !!lab);
  const activeSection = sections[activeTab];

  // Apply the draggable split only on desktop, and only when a right panel
  // exists. The 3px offsets leave room for the divider so the row stays at 100%.
  // The row reserves a fixed 14px: the 6px drag handle plus two 4px gaps
  // (lg:gap-1) on either side of it. Split that overhead evenly (7px) between
  // the two panels so their percentages still total the full row width.
  const splitActive = isDesktop && showRightPanel;
  const lessonStyle = splitActive ? { flex: `0 0 calc(${splitPct}% - 7px)`, maxWidth: `calc(${splitPct}% - 7px)` } : undefined;
  const panelStyle = splitActive ? { flex: `0 0 calc(${100 - splitPct}% - 7px)`, maxWidth: `calc(${100 - splitPct}% - 7px)` } : undefined;

  return (
    <div className="flex w-full flex-col lg:h-[calc(100vh-64px)] lg:flex-row lg:overflow-hidden">
      <Celebration
        open={!!celebration}
        title={celebration?.title}
        message={celebration?.message}
        badge={celebration?.badge}
        variant={celebration?.variant}
        onClose={handleCelebrationClose}
      />

      <FeedbackModal
        open={feedbackOpen}
        courseId={courseId}
        onClose={closeFeedback}
      />

      {/* Chapter gate: students must be signed in to move on to the next lesson. */}
      <SignInModal open={signInOpen} onClose={handleSignInClose} />

      {/* Mobile-only top bar to open the lesson list */}
      <div className="flex items-center gap-3 border-b border-line bg-surface-subtle px-4 py-3 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink active:scale-95"
        >
          <Menu className="h-4 w-4" /> Lessons
        </button>
        <span className="truncate text-sm font-medium text-ink-muted">{course?.title}</span>
      </div>

      {/* Backdrop for the mobile drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar: slide-in drawer on mobile, static column on desktop */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-72 transform bg-paper shadow-xl transition-transform duration-300 lg:static lg:z-0 lg:w-64 lg:translate-x-0 lg:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute right-2 top-2 z-10 rounded-sm p-1.5 text-ink-muted hover:bg-primary-tint lg:hidden"
          aria-label="Close lessons"
        >
          <X className="h-5 w-5" />
        </button>
        <Sidebar course={course} currentLessonId={lessonId} onNavigate={() => setSidebarOpen(false)} />
      </div>

      {/* Split region (next to the sidebar): lesson | divider | right panel.
          The resize percentages are relative to THIS area, not the whole row,
          so the static sidebar can't push the panels off-screen. */}
      <div
        ref={splitContainerRef}
        className="flex w-full min-w-0 flex-1 flex-col lg:h-full lg:flex-row lg:gap-1 lg:overflow-hidden"
      >

      {/* Main Content Area.
          The sheet fills the pane, and every block inside it uses the sheet's
          full width: prose, quiz, 3D bench, photo grid alike. No block is
          centred in a narrower column of its own, so there is no empty margin
          down either side.

          The sheet, not the pane, carries `container-type`, so the
          `@min-[68rem]` queries inside it measure the width a block actually
          gets rather than the width before the sheet's own padding and cap come
          off. Container rather than viewport because some lessons carry a 600px
          editor panel beside this one, so window width answers the wrong
          question entirely. */}
      <div
        style={lessonStyle}
        className="bench-grid min-w-0 flex-1 overflow-y-auto p-4 sm:p-8"
      >
        <div className="mx-auto w-full max-w-[86rem] rounded-lg border border-line bg-white p-5 [container-type:inline-size] sm:p-10">
          <header className="mb-6 border-b border-line pb-6 sm:mb-10">
            <h1 className="font-lab mb-4 text-2xl font-bold tracking-tight text-ink sm:text-4xl">{lesson.title}</h1>
            <p className="text-base text-ink-muted sm:text-lg">{lesson.description}</p>
          </header>

          {/* Tabbed lesson content. Content blocks are grouped into sections
              by heading (see `sections` memo). The tab strip only appears when
              there's more than one section — shorter lessons still render as a
              single scrollable panel. */}
          {sections.length > 1 && (() => {
            // Divider between the reading tabs and the do-it tabs (Practice /
            // Check). Rendered as a thin vertical rule + a small silkscreen
            // label so students see the shape: read → practice → check.
            const firstSpecial = sections.findIndex(s => s.kind === 'wrapup');
            return (
              <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-line pb-3">
                {sections.map((s, i) => {
                  const active = i === activeTab;
                  const isWrapup = s.kind === 'wrapup';
                  let cls;
                  if (isWrapup) cls = active ? 'bg-pcb text-white border-line' : 'bg-white text-ink border-signal hover:bg-primary-tint';
                  else cls = active ? 'bg-ink text-white border-line' : 'bg-white text-ink border-line hover:border-line';
                  const tagCls = active
                    ? (isWrapup ? 'text-ink-muted' : 'text-white/70')
                    : 'text-ink-faint';
                  return (
                    <div key={i} className="flex items-center gap-2">
                      {firstSpecial > 0 && i === firstSpecial && (
                        <span className="mx-1 h-6 w-px bg-ink/20" aria-hidden />
                      )}
                      <button
                        onClick={() => gotoTab(i)}
                        className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 font-lab font-bold text-sm transition-colors ${cls}`}
                      >
                        <span className={`ref-tag ${tagCls}`}>
                          {isWrapup ? 'DO' : String(i + 1).padStart(2, '0')}
                        </span>
                        <span>{s.title}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          <div className="space-y-8 mb-8">
            {/* Practice tab — coding exercises */}
            {activeSection?.practice && (
              <section>
                <h3 className="font-lab mb-1 text-xl font-bold text-ink">Try it yourself</h3>
                <p className="mb-5 text-ink-muted">Load the starter code, finish it in the editor, then press Run Code.</p>
                <ol className="space-y-3">
                  {lesson.practice.map((p, i) => (
                    <li key={p.id} className="flex flex-wrap items-start gap-4 rounded-md border border-line bg-surface-subtle p-4">
                      <span className="font-mono-lab flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">{i + 1}</span>
                      <p className="min-w-0 flex-1 text-lg text-ink"><RichText value={p.question} /></p>
                      <button
                        onClick={() => handleTryCode(p.starterCode)}
                        className="shrink-0 rounded-md border border-line px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-primary-tint"
                      >
                        Load starter code
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Knowledge Check tab — quiz */}
            {activeSection?.quiz && (
              <section className={activeSection.practice ? 'border-t border-line pt-8' : ''}>
                <h3 className="font-lab mb-1 text-xl font-bold text-ink">Check your understanding</h3>
                <p className="mb-6 text-ink-muted">Answer every question correctly to finish this lesson.</p>
                <div className="space-y-8">
                  {lesson.quiz.map((q, qIdx) => {
                    const result = quizResult?.results?.[qIdx];
                    const graded = !!result;
                    return (
                      <div key={qIdx}>
                        <p className="font-semibold text-ink text-lg mb-4"><span className="font-mono-lab mr-2 text-ink-faint">{qIdx + 1}.</span><RichText value={q.question} /></p>
                        <div className="grid grid-cols-1 items-start gap-3 @min-[68rem]:grid-cols-2">
                          {q.options.map((opt, oIdx) => {
                            const chosen = quizAnswers[qIdx] === oIdx;
                            let cls = chosen ? 'border-pcb bg-pcb/8' : 'border-line hover:border-line';
                            if (graded) {
                              if (oIdx === result.correctIndex) cls = 'border-pcb bg-pcb/10';
                              else if (chosen) cls = 'border-wire bg-wire/8';
                              else cls = 'border-line opacity-70';
                            }
                            return (
                              <label key={oIdx} className={`flex items-center space-x-4 px-4 py-3 border rounded-md transition-colors cursor-pointer ${cls}`}>
                                <input
                                  type="radio"
                                  name={`quiz-${qIdx}`}
                                  className="w-5 h-5 accent-pcb"
                                  checked={chosen}
                                  onChange={() => {
                                    setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }));
                                    if (quizResult) setQuizResult(null);
                                  }}
                                />
                                <span className="text-ink font-normal flex-1"><RichText value={opt} /></span>
                                {graded && oIdx === result.correctIndex && <CheckCircle2 className="w-5 h-5 text-pcb shrink-0" />}
                                {graded && chosen && oIdx !== result.correctIndex && <XCircle className="w-5 h-5 text-wire shrink-0" />}
                              </label>
                            );
                          })}
                        </div>

                        {graded && (
                          <div className={`mt-4 flex items-start gap-3 rounded-md p-4 border animate-slide-up ${result.correct ? 'bg-pcb/8 border-pcb/30 text-ink' : 'bg-signal/15 border-signal text-ink'}`}>
                            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0" />
                            <p className="text-sm font-normal leading-relaxed">
                              <span className="font-semibold">{result.correct ? 'Correct! ' : 'Not quite. '}</span>
                              {q.explain ? <RichText value={q.explain} /> : (result.correct
                                ? 'Nice work!'
                                : `The right answer is "${q.options[result.correctIndex]}".`)}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
                    <button
                      onClick={handleQuizSubmit}
                      className="lab-btn bg-pcb text-white border border-line px-8 py-3 rounded-md font-bold"
                    >
                      {quizResult ? 'Submit Again' : 'Submit Quiz'}
                    </button>
                    {quizResult && (
                      <span className={`font-lab font-bold flex items-center text-xl px-4 py-2 rounded-md border border-line ${quizResult.score === quizResult.total ? 'text-ink bg-pcb/20' : 'text-ink bg-signal/25'}`}>
                        <CheckCircle2 className="w-6 h-6 mr-2" />
                        Score: {quizResult.score} / {quizResult.total}
                      </span>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Regular content tab — teaching blocks */}
            {!activeSection?.kind && (activeSection?.blocks || []).map((block, idx) => (
              <LessonBlock key={idx} block={block} language={language} onTry={showEditor ? handleTryCode : undefined} />
            ))}
          </div>

          {sections.length > 1 && (
            <div className="mb-16 flex items-center justify-between border-t border-line pt-6">
              <button
                onClick={() => gotoTab(Math.max(0, activeTab - 1))}
                disabled={activeTab === 0}
                className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-5 py-2.5 font-bold text-ink transition-colors hover:bg-pcb/10 disabled:cursor-not-allowed disabled:border-line disabled:text-ink-faint"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <span className="ref-tag text-ink-muted">
                {activeTab + 1} / {sections.length}
              </span>
              <button
                onClick={() => gotoTab(Math.min(sections.length - 1, activeTab + 1))}
                disabled={activeTab === sections.length - 1}
                className="inline-flex items-center gap-2 rounded-md bg-pcb px-5 py-2.5 font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:border-line disabled:bg-ink/20 disabled:text-white/60 active:bg-primary-pressed"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="border-t border-line pt-10 flex flex-col items-end gap-3">
            {!quizPassed && (() => {
              const quizIdx = sections.findIndex(s => s.quiz);
              const onQuizTab = !!activeSection?.quiz;
              return (
                <button
                  onClick={() => { if (quizIdx >= 0 && !onQuizTab) gotoTab(quizIdx); }}
                  disabled={onQuizTab}
                  className="flex items-center gap-2 text-sm font-medium text-wire hover:text-ink disabled:cursor-default"
                >
                  <Lock className="h-4 w-4 shrink-0" />
                  {onQuizTab
                    ? 'Answer every question correctly to finish this chapter.'
                    : `Open the ${sections[quizIdx]?.title || 'Knowledge Check'} tab and answer every question to finish.`}
                </button>
              );
            })()}
            <button
              onClick={handleMarkComplete}
              disabled={!quizPassed}
              className="lab-btn flex items-center gap-2 bg-pcb text-white disabled:cursor-not-allowed disabled:border-line disabled:bg-ink/10 disabled:text-ink-faint px-8 py-4 rounded-md font-semibold text-lg hover:bg-primary-hover active:bg-primary-pressed"
            >
              {!quizPassed && <Lock className="h-5 w-5" />}
              Complete &amp; Continue
            </button>
          </div>
        </div>
      </div>

      {/* Draggable divider between the lesson and the right panel (desktop only) */}
      {splitActive && (
        <div
          role="separator"
          aria-orientation="vertical"
          onPointerDown={startResize}
          onDoubleClick={() => setSplitPct(defaultSplit)}
          title="Drag to resize · double-click to reset"
          className="z-20 hidden w-1.5 shrink-0 cursor-col-resize bg-ink/15 transition-colors hover:bg-pcb lg:block"
        />
      )}

      {/* Compiler Panel — hidden for no-code courses (course.hasEditor === false) */}
      {showEditor && (
      <div ref={editorPanelRef} style={panelStyle} className="z-10 flex w-full min-w-0 flex-col border-t border-line bg-surface-subtle shadow-2xl lg:h-full lg:w-[600px] lg:border-l lg:border-l-ink lg:border-t-0">

        {/* Editor Area */}
        <div className="flex h-[55vh] flex-col border-b border-line bg-surface-subtle p-4 sm:p-5 lg:h-[65%]">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h3 className="font-lab font-bold text-ink text-lg flex items-center">
              <span className="w-3 h-3 bg-pcb rounded-full mr-2 ring-2 ring-line"></span>
              {languageMeta(language).label} Editor
            </h3>
            <button
              onClick={handleRunCode}
              disabled={runner.running}
              title="Run (Ctrl/Cmd + Enter)"
              className="lab-btn bg-pcb text-white border border-line px-6 py-2.5 rounded-md font-bold flex items-center disabled:opacity-60"
            >
              <Play className="w-5 h-5 mr-2" />
              {runner.running ? 'Running…' : 'Run Code'}
            </button>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              code={code}
              onChange={setCode}
              onRun={handleRunCode}
              starterCode={starterCode}
              language={languageMeta(language).monaco}
              filename={editorFilename(language, 'main')}
            />
          </div>
        </div>

        {/* Output Area */}
        <div className="flex h-[40vh] flex-col bg-surface-subtle p-4 sm:p-5 lg:h-[35%]">
          <div className="flex-1 min-h-0 rounded-md overflow-hidden border border-line">
            <Terminal
              lines={runner.lines}
              running={runner.running}
              waiting={runner.waiting}
              onSubmit={runner.submitInput}
              shell={!!languageMeta(language).shell}
            />
          </div>
        </div>

      </div>
      )}

      {/* Interactive Lab Panel — for no-code courses whose module ships a lab */}
      {!showEditor && lab && (
        <div style={panelStyle} className="z-10 flex w-full min-w-0 flex-col border-t border-line bg-surface-subtle shadow-2xl lg:h-full lg:w-[600px] lg:overflow-y-auto lg:border-l lg:border-l-ink lg:border-t-0">
          <div className="p-4 sm:p-6">
            <LabRunner lab={lab.data} course={course} courseId={courseId} moduleId={lab.moduleKey} />
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
