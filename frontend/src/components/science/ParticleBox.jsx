import { useState } from 'react';
import WidgetShell from '../robotics/shared/WidgetShell';
import PredictGate from './shared/PredictGate';
import { useSimClock, clamp } from './simHooks';
import { Chip, Slider, Stage, Side, Readout, SimControls } from './ui';

/**
 * `particle-box` engine. Modes:
 *   fluids      jets of water at different depths, and gas particles in a box
 *   atmosphere  air thinning out as you climb, and what the air above you weighs
 *   flow        streamlines past four shapes, and the drag each one makes
 *   longitudinal sound as a wave of squeezes, the bell jar, and a speed race
 *   rubbing     charges moving from hair to a balloon
 *   storm       a thundercloud charging up, a flash, and the thunder delay
 * Everything is a pure function of time `t`, so there is no stored physics state.
 */

/* ------------------------------ fluids ------------------------------ */

const G = 9.8;
const PX = 450; // pixels per metre in the bottle scene
const BASE = 235;
const WALL = 130;
const HOLES = [{ name: 'Top hole', h: 0.3 }, { name: 'Middle hole', h: 0.18 }, { name: 'Bottom hole', h: 0.06 }];

function jet(h, depth) {
  const v = Math.sqrt(2 * G * depth);
  const tf = Math.sqrt((2 * h) / G);
  const pts = [];
  for (let i = 0; i <= 18; i += 1) {
    const t = (i / 18) * tf;
    pts.push(`${(WALL + v * t * PX).toFixed(1)},${(BASE - h * PX + 0.5 * G * t * t * PX).toFixed(1)}`);
  }
  return { v, range: v * tf, pts: pts.join(' ') };
}

function LiquidScene({ level }) {
  const top = BASE - level * PX;
  return (
    <svg viewBox="0 0 420 260" className="w-full" role="img" aria-label="Water jets from holes at three depths">
      <line x1="0" y1={BASE} x2="420" y2={BASE} stroke="#ffffff40" strokeWidth="2" />
      <rect x="40" y={top} width="90" height={BASE - top} fill="#0097F8" opacity="0.55" />
      <path d={`M40 ${BASE - 0.4 * PX} V${BASE} H130 V${BASE - 0.4 * PX}`} fill="none" stroke="#ffffffcc" strokeWidth="3" />
      {HOLES.map((o) => {
        const depth = level - o.h;
        if (depth <= 0) return <circle key={o.name} cx={WALL} cy={BASE - o.h * PX} r="3" fill="#ffffff80" />;
        const j = jet(o.h, depth);
        return (
          <g key={o.name}>
            <polyline points={j.pts} fill="none" stroke="#7CCBFF" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="7 4">
              <animate attributeName="stroke-dashoffset" from="0" to="-22" dur="0.6s" repeatCount="indefinite" />
            </polyline>
            <circle cx={WALL} cy={BASE - o.h * PX} r="3.5" fill="#fff" />
          </g>
        );
      })}
    </svg>
  );
}

const fold = (p, L) => {
  const m = ((p % (2 * L)) + 2 * L) % (2 * L);
  return m <= L ? m : 2 * L - m;
};
const PARTS = Array.from({ length: 80 }, (_, i) => ({
  x: ((i * 53) % 97) / 97,
  y: ((i * 31) % 89) / 89,
  vx: (i % 2 ? 1 : -1) * (40 + ((i * 17) % 60)),
  vy: (i % 3 === 0 ? -1 : 1) * (30 + ((i * 23) % 70)),
}));

function GasScene({ n, wbox, t }) {
  const H = 160;
  return (
    <svg viewBox="0 0 420 220" className="w-full" role="img" aria-label="Gas particles bouncing in a box">
      <rect x="40" y="30" width={wbox} height={H} fill="#ffffff08" stroke="#ffffffcc" strokeWidth="3" />
      <rect x={40 + wbox} y="30" width="10" height={H} fill="#FFB40A" stroke="#1B1B1B" strokeWidth="2" />
      {PARTS.slice(0, n).map((p, i) => (
        <circle
          key={i}
          cx={40 + 4 + fold(p.x * (wbox - 8) + p.vx * t, wbox - 8)}
          cy={30 + 4 + fold(p.y * (H - 8) + p.vy * t, H - 8)}
          r="3.5" fill="#E63C22"
        />
      ))}
      <text x="40" y="212" fontSize="11" fill="#ffffffaa" fontFamily="monospace">
        gas hits every wall, not only the bottom
      </text>
    </svg>
  );
}

