import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight, Rocket, Code2, Trophy,
  MousePointerClick, CheckCircle2, Power, Play, RotateCcw,
  Sparkles, Wand2,
} from 'lucide-react';
import {
  PythonIcon, AiIcon, WebIcon, RoboticsIcon, GameIcon,
} from '../components/course/TrackIcons';
import logo from '../assets/pocketlab.png';

/* ---------------------------------------------------------------------------
   Pocket Lab: "Workbench" home page.
   Pocket Lab is a maker's bench for lots of subjects, not just coding: Python,
   AI, web, games, robots, and physics and chemistry on the way. The identity
   stays the electronics-kit workbench (silkscreened panels, graph paper, mono
   readouts). The signature is the interactive Pocket Lab device below; flip a
   switch and the same little machine boots a different subject.
--------------------------------------------------------------------------- */

// What the pocket device "runs" for each subject it's switched to. The screen
// is re-keyed on mode change so the power-on flicker replays. Four modes so
// the switch bank reads as a real multi-subject bench rather than a coding
// demo with a robot bolted on.
const MODES = {
  code: {
    tag: 'CODE',
    file: 'main.py',
    Icon: PythonIcon,
    accent: 'text-signal',
    led: '#FFA90E',
    screen: (
      <>
        <div className="text-white/35">$ run main.py</div>
        <div><span className="text-[#E86FE0]">def</span> <span className="text-led">greet</span><span className="text-white/80">(name):</span></div>
        <div className="pl-4"><span className="text-[#E86FE0]">return</span> <span className="text-signal">f"Hi {'{name}'}! 👋"</span></div>
        <div><span className="text-led">print</span><span className="text-white/80">(greet(</span><span className="text-signal">"Maker"</span><span className="text-white/80">))</span></div>
        <div className="mt-2 text-mint">→ Hi Maker! 👋</div>
      </>
    ),
  },
  ai: {
    tag: 'AI',
    file: 'vision.py',
    Icon: AiIcon,
    accent: 'text-led',
    led: '#029FEE',
    screen: (
      <>
        <div className="text-white/35">$ classify photo.jpg</div>
        <div className="text-white/80">loading model<span className="text-white/40"> ......</span> <span className="text-mint">ok</span></div>
        <div className="text-white/80">scanning pixels <span className="text-led">▓▓▓▓▓▓▓▓</span> 100%</div>
        <div className="mt-2 text-mint">→ it's a CAT <span className="text-white/50">(0.98 sure)</span> 🐱</div>
      </>
    ),
  },
  web: {
    tag: 'WEB',
    file: 'index.html',
    Icon: WebIcon,
    accent: 'text-magenta',
    led: '#B316BB',
    // The "screen" here isn't a terminal: it's a fake browser preview that
    // renders live under the code. Reinforces that web builds you something
    // you can see, unlike the other modes' terminal-first runs.
    screen: (
      <>
        <div className="text-white/35">$ open index.html</div>
        <div className="text-white/80">&lt;<span className="text-[#E86FE0]">h1</span>&gt;<span className="text-signal">Hello</span>&lt;/<span className="text-[#E86FE0]">h1</span>&gt;</div>
        <div className="text-white/80">&lt;<span className="text-[#E86FE0]">button</span>&gt;<span className="text-signal">Click me</span>&lt;/<span className="text-[#E86FE0]">button</span>&gt;</div>
        <div className="mt-2 rounded border border-white/15 bg-surface-subtle px-2 py-1.5 text-ink">
          <span className="font-lab text-sm font-bold">Hello</span>
          <span className="ml-2 inline-flex rounded border border-line bg-signal px-1.5 py-0.5 text-[0.62rem] font-bold">Click me</span>
        </div>
      </>
    ),
  },
  robot: {
    tag: 'ROBOT',
    file: 'rover.py',
    Icon: RoboticsIcon,
    accent: 'text-wire',
    led: '#FE632A',
    screen: (
      <>
        <div className="text-white/35">$ connect rover</div>
        <div className="text-white/80">link established <span className="text-mint">●</span></div>
        <div className="text-white/80"><span className="text-led">motor</span>.forward(<span className="text-signal">2s</span>)</div>
        <div className="text-white/80">sensor: wall @ <span className="text-wire">30cm</span></div>
        <div className="mt-2 text-mint">→ turning left… done 🦾</div>
      </>
    ),
  },
};

