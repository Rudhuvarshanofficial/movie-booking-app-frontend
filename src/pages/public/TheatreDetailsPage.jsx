import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, ArrowLeft, Film } from 'lucide-react';
import { theatreService } from '../../services/theatreService';
import { showService } from '../../services/showService';
import { movieService } from '../../services/movieService';
import MoviePoster from '../../components/movie/MoviePoster';
import TheatreLogo from '../../components/theatre/TheatreLogo';

export default function TheatreDetailsPage() {
  const { theatreId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [theatre, setTheatre] = useState(state?.theatre || null);
  const [shows, setShows] = useState([]);
  const [moviesMap, setMoviesMap] = useState({});
  const [selectedDate, setSelectedDate] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      theatreService.getTheatreById(theatreId).catch(() => null),
      showService.getAllShows(),
      movieService.getAllMovies(),
    ])
      .then(([theatreData, allShows, allMovies]) => {
        if (theatreData) setTheatre(theatreData);
        const mMap = {};
        (allMovies || []).forEach((m) => {
          mMap[m.movieId] = m;
        });
        setMoviesMap(mMap);

        const theatreShows = (allShows || []).filter(
          (s) =>
            (String(s.theatreId) === String(theatreId) ||
              (theatreData && s.theatreName === theatreData.theatreName)) &&
            s?.showDate &&
            s?.startTime &&
            new Date(`${s.showDate}T${s.startTime}`).getTime() > Date.now()
        );
        setShows(theatreShows);
      })
      .finally(() => setLoading(false));
  }, [theatreId]);

  const dates = ['All', ...new Set(shows.map((s) => s.showDate).filter(Boolean))].sort();
  const filteredShows = shows
    .filter((s) => selectedDate === 'All' || s.showDate === selectedDate)
    .sort((a, b) => `${a.showDate} ${a.startTime}`.localeCompare(`${b.showDate} ${b.startTime}`));

  const showsByMovie = filteredShows.reduce((acc, s) => {
    const key = s.movieId || s.movieName;
    if (!acc[key]) {
      acc[key] = {
        movie: moviesMap[s.movieId] || {
          movieId: s.movieId,
          movieName: s.movieName || 'Movie',
          language: '',
          duration: 0,
        },
        items: [],
      };
    }
    acc[key].items.push(s);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-zinc-500">
        Loading theatre details...
      </div>
    );
  }

  if (!theatre) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-zinc-600 mb-4">Theatre not found.</p>
        <button onClick={() => navigate('/theatres')} className="text-[#5815FD] font-semibold hover:underline">
          Back to Theatres
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-[#5815FD] mb-6 transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Clean White Theatre Header */}
      <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <TheatreLogo logoUrl={theatre.logoUrl} name={theatre.theatreName} size="lg" />
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#5815FD]/10 text-[#5815FD] text-xs font-bold uppercase tracking-wider mb-2">
              Cinema Venue
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
              {theatre.theatreName}
            </h1>
            <p className="text-zinc-500 flex items-center gap-1.5 mt-1.5 text-sm">
              <MapPin className="h-4 w-4 text-[#5815FD]" /> {theatre.location}
            </p>
          </div>
        </div>
        <div className="bg-zinc-50 border border-zinc-200 rounded-2xl px-6 py-4 text-center shrink-0">
          <p className="text-2xl font-extrabold text-[#5815FD]">{Object.keys(showsByMovie).length}</p>
          <p className="text-xs text-zinc-500 font-medium mt-0.5">Movies Playing</p>
        </div>
      </div>

      {/* Date Filter */}
      <div className="mt-8 flex items-center gap-2.5 overflow-x-auto pb-2">
        <Calendar className="h-4 w-4 text-[#5815FD] shrink-0 mr-1" />
        {dates.map((d) => (
          <button
            key={d}
            onClick={() => setSelectedDate(d)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedDate === d
                ? 'bg-[#5815FD] text-white'
                : 'bg-white border border-zinc-200 text-zinc-700 hover:border-[#5815FD] hover:text-[#5815FD]'
            }`}
          >
            {d === 'All' ? 'All Dates' : d}
          </button>
        ))}
      </div>

      {/* Running Movies & Shows */}
      <div className="mt-6 space-y-5">
        <h2 className="text-xl font-extrabold tracking-tight text-zinc-900">Now Playing Here</h2>

        {Object.keys(showsByMovie).length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center">
            <Film className="h-8 w-8 text-zinc-300 mx-auto mb-2" />
            <p className="text-sm text-zinc-500">No shows scheduled at this theatre yet.</p>
          </div>
        ) : (
          Object.entries(showsByMovie).map(([key, group]) => (
            <div
              key={key}
              className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 flex flex-col sm:flex-row gap-6"
            >
              <Link
                to={`/movie/${group.movie.movieId}`}
                state={{ movie: group.movie }}
                className="w-28 shrink-0"
              >
                <MoviePoster
                  posterUrl={group.movie.posterUrl}
                  title={group.movie.movieName}
                  language={group.movie.language}
                  duration={group.movie.duration}
                />
              </Link>

              <div className="flex-1">
                <Link
                  to={`/movie/${group.movie.movieId}`}
                  state={{ movie: group.movie }}
                  className="text-lg font-extrabold text-zinc-900 hover:text-[#5815FD] transition"
                >
                  {group.movie.movieName}
                </Link>
                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 mt-1">
                  {group.movie.genre && <span className="font-medium text-zinc-700">{group.movie.genre}</span>}
                  {group.movie.language && <span>{group.movie.language}</span>}
                  {group.movie.duration > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#5815FD]" /> {group.movie.duration} mins
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  {group.items.map((show) => (
                    <button
                      key={show.showId}
                      onClick={() => navigate(`/book/${show.showId}`, { state: { show } })}
                      className="group px-4 py-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-[#5815FD] hover:border-[#5815FD] hover:text-white transition text-left"
                    >
                      <div className="text-sm font-bold text-zinc-900 group-hover:text-white">
                        {show.startTime?.slice(0, 5)}
                      </div>
                      <div className="text-[11px] text-zinc-500 group-hover:text-white/80 mt-0.5">
                        {show.screenName} &middot; {show.showDate}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
