import { useState } from 'react';
import WidgetShell from '../robotics/shared/WidgetShell';
import { clamp } from './simHooks';
import { Slider, Chip, Stage, Side, Readout } from './ui';
import { Arrow } from './svg';

const DEFAULT_TEAMS = [
  { name: 'Team A', max: 600, start: 300 },
  { name: 'Team B', max: 600, start: 300 },
];

/** force-arena, mode `tug`: forces add in the same direction, subtract in opposite ones. */
export default function Tug({ block }) {
  const { title = 'Tug of war', hint, teams = DEFAULT_TEAMS } = block || {};
  const [a, setA] = useState(teams[0].start);
  const [b, setB] = useState(teams[1].start);
  const [together, setTogether] = useState(false);

  const max = Math.max(teams[0].max, teams[1].max);
  const net = together ? a + b : b - a;
  const scale = together ? 2 * max : max;
  const shift = clamp((net / scale) * 60, -60, 60);
  const len = (f) => (f / max) * 80;
  const people = (f) => Math.max(1, Math.round(f / 150));

  let verdict = 'Balanced: the forces cancel, so nothing moves.';
  if (together) verdict = `Same direction: forces add up to ${net} N.`;
  else if (net > 0) verdict = `${teams[1].name} wins by ${net} N net force.`;
  else if (net < 0) verdict = `${teams[0].name} wins by ${-net} N net force.`;

  const side = (
    <Side>
      <Readout label="Net force" value={`${Math.abs(net)} N`} sub={verdict} />
      <div className="flex flex-wrap gap-2">
        <Chip on={!together} onClick={() => setTogether(false)}>Opposite directions</Chip>
        <Chip on={together} onClick={() => setTogether(true)}>Same direction</Chip>
      </div>
      <Slider label={teams[0].name} value={a} min={0} max={teams[0].max} step={10} unit="N" onChange={setA} />
      <Slider label={teams[1].name} value={b} min={0} max={teams[1].max} step={10} unit="N" onChange={setB} />
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} side={side}>
      <Stage tag="arrow length = force size">
        <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Tug of war forces">
          <line x1="0" y1="172" x2="420" y2="172" stroke="#ffffff30" strokeWidth="2" />
          <g style={{ transform: `translateX(${shift}px)`, transition: 'transform 0.6s ease' }}>
            {!together ? (
              <>
                <line x1="120" y1="130" x2="300" y2="130" stroke="#C9A66B" strokeWidth="5" strokeLinecap="round" />
                <polygon points="204,118 220,118 212,130" fill="#FFB40A" />
                {Array.from({ length: people(a) }, (_, i) => (
                  <text key={`a${i}`} x={96 - i * 24} y="168" fontSize="34">🧍</text>
                ))}
                {Array.from({ length: people(b) }, (_, i) => (
                  <text key={`b${i}`} x={304 + i * 24} y="168" fontSize="34">🧍</text>
                ))}
                <Arrow x={120} y={100} len={-len(a)} />
                <Arrow x={300} y={100} len={len(b)} />
              </>
            ) : (
              <>
                <rect x="190" y="124" width="70" height="38" rx="4" fill="#0097F8" stroke="#1B1B1B" strokeWidth="2" />
                <circle cx="206" cy="166" r="9" fill="#1B1B1B" />
                <circle cx="244" cy="166" r="9" fill="#1B1B1B" />
                <text x="128" y="168" fontSize="34">🧍</text>
                <text x="156" y="168" fontSize="34">🧍</text>
                <Arrow x={186} y={110} len={len(a)} />
                <Arrow x={186} y={90} len={len(b)} />
              </>
            )}
          </g>
          <Arrow x={210} y={34} len={(net / scale) * 90} w={7} color="#FFB40A" />
          <text x="210" y="16" textAnchor="middle" fontSize="11" fill="#ffffffaa" fontFamily="monospace">net force</text>
        </svg>
      </Stage>
    </WidgetShell>
  );
}
