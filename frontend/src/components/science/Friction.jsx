import { useState } from 'react';
import WidgetShell from '../robotics/shared/WidgetShell';
import { useSimClock } from './simHooks';
import { Chip, Stage, Side, Readout, SimControls } from './ui';

const N = 49; // weight of the 5 kg block in newtons
const RATE = 12; // spring balance pull, N per second
const SURFACES = [
  { id: 'glass', label: 'Glass', mus: 0.15, muk: 0.12, rough: 0.15 },
  { id: 'wood', label: 'Wood', mus: 0.45, muk: 0.35, rough: 0.4 },
  { id: 'carpet', label: 'Carpet', mus: 0.65, muk: 0.55, rough: 0.7 },
  { id: 'sandpaper', label: 'Sand paper', mus: 0.95, muk: 0.8, rough: 1 },
];
const ADDON_LABEL = { rollers: 'Rollers', bearings: 'Ball bearings', grease: 'Grease', powder: 'Powder', treads: 'Treads' };

function coeffs(surface, on) {
  if (on.bearings) return { mus: 0.015, muk: 0.012, rough: 0.05, apart: true, fill: 0 };
  if (on.rollers) return { mus: 0.04, muk: 0.03, rough: 0.08, apart: true, fill: 0 };
  let m = 1;
  if (on.grease) m *= 0.25;
  if (on.powder) m *= 0.6;
  if (on.treads) m *= 1.5;
  return {
    mus: Math.min(1.2, surface.mus * m),
    muk: Math.min(1.1, surface.muk * m),
    rough: surface.rough,
    apart: false,
    fill: on.grease ? 0.85 : on.powder ? 0.45 : 0,
  };
}

const breakT = (c) => (c.mus * N) / RATE;
const reading = (t, c) => {
  const tb = breakT(c);
  return t < tb ? RATE * t : c.muk * N + (c.mus - c.muk) * N * Math.exp(-(t - tb) / 0.15);
};

