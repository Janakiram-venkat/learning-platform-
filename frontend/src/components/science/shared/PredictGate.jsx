import { useState } from 'react';

/**
 * Predict-then-watch gate shared by every science widget.
 *
 * Shows a one-tap prediction first. The widget (children) only mounts after
 * the student commits, so the animation never spoils the answer. No `predict`
 * config means no gate: children render straight away.
 */
export default function PredictGate({ predict, children }) {
  const [picked, setPicked] = useState(null);
  const [open, setOpen] = useState(!predict);

  if (open) return children;

  const answered = picked !== null;
  const correct = answered && picked === predict.answer;

  return (
    <div className="my-8 rounded-lg border border-line bg-white p-5">
      <p className="font-mono-lab text-[11px] uppercase tracking-[0.18em] text-ink-muted">Predict first</p>
      <h3 className="mt-1 font-lab text-lg font-bold text-ink">{predict.question}</h3>

      <div className="mt-4 flex flex-wrap gap-3">
        {predict.options.map((label, i) => (
          <button
            key={label}
            type="button"
            disabled={answered}
            onClick={() => setPicked(i)}
            className={
              answered && i === predict.answer
                ? 'rounded-md border border-line bg-pcb px-5 py-2.5 font-lab font-bold text-white'
                : answered && i === picked
                  ? 'rounded-md border border-line bg-wire px-5 py-2.5 font-lab font-bold text-white'
                  : 'rounded-md bg-pcb px-5 py-2.5 font-semibold text-white transition-transform active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:opacity-60 hover:bg-primary-hover active:bg-primary-pressed'
            }
          >
            {label}
          </button>
        ))}
      </div>

      {answered && (
        <div className="mt-4 rounded-md border border-line bg-surface-subtle p-4">
          <p className="font-lab font-bold text-ink">
            {correct ? 'Nice call.' : 'Not quite. That is the interesting part.'}
          </p>
          <p className="mt-1 text-sm font-medium text-ink-muted">{predict.explain}</p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-3 rounded-md border border-line bg-white px-4 py-2 font-lab text-sm font-bold text-ink"
          >
            Show me it happen
          </button>
        </div>
      )}
    </div>
  );
}
