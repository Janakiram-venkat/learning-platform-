import { Sparkles, ArrowRight } from 'lucide-react';


// Shared "Continue" footer button shown once a stage is solved.
export default function ContinueBar({ onClick, xp, last }) {
  return (
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5 animate-slide-up">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-signal/15 px-3 py-1.5 text-sm font-bold text-ink ring-1 ring-line">
        <Sparkles className="h-4 w-4" /> +{xp} XP
      </span>
      <button
        onClick={onClick}
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-pcb px-6 py-3 font-bold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-95"
      >
        {last ? 'Finish Lab' : 'Continue'} <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}