function Fluids({ block }) {
  const { title = 'Pressure in liquids and gases', hint } = block || {};
  const clock = useSimClock();
  const [tab, setTab] = useState('liquid');
  const [level, setLevel] = useState(0.4);
  const [n, setN] = useState(40);
  const [wbox, setWbox] = useState(280);

  const rows = HOLES.map((o) => ({ ...o, depth: level - o.h, v: level > o.h ? jet(o.h, level - o.h).v : 0 }));
  const relP = Math.round(((n / (wbox * 160)) * 1e5) / 4);

  const side = (
    <Side>
      <div className="flex gap-2">
        <Chip on={tab === 'liquid'} onClick={() => setTab('liquid')}>Liquid</Chip>
        <Chip on={tab === 'gas'} onClick={() => setTab('gas')}>Gas</Chip>
      </div>
      {tab === 'liquid' ? (
        <>
          <Readout label="Fastest jet" value={`${Math.max(...rows.map((r) => r.v)).toFixed(1)} m/s`} sub="deeper hole = more pressure = faster jet" />
          <ul className="space-y-1.5">
            {rows.map((r) => (
              <li key={r.name} className="rounded-lg border-2 border-ink/15 px-3 py-1.5 text-sm font-bold text-ink">
                {r.name}: {r.v > 0 ? `${r.v.toFixed(1)} m/s` : 'above the water'}
                <span className="ml-1 font-mono-lab text-[10px] text-ink/45">{r.depth > 0 ? `depth ${(r.depth * 100).toFixed(0)} cm` : ''}</span>
              </li>
            ))}
          </ul>
          <Slider label="Water level" value={level} min={0.1} max={0.4} step={0.01} display={`${Math.round(level * 100)} cm`} onChange={setLevel} />
        </>
      ) : (
        <>
          <Readout label="Gas pressure" value={`${relP} units`} sub="more particles or less room = more pressure" />
          <Slider label="Particles" value={n} min={10} max={80} step={5} onChange={setN} />
          <Slider label="Box width" value={wbox} min={90} max={300} step={10} display={`${wbox} px`} onChange={setWbox} />
        </>
      )}
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={tab === 'gas' ? <SimControls clock={clock} /> : null} side={side}>
      <Stage inRef={clock.ref} tag={tab === 'liquid' ? 'bottle not to scale' : 'particles not to scale'}>
        {tab === 'liquid' ? <LiquidScene level={level} /> : <GasScene n={n} wbox={wbox} t={clock.t} />}
      </Stage>
    </WidgetShell>
  );
}

/* ---------------------------- atmosphere ---------------------------- */

const SCALE_H = 8.434; // km, how fast air thins out
const pressureKpa = (km) => 101.3 * Math.exp(-km / SCALE_H);
const DOTS = Array.from({ length: 110 }, (_, i) => {
  const u = (i + 0.5) / 110;
  return { x: 20 + ((i * 83) % 220), z: -SCALE_H * Math.log(1 - u * 0.72), ph: i * 1.7 };
});
const PLACES = [
  { label: 'Sea level', km: 0 },
  { label: 'Shimla', km: 2.2 },
  { label: 'Everest', km: 8.8 },
];

