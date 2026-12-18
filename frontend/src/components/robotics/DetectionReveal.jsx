import { useState } from 'react';
import WidgetShell from './shared/WidgetShell';

/**
 * A canned scene with bounding boxes that fade in, confidence ticking up —
 * scripted against known scene contents, exactly as the module's own
 * deviation note describes. Reused for object detection, face landmarks and
 * gesture recognition via `block.boxes` / `block.sceneEmoji`.
 */
export default function DetectionReveal({ block }) {
  const { title = '🔎 Detection', hint, sceneEmoji = '🏠', boxes = [], note } = block || {};
  const [revealed, setRevealed] = useState(0); // how many boxes are showing

  const detect = () => {
    setRevealed(0);
    boxes.forEach((_, i) => {
      setTimeout(() => setRevealed((n) => Math.max(n, i + 1)), i * 500);
    });
  };
  const reset = () => setRevealed(0);

  return (
    <WidgetShell title={title} hint={hint}>
      <div className="p-4">
        <div className="relative mx-auto aspect-video w-full max-w-md overflow-hidden rounded-md border border-line bg-well">
          <span className="absolute inset-0 flex items-center justify-center text-6xl opacity-70">{sceneEmoji}</span>
          {boxes.map((b, i) => (
            <div
              key={b.label}
              className="absolute rounded border transition-opacity duration-300"
              style={{
                left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`,
                borderColor: '#029FEE', opacity: i < revealed ? 1 : 0,
              }}
            >
              <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-[#029FEE] px-1.5 py-0.5 font-mono-lab text-[10px] font-semibold text-[#140A22]">
                {b.label} {b.confidence}%
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={revealed >= boxes.length ? reset : detect}
          className="lab-btn mt-4 w-full rounded-md bg-pcb px-6 py-2.5 font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed"
        >
          {revealed >= boxes.length && revealed > 0 ? 'Run again' : 'Detect'}
        </button>
        {note && <p className="mt-3 text-center text-sm font-medium text-ink-muted">{note}</p>}
      </div>
    </WidgetShell>
  );
}
