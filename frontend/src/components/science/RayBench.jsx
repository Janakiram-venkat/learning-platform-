import { useState } from 'react';
import WidgetShell from '../robotics/shared/WidgetShell';
import PredictGate from './shared/PredictGate';
import { clamp } from './simHooks';
import { Chip, Slider, Stage, Side, Readout } from './ui';

/**
 * `ray-bench` engine. Modes:
 *   see      why we can see things that make no light of their own
 *   laws     drag a torch at a mirror: angle of incidence = angle of reflection
 *   surface  smooth vs rough: regular and diffused reflection
 *   mirrors  two mirrors at an angle: how many images?
 *   prism    white light splits into colours (Snell's law, spread exaggerated)
 */

const W = 420;
const H = 240;
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

/* -------------------------------- see -------------------------------- */

const THINGS = [
  { id: 'book', label: 'Book', emoji: '📖', reflects: true, glows: false, why: 'A book makes no light, but its surface bounces light in every direction, and some of it reaches your eye.' },
  { id: 'cloth', label: 'Black cloth', emoji: '🖤', reflects: false, glows: false, why: 'Black cloth soaks up almost all the light, so almost none reaches your eye. It looks dark.' },
  { id: 'candle', label: 'Candle', emoji: '🕯️', reflects: false, glows: true, why: 'A flame is luminous: it makes its own light, so you can see it even with the bulb off.' },
];

function See() {
  const [bulb, setBulb] = useState(true);
  const [tid, setTid] = useState('book');
  const th = THINGS.find((x) => x.id === tid);
  const seen = th.glows || (bulb && th.reflects);

  const side = (
    <Side>
      <Readout label="Can the eye see it?" value={seen ? 'Yes' : 'No'} sub={th.why} />
      <div className="flex flex-wrap gap-2">
        <Chip on={bulb} onClick={() => setBulb(!bulb)}>{bulb ? '💡 Bulb on' : '💡 Bulb off'}</Chip>
      </div>
      <div className="flex flex-wrap gap-2">
        {THINGS.map((x) => <Chip key={x.id} on={tid === x.id} onClick={() => setTid(x.id)}>{x.emoji} {x.label}</Chip>)}
      </div>
    </Side>
  );

  return (
    <WidgetShell title="Why can you see a book?" hint="Switch the bulb, then try each object." side={side}>
      <Stage tag="rays schematic">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Light from a bulb bouncing off an object into an eye">
          <text x="30" y="60" fontSize="38" opacity={bulb ? 1 : 0.3}>💡</text>
          <text x="190" y="190" fontSize="46">{th.emoji}</text>
          <text x="340" y="110" fontSize="38" opacity={seen ? 1 : 0.45}>👁️</text>
          {bulb && <line x1="75" y1="60" x2="198" y2="164" stroke="#FFB40A" strokeWidth="4" strokeLinecap="round" />}
          {seen && [-18, 0, 18].map((o) => (
            <line key={o} x1="236" y1="170" x2="336" y2={118 + o} stroke="#FFB40A" strokeWidth="3" strokeLinecap="round" strokeDasharray="8 5" />
          ))}
          {bulb && !th.reflects && !th.glows && <text x="150" y="222" fontSize="11" fill="#ffffffaa" fontFamily="monospace">light is absorbed here</text>}
        </svg>
      </Stage>
    </WidgetShell>
  );
}

/* -------------------------------- laws -------------------------------- */

const OX = 210;
const OY = 190;
const RR = 150;

