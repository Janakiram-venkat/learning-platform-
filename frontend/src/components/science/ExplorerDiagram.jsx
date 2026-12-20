import { useState } from 'react';
import WidgetShell from '../robotics/shared/WidgetShell';
import PredictGate from './shared/PredictGate';
import { useSimClock } from './simHooks';
import { Btn, Chip, Stage, Side } from './ui';

/**
 * `explorer-diagram` engine: a labelled drawing described entirely in the
 * lesson data. Tap a numbered dot to read about that part. Optional extras:
 *   states    buttons that move or recolour shapes (e.g. loose vs tight cords)
 *   sequence  a guided tour that lights the parts in order
 * Shapes are plain SVG: { t: 'rect' | 'circle' | ..., a: { svg attributes },
 * s: { css style, e.g. transform }, text }.
 */

const TAGS = new Set(['rect', 'circle', 'ellipse', 'path', 'line', 'polygon', 'polyline', 'text']);

function Explorer({ block }) {
  const { title = 'Explore', hint, viewBox = '0 0 420 260', shapes = [], parts = [], states = [], sequence } = block;
  const clock = useSimClock({ autoplay: false });
  const [selected, setSelected] = useState(null);
  const [labels, setLabels] = useState(true);
  const [stateId, setStateId] = useState(states[0]?.id ?? null);

  const order = sequence?.order ?? [];
  const touring = clock.playing && order.length > 0;
  const activeId = touring ? order[Math.floor(clock.t / 1.6) % order.length] : selected;
  const active = parts.find((p) => p.id === activeId);
  const state = states.find((x) => x.id === stateId);

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      {order.length > 0 && (
        <Btn on={touring} onClick={() => (touring ? clock.setPlaying(false) : clock.replay())}>
          {touring ? '⏸ Stop' : `▶ ${sequence.label ?? 'Follow the path'}`}
        </Btn>
      )}
      <Btn on={!labels} onClick={() => setLabels(!labels)}>{labels ? 'Test me (hide labels)' : 'Show labels'}</Btn>
    </div>
  );

  const side = (
    <Side>
      <div className="min-h-[88px] rounded-xl border-2 border-ink bg-well p-3">
        {active ? (
          <>
            <p className="font-lab text-lg font-extrabold text-signal">{labels || touring ? active.name : 'What is this part?'}</p>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-white/80">{active.text}</p>
          </>
        ) : (
          <p className="text-sm font-semibold text-white/70">Tap a numbered dot to find out what that part does.</p>
        )}
      </div>
      {states.length > 0 && (
        <div>
          <div className="flex flex-wrap gap-2">
            {states.map((x) => <Chip key={x.id} on={stateId === x.id} onClick={() => setStateId(x.id)}>{x.label}</Chip>)}
          </div>
          {state?.note && <p className="mt-2 text-sm font-bold text-ink/70">{state.note}</p>}
        </div>
      )}
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={controls} side={side}>
      <Stage inRef={clock.ref} tag="schematic, not to scale">
        <svg viewBox={viewBox} className="w-full" role="img" aria-label={title}>
          {shapes.map((sh, i) => {
            if (!TAGS.has(sh.t)) return null;
            const Tag = sh.t;
            const style = { transition: 'all 0.7s ease', ...sh.s, ...(state?.set?.[sh.id] ?? {}) };
            return <Tag key={sh.id ?? i} {...sh.a} style={style}>{sh.text}</Tag>;
          })}
          {parts.map((p, i) => (
            <g key={p.id} onClick={() => { setSelected(p.id); clock.setPlaying(false); }} className="cursor-pointer">
              <circle cx={p.x} cy={p.y} r={activeId === p.id ? 13 : 10} fill={activeId === p.id ? '#fff' : '#FFB40A'} stroke="#1B1B1B" strokeWidth="2" style={{ transition: 'r 0.2s' }} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1B1B1B">{i + 1}</text>
              {labels && (
                <text x={p.x + (p.left ? -16 : 16)} y={p.y + 4} textAnchor={p.left ? 'end' : 'start'} fontSize="11" fill="#ffffffdd" fontFamily="monospace">{p.name}</text>
              )}
            </g>
          ))}
        </svg>
      </Stage>
    </WidgetShell>
  );
}

export default function ExplorerDiagram({ block }) {
  return (
    <PredictGate predict={block?.predict}>
      <Explorer block={block || {}} />
    </PredictGate>
  );
}
