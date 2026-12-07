import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, ArrowUpRight } from 'lucide-react';
import { theatreService } from '../../services/theatreService';
import TheatreLogo from '../../components/theatre/TheatreLogo';

export default function TheatresPage() {
  const [theatres, setTheatres] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    theatreService
      .getAllTheatres()
      .then((data) => setTheatres(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = theatres.filter(
    (t) =>
      t.theatreName?.toLowerCase().includes(search.toLowerCase()) ||
      t.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">Theatres</h1>
          <p className="text-sm text-zinc-500 mt-1">Select a cinema to view running movies and showtimes</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by theatre name or city..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm outline-none focus:border-[#5815FD] focus:ring-2 focus:ring-[#5815FD]/15 transition"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 bg-zinc-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center text-sm text-zinc-500">
          No theatres found matching your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <Link
              key={t.theatreId}
              to={`/theatre/${t.theatreId}`}
              state={{ theatre: t }}
              className="group bg-white rounded-2xl border border-zinc-200 p-5 hover:border-[#5815FD] transition flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <TheatreLogo logoUrl={t.logoUrl} name={t.theatreName} size="md" />
                <div className="min-w-0">
                  <h2 className="font-bold text-base text-zinc-900 group-hover:text-[#5815FD] transition truncate">
                    {t.theatreName}
                  </h2>
                  <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1 truncate">
                    <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" /> {t.location}
                  </p>
                </div>
              </div>
              <span className="w-9 h-9 rounded-full bg-zinc-100 group-hover:bg-[#5815FD] group-hover:text-white flex items-center justify-center transition shrink-0">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
