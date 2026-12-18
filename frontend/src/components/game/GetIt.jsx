import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';

// The "Get it" beat: one concept, taught as something you can grab and move
// rather than read. Every widget here is plain React/SVG — no Python runtime,
// so they respond instantly and work before Pyodide has finished downloading.

const W = 320;
const H = 200;

function Stage({ children, className = '' }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`w-full rounded-md border border-line bg-[#0B1020] ${className}`}
      style={{ aspectRatio: `${W} / ${H}`, touchAction: 'none' }}
    >
      {children}
    </svg>
  );
}

function Grid() {
  const lines = [];
  for (let x = 40; x < W; x += 40) lines.push(<line key={`v${x}`} x1={x} y1="0" x2={x} y2={H} stroke="#ffffff14" />);
  for (let y = 40; y < H; y += 40) lines.push(<line key={`h${y}`} x1="0" y1={y} x2={W} y2={y} stroke="#ffffff14" />);
  return <g>{lines}</g>;
}

function Readout({ items }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {items.map((it) => (
        <span key={it.label} className="rounded-md border border-line bg-white px-3 py-1.5 font-mono text-sm font-semibold text-ink">
          {it.label} = <span className="text-pcb">{it.value}</span>
        </span>
      ))}
    </div>
  );
}

// --- coordinates: drag the sprite, watch x and y ---------------------------

function Coordinates({ look = '🐱' }) {
  const [pos, setPos] = useState({ x: 160, y: 100 });
  const svgRef = useRef(null);
  const dragging = useRef(false);

  const toStage = (e) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    const src = e.touches?.[0] || e;
    return {
      x: Math.round(Math.min(W, Math.max(0, ((src.clientX - r.left) / r.width) * W))),
      y: Math.round(Math.min(H, Math.max(0, ((src.clientY - r.top) / r.height) * H))),
    };
  };

  const move = (e) => { if (dragging.current) { const p = toStage(e); if (p) setPos(p); } };

  return (
    <div>
      <div
        ref={svgRef}
        onPointerDown={(e) => { dragging.current = true; const p = toStage(e); if (p) setPos(p); }}
        onPointerMove={move}
        onPointerUp={() => { dragging.current = false; }}
        onPointerLeave={() => { dragging.current = false; }}
        className="cursor-grab active:cursor-grabbing"
      >
        <Stage>
          <Grid />
          <line x1="0" y1={pos.y} x2={W} y2={pos.y} stroke="#FFB40A66" strokeDasharray="4 4" />
          <line x1={pos.x} y1="0" x2={pos.x} y2={H} stroke="#FFB40A66" strokeDasharray="4 4" />
          <text x={pos.x} y={pos.y} fontSize="30" textAnchor="middle" dominantBaseline="central">{look}</text>
          <text x="6" y="16" fill="#ffffff80" fontSize="11" fontFamily="monospace">0,0 is the top-left corner</text>
        </Stage>
      </div>
      <Readout items={[{ label: 'x', value: pos.x }, { label: 'y', value: pos.y }]} />
      <p className="mt-2 text-sm text-ink-muted">
        Drag the sprite. Notice <strong>y gets bigger as you go DOWN</strong>, and that surprises everyone at first.
      </p>
    </div>
  );
}

// --- velocity: two sliders, the sprite responds live -----------------------