function Atmosphere({ block }) {
  const { title = 'The weight of air', hint } = block || {};
  const clock = useSimClock();
  const [km, setKm] = useState(0);
  const p = pressureKpa(km);
  const sheetN = p * 1000 * 0.0225; // a 15 cm x 15 cm sheet
  const t = clock.t;

  const side = (
    <Side>
      <Readout label="Air pressure here" value={`${p.toFixed(0)} kPa`} sub={`${Math.round((p / 101.3) * 100)}% of sea level`} />
      <div className="rounded-xl border-2 border-ink/20 bg-paper px-3 py-2 text-center">
        <p className="ref-tag text-ink/45">On a 15 cm × 15 cm sheet</p>
        <p className="font-lab text-lg font-extrabold text-ink">{Math.round(sheetN).toLocaleString('en-IN')} N</p>
        <p className="font-mono-lab text-[10px] text-ink/50">about the weight of {Math.round(sheetN / G)} kg</p>
      </div>
      <Slider label="Height above sea level" value={km} min={0} max={8.8} step={0.1} display={`${km.toFixed(1)} km`} onChange={setKm} />
      <div className="flex flex-wrap gap-2">
        {PLACES.map((pl) => <Chip key={pl.label} on={km === pl.km} onClick={() => setKm(pl.km)}>{pl.label}</Chip>)}
      </div>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={<SimControls clock={clock} />} side={side}>
      <Stage inRef={clock.ref} tag="air thins out as you climb">
        <svg viewBox="0 0 420 250" className="w-full" role="img" aria-label="Air getting thinner with height">
          <line x1="0" y1="240" x2="420" y2="240" stroke="#ffffff40" strokeWidth="2" />
          {DOTS.map((d, i) => {
            const y = 240 - d.z * 22 + Math.sin(t * 2 + d.ph) * 2;
            return y > 8 ? <circle key={i} cx={d.x + Math.cos(t * 1.7 + d.ph) * 3} cy={y} r="2.6" fill="#7CCBFF" opacity="0.8" /> : null;
          })}
          <polygon points="250,240 330,45 410,240" fill="#6b5a4a" stroke="#1B1B1B" strokeWidth="2" />
          <text x={250 + (km / 8.85) * 80 - 8} y={240 - km * 22 - 4} fontSize="20">🧗</text>
          <text x="22" y="20" fontSize="10" fill="#ffffffaa" fontFamily="monospace">each dot is a bit of air</text>
        </svg>
      </Stage>
    </WidgetShell>
  );
}

/* -------------------------------- flow -------------------------------- */

const SHAPES = [
  { id: 'plate', label: 'Flat plate', cd: 1.28, hh: 40, hw: 4 },
  { id: 'cube', label: 'Cube', cd: 1.05, hh: 23, hw: 23 },
  { id: 'ball', label: 'Ball', cd: 0.47, hh: 26, hw: 26 },
  { id: 'fish', label: 'Streamlined', cd: 0.05, hh: 16, hw: 50 },
];
const CX = 170;
const CY = 100;
const LANES = Array.from({ length: 15 }, (_, i) => 28 + i * 10);

function ShapeBody({ id }) {
  const style = { fill: '#B5472F', stroke: '#1B1B1B', strokeWidth: 2 };
  if (id === 'plate') return <rect x={CX - 4} y={CY - 40} width="8" height="80" {...style} />;
  if (id === 'cube') return <rect x={CX - 23} y={CY - 23} width="46" height="46" {...style} />;
  if (id === 'ball') return <circle cx={CX} cy={CY} r="26" {...style} />;
  return <path d={`M${CX - 50} ${CY} C ${CX - 30} ${CY - 22}, ${CX + 20} ${CY - 18}, ${CX + 50} ${CY} C ${CX + 20} ${CY + 18}, ${CX - 30} ${CY + 22}, ${CX - 50} ${CY} Z`} {...style} />;
}

