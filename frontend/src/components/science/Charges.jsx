import { useState } from 'react';
import WidgetShell from '../robotics/shared/WidgetShell';
import { clamp } from './simHooks';
import { Chip, Stage, Side, Readout, Slider } from './ui';

const SIGNS = [{ v: -1, label: '− charged' }, { v: 0, label: 'Neutral' }, { v: 1, label: '+ charged' }];
const PIV = [170, 250];

/** force-arena, mode `charges`: like charges repel, unlike attract. */
export default function Charges({ block }) {
  const { title = 'Repel or attract?', hint } = block || {};
  const [qa, setQa] = useState(-1);
  const [qb, setQb] = useState(-1);
  const [strength, setStrength] = useState(2);

  const f = qa * qb; // + like charges (repel), - unlike (attract)
  const swing = f === 0 ? 0 : (f > 0 ? 1 : -1) * clamp(strength * 8, 0, 40);
  const angles = [swing, -swing]; // CSS rotate: + swings the bottom to the left
  let verdict = 'No repel or attract here: a neutral object has no net charge for the rule to act on.';
  if (f > 0) verdict = 'Like charges repel: they swing apart.';
  if (f < 0) verdict = 'Unlike charges attract: they swing together.';

  const side = (
    <Side>
      <Readout label="Result" value={f > 0 ? 'Repel' : f < 0 ? 'Attract' : 'Nothing'} sub={verdict} />
      {[['Balloon A', qa, setQa], ['Balloon B', qb, setQb]].map(([name, q, set]) => (
        <div key={name}>
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-ink/60">{name}</p>
          <div className="flex flex-wrap gap-2">
            {SIGNS.map((s) => <Chip key={s.v} on={q === s.v} onClick={() => set(s.v)}>{s.label}</Chip>)}
          </div>
        </div>
      ))}
      <Slider label="Amount of charge" value={strength} min={1} max={5} onChange={setStrength} />
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} side={side}>
      <Stage tag="swing size not to scale">
        <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Two charged balloons on strings">
          <line x1="130" y1="16" x2="290" y2="16" stroke="#C9A66B" strokeWidth="5" strokeLinecap="round" />
          {PIV.map((px, i) => {
            const q = i === 0 ? qa : qb;
            return (
              <g key={px} style={{ transform: `rotate(${angles[i]}deg)`, transformOrigin: `${px}px 16px`, transition: 'transform 0.6s ease' }}>
                <line x1={px} y1="16" x2={px} y2="120" stroke="#ffffffaa" strokeWidth="2" />
                <ellipse cx={px} cy="146" rx="26" ry="30" fill={q === 0 ? '#9AA7A0' : q > 0 ? '#E63C22' : '#0097F8'} stroke="#1B1B1B" strokeWidth="2" />
                <text x={px} y="154" textAnchor="middle" fontSize="26" fontWeight="bold" fill="#1B1B1B">{q === 0 ? '0' : q > 0 ? '+' : '−'}</text>
              </g>
            );
          })}
        </svg>
      </Stage>
    </WidgetShell>
  );
}