function Velocity({ look = '🚀' }) {
  const [dx, setDx] = useState(2);
  const [dy, setDy] = useState(0);
  const spriteRef = useRef(null);
  const pos = useRef({ x: 60, y: 100 });

  // Position is written straight to the SVG node — a setState per frame here
  // re-renders the sliders 60 times a second for no reason.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const p = pos.current;
      p.x += dx;
      p.y += dy;
      if (p.x > W) p.x = 0; if (p.x < 0) p.x = W;
      if (p.y > H) p.y = 0; if (p.y < 0) p.y = H;
      if (spriteRef.current) {
        spriteRef.current.setAttribute('x', p.x);
        spriteRef.current.setAttribute('y', p.y);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dx, dy]);

  return (
    <div>
      <Stage>
        <Grid />
        <text ref={spriteRef} x="60" y="100" fontSize="28" textAnchor="middle" dominantBaseline="central">{look}</text>
      </Stage>
      <div className="mt-3 space-y-2">
        {[['dx (across)', dx, setDx], ['dy (down)', dy, setDy]].map(([label, val, set]) => (
          <label key={label} className="flex items-center gap-3 text-sm font-semibold text-ink">
            <span className="w-28 shrink-0">{label}</span>
            <input
              type="range" min="-6" max="6" step="1" value={val}
              onChange={(e) => set(Number(e.target.value))}
              className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-ink/15 accent-pcb"
            />
            <span className="w-8 text-right font-mono text-pcb">{val}</span>
          </label>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        Every frame the sprite does <code className="rounded bg-ink/8 px-1">x = x + dx</code>. Slide both to 0 and it stops dead.
      </p>
    </div>
  );
}

// --- the frame stepper: freeze the game loop and walk it one frame at a time -

function FrameStepper({ start = 40, step = 8, lines }) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(0);

  const x = start + step * frame;
  const wrapped = x % W;
  const code = lines || ['@game.every_frame', 'def update():', '    ship.x = ship.x + ' + step];

  useEffect(() => {
    if (!playing) return undefined;
    timer.current = setInterval(() => setFrame((f) => f + 1), 500);
    return () => clearInterval(timer.current);
  }, [playing]);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stage>
          <Grid />
          <text x={wrapped} y={H / 2} fontSize="28" textAnchor="middle" dominantBaseline="central">🚀</text>
          <text x="6" y="16" fill="#ffffff80" fontSize="11" fontFamily="monospace">frame {frame}</text>
        </Stage>
        <div className="rounded-md border border-line bg-ink p-3 font-mono text-xs leading-relaxed text-white/85">
          {code.map((l, i) => (
            <div key={i} className={i === code.length - 1 ? 'rounded bg-signal/25 px-1 text-signal' : 'px-1'}>
              {l}
            </div>
          ))}
          <div className="mt-3 border-t border-white/15 pt-2">
            <div>frame <span className="text-signal">{frame}</span></div>
            <div>ship.x <span className="text-signal">{x}</span></div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="lab-btn flex items-center gap-2 rounded-md border border-pcb bg-white px-3 py-2 text-sm font-semibold text-pcb hover:bg-primary-tint active:bg-primary-tint-pressed"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={() => { setPlaying(false); setFrame((f) => f + 1); }}
          className="lab-btn flex items-center gap-2 rounded-md bg-pcb px-3 py-2 text-sm font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed"
        >
          <SkipForward className="h-4 w-4" /> One frame
        </button>
        <button
          onClick={() => { setPlaying(false); setFrame(0); }}
          className="lab-btn flex items-center gap-2 rounded-md border border-pcb bg-white px-3 py-2 text-sm font-semibold text-pcb hover:bg-primary-tint active:bg-primary-tint-pressed"
        >
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        A real game does this <strong>60 times every second</strong>. Press "One frame" a few times: that's all
        movement is: a small change, over and over, too fast to see.
      </p>
    </div>
  );
}

// --- collision: drag two boxes together and watch touching() flip ----------