function Flow({ block }) {
  const { title = 'Drag in air and water', hint } = block || {};
  const clock = useSimClock();
  const [sid, setSid] = useState('plate');
  const [speed, setSpeed] = useState(60);
  const s = SHAPES.find((x) => x.id === sid);
  const t = clock.t;

  const dots = [];
  LANES.forEach((y0, i) => {
    for (let k = 0; k < 2; k += 1) {
      const x = (((i * 37 + k * 210) + speed * t) % 420 + 420) % 420;
      const dy = y0 - CY;
      const sgn = dy >= 0 ? 1 : -1;
      const reach = s.hw + 45;
      const bump = (s.hh + 6) * Math.max(0, 1 - ((x - CX) / reach) ** 2);
      let y = CY + sgn * Math.max(Math.abs(dy), bump);
      const behind = x - CX - s.hw;
      if (behind > 0) y += s.cd * 7 * Math.exp(-behind / 70) * Math.sin(x * 0.15 + t * 8 + i);
      dots.push(<circle key={`${i}-${k}`} cx={x} cy={y} r="2.4" fill="#7CCBFF" opacity="0.85" />);
    }
  });

  const side = (
    <Side>
      <Readout label="Drag" value={`${s.cd.toFixed(2)}`} sub="drag coefficient: smaller = slips through easier" />
      <div className="flex flex-wrap gap-2">
        {SHAPES.map((x) => <Chip key={x.id} on={sid === x.id} onClick={() => setSid(x.id)}>{x.label}</Chip>)}
      </div>
      <Slider label="Wind speed" value={speed} min={20} max={120} step={10} onChange={setSpeed} />
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={<SimControls clock={clock} />} side={side}>
      <Stage inRef={clock.ref} tag="drag coefficients are real, flow is schematic">
        <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Air flowing past a shape">
          {dots}
          <ShapeBody id={sid} />
          <g>
            <line x1={CX + s.hw + 8} y1={CY} x2={CX + s.hw + 8 + clamp(s.cd * 60, 6, 80)} y2={CY} stroke="#E63C22" strokeWidth="4" strokeLinecap="round" />
            <text x={CX + s.hw + 12} y={CY - 8} fontSize="10" fill="#ffffffcc" fontFamily="monospace">drag</text>
          </g>
        </svg>
      </Stage>
    </WidgetShell>
  );
}

/* ---------------------------- longitudinal ---------------------------- */

// Visual speeds are schematic; the race tab uses the real speeds of sound.
const MEDIA = [
  { id: 'air', label: 'Air', sp: 12, v: 40, real: 343 },
  { id: 'water', label: 'Water', sp: 8, v: 120, real: 1480 },
  { id: 'steel', label: 'Steel', sp: 6, v: 300, real: 5960 },
];
const ROWS = [50, 78, 106, 134, 162];
const COLS = Array.from({ length: 30 }, (_, c) => c);
const LAMBDA = 90;
const JAR_DOTS = Array.from({ length: 60 }, (_, i) => ({
  x: ((i * 97) % 180) / 180,
  y: ((i * 53) % 140) / 140,
  ph: i * 1.3,
}));

function WaveScene({ medium, t }) {
  const A = medium.sp * 0.35;
  const f = medium.v / LAMBDA;
  const shift = (x) => A * Math.sin(2 * Math.PI * (x / LAMBDA - f * t));
  const hx = 20 + 9 * medium.sp;
  return (
    <svg viewBox="0 0 420 210" className="w-full" role="img" aria-label="Sound as a wave of squeezed and spread-out particles">
      <rect x={2 + shift(0)} y="36" width="10" height="140" rx="3" fill="#FFB40A" stroke="#1B1B1B" strokeWidth="2" />
      {ROWS.map((y, r) =>
        COLS.map((c) => {
          const x0 = 20 + c * medium.sp;
          const hot = r === 2 && c === 9;
          return hot ? null : <circle key={`${r}-${c}`} cx={x0 + shift(c * medium.sp)} cy={y} r="3" fill="#7CCBFF" opacity="0.85" />;
        }),
      )}
      <line x1={hx - A} y1="106" x2={hx + A} y2="106" stroke="#E63C22" strokeWidth="1.5" opacity="0.5" />
      <circle cx={hx} cy="106" r="6" fill="none" stroke="#ffffff80" strokeDasharray="2 2" />
      <circle cx={hx + shift(9 * medium.sp)} cy="106" r="5.5" fill="#E63C22" stroke="#fff" strokeWidth="1.5" />
      <text x="20" y="198" fontSize="11" fill="#ffffffaa" fontFamily="monospace">
        the red particle only wobbles in place. The squeeze is what travels.
      </text>
    </svg>
  );
}

