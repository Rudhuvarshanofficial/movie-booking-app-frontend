import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { Clock, MapPin, Calendar, ArrowLeft, ChevronRight, Tag } from 'lucide-react';
import { movieService } from '../../services/movieService';
import { showService } from '../../services/showService';
import MoviePoster from '../../components/movie/MoviePoster';

export default function MovieDetailsPage() {
  const { movieId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(state?.movie || null);
  const [shows, setShows] = useState([]);
  const [selectedDate, setSelectedDate] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([movieService.getAllMovies(), showService.getAllShows()])
      .then(([allMovies, allShows]) => {
        const found = (allMovies || []).find((m) => String(m.movieId) === String(movieId));
        if (found) setMovie(found);

        const fromShowsApi = (allShows || []).filter(
          (s) =>
            String(s.movieId) === String(movieId) ||
            (found && s.movieName && s.movieName === found.movieName)
        );
        const rawShows = fromShowsApi.length > 0 ? fromShowsApi : found?.shows || [];
        const upcoming = rawShows.filter((s) => {
          if (!s?.showDate || !s?.startTime) return false;
          return new Date(`${s.showDate}T${s.startTime}`).getTime() > Date.now();
        });
        setShows(upcoming);
      })
      .finally(() => setLoading(false));
  }, [movieId]);

  const dates = ['All', ...new Set(shows.map((s) => s.showDate).filter(Boolean))].sort();
  const filteredShows = shows
    .filter((s) => selectedDate === 'All' || s.showDate === selectedDate)
    .sort((a, b) => `${a.showDate} ${a.startTime}`.localeCompare(`${b.showDate} ${b.startTime}`));

  const showsByTheatre = filteredShows.reduce((acc, s) => {
    const key = s.theatreId ? `${s.theatreId}::${s.theatreName}` : s.theatreName || 'Theatre';
    if (!acc[key]) {
      acc[key] = {
        theatreId: s.theatreId,
        theatreName: s.theatreName || 'Theatre',
        theatreLocation: s.theatreLocation || '',
        items: [],
      };
    }
    acc[key].items.push(s);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-zinc-500">
        Loading movie &amp; showtimes...
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-zinc-600 mb-4">Movie not found.</p>
        <button onClick={() => navigate('/')} className="text-[#5815FD] font-semibold hover:underline">
          Back to Movies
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

      {/* Clean White Movie Header */}
      <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 flex flex-col sm:flex-row gap-8 items-start">
        <div className="w-40 sm:w-52 shrink-0">
          <MoviePoster
            posterUrl={movie.posterUrl}
            title={movie.movieName}
            language={movie.language}
            duration={movie.duration}
          />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {movie.language && (
              <span className="px-3 py-1 rounded-full bg-[#5815FD]/10 text-[#5815FD] text-xs font-bold uppercase tracking-wide">
                {movie.language}
              </span>
            )}
            {movie.genre && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold">
                <Tag className="h-3 w-3" /> {movie.genre}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-medium">
              <Clock className="h-3.5 w-3.5 text-[#5815FD]" /> {movie.duration} mins
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900">
            {movie.movieName}
          </h1>

          {movie.description && (
            <p className="text-zinc-600 mt-3 text-sm sm:text-base leading-relaxed">
              {movie.description}
            </p>
          )}

          {movie.cast && (
            <p className="text-zinc-600 mt-4 text-sm">
              <span className="text-zinc-900 font-semibold">Cast: </span>
              {movie.cast}
            </p>
          )}
        </div>
      </div>

      {/* Date Selector */}
      <div className="mt-10 flex items-center gap-2.5 overflow-x-auto pb-2">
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

      {/* Theatres & Showtimes */}
      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold tracking-tight text-zinc-900">
            Theatres &amp; Showtimes
          </h2>
          <span className="text-xs text-zinc-500">{filteredShows.length} shows available</span>
        </div>

        {Object.keys(showsByTheatre).length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
            No shows scheduled for this movie on the selected date.
          </div>
        ) : (
          Object.entries(showsByTheatre).map(([key, group]) => (
            <div key={key} className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-zinc-100">
                <div>
                  {group.theatreId ? (
                    <Link
                      to={`/theatre/${group.theatreId}`}
                      className="font-bold text-base text-zinc-900 hover:text-[#5815FD] inline-flex items-center gap-1 transition"
                    >
                      {group.theatreName} <ChevronRight className="h-4 w-4 text-zinc-400" />
                    </Link>
                  ) : (
                    <h3 className="font-bold text-base text-zinc-900">{group.theatreName}</h3>
                  )}
                  {group.theatreLocation && (
                    <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400" /> {group.theatreLocation}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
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
          ))
        )}
      </div>
    </div>
  );
}
