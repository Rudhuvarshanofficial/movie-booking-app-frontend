import { useEffect, useState } from 'react';
import { ShieldCheck, Users, Film, Ticket, Building2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { adminService } from '../../services/adminService';
import { theatreService } from '../../services/theatreService';
import { movieService } from '../../services/movieService';
import TheatreLogo from '../../components/theatre/TheatreLogo';
import MoviePoster from '../../components/movie/MoviePoster';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState([]);
  const [movies, setMovies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('overview');

  const loadData = () => {
    adminService.getStats().then(setStats).catch(() => {});
    adminService.getAllUsers().then(setUsers).catch(() => {});
    theatreService.getAllTheatres().then(setTheatres).catch(() => {});
    adminService.getAllScreens().then(setScreens).catch(() => {});
    movieService.getAllMovies().then(setMovies).catch(() => {});
    adminService.getAllBookings().then(setBookings).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminService.updateUserRole(userId, newRole);
      toast.success('User role updated');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDeleteTheatre = async (theatre) => {
    if (
      !window.confirm(
        `Delete theatre "${theatre.theatreName}"? All of its screens, seats, shows, and related bookings will also be deleted.`
      )
    ) {
      return;
    }
    try {
      await adminService.deleteTheatre(theatre.theatreId);
      toast.success(`Theatre "${theatre.theatreName}" deleted`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete theatre');
    }
  };

  const handleDeleteScreen = async (screen) => {
    if (
      !window.confirm(
        `Delete screen "${screen.screenName}" (${screen.theatreName})? All of its seats, shows, and related bookings will also be deleted.`
      )
    ) {
      return;
    }
    try {
      await adminService.deleteScreen(screen.screenId);
      toast.success(`Screen "${screen.screenName}" deleted`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete screen');
    }
  };

  const handleDeleteMovie = async (movie) => {
    if (
      !window.confirm(
        `Delete movie "${movie.movieName}"? All scheduled shows and related bookings for this movie will also be deleted.`
      )
    ) {
      return;
    }
    try {
      await adminService.deleteMovie(movie.movieId);
      toast.success(`Movie "${movie.movieName}" deleted`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete movie');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheck className="h-7 w-7 text-[#5815FD]" />
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Administrator Dashboard</h1>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-zinc-200 pb-3">
        {['overview', 'users', 'theatres', 'screens', 'movies', 'bookings'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition ${
              tab === t ? 'bg-[#5815FD] text-white' : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users },
            { label: 'Theatre Managers', value: stats.totalManagers, icon: Building2 },
            { label: 'Total Theatres', value: stats.totalTheatres, icon: Building2 },
            { label: 'Total Movies', value: stats.totalMovies, icon: Film },
            { label: 'Total Screens', value: stats.totalScreens, icon: Film },
            { label: 'Total Shows', value: stats.totalShows, icon: Film },
            { label: 'Total Bookings', value: stats.totalBookings, icon: Ticket },
            { label: 'Confirmed Revenue', value: `₹${stats.totalRevenue || 0}`, icon: Ticket },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-2xl border border-zinc-200 p-5">
              <p className="text-xs text-zinc-500 font-medium">{item.label}</p>
              <p className="text-2xl font-extrabold text-zinc-900 mt-1">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {users.map((u) => (
                <tr key={u.userId}>
                  <td className="px-4 py-3">{u.userId}</td>
                  <td className="px-4 py-3 font-medium">{u.fullName || '-'}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 font-semibold text-[#5815FD]">{u.role}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.userId, e.target.value)}
                      className="border border-zinc-200 rounded-lg px-2.5 py-1 text-xs focus:border-[#5815FD] outline-none"
                    >
                      <option value="CUSTOMER">CUSTOMER</option>
                      <option value="MANAGER">MANAGER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'theatres' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Theatre</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {theatres.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-400">No theatres found.</td>
                </tr>
              ) : (
                theatres.map((t) => (
                  <tr key={t.theatreId}>
                    <td className="px-4 py-3">#{t.theatreId}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <TheatreLogo logoUrl={t.logoUrl} name={t.theatreName} size="sm" />
                        <span className="font-semibold text-zinc-900">{t.theatreName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{t.location}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteTheatre(t)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'screens' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Screen Name</th>
                <th className="px-4 py-3">Theatre</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {screens.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">No screens found.</td>
                </tr>
              ) : (
                screens.map((s) => (
                  <tr key={s.screenId}>
                    <td className="px-4 py-3">#{s.screenId}</td>
                    <td className="px-4 py-3 font-semibold text-zinc-900">{s.screenName}</td>
                    <td className="px-4 py-3">{s.theatreName}</td>
                    <td className="px-4 py-3 text-zinc-500">{s.theatreLocation || '-'}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteScreen(s)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'movies' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Movie</th>
                <th className="px-4 py-3">Genre / Language</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Shows</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {movies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">No movies found.</td>
                </tr>
              ) : (
                movies.map((m) => (
                  <tr key={m.movieId}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 shrink-0">
                          <MoviePoster posterUrl={m.posterUrl} title={m.movieName} />
                        </div>
                        <span className="font-semibold text-zinc-900">{m.movieName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {[m.genre, m.language].filter(Boolean).join(' · ') || '-'}
                    </td>
                    <td className="px-4 py-3">{m.duration} mins</td>
                    <td className="px-4 py-3">{(m.shows || []).length}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteMovie(m)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Movie</th>
                <th className="px-4 py-3">Theatre</th>
                <th className="px-4 py-3">Show</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {bookings.map((b) => (
                <tr key={b.bookingId}>
                  <td className="px-4 py-3">#{b.bookingId}</td>
                  <td className="px-4 py-3 font-medium">{b.movieName}</td>
                  <td className="px-4 py-3">{b.theatreName} ({b.screenName})</td>
                  <td className="px-4 py-3">{b.showDate} {b.startTime?.slice(0, 5)}</td>
                  <td className="px-4 py-3">{b.seatLabels?.join(', ') || b.seatIds?.join(', ')}</td>
                  <td className="px-4 py-3 font-semibold">₹{b.totalAmount}</td>
                  <td className="px-4 py-3">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
