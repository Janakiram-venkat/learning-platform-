import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getXP, getLevelInfo } from '../../lib/progress';
import { INTERESTS } from '../../constants/interests';
import { Award, LogOut, Mail, CalendarDays, Layers, Zap, Heart, Settings, LayoutDashboard } from 'lucide-react';

export default function ProfileMenu({ open, onClose, onOpenSettings }) {
  const { user, signOut } = useAuth();
  const ref = useRef(null);

  // Close when clicking outside the popup.
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  const badges = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('earnedBadges') || '[]');
    } catch {
      return [];
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- re-read each time the popup opens

  // Modules done = module badges earned (one badge is awarded per finished module).
  const moduleCount = useMemo(
    () => badges.filter((b) => b.type === 'module').length,
    [badges]
  );

  // XP / level — re-read each time the popup opens.
  const { xp, level, intoLevel, perLevel } = useMemo(() => {
    const x = getXP();
    const info = getLevelInfo(x);
    return { xp: x, ...info };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open || !user) return null;

  // Map stored interest keys back to their emoji + label for display.
  const myInterests = (user.interests || [])
    .map((key) => INTERESTS.find((i) => i.key === key))
    .filter(Boolean);

  const joined = user.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    : '—';

  return (
    <div
      ref={ref}
      className="absolute right-0 top-12 z-50 w-80 origin-top-right rounded-lg border border-line bg-white animate-[popIn_0.25s_cubic-bezier(0.34,1.56,0.64,1)]"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-line p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-line bg-pcb font-lab text-lg font-bold text-white">
          {user.name?.[0]?.toUpperCase() || '?'}
        </div>
        <div className="min-w-0">
          <p className="font-lab truncate font-semibold text-ink">{user.name}</p>
          <p className="flex items-center gap-1 truncate text-sm text-ink-muted">
            <Mail className="h-3.5 w-3.5 shrink-0" /> {user.email}
          </p>
          <p className="mt-0.5 flex items-center gap-1 ref-tag text-ink-faint">
            <CalendarDays className="h-3 w-3 shrink-0" /> Joined {joined}
          </p>
        </div>
      </div>

      {/* Level / XP progress */}
      <div className="px-5 pt-4">
        <div className="rounded-md border border-line bg-pcb p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-lab font-bold text-white">
              <Zap className="h-4 w-4 fill-signal text-signal" /> Level {level}
            </span>
            <span className="text-sm font-semibold text-white/85">{xp} XP</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-line bg-ink/40">
            <div
              className="h-full rounded-full bg-pcb transition-all duration-500"
              style={{ width: `${(intoLevel / perLevel) * 100}%` }}
            />
          </div>
          <p className="mt-1.5 ref-tag text-white/70">{perLevel - intoLevel} XP to Level {level + 1}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 px-5 py-4">
        <div className="rounded-md border border-line bg-surface-subtle p-3">
          <Layers className="mb-1 h-5 w-5 text-pcb" />
          <p className="font-lab text-xl font-bold text-ink">{moduleCount}</p>
          <p className="ref-tag text-ink-muted">Modules done</p>
        </div>
        <div className="rounded-md border border-line bg-surface-subtle p-3">
          <Award className="mb-1 h-5 w-5 text-signal" />
          <p className="font-lab text-xl font-bold text-ink">{badges.length}</p>
          <p className="ref-tag text-ink-muted">Badges</p>
        </div>
      </div>

      {/* Interests */}
      {myInterests.length > 0 && (
        <div className="px-5 pb-1">
          <p className="mb-2 flex items-center gap-1 ref-tag text-ink-faint">
            <Heart className="h-3 w-3" /> Interests
          </p>
          <div className="flex flex-wrap gap-1.5">
            {myInterests.map(({ key, label, emoji }) => (
              <span
                key={key}
                className="flex items-center gap-1 rounded-sm border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink"
              >
                <span>{emoji}</span> {label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Badges */}
      <div className="max-h-40 overflow-y-auto px-5 pb-4 pt-3">
        <p className="mb-2 ref-tag text-ink-faint">Recent badges</p>
        {badges.length === 0 ? (
          <p className="rounded-md border border-dashed border-line bg-surface-subtle p-4 text-center text-sm font-medium text-ink-faint">
            Finish a module to earn your first badge! 🏆
          </p>
        ) : (
          <div className="space-y-2">
            {badges.slice(0, 3).map((b) => (
              <div
                key={b.id}
                className="flex items-center gap-3 rounded-md border border-line bg-surface-subtle p-2.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-signal text-ink shadow">
                  <Award className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{b.name}</p>
                  <p className="ref-tag text-ink-faint">{b.type === 'arcade' ? 'Arcade badge' : 'Module badge'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="space-y-2 border-t border-line p-3">
        <Link
          to="/dashboard"
          onClick={onClose}
          className="lab-btn flex w-full items-center justify-center gap-2 rounded-md bg-pcb py-2.5 font-semibold text-white hover:bg-primary-hover active:bg-primary-pressed"
        >
          <LayoutDashboard className="h-4 w-4" /> View full progress
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              onClose();
              onOpenSettings?.();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-line py-2.5 font-semibold text-ink-muted transition-colors hover:bg-primary-tint"
          >
            <Settings className="h-4 w-4" /> Settings
          </button>
          <button
            onClick={() => {
              signOut();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-line py-2.5 font-semibold text-ink-muted transition-colors hover:bg-primary-tint"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
