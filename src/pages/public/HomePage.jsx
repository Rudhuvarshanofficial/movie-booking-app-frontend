import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, ArrowUpRight, Film, Ticket, ChevronLeft, ChevronRight } from 'lucide-react';
import { movieService } from '../../services/movieService';
import { theatreService } from '../../services/theatreService';
import { showService } from '../../services/showService';
import { getImageUrl } from '../../services/api';
import { useSearch } from '../../context/SearchContext';
import MoviePoster from '../../components/movie/MoviePoster';
import TheatreLogo from '../../components/theatre/TheatreLogo';

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [shows, setShows] = useState([]);
  const { search } = useSearch();
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedLang, setSelectedLang] = useState('All');
  const [loading, setLoading] = useState(true);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    Promise.all([
      movieService.getAllMovies(),
      theatreService.getAllTheatres(),
      showService.getAllShows(),
    ])
      .then(([m, t, s]) => {
        setMovies(m || []);
        setTheatres(t || []);
        setShows(s || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cities = ['All', ...new Set(theatres.map((t) => t.location).filter(Boolean))];
  const languages = ['All', ...new Set(movies.map((m) => m.language).filter(Boolean))];

  const isUpcomingShow = (s) => {
    if (!s?.showDate || !s?.startTime) return false;
    const showDateTime = new Date(`${s.showDate}T${s.startTime}`);
    return showDateTime.getTime() > Date.now();
  };

  // Active shows only (client-side safety filter on top of backend filter)
  const activeShowsList = useMemo(
    () => shows.filter(isUpcomingShow),
    [shows]
  );

  // Deduplicated movies that currently have at least one upcoming show
  const scheduledMovies = useMemo(() => {
    const showsByMovieId = new Map();
    activeShowsList.forEach((s) => {
      if (!s.movieId) return;
      if (!showsByMovieId.has(s.movieId)) showsByMovieId.set(s.movieId, []);
      showsByMovieId.get(s.movieId).push(s);
    });

    const seen = new Set();
    return movies.filter((m) => {
      if (seen.has(m.movieId)) return false;
      const movieActiveShows =
        showsByMovieId.get(m.movieId) || (m.shows || []).filter(isUpcomingShow);
      if (movieActiveShows.length === 0) return false;
      seen.add(m.movieId);
      return true;
    });
  }, [movies, activeShowsList]);

  // Keep slide index within bounds when scheduledMovies changes
  useEffect(() => {
    if (activeSlide >= scheduledMovies.length) {
      setActiveSlide(0);
    }
  }, [scheduledMovies.length, activeSlide]);

  // Auto-advance horizontally every 2.8 seconds unless hovered
  useEffect(() => {
    if (scheduledMovies.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % scheduledMovies.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [scheduledMovies.length, isPaused]);

  const filteredMovies = scheduledMovies.filter((m) => {
    const movieActiveShows = activeShowsList.filter((s) => s.movieId === m.movieId);
    const activeForMovie =
      movieActiveShows.length > 0 ? movieActiveShows : (m.shows || []).filter(isUpcomingShow);

    const matchesSearch =
      !search ||
      m.movieName?.toLowerCase().includes(search.toLowerCase()) ||
      m.genre?.toLowerCase().includes(search.toLowerCase()) ||
      m.language?.toLowerCase().includes(search.toLowerCase()) ||
      m.cast?.toLowerCase().includes(search.toLowerCase());
    const matchesLang = selectedLang === 'All' || m.language === selectedLang;
    const matchesCity =
      selectedCity === 'All' ||
      activeForMovie.some((s) => s.theatreLocation === selectedCity);
    return matchesSearch && matchesLang && matchesCity;
  });

  const filteredTheatres = theatres.filter(
    (t) =>
      (selectedCity === 'All' || t.location === selectedCity) &&
      (!search ||
        t.theatreName?.toLowerCase().includes(search.toLowerCase()) ||
        t.location?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="bg-white">
      {/* Compact Hero Section + Horizontal Sliding Featured Movie Card */}
      <section className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column */}
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5815FD] mb-2">
                Curated Cinema Experience
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-zinc-900 leading-[1.12]">
                Discover films, pick your seats, book in seconds.
              </h1>
              <p className="text-zinc-500 mt-3 text-sm sm:text-base leading-relaxed">
                Live screen layouts, real-time seat availability, and instant ticket confirmation across partner theatres.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5815FD]" />
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="pl-10 pr-8 py-2.5 rounded-full bg-white border border-zinc-200 text-zinc-900 text-xs sm:text-sm font-semibold outline-none focus:border-[#5815FD] focus:ring-2 focus:ring-[#5815FD]/15 transition"
                  >
                    {cities.map((c) => (
                      <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>
                    ))}
                  </select>
                </div>

                {languages.length > 1 &&
                  languages.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLang(lang)}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                        selectedLang === lang
                          ? 'bg-[#5815FD] text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                      }`}
                    >
                      {lang === 'All' ? 'All Languages' : lang}
                    </button>
                  ))}
              </div>
            </div>

            {/* Right Column: Horizontal 1-Card-At-A-Time District-Inspired Slider */}
            <div
              className="lg:col-span-7"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              {loading ? (
                <div className="h-[300px] sm:h-[320px] rounded-2xl border border-zinc-200 bg-zinc-50 animate-pulse" />
              ) : scheduledMovies.length === 0 ? (
                <div className="h-[280px] rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 flex flex-col items-center justify-center p-8 text-center">
                  <Film className="h-9 w-9 text-zinc-300 mb-3" />
                  <p className="text-sm font-semibold text-zinc-700">No shows scheduled yet</p>
                  <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                    Movies with active shows in partner theatres will slide here automatically.
                  </p>
                </div>
              ) : (
                <div className="relative">
                  <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
                    <div
                      className="flex transition-transform duration-700 ease-in-out"
                      style={{ transform: `translateX(-${activeSlide * 100}%)` }}
                    >
                      {scheduledMovies.map((movie) => {
                        const resolvedPoster = getImageUrl(movie.posterUrl);
                        const movieShowCount =
                          shows.filter((s) => s.movieId === movie.movieId).length ||
                          (movie.shows || []).length;

                        return (
                          <div
                            key={movie.movieId}
                            className="w-full shrink-0 relative overflow-hidden bg-white px-4 py-4 sm:px-6 sm:py-5"
                          >
                            {/* Glassy Full-Card Gradient Derived From Poster Inner Portion */}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
                            >
                              {resolvedPoster ? (
                                <img
                                  src={resolvedPoster}
                                  alt=""
                                  className="w-full h-full object-cover object-center scale-150 blur-3xl saturate-150 opacity-55"
                                />
                              ) : (
                                <div className="w-full h-full bg-[#5815FD]/15 blur-2xl" />
                              )}
                              <div
                                className="absolute inset-0 backdrop-blur-xl"
                                style={{
                                  background:
                                    'linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.72) 62%, rgba(255,255,255,0.98) 100%)',
                                }}
                              />
                              <div
                                className="absolute inset-0"
                                style={{
                                  background:
                                    'linear-gradient(90deg, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.22) 58%, rgba(255,255,255,0.08) 100%)',
                                }}
                              />
                            </div>

                            {/* Left: Movie Details | Right: Sharp Poster */}
                            <div className="relative z-10 flex items-center justify-between gap-4 sm:gap-6">
                              {scheduledMovies.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveSlide(
                                      (prev) =>
                                        (prev - 1 + scheduledMovies.length) %
                                        scheduledMovies.length
                                    )
                                  }
                                  aria-label="Previous movie"
                                  className="hidden sm:flex items-center justify-center w-7 h-7 rounded-full bg-white/70 hover:bg-white text-zinc-700 hover:text-[#5815FD] backdrop-blur-sm transition shrink-0"
                                >
                                  <ChevronLeft className="h-4 w-4" />
                                </button>
                              )}

                              <div className="flex-1 min-w-0 flex flex-col justify-center gap-2.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#5815FD] bg-white/80 backdrop-blur-sm border border-[#5815FD]/20 px-2.5 py-0.5 rounded-full">
                                    {movieShowCount} {movieShowCount === 1 ? 'Show' : 'Shows'} Live
                                  </span>
                                </div>

                                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-950 line-clamp-1">
                                  {movie.movieName}
                                </h2>

                                <p className="text-xs sm:text-sm font-semibold text-zinc-800">
                                  {[movie.language, movie.genre, `${movie.duration} mins`]
                                    .filter(Boolean)
                                    .join(' | ')}
                                </p>

                                <p className="text-xs sm:text-sm text-zinc-700 line-clamp-3 leading-relaxed max-w-md">
                                  {movie.description ||
                                    (movie.cast
                                      ? `Featuring ${movie.cast}. Book your seats with live screen availability.`
                                      : 'Book your seats online with real-time availability.')}
                                </p>

                                <div className="pt-1">
                                  <Link
                                    to={`/movie/${movie.movieId}`}
                                    state={{ movie }}
                                    className="inline-flex items-center justify-center gap-2 bg-[#5815FD] hover:bg-[#4910D6] text-white text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-xl transition"
                                  >
                                    <Ticket className="h-4 w-4" /> Book Tickets
                                  </Link>
                                </div>
                              </div>

                              <div className="w-28 sm:w-40 shrink-0">
                                <div className="rounded-xl overflow-hidden shadow-lg ring-1 ring-black/5">
                                  <MoviePoster
                                    posterUrl={movie.posterUrl}
                                    title={movie.movieName}
                                    language={movie.language}
                                    className="aspect-[2/3]"
                                  />
                                </div>
                              </div>

                              {scheduledMovies.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveSlide((prev) => (prev + 1) % scheduledMovies.length)
                                  }
                                  aria-label="Next movie"
                                  className="hidden sm:flex items-center justify-center w-7 h-7 rounded-full bg-white/70 hover:bg-white text-zinc-700 hover:text-[#5815FD] backdrop-blur-sm transition shrink-0"
                                >
                                  <ChevronRight className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Minimal Centered Dash/Dot Indicators */}
                  {scheduledMovies.length > 1 && (
                    <div className="flex items-center justify-center gap-1.5 mt-2.5">
                      {scheduledMovies.map((m, idx) => (
                        <button
                          key={m.movieId}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          aria-label={`Show ${m.movieName}`}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === activeSlide
                              ? 'w-5 bg-[#5815FD]'
                              : 'w-1.5 bg-zinc-300 hover:bg-zinc-400'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Now Showing Movies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">Now Showing</h2>
            <p className="text-sm text-zinc-500 mt-0.5">Select a film to view theatres and showtimes</p>
          </div>
          <span className="text-xs font-semibold text-[#5815FD] bg-[#5815FD]/10 px-3 py-1 rounded-full">
            {filteredMovies.length} {filteredMovies.length === 1 ? 'title' : 'titles'}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="aspect-[2/3] bg-zinc-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredMovies.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center">
            <Film className="h-8 w-8 text-zinc-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-zinc-600">No movies match your current filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {filteredMovies.map((movie) => {
              const showCount = (movie.shows || []).length;
              return (
                <Link
                  key={movie.movieId}
                  to={`/movie/${movie.movieId}`}
                  state={{ movie }}
                  className="group flex flex-col"
                >
                  <div className="transition-transform duration-200 group-hover:-translate-y-1">
                    <MoviePoster
                      posterUrl={movie.posterUrl}
                      title={movie.movieName}
                      language={movie.language}
                      duration={movie.duration}
                    />
                  </div>
                  <div className="mt-3 px-0.5">
                    <h3 className="font-bold text-sm sm:text-base text-zinc-900 group-hover:text-[#5815FD] transition line-clamp-1">
                      {movie.movieName}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                      {movie.genre || movie.cast || movie.language}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {movie.duration} mins
                      </span>
                      {showCount > 0 && (
                        <span className="text-[#5815FD] font-semibold">
                          {showCount} {showCount === 1 ? 'show' : 'shows'}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Theatres */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">Theatres</h2>
            <p className="text-sm text-zinc-500 mt-0.5">Browse cinemas and their running shows</p>
          </div>
          <Link to="/theatres" className="text-xs font-semibold text-[#5815FD] hover:underline inline-flex items-center gap-1">
            View all <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {filteredTheatres.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
            No theatres available in this city.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTheatres.map((theatre) => (
              <Link
                key={theatre.theatreId}
                to={`/theatre/${theatre.theatreId}`}
                state={{ theatre }}
                className="group bg-white rounded-2xl border border-zinc-200 p-5 hover:border-[#5815FD] transition flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <TheatreLogo logoUrl={theatre.logoUrl} name={theatre.theatreName} size="md" />
                  <div className="min-w-0">
                    <h3 className="font-bold text-base text-zinc-900 group-hover:text-[#5815FD] transition truncate">
                      {theatre.theatreName}
                    </h3>
                    <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1 truncate">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" /> {theatre.location}
                    </p>
                  </div>
                </div>
                <span className="w-8 h-8 rounded-full bg-zinc-100 group-hover:bg-[#5815FD] group-hover:text-white flex items-center justify-center transition shrink-0">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