function Collision() {
  const [pos, setPos] = useState({ x: 90, y: 100 });
  const svgRef = useRef(null);
  const dragging = useRef(false);
  const target = { x: 210, y: 100, r: 34 };
  const r = 28;

  const toStage = (e) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const src = e.touches?.[0] || e;
    return {
      x: Math.round(((src.clientX - rect.left) / rect.width) * W),
      y: Math.round(((src.clientY - rect.top) / rect.height) * H),
    };
  };

  const dist = Math.hypot(pos.x - target.x, pos.y - target.y);
  const touching = dist < r + target.r;

  return (
    <div>
      <div
        ref={svgRef}
        onPointerDown={(e) => { dragging.current = true; const p = toStage(e); if (p) setPos(p); }}
        onPointerMove={(e) => { if (dragging.current) { const p = toStage(e); if (p) setPos(p); } }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerLeave={() => { dragging.current = false; }}
        className="cursor-grab active:cursor-grabbing"
      >
        <Stage>
          <Grid />
          <circle cx={target.x} cy={target.y} r={target.r} fill="none" stroke={touching ? '#01D3B8' : '#ffffff35'} strokeWidth="2" strokeDasharray="5 4" />
          <circle cx={pos.x} cy={pos.y} r={r} fill="none" stroke={touching ? '#01D3B8' : '#ffffff35'} strokeWidth="2" strokeDasharray="5 4" />
          <text x={target.x} y={target.y} fontSize="30" textAnchor="middle" dominantBaseline="central">🍎</text>
          <text x={pos.x} y={pos.y} fontSize="30" textAnchor="middle" dominantBaseline="central">🧺</text>
        </Stage>
      </div>
      <div className="mt-3">
        <span className={`rounded-md border border-line px-3 py-1.5 font-mono text-sm font-semibold ${touching ? 'bg-pcb text-white' : 'bg-white text-ink'}`}>
          basket.touching(apple) → {touching ? 'True' : 'False'}
        </span>
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        Drag the basket. The dotted rings are the <strong>hitboxes</strong>: the invisible shapes the computer
        actually compares. It never sees the pictures, only the rings.
      </p>
    </div>
  );
}

// --- gravity: tune the feel, understand acceleration -----------------------

