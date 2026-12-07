import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User, Ticket, LayoutDashboard, ShieldCheck, Menu, X, Search } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSearch } from '../../context/SearchContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { search, setSearch } = useSearch();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    if (location.pathname !== '/' && location.pathname !== '/theatres') {
      navigate('/');
    }
  };

  const navClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition ${
      isActive
        ? 'bg-[#5815FD] text-white'
        : 'text-zinc-600 hover:text-[#5815FD] hover:bg-zinc-100'
    }`;

  return (
    <header className="bg-white sticky top-0 z-50 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left-most: Brand Name Only + Separator + Navigation Links */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/"
            className="text-xl font-black tracking-tight text-zinc-950 hover:text-[#5815FD] transition shrink-0"
          >
            <svg
                viewBox="0 0 74.5 37"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-auto block"
            >
              <g transform="translate(-0.549 5.201) scale(0.0915)">
                <path d="M129.483 88.4697L115.576 134.695L66.663 135.226L58.398 153.99L150.113 175.998L142.389 284.577H23.613L15.893 231.625L94.956 244.661L102.06 208.67L12.461 193.312L6 158.053L36.653 88.4443L129.483 88.4697Z" />
                <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M168.5 88.4443H292L302 148.5L295.5 196.5L216 203.5L219.5 233.367L288 227.688L300 284.577H164L160 174L168.5 88.4443ZM215 132.5L213.5 169.5L257.5 164L255 130.5L215 132.5Z"
                />
                <path d="M320 6H378.5L374 284.577H323.5L320 6Z" />
                <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M402.5 88.4443H526L536 148.5L529.5 196.5L450 203.5L453.5 233.367L522 227.688L534 284.577H398L394 174L402.5 88.4443ZM449 132.5L447.5 169.5L491.5 164L489 130.5L449 132.5Z"
                />
                <path d="M643.674 135.226L595.19 143.377L611.292 233.367L676.826 227.688L688.474 284.577H554L558.202 88.4443H659.171L643.674 135.226Z" />
                <path d="M755.549 88.4434H781.062L788.967 135.226H755.542L755.525 235.044L797.977 219.838L811.455 284.576H707.987L702.202 135.226H664.551L678.659 88.4443L700.39 88.4434L697.197 6H755.563L755.549 88.4434Z" />
              </g>
            </svg>

          </Link>


          <div className="hidden md:block h-6 w-px bg-zinc-200 mx-1 shrink-0" />

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navClass}>Movies</NavLink>
            <NavLink to="/theatres" className={navClass}>Theatres</NavLink>
            {user && (
              <NavLink to="/my-bookings" className={navClass}>
                <span className="inline-flex items-center gap-1.5">
                  <Ticket className="h-3.5 w-3.5" /> Bookings
                </span>
              </NavLink>
            )}
            {user?.role === 'MANAGER' && (
              <NavLink to="/manager" className={navClass}>
                <span className="inline-flex items-center gap-1.5">
                  <LayoutDashboard className="h-3.5 w-3.5" /> Manager
                </span>
              </NavLink>
            )}
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={navClass}>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" /> Admin
                </span>
              </NavLink>
            )}
          </nav>
        </div>

        {/* Middle-Right: Search Bar + Auth Actions */}
        <div className="flex items-center gap-3 flex-1 justify-end">
          <div className="relative hidden md:block w-full max-w-xs lg:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search movies, genres, theatres..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-xs sm:text-sm outline-none focus:bg-white focus:border-[#5815FD] focus:ring-2 focus:ring-[#5815FD]/15 transition"
            />
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 text-sm font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200/80 px-3.5 py-1.5 rounded-full transition"
                >
                  <User className="h-3.5 w-3.5 text-[#5815FD]" />
                  <span className="max-w-[110px] truncate">{user.fullName || user.email}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-rose-600 px-3 py-1.5 rounded-full hover:bg-rose-50 transition"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden xl:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-zinc-700 hover:text-[#5815FD] px-3 py-1.5 transition">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold bg-[#5815FD] hover:bg-[#4910D6] text-white px-4 py-2 rounded-full transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-zinc-700 hover:bg-zinc-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search movies, genres, theatres..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-sm outline-none focus:border-[#5815FD]"
            />
          </div>
          <div className="space-y-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-800 hover:bg-zinc-100">Movies</Link>
            <Link to="/theatres" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-800 hover:bg-zinc-100">Theatres</Link>
            {user && (
              <Link to="/my-bookings" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-800 hover:bg-zinc-100">My Bookings</Link>
            )}
            {user?.role === 'MANAGER' && (
              <Link to="/manager" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-800 hover:bg-zinc-100">Manager Dashboard</Link>
            )}
            {user?.role === 'ADMIN' && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-800 hover:bg-zinc-100">Admin Dashboard</Link>
            )}
          </div>
          <div className="pt-2 border-t border-zinc-100 flex items-center gap-2">
            {user ? (
              <>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-lg bg-zinc-100 text-sm font-medium">{user.fullName || 'Profile'}</Link>
                <button onClick={handleLogout} className="px-4 py-2 rounded-lg bg-rose-50 text-rose-600 text-sm font-medium">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-lg border border-zinc-200 text-sm font-medium">Sign In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-lg bg-[#5815FD] text-white text-sm font-medium">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