function Laws({ block }) {
  const { title = 'The laws of reflection', hint, target } = block;
  const [a, setA] = useState(block.start ?? 35);
  const [drag, setDrag] = useState(false);
  const s = Math.sin(rad(a));
  const c = Math.cos(rad(a));
  const px = OX - RR * s;
  const py = OY - RR * c;
  const qx = OX + RR * s;
  const hit = target != null && Math.abs(a - target) <= 3;

  const move = (e) => {
    if (!drag) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) * W) / r.width;
    const y = ((e.clientY - r.top) * H) / r.height;
    setA(clamp(Math.round(deg(Math.atan2(OX - x, OY - y))), 5, 80));
  };

  const side = (
    <Side>
      <Readout label="Angles" value={`i = ${a}°   r = ${a}°`} sub={hit ? 'You hit the star!' : 'angle of incidence = angle of reflection'} />
      <Slider label="Angle of incidence" value={a} min={5} max={80} step={1} unit="°" onChange={setA} />
      <p className="text-xs font-semibold text-ink/55">Both angles are measured from the normal, the dashed line at 90° to the mirror.</p>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} side={side}>
      <Stage tag="drag the torch">
        <svg
          viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ touchAction: 'none' }} role="img" aria-label="A torch beam reflecting from a mirror"
          onPointerMove={move} onPointerUp={() => setDrag(false)} onPointerLeave={() => setDrag(false)}
        >
          <line x1="50" y1={OY} x2="370" y2={OY} stroke="#7CCBFF" strokeWidth="5" strokeLinecap="round" />
          <line x1="50" y1={OY + 8} x2="370" y2={OY + 8} stroke="#ffffff30" strokeWidth="2" strokeDasharray="4 4" />
          <line x1={OX} y1={OY} x2={OX} y2={OY - RR - 14} stroke="#ffffff90" strokeWidth="2" strokeDasharray="6 5" />
          <line x1={px} y1={py} x2={OX} y2={OY} stroke="#FFB40A" strokeWidth="4" strokeLinecap="round" />
          <line x1={OX} y1={OY} x2={qx} y2={py} stroke="#FFB40A" strokeWidth="4" strokeLinecap="round" />
          <path d={`M${OX} ${OY - 46} A46 46 0 0 0 ${OX - 46 * s} ${OY - 46 * c}`} fill="none" stroke="#fff" strokeWidth="2" />
          <path d={`M${OX} ${OY - 46} A46 46 0 0 1 ${OX + 46 * s} ${OY - 46 * c}`} fill="none" stroke="#fff" strokeWidth="2" />
          <text x={OX - 66} y={OY - 56} fontSize="12" fill="#fff" fontFamily="monospace">i</text>
          <text x={OX + 58} y={OY - 56} fontSize="12" fill="#fff" fontFamily="monospace">r</text>
          <text x={OX + 6} y={OY - RR - 16} fontSize="11" fill="#ffffffaa" fontFamily="monospace">normal</text>
          {target != null && (
            <text x={OX + RR * Math.sin(rad(target)) - 12} y={OY - RR * Math.cos(rad(target)) + 6} fontSize="26" opacity={hit ? 1 : 0.6}>⭐</text>
          )}
          <g transform={`translate(${px} ${py}) rotate(${90 - a})`} onPointerDown={() => setDrag(true)} className="cursor-grab">
            <rect x="-44" y="-11" width="44" height="22" rx="4" fill="#FFB40A" stroke="#1B1B1B" strokeWidth="2" />
            <rect x="-10" y="-8" width="6" height="16" fill="#fff" />
          </g>
        </svg>
      </Stage>
    </WidgetShell>
  );
}

/* ------------------------------- surface ------------------------------- */

const SURF_Y = 170;
const DIR = [0.5, 0.866];

