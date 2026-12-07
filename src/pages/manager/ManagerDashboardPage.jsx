import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Plus,
  Trash2,
  Grid,
  Upload,
  X,
  Pencil,
  Loader2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { theatreService } from '../../services/theatreService';
import { screenService } from '../../services/screenService';
import { movieService } from '../../services/movieService';
import { showService } from '../../services/showService';
import { seatService } from '../../services/seatService';
import { bookingService } from '../../services/bookingService';
import { getImageUrl } from '../../services/api';
import MoviePoster from '../../components/movie/MoviePoster';
import TheatreLogo from '../../components/theatre/TheatreLogo';

const EMPTY_MOVIE = {
  movieId: null,
  originalName: '',
  movieName: '',
  cast: '',
  genre: '',
  description: '',
  duration: 120,
  language: 'English',
  posterUrl: null,
};

export default function ManagerDashboardPage() {
  const [tab, setTab] = useState('theatre');
  const [theatre, setTheatre] = useState(null);
  const [theatreForm, setTheatreForm] = useState({ theatreName: '', location: '' });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [savingTheatre, setSavingTheatre] = useState(false);

  const [screens, setScreens] = useState([]);
  const [newScreenName, setNewScreenName] = useState('');

  const [movies, setMovies] = useState([]);
  const [movieForm, setMovieForm] = useState(EMPTY_MOVIE);
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [removeExistingPoster, setRemoveExistingPoster] = useState(false);
  const [savingMovie, setSavingMovie] = useState(false);

  const [shows, setShows] = useState([]);
  const [showForm, setShowForm] = useState({ movieId: '', screenId: '', showDate: '', startTime: '' });

  const [seatGenForm, setSeatGenForm] = useState({
    screenName: '',
    startRow: 'A',
    endRow: 'D',
    seatsPerRow: 10,
    seatPrice: 250,
    type: 'Gold',
  });
  const [screenSeats, setScreenSeats] = useState([]);
  const [bookings, setBookings] = useState([]);

  const loadAll = () => {
    theatreService
      .getManagerTheatre()
      .then((t) => {
        setTheatre(t);
        if (t) {
          setTheatreForm({ theatreName: t.theatreName, location: t.location });
        }
      })
      .catch(() => {});
    screenService.getScreens().then(setScreens).catch(() => {});
    movieService.getAllMovies().then(setMovies).catch(() => {});
    showService.getAllShows().then(setShows).catch(() => {});
    bookingService.getManagerBookings().then(setBookings).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (seatGenForm.screenName) {
      seatService
        .getSeatsByScreen(seatGenForm.screenName)
        .then(setScreenSeats)
        .catch(() => setScreenSeats([]));
    } else {
      setScreenSeats([]);
    }
  }, [seatGenForm.screenName]);

  const validateImageFile = (file) => {
    if (!file) return false;
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      toast.error('Only JPG, PNG, WEBP, or GIF images are allowed');
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be 5 MB or less');
      return false;
    }
    return true;
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!validateImageFile(file)) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleRemoveLogo = async () => {
    if (logoFile) {
      setLogoFile(null);
      setLogoPreview(null);
      return;
    }
    if (!theatre?.logoUrl) return;
    try {
      const updated = await theatreService.removeLogo();
      setTheatre(updated);
      toast.success('Theatre logo removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove logo');
    }
  };

  const handleSaveTheatre = async (e) => {
    e.preventDefault();
    setSavingTheatre(true);
    try {
      if (theatre) {
        await theatreService.updateTheatre(theatreForm);
      } else {
        await theatreService.addTheatre(theatreForm);
      }
      if (logoFile) {
        await theatreService.uploadLogo(logoFile);
      }
      toast.success(theatre ? 'Theatre updated' : 'Theatre created');
      setLogoFile(null);
      setLogoPreview(null);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save theatre');
    } finally {
      setSavingTheatre(false);
    }
  };

  const handlePosterChange = (e) => {
    const file = e.target.files?.[0];
    if (!validateImageFile(file)) return;
    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
    setRemoveExistingPoster(false);
  };

  const handleRemovePosterClick = () => {
    if (posterFile) {
      setPosterFile(null);
      setPosterPreview(null);
    }
    if (movieForm.posterUrl) {
      setRemoveExistingPoster(true);
    }
  };

  const handleEditMovie = (movie) => {
    setMovieForm({
      movieId: movie.movieId,
      originalName: movie.movieName,
      movieName: movie.movieName || '',
      cast: movie.cast || '',
      genre: movie.genre || '',
      description: movie.description || '',
      duration: movie.duration || 120,
      language: movie.language || 'English',
      posterUrl: movie.posterUrl || null,
    });
    setPosterFile(null);
    setPosterPreview(null);
    setRemoveExistingPoster(false);
  };

  const resetMovieForm = () => {
    setMovieForm(EMPTY_MOVIE);
    setPosterFile(null);
    setPosterPreview(null);
    setRemoveExistingPoster(false);
  };

  const handleSaveMovie = async (e) => {
    e.preventDefault();
    setSavingMovie(true);
    try {
      const payload = {
        movieName: movieForm.movieName,
        cast: movieForm.cast,
        genre: movieForm.genre,
        description: movieForm.description,
        duration: Number(movieForm.duration),
        language: movieForm.language,
      };

      let targetMovieId = movieForm.movieId;

      if (movieForm.movieId) {
        const updated = await movieService.updateMovie(movieForm.originalName, payload);
        targetMovieId = updated.movieId;
      } else {
        const createdList = await movieService.addMovies([payload]);
        targetMovieId = createdList?.[0]?.movieId;
      }

      if (targetMovieId && posterFile) {
        await movieService.uploadPoster(targetMovieId, posterFile);
      } else if (targetMovieId && removeExistingPoster) {
        await movieService.removePoster(targetMovieId);
      }

      toast.success(movieForm.movieId ? 'Movie updated' : 'Movie added');
      resetMovieForm();
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save movie');
    } finally {
      setSavingMovie(false);
    }
  };

  const handleDeleteMovie = async (movieName) => {
    if (!window.confirm(`Delete movie "${movieName}"?`)) return;
    try {
      await movieService.deleteMovie(movieName);
      toast.success('Movie deleted');
      if (movieForm.originalName === movieName) resetMovieForm();
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete movie (it may have active shows)');
    }
  };

  const handleDeleteTheatre = async () => {
    if (
      !window.confirm(
        `Delete your theatre "${theatre?.theatreName}"? All screens, seats, and scheduled shows for this theatre will also be deleted.`
      )
    ) {
      return;
    }
    try {
      await theatreService.deleteManagerTheatre();
      toast.success('Theatre and its screens/shows deleted');
      setTheatre(null);
      setTheatreForm({ theatreName: '', location: '' });
      setScreens([]);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete theatre');
    }
  };

  const handleDeleteScreen = async (screenName) => {
    if (
      !window.confirm(
        `Delete screen "${screenName}"? All seats and shows on this screen will also be deleted.`
      )
    ) {
      return;
    }
    try {
      await screenService.deleteScreen(screenName);
      toast.success(`Screen "${screenName}" deleted`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete screen');
    }
  };

  const handleAddScreen = async (e) => {
    e.preventDefault();
    if (!newScreenName) return;
    try {
      await screenService.addScreen({ screenName: newScreenName });
      toast.success('Screen added');
      setNewScreenName('');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add screen');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const handleAddShow = async (e) => {
    e.preventDefault();
    if (showForm.showDate < todayStr) {
      toast.error('Show date cannot be in the past');
      return;
    }
    try {
      await showService.addShows([
        {
          movieId: Number(showForm.movieId),
          screenId: Number(showForm.screenId),
          showDate: showForm.showDate,
          startTime: showForm.startTime,
        },
      ]);
      toast.success('Show scheduled');
      setShowForm({ movieId: '', screenId: '', showDate: '', startTime: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule show');
    }
  };

  const handleDeleteShow = async (showId) => {
    try {
      await showService.deleteShow(showId);
      toast.success('Show deleted');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete show');
    }
  };

  const handleGenerateSeats = async (e) => {
    e.preventDefault();
    const startCode = seatGenForm.startRow.trim().toUpperCase().charCodeAt(0);
    const endCode = seatGenForm.endRow.trim().toUpperCase().charCodeAt(0);
    if (isNaN(startCode) || isNaN(endCode) || endCode < startCode) {
      toast.error('Please enter valid row letters (e.g. A to D)');
      return;
    }

    const batch = [];
    for (let code = startCode; code <= endCode; code++) {
      const rowLetter = String.fromCharCode(code);
      for (let num = 1; num <= Number(seatGenForm.seatsPerRow); num++) {
        batch.push({
          seatRow: rowLetter,
          seatNum: num,
          seatPrice: Number(seatGenForm.seatPrice),
          type: seatGenForm.type,
        });
      }
    }

    try {
      await seatService.addSeats(seatGenForm.screenName, batch);
      toast.success(`Added ${batch.length} seats to ${seatGenForm.screenName}`);
      const updated = await seatService.getSeatsByScreen(seatGenForm.screenName);
      setScreenSeats(updated || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add seats');
    }
  };

  const managerShows = theatre
    ? shows.filter((s) => s.theatreId === theatre.theatreId || s.theatreName === theatre.theatreName)
    : shows;

  const activePosterSrc = posterPreview
    ? posterPreview
    : !removeExistingPoster && movieForm.posterUrl
    ? getImageUrl(movieForm.posterUrl)
    : null;

  const activeLogoSrc = logoPreview || (theatre?.logoUrl ? getImageUrl(theatre.logoUrl) : null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-6">
        <LayoutDashboard className="h-7 w-7 text-[#5815FD]" />
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">
          Theatre Manager Dashboard
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-zinc-200 pb-3">
        {['theatre', 'screens', 'seats', 'movies', 'shows', 'bookings'].map((t) => (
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

      {tab === 'theatre' && (
        <form
          onSubmit={handleSaveTheatre}
          className="bg-white rounded-2xl border border-zinc-200 p-6 max-w-xl space-y-5"
        >
          <h2 className="font-bold text-lg text-zinc-900">
            {theatre ? 'Update Theatre Profile' : 'Register Your Theatre'}
          </h2>

          {/* Theatre Logo Upload */}
          <div>
            <label className="block text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-2">
              Theatre Logo / Profile Image
            </label>
            <div className="flex items-center gap-4">
              {activeLogoSrc ? (
                <div className="w-20 h-20 rounded-2xl border border-zinc-200 overflow-hidden bg-white shrink-0">
                  <img
                    src={activeLogoSrc}
                    alt="Theatre logo preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <TheatreLogo logoUrl={null} name={theatreForm.theatreName} size="lg" />
              )}

              <div className="flex flex-wrap gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-200 bg-white hover:border-[#5815FD] hover:text-[#5815FD] text-xs font-semibold transition">
                  <Upload className="h-3.5 w-3.5" />
                  {activeLogoSrc ? 'Replace Logo' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </label>

                {activeLogoSrc && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                  >
                    <X className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-zinc-400 mt-2">
              PNG, JPG, WEBP or GIF up to 5 MB. Shown on theatre cards and detail pages.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Theatre Name</label>
            <input
              type="text"
              required
              placeholder="Theatre Name"
              value={theatreForm.theatreName}
              onChange={(e) => setTheatreForm({ ...theatreForm, theatreName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Location / Address</label>
            <input
              type="text"
              required
              placeholder="Location / City"
              value={theatreForm.location}
              onChange={(e) => setTheatreForm({ ...theatreForm, location: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={savingTheatre}
              className="bg-[#5815FD] hover:bg-[#4910D6] text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition inline-flex items-center gap-2 disabled:opacity-60"
            >
              {savingTheatre && <Loader2 className="h-4 w-4 animate-spin" />}
              {theatre ? 'Save Theatre Changes' : 'Create Theatre'}
            </button>
            {theatre && (
              <button
                type="button"
                onClick={handleDeleteTheatre}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold transition"
              >
                <Trash2 className="h-4 w-4" /> Delete Theatre
              </button>
            )}
          </div>
        </form>
      )}

      {tab === 'screens' && (
        <div className="space-y-6">
          <form onSubmit={handleAddScreen} className="flex gap-3 max-w-md">
            <input
              type="text"
              required
              placeholder="Screen Name (e.g. Screen 1)"
              value={newScreenName}
              onChange={(e) => setNewScreenName(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-sm focus:border-[#5815FD] outline-none"
            />
            <button
              type="submit"
              className="bg-[#5815FD] hover:bg-[#4910D6] text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-1 transition"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {screens.map((s) => (
              <div
                key={s.screenId}
                className="bg-white rounded-2xl border border-zinc-200 p-4 flex justify-between items-center"
              >
                <span className="font-bold text-zinc-900">{s.screenName}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteScreen(s.screenName)}
                  className="text-rose-500 hover:text-rose-700"
                  title="Delete screen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'seats' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <form
            onSubmit={handleGenerateSeats}
            className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4"
          >
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Grid className="h-5 w-5 text-[#5815FD]" /> Configure Screen Seats
            </h2>
            <select
              required
              value={seatGenForm.screenName}
              onChange={(e) => setSeatGenForm({ ...seatGenForm, screenName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
            >
              <option value="">Select Screen</option>
              {screens.map((s) => (
                <option key={s.screenId} value={s.screenName}>
                  {s.screenName}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Start Row</label>
                <input
                  type="text"
                  required
                  maxLength={1}
                  value={seatGenForm.startRow}
                  onChange={(e) => setSeatGenForm({ ...seatGenForm, startRow: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-zinc-200 text-sm uppercase focus:border-[#5815FD] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">End Row</label>
                <input
                  type="text"
                  required
                  maxLength={1}
                  value={seatGenForm.endRow}
                  onChange={(e) => setSeatGenForm({ ...seatGenForm, endRow: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-zinc-200 text-sm uppercase focus:border-[#5815FD] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Seats per Row</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  required
                  value={seatGenForm.seatsPerRow}
                  onChange={(e) => setSeatGenForm({ ...seatGenForm, seatsPerRow: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={seatGenForm.seatPrice}
                  onChange={(e) => setSeatGenForm({ ...seatGenForm, seatPrice: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1">Category</label>
              <select
                value={seatGenForm.type}
                onChange={(e) => setSeatGenForm({ ...seatGenForm, type: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
              >
                <option value="Silver">Silver</option>
                <option value="Gold">Gold</option>
                <option value="Platinum">Platinum</option>
              </select>
            </div>
            <button
              type="submit"
              className="bg-[#5815FD] hover:bg-[#4910D6] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              Generate &amp; Add Seats
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-zinc-200 p-6">
            <h3 className="font-bold text-base mb-3">
              Configured Seats ({screenSeats.length})
            </h3>
            {screenSeats.length === 0 ? (
              <p className="text-sm text-zinc-400">Select a screen to preview configured seats.</p>
            ) : (
              <div className="flex flex-wrap gap-2 max-h-80 overflow-y-auto">
                {screenSeats.map((seat) => (
                  <span
                    key={seat.seatId}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 text-xs font-semibold text-zinc-800"
                  >
                    {seat.seatRow}
                    {seat.seatNum} &middot; {seat.type} (₹{seat.seatPrice})
                    <button
                      type="button"
                      onClick={() =>
                        seatService
                          .deleteSeat(seat.seatId)
                          .then(() => seatService.getSeatsByScreen(seatGenForm.screenName))
                          .then(setScreenSeats)
                      }
                      className="text-zinc-400 hover:text-rose-600"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'movies' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
          {/* Add / Edit Movie Form */}
          <form
            onSubmit={handleSaveMovie}
            className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg text-zinc-900">
                {movieForm.movieId ? 'Edit Movie' : 'Add Movie'}
              </h2>
              {movieForm.movieId && (
                <button
                  type="button"
                  onClick={resetMovieForm}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-900"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            {/* Movie Poster Upload + Preview */}
            <div>
              <label className="block text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-2">
                Movie Poster
              </label>
              <div className="flex items-start gap-4">
                <div className="w-24 aspect-[2/3] rounded-xl border border-zinc-200 overflow-hidden bg-zinc-100 shrink-0 flex items-center justify-center">
                  {activePosterSrc ? (
                    <img
                      src={activePosterSrc}
                      alt="Poster preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] text-zinc-400 text-center px-2">No poster</span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 bg-white hover:border-[#5815FD] hover:text-[#5815FD] text-xs font-semibold transition">
                    <Upload className="h-3.5 w-3.5" />
                    {activePosterSrc ? 'Replace Poster' : 'Upload Poster'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handlePosterChange}
                      className="hidden"
                    />
                  </label>
                  {activePosterSrc && (
                    <button
                      type="button"
                      onClick={handleRemovePosterClick}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                    >
                      <X className="h-3.5 w-3.5" /> Remove Poster
                    </button>
                  )}
                  <p className="text-[11px] text-zinc-400">
                    Recommended 2:3 ratio. JPG, PNG, WEBP up to 5 MB.
                  </p>
                </div>
              </div>
            </div>

            <input
              type="text"
              required
              placeholder="Movie Name"
              value={movieForm.movieName}
              onChange={(e) => setMovieForm({ ...movieForm, movieName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Genre (e.g. Action, Sci-Fi)"
                value={movieForm.genre}
                onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
              />
              <input
                type="text"
                required
                placeholder="Language"
                value={movieForm.language}
                onChange={(e) => setMovieForm({ ...movieForm, language: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Cast"
                value={movieForm.cast}
                onChange={(e) => setMovieForm({ ...movieForm, cast: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Duration (min)"
                value={movieForm.duration}
                onChange={(e) => setMovieForm({ ...movieForm, duration: Number(e.target.value) })}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Short description / synopsis..."
              value={movieForm.description}
              onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none resize-none"
            />

            <button
              type="submit"
              disabled={savingMovie}
              className="w-full bg-[#5815FD] hover:bg-[#4910D6] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {savingMovie && <Loader2 className="h-4 w-4 animate-spin" />}
              {movieForm.movieId ? 'Update Movie' : 'Add Movie'}
            </button>
          </form>

          {/* Movie List with Posters */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-bold text-base text-zinc-900">Catalog ({movies.length})</h3>
            {movies.length === 0 ? (
              <div className="bg-white rounded-2xl border border-zinc-200 p-8 text-center text-sm text-zinc-400">
                No movies added yet.
              </div>
            ) : (
              movies.map((m) => (
                <div
                  key={m.movieId}
                  className="bg-white rounded-2xl border border-zinc-200 p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 shrink-0">
                      <MoviePoster
                        posterUrl={m.posterUrl}
                        title={m.movieName}
                        language={m.language}
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-zinc-900 truncate">{m.movieName}</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {[m.genre, m.language, `${m.duration} mins`].filter(Boolean).join(' · ')}
                      </p>
                      {m.description && (
                        <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{m.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditMovie(m)}
                      className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:border-[#5815FD] hover:text-[#5815FD] transition"
                      title="Edit movie"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMovie(m.movieName)}
                      className="p-2 rounded-lg border border-zinc-200 text-rose-500 hover:bg-rose-50 transition"
                      title="Delete movie"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'shows' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddShow}
            className="bg-white rounded-2xl border border-zinc-200 p-6 max-w-lg space-y-4"
          >
            <h2 className="font-bold text-lg">Schedule Show</h2>
            <select
              required
              value={showForm.movieId}
              onChange={(e) => setShowForm({ ...showForm, movieId: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
            >
              <option value="">Select Movie</option>
              {movies.map((m) => (
                <option key={m.movieId} value={m.movieId}>
                  {m.movieName}
                </option>
              ))}
            </select>
            <select
              required
              value={showForm.screenId}
              onChange={(e) => setShowForm({ ...showForm, screenId: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
            >
              <option value="">Select Screen</option>
              {screens.map((s) => (
                <option key={s.screenId} value={s.screenId}>
                  {s.screenName}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                min={todayStr}
                value={showForm.showDate}
                onChange={(e) => setShowForm({ ...showForm, showDate: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
              />
              <input
                type="time"
                required
                value={showForm.startTime}
                onChange={(e) => setShowForm({ ...showForm, startTime: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:border-[#5815FD] outline-none"
              />
            </div>
            <button
              type="submit"
              className="bg-[#5815FD] hover:bg-[#4910D6] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              Create Show
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Movie</th>
                  <th className="px-4 py-3">Screen</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {managerShows.map((s) => (
                  <tr key={s.showId}>
                    <td className="px-4 py-3 font-semibold text-zinc-900">{s.movieName}</td>
                    <td className="px-4 py-3">{s.screenName}</td>
                    <td className="px-4 py-3">{s.showDate}</td>
                    <td className="px-4 py-3">{s.startTime?.slice(0, 5)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteShow(s.showId)}
                        className="text-rose-500 hover:text-rose-700"
                        title="Delete show"
                      >
                        <Trash2 className="h-4 w-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Movie</th>
                <th className="px-4 py-3">Screen</th>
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
                  <td className="px-4 py-3 font-semibold">{b.movieName}</td>
                  <td className="px-4 py-3">{b.screenName}</td>
                  <td className="px-4 py-3">
                    {b.showDate} {b.startTime?.slice(0, 5)}
                  </td>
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
