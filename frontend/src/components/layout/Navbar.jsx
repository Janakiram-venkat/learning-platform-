import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookOpen, ShieldCheck, Trophy, Gamepad2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SignInModal from '../auth/SignInModal';
import ProfileMenu from '../profile/ProfileMenu';
import SettingsModal from '../profile/SettingsModal';
import XPBadge from '../profile/XPBadge';
import logo from '../../assets/pocketlab.png';

// A nav link on the violet bar: white at 80% until it is the current page,
// then full white with the amber marker underneath.
function NavItem({ to, label, Icon, children }) {
  return (
    <NavLink
      to={to}
      aria-label={label}
      className={({ isActive }) =>
        `flex h-full items-center gap-1.5 border-b-[3px] px-3 pt-[3px] text-[15px] font-medium text-white transition-colors hover:bg-white/12 ${
          isActive ? 'border-accent' : 'border-transparent opacity-80 hover:opacity-100'
        }`
      }
    >
      <Icon className="h-4 w-4" strokeWidth={1.5} /> <span className="hidden sm:inline">{children}</span>
    </NavLink>
  );
}

export default function Navbar() {
  const { user } = useAuth();
  const [signInOpen, setSignInOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 flex h-[64px] items-center bg-pcb px-4 text-white shadow-sm sm:px-6">
      {/* The brand gradient appears here and nowhere else in the app shell. */}
      <span aria-hidden className="brand-strip pointer-events-none absolute inset-x-0 top-0" />
      <Link to="/" className="mr-3 flex shrink-0 items-center rounded-md bg-white px-2.5 py-1.5 sm:mr-6">
        <img
          src={logo}
          alt="Pocket Lab"
          className="h-7 w-auto sm:h-8"
        />
      </Link>
      <div className="flex h-full">
        <NavItem to="/courses" label="Courses" Icon={BookOpen}>Courses</NavItem>
        {/* Public, like the landing page: contest entrants who have not taken
            the course still need the manual. */}
        <NavItem to="/manual" label="Game manual" Icon={Gamepad2}>Manual</NavItem>
        {user && <NavItem to="/contests" label="Contests" Icon={Trophy}>Contests</NavItem>}
        {user?.is_admin && <NavItem to="/admin" label="Admin" Icon={ShieldCheck}>Admin</NavItem>}
      </div>

      <div className="relative ml-auto flex items-center gap-3">
        {user && !user.is_admin && <XPBadge />}
        {user ? (
          <>
            <button
              onClick={() => setProfileOpen((o) => !o)}
              className="group flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-white/12"
            >
              <span className="hidden text-[15px] font-medium text-white sm:block">{user.name}</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-semibold text-pcb">
                {user.name?.[0]?.toUpperCase() || '?'}
              </span>
            </button>
            <ProfileMenu
              open={profileOpen}
              onClose={() => setProfileOpen(false)}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </>
        ) : (
          <button
            onClick={() => setSignInOpen(true)}
            className="h-10 rounded-md bg-white px-5 text-[15px] font-semibold text-pcb transition-colors hover:bg-primary-tint active:bg-primary-tint-pressed"
          >
            Sign in
          </button>
        )}
      </div>

      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
      {settingsOpen && <SettingsModal open onClose={() => setSettingsOpen(false)} />}
    </nav>
  );
}
