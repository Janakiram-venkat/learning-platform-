import { useState } from 'react';
import WidgetShell from '../robotics/shared/WidgetShell';
import PredictGate from './shared/PredictGate';
import { useSimClock, useTone, clamp } from './simHooks';
import { Btn, Slider, Stage, Side, Readout, SimControls } from './ui';

/**
 * `wave-scope` engine. Modes:
 *   source      a plucked ruler: shorter overhang vibrates faster and sounds higher
 *   properties  amplitude = loudness, frequency = pitch, with a real tone and hearing ranges
 */

const TAU = Math.PI * 2;

function SoundButton({ on, setOn }) {
  return <Btn on={on} onClick={() => setOn(!on)}>{on ? '🔊 Sound on' : '🔇 Hear it'}</Btn>;
}

/* ------------------------------ source ------------------------------ */

const env = (s) => Math.exp(-s / 1.4);

function Source({ block }) {
  const { title = 'Every sound is a vibration', hint } = block || {};
  const clock = useSimClock();
  const [len, setLen] = useState(15);
  const f = Math.round(200 * (15 / len) ** 2);
  const s = clock.t;
  const fVis = clamp(f / 50, 2, 12);
  const [on, setOn] = useTone(f, env(s));

  const lpx = len * 9;
  const disp = 24 * env(s) * Math.sin(TAU * fVis * s);
  const hist = [];
  for (let i = 0; i <= 120; i += 1) {
    const tt = (i / 120) * 3;
    if (tt > s) break;
    hist.push(`${(tt / 3) * 420},${40 - 24 * env(tt) * Math.sin(TAU * fVis * tt) * 0.75}`);
  }

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <Btn onClick={clock.replay}>▶ Pluck</Btn>
      <Btn on={clock.slow} onClick={() => clock.setSlow(!clock.slow)}>0.25× slow</Btn>
      <SoundButton on={on} setOn={setOn} />
    </div>
  );

  const side = (
    <Side>
      <Readout label="Vibrations per second" value={`${f} Hz`} sub={len < 15 ? 'short overhang: fast vibration, higher sound' : len > 15 ? 'long overhang: slow vibration, lower sound' : 'medium overhang'} />
      <Slider label="Ruler overhang" value={len} min={6} max={24} step={1} unit="cm" onChange={setLen} />
      <p className="text-xs font-semibold text-ink/55">Press Pluck again after you change the length.</p>
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={controls} side={side}>
      <Stage inRef={clock.ref} tag="vibration slowed down to see it">
        <svg viewBox="0 0 420 150" className="w-full" role="img" aria-label="A ruler vibrating over the edge of a table">
          <rect x="30" y="112" width="120" height="30" fill="#6b5a4a" stroke="#1B1B1B" strokeWidth="2" />
          <path d={`M50 110 L150 110 Q ${150 + lpx * 0.5} 110 ${150 + lpx} ${110 + disp}`} fill="none" stroke="#FFB40A" strokeWidth="7" strokeLinecap="round" />
          <rect x="60" y="98" width="50" height="10" rx="3" fill="#ffffff55" />
        </svg>
        <svg viewBox="0 0 420 80" className="mt-1 w-full rounded-lg bg-black/30" role="img" aria-label="Tip of the ruler moving up and down over time">
          <line x1="0" y1="40" x2="420" y2="40" stroke="#ffffff25" strokeWidth="1" />
          <polyline points={hist.join(' ')} fill="none" stroke="#7CCBFF" strokeWidth="2.5" />
          <text x="6" y="12" fontSize="10" fill="#ffffffaa" fontFamily="monospace">tip of the ruler over time</text>
        </svg>
      </Stage>
    </WidgetShell>
  );
}

/* ---------------------------- properties ---------------------------- */

const RANGES = [
  { label: 'Human', lo: 20, hi: 20000, color: '#FFB40A' },
  { label: 'Dog', lo: 67, hi: 45000, color: '#0097F8' },
  { label: 'Bat', lo: 1000, hi: 100000, color: '#E63C22' },
];
const PRESETS = [
  { label: 'Lion roar', f: 90, amp: 90 },
  { label: 'Drum', f: 150, amp: 80 },
  { label: 'Whistle', f: 3000, amp: 60 },
  { label: 'Mosquito', f: 1500, amp: 15 },
];
const sliderOf = (f) => Math.round((100 * Math.log10(f / 20)) / 3);
const xOf = (f) => 20 + ((Math.log10(f) - 1) / 4) * 380;

