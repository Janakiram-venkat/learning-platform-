import { useState } from 'react';
import WidgetShell from '../robotics/shared/WidgetShell';
import { useFrame, useSimClock } from './simHooks';
import { Btn, Stage, Side, Readout } from './ui';
import { Arrow } from './svg';

const START = { x: 80, v: 0, flat: false, flash: 0, dir: 1, effect: 'Push the ball to start' };
const EFFECTS = ['Started moving', 'Stopped moving', 'Speeded up', 'Slowed down', 'Changed direction', 'Changed shape'];

function step(b, dt) {
  const drag = Math.min(Math.abs(b.v), 25 * dt);
  let v = b.v - Math.sign(b.v) * drag;
  let x = b.x + v * dt;
  if (x < 30) { x = 30; v = Math.abs(v) * 0.5; }
  if (x > 390) { x = 390; v = -Math.abs(v) * 0.5; }
  return { ...b, x, v, flash: Math.max(0, b.flash - dt) };
}

function push(b, dir) {
  const nv = b.v + 150 * dir;
  let effect = 'Speeded up';
  if (b.v === 0) effect = 'Started moving';
  else if (Math.sign(nv) !== Math.sign(b.v)) effect = nv === 0 ? 'Stopped moving' : 'Changed direction';
  else if (Math.abs(nv) < Math.abs(b.v)) effect = 'Slowed down';
  return { ...b, v: nv, flash: 0.7, dir, effect };
}

/** force-arena, mode `effects`: push the ball and see which effect the force had. */
export default function Effects({ block }) {
  const { title = 'What a force can do', hint } = block || {};
  const clock = useSimClock({ drive: false });
  const [ball, setBall] = useState(START);
  useFrame((dt) => setBall((b) => step(b, dt * (clock.slow ? 0.25 : 1))), clock.active);

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <Btn on={clock.slow} onClick={() => clock.setSlow(!clock.slow)}>0.25× slow</Btn>
      <Btn onClick={() => setBall(START)}>↺ Reset</Btn>
    </div>
  );

  const side = (
    <Side>
      <Readout
        label="Effect of the force"
        value={ball.effect}
        sub={`speed ${Math.round(Math.abs(ball.v))} · ${ball.v === 0 ? 'still' : ball.v > 0 ? 'moving right' : 'moving left'}`}
      />
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => setBall((b) => push(b, 1))}>Push →</Btn>
        <Btn onClick={() => setBall((b) => push(b, -1))}>← Push</Btn>
        <Btn onClick={() => setBall((b) => ({ ...b, v: 0, flash: 0.7, effect: b.v === 0 ? b.effect : 'Stopped moving' }))}>Catch it</Btn>
        <Btn onClick={() => setBall((b) => ({ ...b, flat: true, flash: 0.7, effect: 'Changed shape' }))}>Squeeze it</Btn>
      </div>
      <ul className="space-y-1.5">
        {EFFECTS.map((n) => (
          <li
            key={n}
            className={`rounded-lg border-2 px-3 py-1.5 text-sm font-bold ${ball.effect === n ? 'border-ink bg-signal text-ink' : 'border-ink/15 text-ink/50'}`}
          >
            {n}
          </li>
        ))}
      </ul>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={controls} side={side}>
      <Stage inRef={clock.ref}>
        <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="A ball being pushed">
          <line x1="0" y1="150" x2="420" y2="150" stroke="#ffffff30" strokeWidth="2" />
          <ellipse
            cx={ball.x} cy={ball.flat ? 140 : 130} rx={ball.flat ? 26 : 20} ry={ball.flat ? 10 : 20}
            fill="#E63C22" stroke="#1B1B1B" strokeWidth="2"
          />
          {ball.flash > 0 && <Arrow x={ball.dir > 0 ? ball.x - 70 : ball.x + 70} y={130} len={ball.dir * 55} />}
        </svg>
      </Stage>
    </WidgetShell>
  );
}