const MODE_ORDER = ['code', 'ai', 'web', 'robot'];

// The interactive Pocket Lab device: the page's signature element.
function PocketLabDevice() {
  const [mode, setMode] = useState('code');
  const active = MODES[mode];

  return (
    <div className="lab-panel-pcb w-full max-w-md p-4 sm:p-5">
      {/* Device top strip: brand plate + status LEDs */}
      <div className="mb-3 flex items-center justify-between">
        <span className="ref-tag rounded-sm bg-ink px-2 py-1 text-signal">POCKET&nbsp;LAB · UNIT&nbsp;01</span>
        <div className="flex items-center gap-1.5">
          <span className="led led-pulse" style={{ color: '#FFA90E' }} />
          <span className="led" style={{ color: '#029FEE' }} />
          <span className="led" style={{ color: '#B316BB' }} />
          <span className="led" style={{ color: '#FE632A' }} />
        </div>
      </div>

      {/* The screen: terminal that re-keys per mode so power-on replays */}
      <div className="rounded-md border border-line bg-well p-4 shadow-inner">
        <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
          <span className="font-mono-lab text-[0.7rem] text-white/45">{active.file}</span>
          <span className={`font-mono-lab text-[0.7rem] ${active.accent}`}>● {active.tag} MODE</span>
        </div>
        <div key={mode} className="power-on min-h-[152px] font-mono-lab text-[0.82rem] leading-relaxed">
          {active.screen}
          <span className="term-cursor mt-1 inline-block h-4 w-2 bg-mint align-middle" />
        </div>
      </div>

      {/* The switch bank: flip one to run it. Four subjects, one row on
          desktop; wraps to 2×2 on the smallest screens. */}
      <div className="mt-4 rounded-md border border-line bg-ink/90 p-3">
        <div className="mb-2.5 ref-tag text-white/45">Subject select: flip a switch</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MODE_ORDER.map((key) => {
            const m = MODES[key];
            const on = key === mode;
            return (
              <button
                key={key}
                onClick={() => setMode(key)}
                aria-pressed={on}
                className="group flex flex-col items-center gap-2 rounded-md border border-white/15 bg-white/5 px-2 py-2.5 outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-signal"
              >
                <m.Icon className={`h-6 w-6 transition-colors ${on ? m.accent : 'text-white/45'}`} />
                <span className={`ref-tag transition-colors ${on ? 'text-white' : 'text-white/45'}`}>{m.tag}</span>
                {/* Physical toggle track + knob */}
                <span
                  className="relative h-6 w-11 rounded-full border border-line transition-colors"
                  style={{ background: on ? m.led : '#33334A' }}
                >
                  <span
                    className="switch-knob absolute left-0 top-1/2 h-4 w-4 rounded-full bg-ink"
                    style={{ transform: on ? 'translate(22px, -50%)' : 'translate(2px, -50%)' }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Readouts framed as gauges on the bench. Numbers on the honest side:
// "6 subjects" is what's actually on the shelf right now (Python, AI, Games,
// Robotics, Web, plus Physics/Chem on the workbench), and the "live labs" line
// captures the live sim/editor/preview loops instead of counting features.
const READOUTS = [
  { k: 'SUBJECTS', v: '7' },
  { k: 'THINGS TO BUILD', v: '∞' },
  { k: 'AGES', v: '8–14' },
];

/* Small hook: collect timeout ids and clear them all (on re-run + unmount) so
   the card sims never leak timers or update after the section unmounts. */
function useTimers() {
  const ids = useRef([]);
  const clear = useCallback(() => {
    ids.current.forEach(clearTimeout);
    ids.current = [];
  }, []);
  const after = useCallback((ms, fn) => {
    ids.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => clear, [clear]);
  return { after, clear };
}

// A little dark "screen" like the hero device, shared by the three sims.
function SimScreen({ file, tag, accent, children }) {
  return (
    <div className="rounded-md border border-line bg-well p-3.5 shadow-inner">
      <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
        <span className="font-mono-lab text-[0.68rem] text-white/45">{file}</span>
        <span className={`font-mono-lab text-[0.68rem] ${accent}`}>● {tag}</span>
      </div>
      <div className="min-h-[104px] font-mono-lab text-[0.78rem] leading-relaxed">{children}</div>
    </div>
  );
}

// The run/reset control shared by the sims.
function SimButton({ running, done, onRun, label }) {
  return (
    <button
      onClick={onRun}
      disabled={running}
      className="lab-btn inline-flex items-center gap-2 rounded-md bg-pcb px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 hover:bg-primary-hover active:bg-primary-pressed"
    >
      {done ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      {running ? 'Running…' : done ? 'Run again' : label}
    </button>
  );
}

// MOD-01: press RUN and a real loop lights up 5 LEDs one by one. Output stays
// a single fixed-height row, so the card never grows as it runs.
const LED_COUNT = 5;
function CodeSim() {
  const { after, clear } = useTimers();
  const [lit, setLit] = useState(0); // how many LEDs are on
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  const run = () => {
    clear();
    setLit(0);
    setDone(false);
    setRunning(true);
    for (let i = 1; i <= LED_COUNT; i++) {
      after(240 * i, () => setLit(i));
    }
    after(240 * (LED_COUNT + 1), () => { setRunning(false); setDone(true); });
  };

  return (
    <>
      <SimScreen file="blink.py" tag="CODE" accent="text-signal">
        <div className="text-white/80">
          <span className="text-[#E86FE0]">for</span> i <span className="text-[#E86FE0]">in</span> range(<span className="text-signal">5</span>):
        </div>
        <div className="pl-4 text-white/80">
          led[i].<span className="text-led">on</span>()
        </div>
        <div className="mt-3 flex items-center gap-2">
          {Array.from({ length: LED_COUNT }).map((_, i) => (
            <span
              key={i}
              className="led transition-colors duration-150"
              style={{ color: i < lit ? '#FFA90E' : '#3D3D55' }}
            />
          ))}
          <span className="ml-auto text-mint">
            {done ? 'all lit ✨' : running ? `i = ${Math.max(lit - 1, 0)}` : ''}
          </span>
        </div>
      </SimScreen>
      <div className="mt-3"><SimButton running={running} done={done} onRun={run} label="Run it" /></div>
    </>
  );
}

// MOD-02, press TRAIN: examples fly into the model, confidence fills, it predicts.
const AI_SAMPLES = ['🐱', '🐱', '🐶', '🐱'];
function AiSim() {
  const { after, clear } = useTimers();
  const [phase, setPhase] = useState('idle'); // idle | training | done
  const [conf, setConf] = useState(0);
  const [fed, setFed] = useState(-1); // index of last fed sample

  const train = () => {
    clear();
    setPhase('training');
    setConf(0);
    setFed(-1);
    AI_SAMPLES.forEach((_, i) => after(160 * (i + 1), () => setFed(i)));
    for (let p = 1; p <= 49; p++) {
      after(20 * p + 300, () => setConf(p * 2));
    }
    after(20 * 49 + 500, () => setPhase('done'));
  };

  return (
    <>
      <SimScreen file="vision.py" tag="AI" accent="text-led">
        <div className="mb-2 flex items-center gap-1.5">
          {AI_SAMPLES.map((s, i) => (
            <span
              key={i}
              className={`text-lg ${phase === 'training' && fed >= i ? 'animate-feed-fly' : ''}`}
              style={{ opacity: phase === 'training' && fed >= i ? undefined : phase === 'done' ? 0.35 : 1 }}
            >
              {s}
            </span>
          ))}
          <span className="ml-auto ref-tag text-white/40">samples</span>
        </div>
        <div className="mb-1 flex items-center justify-between text-white/70">
          <span>confidence</span>
          <span className="text-led">{conf}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-led transition-[width] duration-100" style={{ width: `${conf}%` }} />
        </div>
        {phase === 'done' && (
          <div className="mt-2.5 animate-slide-up text-mint">→ it's a CAT 🐱 <span className="text-white/50">(0.98 sure)</span></div>
        )}
      </SimScreen>
      <div className="mt-3">
        <SimButton running={phase === 'training'} done={phase === 'done'} onRun={train} label="Train it" />
      </div>
    </>
  );
}

// MOD-03, press BUILD: the code → test → ship pipeline lights up, then ships.
const BUILD_STEPS = [
  { k: 'code', label: 'writing code' },
  { k: 'test', label: 'running tests' },
  { k: 'ship', label: 'shipping build' },
];
function BuildSim() {
  const { after, clear } = useTimers();
  const [step, setStep] = useState(-1); // last completed step index
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  const build = () => {
    clear();
    setStep(-1);
    setDone(false);
    setRunning(true);
    BUILD_STEPS.forEach((_, i) => after(520 * (i + 1), () => setStep(i)));
    after(520 * (BUILD_STEPS.length + 1), () => { setRunning(false); setDone(true); });
  };

  return (
    <>
      <SimScreen file="game.py" tag="BUILD" accent="text-wire">
        <div className="space-y-1.5">
          {BUILD_STEPS.map((s, i) => {
            const on = step >= i;
            return (
              <div key={s.k} className="flex items-center gap-2">
                <span
                  className={`led transition-colors ${on ? '' : 'opacity-30'}`}
                  style={{ color: on ? '#01D3B8' : '#4B4B63' }}
                />
                <span className={on ? 'text-white/85' : 'text-white/40'}>{s.label}</span>
                {on && <CheckCircle2 className="ml-auto h-3.5 w-3.5 text-mint animate-slide-up" />}
              </div>
            );
          })}
        </div>
        {done && (
          <div className="mt-2.5 animate-slide-up text-mint">→ game.py shipped 🎮</div>
        )}
      </SimScreen>
      <div className="mt-3"><SimButton running={running} done={done} onRun={build} label="Build it" /></div>
    </>
  );
}

// Accents reuse the hero device's four LED colors so the sequence reads as
// the same machine booting: signal yellow → LED cyan → magenta → wire red.
const STEPS = [
  { n: '01', Icon: MousePointerClick, led: '#5D06C4', title: 'Pick something you like', desc: 'Python, AI, web, games, robotics. Every subject opens as its own lab, with no setup and nothing to download.' },
  { n: '02', Icon: Code2, led: '#0369A1', title: 'Make it, then learn it', desc: 'Write code, train a model, drive a robot, design a page. Hit Run and the thing you imagined starts doing something.' },
  { n: '03', Icon: Trophy, led: '#C2410C', title: 'Make it your own', desc: 'Change the rules, add your own ideas, and keep a game, a website, a mini-AI or a robot that nobody else built quite the same way.' },
];

// Field notes as lab-notebook entries. Rewritten to cover the wider surface
// area of subjects, so nobody reads the page as a coding-only site.
const NOTES = [
  { quote: 'I made my own number-guessing game on day one, then kept changing the rules until it was properly mine.', name: 'Aarav', age: 11, subject: 'Python · Web', ref: 'LOG-114' },
  { quote: 'I taught an AI to spot cats, then tried to invent pictures that would fool it.', name: 'Mia', age: 9, subject: 'AI', ref: 'LOG-207' },
  { quote: 'I wired the sensors myself and made a rover that hunts for walls. Nobody told me to build that one.', name: 'Rohan', age: 12, subject: 'Robotics', ref: 'LOG-333' },
];

function Eyebrow({ children }) {
  return (
    <span className="mb-4 inline-flex items-center gap-2 rounded-sm border border-line bg-white px-3 py-1 ref-tag text-ink">
      <span className="led" style={{ color: '#5D06C4' }} />
      {children}
    </span>
  );
}

// Three-line pitch about what Pocket Lab actually is, framed as bench
// diagnostics. The compact section this drives replaces the full subject
// grid: cards live on /courses now; the home page's job is to sell the
// idea and hand traffic over.
const PILLARS = [
  {
    Icon: Wand2, led: '#5D06C4',
    title: 'A blank canvas with tools',
    body: 'Nothing here is a lecture. You write it, run it, break it and fix it, and the learning turns up while you are busy making something.',
  },
  {
    Icon: Sparkles, led: '#0369A1',
    title: 'Follow your own curiosity',
    body: 'Python, AI, web, games and robotics are open today, with physics and chemistry wiring in next. Start anywhere, wander, go deep where it gets fun.',
  },
  {
    Icon: Trophy, led: '#C2410C',
    title: 'Everything you make is yours',
    body: 'Games, websites, tiny AIs, robots you programmed. You keep them, you can keep changing them, and you can show them to anyone.',
  },
];

export default function Home() {
  // Scroll to an in-page section when arriving with a hash (e.g. the navbar's
  // "See how it works" button points to #how-it-works).
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  return (
    <div className="flex flex-col items-center overflow-hidden bg-paper text-ink">
      {/* ============ Hero ============ */}
      <section className="bench-grid w-full border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Eyebrow>Your bench · your ideas</Eyebrow>
            <h1 className="font-lab text-[2.6rem] font-bold leading-[1.02] tracking-tight sm:text-6xl">
              Build whatever
              <br />
              you can imagine.
            </h1>
            <p className="mt-6 max-w-xl text-lg font-medium text-ink-muted">
              Pocket Lab is an open workbench for curious makers. Games,
              robots, websites, AI experiments: you pick what to make, and the
              lab teaches you what you need along the way. Everything runs live
              in your browser, so there is nothing to install and nothing
              stopping you.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/courses"
                className="lab-btn group inline-flex items-center justify-center gap-2 rounded-md bg-pcb px-7 py-3.5 text-lg font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed"
              >
                <Power className="h-5 w-5" />
                Start building
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#workshop"
                className="lab-btn inline-flex items-center justify-center gap-2 rounded-md border border-pcb bg-white px-7 py-3.5 text-lg font-semibold text-pcb hover:bg-primary-tint active:bg-primary-tint-pressed"
              >
                What is Pocket Lab?
              </a>
            </div>

            {/* Readout gauges */}
            <div className="mt-10 flex flex-wrap gap-3">
              {READOUTS.map(({ k, v }) => (
                <div key={k} className="rounded-md border border-line bg-white px-4 py-2">
                  <div className="font-lab text-2xl font-bold leading-none">{v}</div>
                  <div className="ref-tag mt-1 text-ink-muted">{k}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Signature: the interactive device */}
          <div className="flex justify-center lg:justify-end">
            <PocketLabDevice />
          </div>
        </div>
      </section>

      {/* ============ What Pocket Lab is (short, then send to /courses) ============
          Replaces the full subject grid on the home page: the catalogue now
          lives on /courses. This section is a three-line pitch: what the lab
          is, what makes it different, and a single door to the catalogue. */}
      <section id="workshop" className="w-full scroll-mt-20 bg-paper py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center">
            {/* Left column: the pitch. Copy first, then the CTA to /courses. */}
            <div>
              <Eyebrow>About the lab</Eyebrow>
              <h2 className="font-lab mb-4 text-3xl font-bold sm:text-4xl">
                A place to make things, not just study them.
              </h2>
              <p className="mb-4 max-w-xl text-lg font-medium text-ink-muted">
                It's a blank canvas that fits in a browser tab. Every subject
                opens as its own lab, with a code editor, a live preview and one
                Run button, so the idea in your head starts existing within
                minutes.
              </p>
              <p className="mb-8 max-w-xl text-base font-medium text-ink-muted">
                Chase whatever you are curious about. The full catalogue lives
                on the Courses page: pick a subject, open it, and start making
                something that is yours.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/courses"
                  className="lab-btn group inline-flex items-center justify-center gap-2 rounded-md bg-pcb px-6 py-3 text-lg font-semibold text-white transition-colors hover:bg-primary-hover active:bg-primary-pressed"
                >
                  Browse all subjects
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href="#how-it-works"
                  className="lab-btn inline-flex items-center justify-center gap-2 rounded-md border border-pcb bg-white px-6 py-3 text-lg font-semibold text-pcb hover:bg-primary-tint active:bg-primary-tint-pressed"
                >
                  How it works
                </a>
              </div>
            </div>

            {/* Right column: three "bench readouts" that give the pitch a
                shape and match the workbench identity without duplicating
                the catalogue. */}
            <div className="grid gap-4">
              {PILLARS.map(({ Icon, led, title, body }) => (
                <div key={title} className="lab-panel relative flex items-start gap-4 overflow-hidden p-5">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
                    style={{ background: led }}
                  />
                  <span
                    aria-hidden
                    className="ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line text-white"
                    style={{ background: led }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-lab mb-1 text-lg font-semibold">{title}</h3>
                    <p className="text-sm font-medium leading-relaxed text-ink-muted">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ How it works (a real 3-step sequence) ============ */}
      <section id="how-it-works" className="bench-grid w-full scroll-mt-20 border-y border-line py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Eyebrow>Startup sequence</Eyebrow>
          <h2 className="font-lab mb-3 text-3xl font-bold sm:text-4xl">Three steps to your first build</h2>
          <p className="mb-12 max-w-2xl text-lg font-medium text-ink-muted">
            Open a tab, pick whatever sounds fun, and you are building
            something of your own inside ten minutes.
          </p>

          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map(({ n, Icon, title, desc, led }, i) => (
              <div key={n} className="group relative">
                {i < STEPS.length - 1 && (
                  <span className="pointer-events-none absolute top-1/2 hidden -translate-y-1/2 text-ink/30 transition-transform duration-200 group-hover:translate-x-1 md:block"
                    style={{ right: '-24px' }}>
                    <ArrowRight className="h-6 w-6" />
                  </span>
                )}
                <div className="lab-panel lab-lift h-full p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md font-lab text-lg font-bold text-white"
                      style={{ background: led }}
                    >
                      {n}
                    </span>
                    <span className="ref-tag inline-flex items-center gap-1.5 text-ink-faint">
                      <span className="led" style={{ color: led }} /> Step {n}
                    </span>
                    <Icon className="ml-auto h-5 w-5 text-ink-muted transition-colors group-hover:text-ink" />
                  </div>
                  <h3 className="font-lab mb-2 text-xl font-semibold">{title}</h3>
                  <p className="font-medium text-ink-muted">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Live benches (three side-by-side mini simulators) ============ */}
      <section className="w-full bg-paper py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Eyebrow>Have a go, right now</Eyebrow>
          <h2 className="font-lab mb-3 text-3xl font-bold sm:text-4xl">Play with three benches, no account needed</h2>
          <p className="mb-12 max-w-2xl text-lg font-medium text-ink-muted">
            Every subject on Pocket Lab runs a loop like these: you make a
            change, you press Run, the machine reacts. Try all three right
            here and see how it feels.
          </p>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="lab-panel flex flex-col p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-md border border-line bg-pcb text-white">
                  <PythonIcon className="h-7 w-7" />
                </span>
                <span className="ref-tag text-ink-faint">BENCH-01</span>
              </div>
              <h3 className="font-lab mb-2 text-xl font-semibold">Loops that light up</h3>
              <p className="mb-5 font-medium text-ink-muted">A real Python loop, five LEDs, one click.</p>
              <div className="mt-auto"><CodeSim /></div>
            </div>

            <div className="lab-panel flex flex-col p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-md border border-line bg-led text-white">
                  <AiIcon className="h-7 w-7" />
                </span>
                <span className="ref-tag text-ink-faint">BENCH-02</span>
              </div>
              <h3 className="font-lab mb-2 text-xl font-semibold">Train a tiny model</h3>
              <p className="mb-5 font-medium text-ink-muted">Feed it examples, watch confidence climb, get a guess.</p>
              <div className="mt-auto"><AiSim /></div>
            </div>

            <div className="lab-panel flex flex-col p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-md border border-line bg-wire text-white">
                  <GameIcon className="h-7 w-7" />
                </span>
                <span className="ref-tag text-ink-faint">BENCH-03</span>
              </div>
              <h3 className="font-lab mb-2 text-xl font-semibold">Build & ship</h3>
              <p className="mb-5 font-medium text-ink-muted">Code → test → ship, three green lights in a row.</p>
              <div className="mt-auto"><BuildSim /></div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ Featured track: Python (front door) ============ */}
      <section className="w-full bg-paper py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 md:grid-cols-[1fr_minmax(0,380px)]">
          <div>
            <Eyebrow>Front door · start here</Eyebrow>
            <h2 className="font-lab mb-3 text-3xl font-bold sm:text-4xl">
              New to all this? Python first <span aria-hidden>🐍</span>
            </h2>
            <p className="mb-6 max-w-xl text-lg font-medium text-ink-muted">
              Python is the front door to everything else here: AI needs it,
              games use it, robotics runs on it. Twenty short levels take you
              from your first line to a program that is entirely your own
              idea.
            </p>
            <ul className="mb-8 space-y-2.5">
              {[
                'Run real Python in your browser, no setup',
                'Every lesson ships a working, editable example',
                'Finish with a mini-project that is yours to keep and change',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5 font-medium text-ink-muted">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-pcb" /> {item}
                </li>
              ))}
            </ul>
            <Link
              to="/course/python/lesson/intro"
              className="lab-btn inline-flex items-center gap-2 rounded-md bg-pcb px-6 py-3 font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed"
            >
              <Rocket className="h-5 w-5" /> Open Python bench
            </Link>
          </div>

          {/* A second little terminal: a different demo than the hero device */}
          <div className="lab-panel overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-line bg-ink px-4 py-2.5">
              <span className="font-mono-lab text-[0.72rem] text-white/50">guess.py</span>
              <span className="ref-tag text-signal">PROJECT 01</span>
            </div>
            <div className="bg-well p-5 font-mono-lab text-[0.82rem] leading-relaxed">
              <div><span className="text-[#E86FE0]">import</span> <span className="text-led">random</span></div>
              <div>secret <span className="text-white/60">=</span> random.randint(<span className="text-signal">1</span>, <span className="text-signal">10</span>)</div>
              <div><span className="text-[#E86FE0]">if</span> guess <span className="text-white/60">==</span> secret:</div>
              <div className="pl-4"><span className="text-led">print</span>(<span className="text-signal">"You win! 🎉"</span>)</div>
              <div className="mt-2 text-mint">→ You win! 🎉 <span className="term-cursor inline-block h-4 w-2 bg-mint align-middle" /></div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ Field notes (testimonials) ============ */}
      <section className="w-full bg-paper py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Eyebrow>Field notes</Eyebrow>
          <h2 className="font-lab mb-12 text-3xl font-bold sm:text-4xl">What young makers built here</h2>

          <div className="grid gap-6 md:grid-cols-3">
            {NOTES.map(({ quote, name, age, subject, ref }) => (
              <figure key={ref} className="lab-panel lab-lift flex h-full flex-col p-6">
                <div className="mb-3 flex items-center justify-between">
                  <span className="ref-tag text-ink-faint">{ref}</span>
                  <span className="ref-tag text-pcb">{subject}</span>
                </div>
                <blockquote className="mb-5 flex-1 font-medium text-ink-muted">“{quote}”</blockquote>
                <figcaption className="flex items-center gap-3 border-t border-dashed border-line pt-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-pcb font-lab font-semibold text-white">
                    {name[0]}
                  </span>
                  <div>
                    <div className="font-lab font-semibold">{name}</div>
                    <div className="ref-tag text-ink-muted">Age {age}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Footer ============ */}
      <footer className="w-full border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-12 sm:flex-row sm:justify-between">
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <img src={logo} alt="Pocket Lab" className="h-9 w-auto" />
            <p className="font-medium text-ink-muted">A pocket-sized lab for every subject worth building.</p>
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 ref-tag">
            <Link to="/courses" className="text-ink-muted transition-colors hover:text-pcb">Courses</Link>
            <Link to="/course/python/lesson/intro" className="text-ink-muted transition-colors hover:text-pcb">Python</Link>
            <Link to="/course/ai/lesson/intro" className="text-ink-muted transition-colors hover:text-pcb">AI</Link>
            <Link to="/course/webdev/lesson/wd1-intro" className="text-ink-muted transition-colors hover:text-pcb">Web</Link>
            <Link to="/course/gamedev/games" className="text-ink-muted transition-colors hover:text-pcb">Games</Link>
            <Link to="/course/robotics/lesson/robot-intro" className="text-ink-muted transition-colors hover:text-pcb">Robotics</Link>
          </nav>
        </div>
        <div className="border-t border-line py-5 text-center ref-tag text-ink-faint">
          © {new Date().getFullYear()} Pocket Lab · built with 💚 for young makers
        </div>
      </footer>
    </div>
  );
}
