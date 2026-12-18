import { useRef, useState } from 'react';
import { Home, Layers, Eye, Grid3x3, Box } from 'lucide-react';
import Stage3D from './shared/Stage3D';
import WidgetShell from './shared/WidgetShell';
import RobotBench from './bench/RobotBench';
import { ARIA_PARTS, SYSTEMS, SYSTEM_ORDER, PART_BY_ID } from './bench/ariaParts';

/**
 * The Bench — Module 2's main surface, and the one screen the rest of the
 * course keeps coming back to.
 *
 * Which controls appear is decided by the lesson JSON (`controls`), so the
 * same component is the gentle first look, the systems lesson and the
 * exploded view without three near-identical copies existing.
 */

const VIEWS = [
  { id: 'solid', label: 'Solid', Icon: Box },
  { id: 'xray', label: 'X-ray', Icon: Eye },
  { id: 'wire', label: 'Wire', Icon: Grid3x3 },
];

export default function RobotBenchWidget({ block }) {
  const controls = block?.controls || [];
  const showSystems = controls.includes('systems');
  const showExplode = controls.includes('explode');
  const showViews = controls.includes('views');

  const explodeRef = useRef(0);
  const [viewMode, setViewMode] = useState('solid');
  const [highlightSystem, setHighlightSystem] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [isolatedId, setIsolatedId] = useState(null);
  const [seen, setSeen] = useState(() => new Set());
  const [resetToken, setResetToken] = useState(0);

  const selected = selectedId ? PART_BY_ID[selectedId] : null;
  const hovered = hoveredId ? PART_BY_ID[hoveredId] : null;

  const handleSelect = (id) => {
    setSelectedId(id);
    setIsolatedId(null);
    if (id) setSeen((prev) => new Set(prev).add(id));
  };

  // Both of these are reading material about whatever is on the bench, so on a
  // wide pane they belong beside her rather than under her — see WidgetShell.
  const rail = (
    <>
      {showSystems && (
        <div className="flex flex-wrap gap-2 border-b border-line p-3">
          {SYSTEM_ORDER.map((key) => {
            const sys = SYSTEMS[key];
            const on = highlightSystem === key;
            return (
              <button
                key={key}
                onClick={() => setHighlightSystem(on ? null : key)}
                className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-semibold transition-all active:scale-95 ${
                  on ? 'border-line text-ink' : 'border-line bg-white text-ink-muted hover:border-line'
                }`}
                style={on ? { background: sys.color } : undefined}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-line"
                  style={{ background: sys.color }}
                />
                {sys.label}
              </button>
            );
          })}
          {highlightSystem && (
            <span className="flex items-center text-sm font-medium text-ink-muted">
              {SYSTEMS[highlightSystem].blurb}
            </span>
          )}
        </div>
      )}

      {/* The card for the selected part */}
      <div className="p-4">
        {selected ? (
          <div className="animate-slide-up">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h3 className="font-lab text-xl font-bold text-ink">{selected.label}</h3>
              <span
                className="inline-flex items-center gap-1 rounded-sm border border-line px-2 py-0.5 text-[11px] font-semibold text-ink"
                style={{ background: SYSTEMS[selected.system].color }}
              >
                {SYSTEMS[selected.system].emoji} {SYSTEMS[selected.system].label}
              </span>
            </div>
            <p className="mb-2 font-medium text-ink-muted">{selected.blurb}</p>
            <p className="text-sm font-normal text-ink-muted">{selected.detail}</p>
            <button
              onClick={() => setIsolatedId(isolatedId === selected.id ? null : selected.id)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-line hover:text-ink"
            >
              <Eye className="h-3.5 w-3.5" />
              {isolatedId === selected.id ? 'Show everything again' : 'Show only this part'}
            </button>
          </div>
        ) : (
          <p className="py-2 text-center text-sm font-medium text-ink-faint">
            Click any part of the robot to find out what it does.
          </p>
        )}
      </div>
    </>
  );

  return (
    <WidgetShell
      title={block?.title || '🤖 The Bench'}
      hint={`Clicked ${seen.size} of ${ARIA_PARTS.length} parts. ${block?.hint || 'Drag to spin her round. Every part is clickable.'}`}
      controls={
        <div className="flex items-center gap-2">
          {showViews && (
            <div className="flex overflow-hidden rounded-md border border-line">
              {VIEWS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setViewMode(id)}
                  title={label}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === id ? 'bg-ink text-white' : 'bg-white text-ink-muted hover:bg-primary-tint'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => { setResetToken((t) => t + 1); setIsolatedId(null); }}
            title="Put the camera back"
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-line"
          >
            <Home className="h-4 w-4" />
          </button>
        </div>
      }
      side={rail}
      footer={showExplode && (
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <label className="flex flex-1 items-center gap-3 text-sm font-semibold text-ink-muted">
            <Layers className="h-4 w-4 shrink-0" /> Take her apart
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              defaultValue="0"
              onChange={(e) => { explodeRef.current = parseFloat(e.target.value); }}
              className="h-2 flex-1 cursor-pointer accent-pcb"
              aria-label="Exploded view amount"
            />
          </label>
        </div>
      )}
    >
      <div className="relative">
        <Stage3D
          camera={{ position: [0.72, 0.5, 0.82], fov: 42 }}
          height="h-[340px] sm:h-[420px] @min-[68rem]:h-[min(64vh,680px)]"
          fallback="ARIA has fourteen parts in six systems: power, brain, movement, senses, signals and frame."
        >
          <RobotBench
            explodeRef={explodeRef}
            viewMode={viewMode}
            highlightSystem={highlightSystem}
            isolatedId={isolatedId}
            hoveredId={hoveredId}
            selectedId={selectedId}
            resetToken={resetToken}
            onSelect={handleSelect}
            onHover={setHoveredId}
          />
        </Stage3D>

        {/* Name of whatever is under the cursor */}
        {hovered && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-sm border border-line bg-white/95 px-2 py-1 font-mono-lab text-xs font-semibold text-ink">
            {hovered.label}
          </span>
        )}
      </div>
    </WidgetShell>
  );
}
