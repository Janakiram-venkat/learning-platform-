/** Small building blocks shared by the science widgets. */

export function Slider({ label, value, min, max, step = 1, unit = '', onChange }) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-xs font-bold uppercase tracking-wide text-ink/60">
        <span>{label}</span>
        <span className="font-mono-lab text-pcb">{`${value}${unit ? ` ${unit}` : ''}`}</span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-grab accent-pcb active:cursor-grabbing"
      />
    </label>
  );
}

export function Chip({ on, onClick, children }) {
  return (
    <button
      type="button" onClick={onClick}
      className={
        on
          ? 'rounded-lg border-2 border-ink bg-signal px-3 py-1.5 font-lab text-sm font-extrabold text-ink'
          : 'rounded-lg border-2 border-ink/30 bg-white px-3 py-1.5 font-lab text-sm font-bold text-ink/70 hover:border-ink'
      }
    >
      {children}
    </button>
  );
}

/** Small button for the title bar. */
export function Btn({ on, onClick, children }) {
  return (
    <button
      type="button" aria-pressed={on} onClick={onClick}
      className={
        on
          ? 'rounded-lg border-2 border-ink bg-ink px-3 py-1 font-lab text-xs font-extrabold text-white'
          : 'rounded-lg border-2 border-ink bg-white px-3 py-1 font-lab text-xs font-extrabold text-ink'
      }
    >
      {children}
    </button>
  );
}

export function SimControls({ clock, replayLabel = '↺ Replay' }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Btn onClick={() => clock.setPlaying(!clock.playing)}>{clock.playing ? '⏸ Pause' : '▶ Play'}</Btn>
      <Btn onClick={clock.replay}>{replayLabel}</Btn>
      <Btn on={clock.slow} onClick={() => clock.setSlow(!clock.slow)}>0.25× slow</Btn>
    </div>
  );
}

export function Readout({ label, value, sub }) {
  return (
    <div className="rounded-xl border-2 border-ink bg-well p-3 text-center">
      <p className="font-mono-lab text-[11px] uppercase tracking-[0.18em] text-white/50">{label}</p>
      <p className="font-lab text-2xl font-extrabold text-signal">{value}</p>
      {sub && <p className="mt-1 font-mono-lab text-xs text-white/60">{sub}</p>}
    </div>
  );
}

/** Dark stage the animation is drawn on. `inRef` is the useSimClock ref. */
export function Stage({ tag, inRef, children }) {
  return (
    <div ref={inRef} className="relative bg-well p-3">
      {tag && (
        <span className="absolute right-4 top-4 z-10 rounded bg-white/10 px-2 py-0.5 font-mono-lab text-[10px] text-white/50">
          {tag}
        </span>
      )}
      {children}
    </div>
  );
}

export function Side({ children }) {
  return <div className="space-y-4 p-4">{children}</div>;
}