function jag(x0, x1, base, amp, phase) {
  const pts = [];
  for (let x = x0; x <= x1; x += 4) {
    pts.push(`${x},${(base + amp * (Math.sin(x * 0.9 + phase) + 0.6 * Math.sin(x * 2.3 + phase * 1.7))).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** force-arena, mode `friction`: pull a block with a spring balance; see grip, peak and sliding force. */
export default function Friction({ block }) {
  const { title = 'Friction lab', hint, zoom = false, graph = false, addons = [], surfaces: ids } = block || {};
  const list = ids ? SURFACES.filter((s) => ids.includes(s.id)) : SURFACES;
  const clock = useSimClock({ autoplay: false, duration: 12 });
  const [sid, setSid] = useState(list[0].id);
  const [on, setOn] = useState({});
  const [level, setLevel] = useState(100);

  const surface = list.find((s) => s.id === sid) ?? list[0];
  const c = coeffs(surface, on);
  const tb = breakT(c);
  const t = clock.t;
  const read = reading(t, c);
  const moving = t > tb;
  const off = moving ? Math.min(150, (t - tb) * 22) : 0;

  const reset = () => {
    clock.setT(0);
    clock.setPlaying(false);
  };
  const toggle = (k) => {
    setOn((p) => {
      const n = { ...p, [k]: !p[k] };
      if (k === 'rollers' && n.rollers) n.bearings = false;
      if (k === 'bearings' && n.bearings) n.rollers = false;
      return n;
    });
    reset();
  };

  const T = tb + 3;
  const pts = [];
  for (let i = 0; i <= 60; i += 1) {
    const tt = (i / 60) * T;
    if (tt > t) break;
    pts.push(`${(tt / T) * 260},${90 - (reading(tt, c) / 50) * 90}`);
  }
  const amp = c.rough * (level === 1 ? 2 : level === 100 ? 6 : 11);

  const side = (
    <Side>
      <Readout
        label="Spring balance"
        value={`${read.toFixed(1)} N`}
        sub={moving ? 'Sliding: the pull needed drops' : t > 0 ? 'Pulling, block still stuck' : 'Press Pull'}
      />
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-wide text-ink/60">Surface</p>
        <div className="flex flex-wrap gap-2">
          {list.map((s) => (
            <Chip key={s.id} on={sid === s.id} onClick={() => { setSid(s.id); reset(); }}>{s.label}</Chip>
          ))}
        </div>
      </div>
      {addons.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-ink/60">Add</p>
          <div className="flex flex-wrap gap-2">
            {addons.map((k) => (
              <Chip key={k} on={Boolean(on[k])} onClick={() => toggle(k)}>{ADDON_LABEL[k]}</Chip>
            ))}
          </div>
        </div>
      )}
      <p className="font-mono-lab text-xs text-ink/60">
        Peak (starts moving): {(c.mus * N).toFixed(1)} N · Sliding: {(c.muk * N).toFixed(1)} N
      </p>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={<SimControls clock={clock} replayLabel="▶ Pull again" />} side={side}>
      <Stage inRef={clock.ref} tag="5 kg block, weight 49 N">
        <svg viewBox="0 0 420 140" className="w-full" role="img" aria-label="Block pulled by a spring balance">
          <line x1="0" y1="118" x2="420" y2="118" stroke="#ffffff30" strokeWidth="2" />
          {c.fill > 0 && <rect x="0" y="116" width="420" height="4" fill="#0097F8" opacity="0.6" />}
          <g style={{ transform: `translateX(${off}px)` }}>
            <line x1="82" y1="96" x2="122" y2="96" stroke="#FFB40A" strokeWidth="3" />
            <rect x="30" y="84" width="52" height="24" rx="4" fill="#fff" stroke="#1B1B1B" strokeWidth="2" />
            <text x="56" y="101" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#1B1B1B">{read.toFixed(0)} N</text>
            {c.apart && [140, 175, 210].map((x) => <circle key={x} cx={x} cy="110" r="7" fill="#C9A66B" stroke="#1B1B1B" strokeWidth="2" />)}
            <rect x="122" y={c.apart ? 62 : 76} width="110" height="42" rx="4" fill="#B5472F" stroke="#1B1B1B" strokeWidth="2" />
          </g>
        </svg>
        {zoom && (
          <>
            <svg viewBox="0 0 260 110" className="mt-2 w-full rounded-lg bg-black/30" role="img" aria-label="Surfaces zoomed in">
              <polygon points={`${jag(0, 260, 70, amp, 0)} 260,110 0,110`} fill="#C9A66B" />
              <polygon points={`${jag(0, 260, c.apart ? 30 : 58, amp, 2)} 260,0 0,0`} fill="#B5472F" />
              {c.fill > 0 && <rect x="0" y={70 - amp * c.fill * 1.3} width="260" height={amp * c.fill * 2.6} fill="#0097F8" opacity="0.45" />}
              {c.apart && [50, 130, 210].map((x) => <circle key={x} cx={x} cy="50" r="12" fill="#C9A66B" stroke="#1B1B1B" strokeWidth="2" />)}
              <text x="8" y="14" fontSize="10" fill="#ffffffaa" fontFamily="monospace">zoom {level}x</text>
            </svg>
            <div className="mt-2 flex gap-2">
              {[1, 100, 1000].map((z) => <Chip key={z} on={level === z} onClick={() => setLevel(z)}>{z}×</Chip>)}
            </div>
          </>
        )}
        {graph && (
          <svg viewBox="0 0 260 100" className="mt-2 w-full rounded-lg bg-black/30" role="img" aria-label="Pull force against time">
            <polyline points={pts.join(' ')} fill="none" stroke="#FFB40A" strokeWidth="2.5" />
            <text x="6" y="12" fontSize="10" fill="#ffffffaa" fontFamily="monospace">spring balance (N) over time</text>
            <text x="150" y="96" fontSize="10" fill="#ffffff80" fontFamily="monospace">peak, then it drops</text>
          </svg>
        )}
      </Stage>
    </WidgetShell>
  );
}