function pitchWord(f) {
  if (f < 200) return 'low';
  if (f < 1000) return 'middle';
  if (f < 5000) return 'high';
  return 'very high';
}

function Properties({ block }) {
  const { title = 'Loudness and pitch', hint } = block || {};
  const clock = useSimClock();
  const [s, setS] = useState(40);
  const [amp, setAmp] = useState(60);
  const f = Math.round(20 * 10 ** ((3 * s) / 100));
  const [on, setOn] = useTone(f, amp / 100);
  const cycles = 1 + (9 * s) / 100;
  const dB = Math.round(30 + 0.6 * amp);

  const pts = [];
  for (let i = 0; i <= 120; i += 1) {
    pts.push(`${(i / 120) * 420},${75 - (amp / 100) * 60 * Math.sin((TAU * cycles * i) / 120 - clock.t * 4)}`);
  }

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <SimControls clock={clock} />
      <SoundButton on={on} setOn={setOn} />
    </div>
  );

  const side = (
    <Side>
      <Readout label="Pitch" value={`${f.toLocaleString('en-IN')} Hz`} sub={`${pitchWord(f)} · one wave every ${(1000 / f).toFixed(f > 1000 ? 2 : 1)} ms`} />
      <Readout label="Loudness" value={`about ${dB} dB`} sub="bigger wave = louder sound" />
      <Slider label="Frequency (pitch)" value={s} min={0} max={100} step={1} display={`${f} Hz`} onChange={setS} />
      <Slider label="Amplitude (loudness)" value={amp} min={10} max={100} step={5} unit="%" onChange={setAmp} />
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label} type="button"
            onClick={() => { setS(sliderOf(p.f)); setAmp(p.amp); }}
            className="rounded-full border-2 border-ink/30 bg-white px-3 py-1 text-xs font-bold text-ink/70 hover:border-ink hover:text-ink"
          >
            {p.label}
          </button>
        ))}
      </div>
      {f > 10000 && <p className="text-xs font-bold text-ink/60">Above 10,000 Hz the speaker stays quiet to protect your ears.</p>}
    </Side>
  );

  return (
    <WidgetShell title={title} hint={hint} controls={controls} side={side}>
      <Stage inRef={clock.ref} tag="wave shape schematic">
        <svg viewBox="0 0 420 150" className="w-full" role="img" aria-label="A sound wave">
          <line x1="0" y1="75" x2="420" y2="75" stroke="#ffffff25" strokeWidth="1" />
          <polyline points={pts.join(' ')} fill="none" stroke="#FFB40A" strokeWidth="3" />
        </svg>
        <svg viewBox="0 0 420 100" className="mt-1 w-full rounded-lg bg-black/30" role="img" aria-label="Hearing ranges of humans, dogs and bats">
          {RANGES.map((r, i) => (
            <g key={r.label}>
              <rect x={xOf(r.lo)} y={14 + i * 22} width={xOf(r.hi) - xOf(r.lo)} height="12" rx="4" fill={r.color} opacity="0.85" />
              <text x={xOf(r.lo) + 4} y={24 + i * 22} fontSize="9" fill="#1B1B1B" fontFamily="monospace" fontWeight="bold">{r.label}</text>
            </g>
          ))}
          <line x1={xOf(f)} y1="6" x2={xOf(f)} y2="86" stroke="#fff" strokeWidth="2" />
          <text x="20" y="97" fontSize="9" fill="#ffffff90" fontFamily="monospace">10 Hz</text>
          <text x="350" y="97" fontSize="9" fill="#ffffff90" fontFamily="monospace">100 kHz</text>
        </svg>
      </Stage>
    </WidgetShell>
  );
}

const MODES = { source: Source, properties: Properties };

export default function WaveScope({ block }) {
  const Mode = MODES[block?.mode ?? 'properties'];
  if (!Mode) {
    return (
      <WidgetShell title={block?.title ?? 'Wave scope'}>
        <p className="p-6 text-center font-semibold text-ink/60">This wave-scope mode is not built yet.</p>
      </WidgetShell>
    );
  }
  return (
    <PredictGate predict={block.predict}>
      <Mode block={block} />
    </PredictGate>
  );
}