function Gravity() {
  const [g, setG] = useState(1);
  const [jump, setJump] = useState(12);
  const frogRef = useRef(null);
  const motion = useRef({ y: 150, vy: 0 });

  // Same as Velocity: mutate the node, don't re-render on every frame. The
  // frog's position lives in a ref, so moving a slider never resets it.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const m = motion.current;
      m.vy += g;
      m.y += m.vy;
      if (m.y >= 150) { m.y = 150; m.vy = -jump; }   // auto-bounce so it always demos
      if (frogRef.current) frogRef.current.setAttribute('y', m.y);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [g, jump]);

  return (
    <div>
      <Stage>
        <rect x="0" y="168" width={W} height="32" fill="#5D06C4" />
        <text ref={frogRef} x={W / 2} y="150" fontSize="28" textAnchor="middle" dominantBaseline="central">🐸</text>
      </Stage>
      <div className="mt-3 space-y-2">
        {[['gravity', g, setG, 0, 3, 0.25], ['jump power', jump, setJump, 4, 22, 1]].map(([label, val, set, min, max, stp]) => (
          <label key={label} className="flex items-center gap-3 text-sm font-semibold text-ink">
            <span className="w-28 shrink-0">{label}</span>
            <input
              type="range" min={min} max={max} step={stp} value={val}
              onChange={(e) => set(Number(e.target.value))}
              className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-ink/15 accent-pcb"
            />
            <span className="w-10 text-right font-mono text-pcb">{val}</span>
          </label>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        Gravity doesn't change position: it changes <strong>speed</strong>, every frame. Low gravity feels like the
        moon; high gravity feels heavy and snappy. This one slider is most of what "game feel" means.
      </p>
    </div>
  );
}

// --- lists: one loop body, however many things are in the list -------------

function ListLoop({ mode = 'move', look = '🪨' }) {
  const [count, setCount] = useState(6);
  const [i, setI] = useState(0);

  // One visit every 600ms. This is deliberately slow enough to follow — the
  // whole point is seeing the loop arrive at each item in turn, which is
  // invisible at the speed a real game runs it.
  useEffect(() => {
    const timer = setInterval(() => setI((n) => (n + 1) % (count + 1)), 600);
    return () => clearInterval(timer);
  }, [count]);

  // i === count is the pause after the last item, so the restart is visible.
  const active = i < count ? i : -1;
  const building = mode === 'build';

  const code = building
    ? ['rocks = []', '', 'for i in range(' + count + '):', '    rock = Sprite("rock", ...)', '    rocks.append(rock)']
    : ['for rock in rocks:', '    rock.y = rock.y + 3'];

  const spread = W - 60;
  const rocks = Array.from({ length: count }, (_, n) => ({
    x: 30 + (count === 1 ? spread / 2 : (spread * n) / (count - 1)),
    y: 70 + (n % 2) * 46,
  }));

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stage>
          <Grid />
          {rocks.map((r, n) => {
            const done = building ? n < i : false;
            const on = n === active;
            const shown = building ? n <= active || done : true;
            return (
              <g key={n} opacity={shown ? 1 : 0.12}>
                {on && <circle cx={r.x} cy={r.y + (building ? 0 : 12)} r="22" fill="#FFB40A22" stroke="#FFA90E" strokeWidth="2" />}
                <text
                  x={r.x}
                  y={r.y + (on && !building ? 12 : 0)}
                  fontSize="24"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {look}
                </text>
              </g>
            );
          })}
          <text x="6" y="16" fill="#ffffff80" fontSize="11" fontFamily="monospace">
            {active === -1 ? 'loop finished' : `rocks[${active}]`}
          </text>
        </Stage>
        <div className="rounded-md border border-line bg-ink p-3 font-mono text-xs leading-relaxed text-white/85">
          {code.map((l, n) => (
            <div key={n} className={n === code.length - 1 && active !== -1 ? 'rounded bg-signal/25 px-1 text-signal' : 'px-1'}>
              {l || ' '}
            </div>
          ))}
          <div className="mt-3 border-t border-white/15 pt-2">
            <div>len(rocks) <span className="text-signal">{count}</span></div>
            <div>{building ? 'i' : 'rock'} <span className="text-signal">{active === -1 ? '—' : building ? active : `rocks[${active}]`}</span></div>
          </div>
        </div>
      </div>

      <label className="mt-3 flex items-center gap-3 text-sm font-semibold text-ink">
        <span className="w-28 shrink-0">how many rocks</span>
        <input
          type="range" min="1" max="10" step="1" value={count}
          onChange={(e) => { setCount(Number(e.target.value)); setI(0); }}
          className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-ink/15 accent-pcb"
        />
        <span className="w-8 text-right font-mono text-pcb">{count}</span>
      </label>

      <Readout items={[
        { label: 'rocks on screen', value: count },
        { label: 'lines you wrote', value: code.filter(Boolean).length },
      ]} />
      <p className="mt-2 text-sm text-ink-muted">
        Drag the slider all the way up. The number of rocks changes; the{' '}
        <strong>code does not</strong>. That is the entire reason lists exist.
      </p>
    </div>
  );
}

// --- juice: squash/stretch and screen shake, the two visual-only tricks ----

function Juice({ look = '🐸' }) {
  const frogRef = useRef(null);
  const groupRef = useRef(null);
  const motion = useRef({ y: 150, vy: 0, squash: 0 });
  const shakeFrames = useRef(0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const m = motion.current;
      m.vy += 1; // gravity
      m.y += m.vy;

      let sx = 1;
      let sy = 1;
      if (m.squash > 0) {
        sx = 1.3; sy = 0.6;
        m.squash -= 1;
      } else if (m.vy < 0) {
        sx = 0.7; sy = 1.3;
      }

      if (m.y >= 150) {
        m.y = 150;
        if (m.vy > 3) m.squash = 6;
        m.vy = -14; // auto-bounce so the loop demos itself
      }

      if (frogRef.current) {
        frogRef.current.setAttribute('transform', `translate(${W / 2} ${m.y}) scale(${sx} ${sy})`);
      }

      if (shakeFrames.current > 0) {
        shakeFrames.current -= 1;
        const jx = (Math.random() * 2 - 1) * 6;
        const jy = (Math.random() * 2 - 1) * 6;
        groupRef.current?.setAttribute('transform', `translate(${jx} ${jy})`);
      } else {
        groupRef.current?.setAttribute('transform', 'translate(0 0)');
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div>
      <Stage>
        <g ref={groupRef}>
          <Grid />
          <rect x="0" y="168" width={W} height="32" fill="#5D06C4" />
          <text ref={frogRef} x="0" y="0" fontSize="28" textAnchor="middle" dominantBaseline="central">{look}</text>
        </g>
      </Stage>
      <button
        onClick={() => { shakeFrames.current = 14; }}
        className="lab-btn mt-3 rounded-md bg-pcb px-3 py-2 text-sm font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed"
      >
        Shake!
      </button>
      <p className="mt-2 text-sm text-ink-muted">
        Watch it stretch tall on the way up and squash flat the instant it lands: that's{' '}
        <code className="rounded bg-ink/8 px-1">scale_x</code> and <code className="rounded bg-ink/8 px-1">scale_y</code>{' '}
        changing, not a different picture. Press <strong>Shake!</strong> for the trick a crash uses on the whole screen.
      </p>
    </div>
  );
}

// --- screens: one stage, redrawn completely differently per game.state -----

function Screens() {
  const [state, setState] = useState('start');

  return (
    <div>
      <Stage>
        <Grid />
        {state === 'start' && (
          <g>
            <text x={W / 2} y="80" fontSize="20" fontWeight="bold" textAnchor="middle" fill="#FFA90E">MAZE ESCAPE</text>
            <text x={W / 2} y="106" fontSize="12" textAnchor="middle" fill="#ffffffb0">Press SPACE to start</text>
          </g>
        )}
        {state === 'playing' && (
          <text x={W / 2} y={H / 2} fontSize="30" textAnchor="middle" dominantBaseline="central">🤖</text>
        )}
        {state === 'over' && (
          <g>
            <text x={W / 2} y="90" fontSize="18" fontWeight="bold" textAnchor="middle" fill="#01D3B8">You escaped!</text>
            <text x={W / 2} y="114" fontSize="12" textAnchor="middle" fill="#ffffffb0">Stars: 2</text>
          </g>
        )}
      </Stage>
      <div className="mt-3 flex flex-wrap gap-2">
        {['start', 'playing', 'over'].map((s) => (
          <button
            key={s}
            onClick={() => setState(s)}
            className={`lab-btn rounded-md border border-line px-3 py-2 text-sm font-bold ${state === s ? 'bg-pcb text-white' : 'bg-white text-ink'}`}
          >
            {s}
          </button>
        ))}
      </div>
      <Readout items={[{ label: 'game.state', value: `"${state}"` }]} />
      <p className="mt-2 text-sm text-ink-muted">
        It's the exact same stage every time: only what your code CHECKS about <code className="rounded bg-ink/8 px-1">game.state</code> decides
        what gets drawn and what update() actually does that frame.
      </p>
    </div>
  );
}

const WIDGETS = {
  coordinates: Coordinates,
  velocity: Velocity,
  frames: FrameStepper,
  collision: Collision,
  gravity: Gravity,
  list_loop: ListLoop,
  juice: Juice,
  screens: Screens,
};

export default function GetIt({ widget, title, beats, config }) {
  const Widget = WIDGETS[widget];
  const [seen, setSeen] = useState(false);
  const mark = useCallback(() => setSeen(true), []);

  return (
    <div className="lab-panel p-4 sm:p-5" onPointerDown={mark}>
      {title && <h3 className="mb-1 font-lab font-semibold text-ink">{title}</h3>}
      {beats?.length > 0 && (
        <ul className="mb-4 space-y-1.5">
          {beats.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-ink-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pcb" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
      {Widget ? <Widget {...(config || {})} /> : null}
      {Widget && !seen && (
        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-wire">↑ this one is yours to play with</p>
      )}
    </div>
  );
}