function Surface({ block }) {
  const { title = 'Smooth or rough?', hint } = block;
  const [rough, setRough] = useState(0);
  const rays = Array.from({ length: 9 }, (_, i) => {
    const x0 = 30 + i * 30;
    const hx = x0 + ((SURF_Y - 30) * DIR[0]) / DIR[1];
    const delta = rad(rough * 38 * Math.sin(i * 2.7 + 1));
    const n = [Math.sin(delta), -Math.cos(delta)];
    const dot = DIR[0] * n[0] + DIR[1] * n[1];
    const r = [DIR[0] - 2 * dot * n[0], DIR[1] - 2 * dot * n[1]];
    return { x0, hx, delta, r };
  });
  const angles = rays.map((q) => deg(Math.atan2(q.r[0], -q.r[1])));
  const spread = Math.max(...angles) - Math.min(...angles);

  let verdict = 'Regular reflection: parallel rays stay parallel, so you see a clear image.';
  if (rough > 0.25) verdict = 'Diffused reflection: the rays scatter every way, so there is no image.';

  const side = (
    <Side>
      <Readout label="Spread of reflected rays" value={`${Math.round(spread)}°`} sub={verdict} />
      <Slider label="Roughness" value={rough} min={0} max={1} step={0.05} display={rough === 0 ? 'mirror smooth' : rough > 0.7 ? 'very rough' : 'rough'} onChange={setRough} />
      <div className="flex flex-wrap gap-2">
        <Chip on={rough === 0} onClick={() => setRough(0)}>Mirror</Chip>
        <Chip on={rough === 1} onClick={() => setRough(1)}>Paper</Chip>
      </div>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} side={side}>
      <Stage tag="bumps exaggerated">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Parallel light rays hitting a smooth or rough surface">
          <rect x="0" y={SURF_Y} width={W} height={H - SURF_Y} fill="#ffffff12" />
          {rays.map((q, i) => (
            <g key={i}>
              <line x1={q.x0} y1="30" x2={q.hx} y2={SURF_Y} stroke="#FFB40A" strokeWidth="2.5" />
              <line x1={q.hx} y1={SURF_Y} x2={q.hx + 80 * q.r[0]} y2={SURF_Y + 80 * q.r[1]} stroke="#7CCBFF" strokeWidth="2.5" />
              <line
                x1={q.hx - 9 * Math.cos(q.delta)} y1={SURF_Y - 9 * Math.sin(q.delta)}
                x2={q.hx + 9 * Math.cos(q.delta)} y2={SURF_Y + 9 * Math.sin(q.delta)}
                stroke="#fff" strokeWidth="3" strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      </Stage>
    </WidgetShell>
  );
}

/* ------------------------------- mirrors ------------------------------- */

const MIRROR_ANGLES = [120, 90, 60, 45, 30];

function Mirrors({ block }) {
  const { title = 'Mirrors facing mirrors', hint } = block;
  const [th, setTh] = useState(90);
  const N = 360 / th;
  const mx = 150;
  const my = 125;
  const images = Array.from({ length: N - 1 }, (_, k) => {
    const ang = rad((k + 1) * th);
    return { x: mx + 80 * Math.cos(ang), y: my - 80 * Math.sin(ang) };
  });

  const side = (
    <Side>
      <Readout label="Images you see" value={`${N - 1}`} sub={`360° ÷ ${th}° − 1 = ${N - 1}`} />
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-wide text-ink/60">Angle between the mirrors</p>
        <div className="flex flex-wrap gap-2">
          {MIRROR_ANGLES.map((x) => <Chip key={x} on={th === x} onClick={() => setTh(x)}>{x}°</Chip>)}
        </div>
      </div>
      <p className="text-xs font-semibold text-ink/55">Smaller angle, more images. Parallel mirrors never stop: endless images.</p>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} side={side}>
      <Stage tag="coin at the middle of the mirrors">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Two mirrors at an angle making several images of a coin">
          {[th / 2, -th / 2].map((a) => (
            <line key={a} x1={mx} y1={my} x2={mx + 140 * Math.cos(rad(a))} y2={my - 140 * Math.sin(rad(a))} stroke="#7CCBFF" strokeWidth="6" strokeLinecap="round" />
          ))}
          {images.map((p, i) => <circle key={`${th}-${i}`} cx={p.x} cy={p.y} r="11" fill="#FFB40A" opacity="0.7" stroke="#fff" strokeWidth="1.5" />)}
          <circle cx={mx + 80} cy={my} r="13" fill="#E63C22" stroke="#fff" strokeWidth="2" />
          <text x={mx + 80} y={my + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#fff">coin</text>
        </svg>
      </Stage>
    </WidgetShell>
  );
}

/* -------------------------------- prism -------------------------------- */

const COLOURS = [
  { n: 1.5, c: '#E63C22' }, { n: 1.505, c: '#FF8A1F' }, { n: 1.51, c: '#FFD60A' }, { n: 1.515, c: '#27C27A' },
  { n: 1.52, c: '#0097F8' }, { n: 1.525, c: '#4B3DDB' }, { n: 1.53, c: '#9A3DDB' },
];
const PL = [130, 200];
const PT = [210, 61.4];
const PRT = [290, 200];
const NL = [-0.866, -0.5];
const NRT = [0.866, -0.5];

function refract(d, N, n1, n2) {
  const eta = n1 / n2;
  const cosI = -(d[0] * N[0] + d[1] * N[1]);
  const k = 1 - eta * eta * (1 - cosI * cosI);
  if (k < 0) return null;
  const c = eta * cosI - Math.sqrt(k);
  return [eta * d[0] + c * N[0], eta * d[1] + c * N[1]];
}

function hitLine(p, d, a, b) {
  const e = [b[0] - a[0], b[1] - a[1]];
  const den = d[0] * e[1] - d[1] * e[0];
  if (Math.abs(den) < 1e-9) return null;
  const s = ((a[0] - p[0]) * e[1] - (a[1] - p[1]) * e[0]) / den;
  return s > 0 ? [p[0] + s * d[0], p[1] + s * d[1]] : null;
}

function Prism({ block }) {
  const { title = 'White light, many colours', hint } = block;
  const [inc, setInc] = useState(50);
  const P1 = [(PL[0] + PT[0]) / 2, (PL[1] + PT[1]) / 2];
  const ang = rad(30 - inc);
  const d = [Math.cos(ang), Math.sin(ang)];

  const rays = COLOURS.map((col) => {
    const d2 = refract(d, NL, 1, col.n);
    if (!d2) return null;
    const P2 = hitLine(P1, d2, PT, PRT);
    if (!P2) return null;
    const d3 = refract(d2, [-NRT[0], -NRT[1]], col.n, 1);
    if (!d3) return null;
    return { col: col.c, P2, d3 };
  });
  const ok = rays.filter(Boolean);
  const first = ok[0];
  const last = ok[ok.length - 1];
  const spread = ok.length > 1 ? Math.abs(deg(Math.atan2(first.d3[1], first.d3[0])) - deg(Math.atan2(last.d3[1], last.d3[0]))) : 0;

  const side = (
    <Side>
      <Readout label="Colour spread" value={ok.length ? `${spread.toFixed(1)}°` : 'none'} sub={ok.length ? 'red bends least, violet bends most' : 'Total internal reflection: the light cannot leave this face.'} />
      <Slider label="Angle the beam hits the prism" value={inc} min={30} max={70} step={1} unit="°" onChange={setInc} />
      <p className="text-xs font-semibold text-ink/55">The real spread is smaller. It is exaggerated here so you can see it.</p>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} side={side}>
      <Stage tag="colour spread exaggerated">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="White light splitting into colours through a glass prism">
          <polygon points={`${PL[0]},${PL[1]} ${PT[0]},${PT[1]} ${PRT[0]},${PRT[1]}`} fill="#cfe9ff" opacity="0.25" stroke="#cfe9ff" strokeWidth="2.5" />
          <line x1={P1[0] - 150 * d[0]} y1={P1[1] - 150 * d[1]} x2={P1[0]} y2={P1[1]} stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          {ok.map((r) => (
            <g key={r.col}>
              <line x1={P1[0]} y1={P1[1]} x2={r.P2[0]} y2={r.P2[1]} stroke={r.col} strokeWidth="2" opacity="0.8" />
              <line x1={r.P2[0]} y1={r.P2[1]} x2={r.P2[0] + 200 * r.d3[0]} y2={r.P2[1] + 200 * r.d3[1]} stroke={r.col} strokeWidth="3.5" strokeLinecap="round" />
            </g>
          ))}
        </svg>
      </Stage>
    </WidgetShell>
  );
}

const MODES = { see: See, laws: Laws, surface: Surface, mirrors: Mirrors, prism: Prism };

export default function RayBench({ block }) {
  const Mode = MODES[block?.mode ?? 'laws'];
  if (!Mode) {
    return (
      <WidgetShell title={block?.title ?? 'Ray bench'}>
        <p className="p-6 text-center font-semibold text-ink/60">This ray-bench mode is not built yet.</p>
      </WidgetShell>
    );
  }
  return (
    <PredictGate predict={block.predict}>
      <Mode block={block || {}} />
    </PredictGate>
  );
}