function JarScene({ air, t }) {
  const n = Math.round((60 * air) / 100);
  const bell = Math.sin(t * 50) * 1.5;
  return (
    <svg viewBox="0 0 420 220" className="w-full" role="img" aria-label="A ringing bell inside a jar with the air being pumped out">
      <rect x="110" y="26" width="200" height="164" rx="6" fill="#ffffff08" stroke="#ffffffcc" strokeWidth="3" />
      {JAR_DOTS.slice(0, n).map((d, i) => (
        <circle key={i} cx={118 + d.x * 184 + Math.sin(t * 3 + d.ph) * 3} cy={36 + d.y * 130 + Math.cos(t * 2.4 + d.ph) * 3} r="2.4" fill="#7CCBFF" opacity="0.8" />
      ))}
      <circle cx={210 + bell} cy="160" r="15" fill="#FFB40A" stroke="#1B1B1B" strokeWidth="2" />
      <line x1="210" y1="145" x2="210" y2="132" stroke="#1B1B1B" strokeWidth="3" />
      <line x1="210" y1="190" x2="210" y2="214" stroke="#ffffffaa" strokeWidth="3" />
      <text x="218" y="212" fontSize="10" fill="#ffffffaa" fontFamily="monospace">to the pump</text>
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M${326 + k * 18} 92 q ${10 + k * 4} 28 0 56`} fill="none" stroke="#7CCBFF" strokeWidth="3" strokeLinecap="round" opacity={(air / 100) * (1 - k * 0.25)} />
      ))}
      <text x="326" y="170" fontSize="10" fill="#ffffffaa" fontFamily="monospace">sound outside</text>
    </svg>
  );
}

function RaceScene({ t }) {
  const lap = t % 4;
  return (
    <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Sound racing 1 kilometre through air, water and steel">
      {MEDIA.map((m, i) => {
        const T = 1000 / m.real;
        const y = 50 + i * 50;
        const x = 40 + 340 * Math.min(1, lap / T);
        return (
          <g key={m.id}>
            <text x="40" y={y - 14} fontSize="11" fill="#ffffffcc" fontFamily="monospace">{m.label}: {T.toFixed(2)} s for 1 km</text>
            <line x1="40" y1={y} x2="380" y2={y} stroke="#ffffff30" strokeWidth="4" strokeLinecap="round" />
            <circle cx={x} cy={y} r="8" fill="#FFB40A" stroke="#1B1B1B" strokeWidth="2" />
          </g>
        );
      })}
    </svg>
  );
}

function Longitudinal({ block }) {
  const { title = 'Sound needs a medium', hint } = block || {};
  const clock = useSimClock();
  const [tab, setTab] = useState('jar');
  const [mid, setMid] = useState('air');
  const [air, setAir] = useState(100);
  const medium = MEDIA.find((m) => m.id === mid);
  const loud = air > 66 ? 'loud and clear' : air > 25 ? 'faint' : air > 3 ? 'barely there' : 'silent';

  const side = (
    <Side>
      <div className="flex flex-wrap gap-2">
        <Chip on={tab === 'jar'} onClick={() => setTab('jar')}>Bell jar</Chip>
        <Chip on={tab === 'wave'} onClick={() => setTab('wave')}>Sound wave</Chip>
        <Chip on={tab === 'race'} onClick={() => setTab('race')}>Speed race</Chip>
      </div>
      {tab === 'jar' && (
        <>
          <Readout label="What you hear" value={loud} sub="the bell keeps ringing the whole time" />
          <Slider label="Air in the jar" value={air} min={0} max={100} step={1} unit="%" onChange={setAir} />
        </>
      )}
      {tab === 'wave' && (
        <>
          <Readout label="Sound in" value={medium.label} sub={`real speed about ${medium.real} m/s`} />
          <div className="flex flex-wrap gap-2">
            {MEDIA.map((m) => <Chip key={m.id} on={mid === m.id} onClick={() => setMid(m.id)}>{m.label}</Chip>)}
          </div>
        </>
      )}
      {tab === 'race' && (
        <Readout label="Fastest in" value="Steel" sub="solids beat liquids, liquids beat gases" />
      )}
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={<SimControls clock={clock} />} side={side}>
      <Stage inRef={clock.ref} tag={tab === 'wave' ? 'speeds schematic' : 'not to scale'}>
        {tab === 'jar' && <JarScene air={air} t={clock.t} />}
        {tab === 'wave' && <WaveScene medium={medium} t={clock.t} />}
        {tab === 'race' && <RaceScene t={clock.t} />}
      </Stage>
    </WidgetShell>
  );
}

/* ------------------------------- rubbing ------------------------------- */

const HAIR_PLUS = Array.from({ length: 10 }, (_, i) => ({ x: 36 + (i % 5) * 22, y: 76 + Math.floor(i / 5) * 26 }));
const HAIR_MINUS = Array.from({ length: 10 }, (_, i) => ({ x: 46 + (i % 5) * 22, y: 88 + Math.floor(i / 5) * 26 }));
const BAL_PLUS = Array.from({ length: 10 }, (_, i) => ({ x: 262 + (i % 5) * 18, y: 80 + Math.floor(i / 5) * 26 }));
const BAL_MINUS = Array.from({ length: 18 }, (_, i) => ({ x: 270 + (i % 6) * 16, y: 90 + Math.floor(i / 6) * 20 }));

function Rubbing({ block }) {
  const { title = 'Charging by rubbing', hint } = block || {};
  const [rubs, setRubs] = useState(0);
  const [near, setNear] = useState(false);
  const lifted = near && rubs >= 3;

  const side = (
    <Side>
      <Readout label="Balloon charge" value={rubs === 0 ? 'Neutral' : `−${rubs}`} sub={rubs === 0 ? 'equal + and −' : `hair is now +${rubs}`} />
      <div className="flex flex-wrap gap-2">
        <Chip on={false} onClick={() => setRubs((r) => Math.min(8, r + 1))}>Rub once more</Chip>
        <Chip on={near} onClick={() => setNear(!near)}>Bring near paper</Chip>
        <Chip on={false} onClick={() => { setRubs(0); setNear(false); }}>Reset</Chip>
      </div>
      <p className="text-xs font-semibold text-ink/55">
        {lifted ? 'The charged balloon pulls the paper bits up.' : 'Rub at least 3 times, then bring the balloon near the paper.'}
      </p>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} side={side}>
      <Stage tag="charges not to scale">
        <svg viewBox="0 0 420 230" className="w-full" role="img" aria-label="Electrons moving from hair to a balloon when rubbed">
          <rect x="20" y="52" width="130" height="92" rx="14" fill="#3a2a1a" stroke="#ffffff55" strokeWidth="2" />
          <text x="85" y="44" textAnchor="middle" fontSize="11" fill="#ffffffaa" fontFamily="monospace">hair</text>
          {HAIR_PLUS.map((p, i) => <text key={`hp${i}`} x={p.x} y={p.y} fontSize="16" fill="#FFB40A" fontWeight="bold">+</text>)}
          {HAIR_MINUS.slice(0, 10 - rubs).map((p, i) => <text key={`hm${i}`} x={p.x} y={p.y} fontSize="16" fill="#7CCBFF" fontWeight="bold">−</text>)}
          <circle cx="300" cy="105" r="62" fill="#E63C22" opacity="0.85" stroke="#1B1B1B" strokeWidth="2" />
          <text x="300" y="36" textAnchor="middle" fontSize="11" fill="#ffffffaa" fontFamily="monospace">balloon</text>
          {BAL_PLUS.map((p, i) => <text key={`bp${i}`} x={p.x} y={p.y} fontSize="16" fill="#FFB40A" fontWeight="bold">+</text>)}
          {BAL_MINUS.slice(0, 10 + rubs).map((p, i) => <text key={`bm${i}`} x={p.x} y={p.y} fontSize="16" fill="#fff" fontWeight="bold">−</text>)}
          <g style={{ transform: `translateY(${lifted ? -26 : 0}px)`, transition: 'transform 0.5s ease' }}>
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={262 + i * 14} y="192" width="10" height="6" fill="#fff" />)}
          </g>
        </svg>
      </Stage>
    </WidgetShell>
  );
}

/* -------------------------------- storm -------------------------------- */

const SOUND_KM_S = 0.343;

function boltPath(tx, ty) {
  const pts = [];
  for (let k = 0; k <= 8; k += 1) {
    const f = k / 8;
    const wob = k === 0 || k === 8 ? 0 : (k % 2 ? 10 : -10) * Math.sin(k * 2.1 + 1);
    pts.push(`${(200 + (tx - 200) * f + wob).toFixed(1)},${(88 + (ty - 88) * f).toFixed(1)}`);
  }
  return pts.join(' ');
}

function Storm({ block }) {
  const { title = 'Lightning', hint } = block || {};
  const clock = useSimClock({ duration: 20 });
  const [km, setKm] = useState(1);
  const [rod, setRod] = useState(false);
  const t = clock.t;
  const n = Math.round(clamp(t / 7, 0, 1) * 10);
  const flash = t >= 7 && t < 7.4;
  const thunderAt = 7 + km / SOUND_KM_S;
  const since = Math.max(0, Math.min(t, thunderAt) - 7);
  const boom = t >= thunderAt && t < thunderAt + 1.4;
  const target = rod ? [300, 140] : [290, 164];

  const side = (
    <Side>
      <Readout label="Thunder arrives" value={`${(km / SOUND_KM_S).toFixed(1)} s`} sub="after the flash, because sound is slow and light is fast" />
      <p className="font-mono-lab text-xs text-ink/60">
        Since the flash: {since.toFixed(1)} s · distance ≈ {(since * SOUND_KM_S).toFixed(1)} km
      </p>
      <Slider label="How far away is the storm?" value={km} min={0.5} max={3} step={0.5} unit="km" onChange={setKm} />
      <Chip on={rod} onClick={() => setRod(!rod)}>{rod ? '⚡ Lightning conductor on' : 'Add a lightning conductor'}</Chip>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={<SimControls clock={clock} />} side={side}>
      <Stage inRef={clock.ref} tag="not to scale">
        <svg viewBox="0 0 420 250" className="w-full" role="img" aria-label="A thundercloud charging up and sending lightning to a building">
          <ellipse cx="210" cy="56" rx="130" ry="34" fill="#5a4a6a" />
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} opacity={i < n ? 1 : 0}>
              <text x={120 + i * 20} y={38 + (i % 2) * 8} fontSize="14" fontWeight="bold" fill="#FFB40A">+</text>
              <text x={120 + i * 20} y={74 + (i % 2) * 8} fontSize="14" fontWeight="bold" fill="#7CCBFF">−</text>
              <text x={30 + i * 38} y="242" fontSize="14" fontWeight="bold" fill="#FFB40A">+</text>
            </g>
          ))}
          <line x1="0" y1="226" x2="420" y2="226" stroke="#ffffff40" strokeWidth="2" />
          <rect x="270" y="164" width="60" height="62" fill="#6b5a4a" stroke="#1B1B1B" strokeWidth="2" />
          {rod && (
            <g>
              <line x1="300" y1="164" x2="300" y2="140" stroke="#C9A66B" strokeWidth="4" />
              <line x1="336" y1="140" x2="336" y2="226" stroke="#27C27A" strokeWidth="3" />
              <line x1="300" y1="140" x2="336" y2="140" stroke="#27C27A" strokeWidth="3" />
            </g>
          )}
          {flash && <polyline points={boltPath(target[0], target[1])} fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />}
          {flash && !rod && <circle cx="290" cy="164" r="14" fill="#E63C22" opacity="0.7" />}
          {flash && <rect x="0" y="0" width="420" height="250" fill="#fff" opacity={t < 7.15 ? 0.3 : 0} />}
          {boom && <text x="120" y="150" fontSize="30" fontWeight="bold" fill="#FFB40A">BOOM</text>}
        </svg>
      </Stage>
    </WidgetShell>
  );
}

const MODES = { fluids: Fluids, atmosphere: Atmosphere, flow: Flow, longitudinal: Longitudinal, rubbing: Rubbing, storm: Storm };

export default function ParticleBox({ block }) {
  const Mode = MODES[block?.mode ?? 'fluids'];
  if (!Mode) {
    return (
      <WidgetShell title={block?.title ?? 'Particle box'}>
        <p className="p-6 text-center font-semibold text-ink/60">This particle-box mode is not built yet.</p>
      </WidgetShell>
    );
  }
  return (
    <PredictGate predict={block.predict}>
      <Mode block={block} />
    </PredictGate>
  );
}
