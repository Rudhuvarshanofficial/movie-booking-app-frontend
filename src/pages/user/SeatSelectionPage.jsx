import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { RefreshCw, ArrowLeft, Loader2, AlertTriangle, MapPin, Calendar, Clock, Ticket } from 'lucide-react';
import { toast } from 'react-toastify';
import { seatService } from '../../services/seatService';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import SeatIcon from '../../components/seat/SeatIcon';
import TheatreLogo from '../../components/theatre/TheatreLogo';

export default function SeatSelectionPage() {
  const { showId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [showMeta, setShowMeta] = useState(state?.show || null);
  const [seats, setSeats] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [conflictMsg, setConflictMsg] = useState('');

  const fetchSeatMap = useCallback(async () => {
    try {
      const data = await seatService.getShowSeatMap(showId);
      setShowMeta({
        showId: data.showId,
        movieName: data.movieName,
        movieLanguage: data.movieLanguage,
        movieDuration: data.movieDuration,
        moviePosterUrl: data.moviePosterUrl,
        theatreName: data.theatreName,
        theatreLocation: data.theatreLocation,
        theatreLogoUrl: data.theatreLogoUrl,
        screenName: data.screenName,
        showDate: data.showDate,
        startTime: data.startTime,
      });
      const fetchedSeats = data.seats || [];
      setSeats(fetchedSeats);

      const availableSet = new Set(
        fetchedSeats.filter((s) => !s.booked).map((s) => s.seatId)
      );
      setSelectedIds((prev) => prev.filter((id) => availableSet.has(id)));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load seat map');
    } finally {
      setLoading(false);
    }
  }, [showId]);

  useEffect(() => {
    fetchSeatMap();
    const interval = setInterval(fetchSeatMap, 8000);
    return () => clearInterval(interval);
  }, [fetchSeatMap]);

  const toggleSeat = (seat) => {
    if (seat.booked) return;
    setConflictMsg('');
    setSelectedIds((prev) =>
      prev.includes(seat.seatId)
        ? prev.filter((id) => id !== seat.seatId)
        : [...prev, seat.seatId]
    );
  };

  const selectedSeats = useMemo(
    () =>
      seats
        .filter((s) => selectedIds.includes(s.seatId))
        .sort((a, b) =>
          a.seatRow === b.seatRow
            ? a.seatNum - b.seatNum
            : a.seatRow.localeCompare(b.seatRow)
        ),
    [seats, selectedIds]
  );

  const totalAmount = selectedSeats.reduce((sum, s) => sum + (s.seatPrice || 0), 0);

  const categorySections = useMemo(() => {
    const rowMap = {};
    seats.forEach((seat) => {
      const rowKey = seat.seatRow || 'A';
      if (!rowMap[rowKey]) rowMap[rowKey] = [];
      rowMap[rowKey].push(seat);
    });

    const sortedRowKeys = Object.keys(rowMap).sort();
    const sections = [];

    sortedRowKeys.forEach((rowKey) => {
      const rowSeats = rowMap[rowKey].sort((a, b) => a.seatNum - b.seatNum);
      const primaryType = rowSeats[0]?.type || 'Standard';
      const primaryPrice = rowSeats[0]?.seatPrice ?? 0;
      const sectionKey = `${primaryType}::${primaryPrice}`;

      const lastSection = sections[sections.length - 1];
      if (lastSection && lastSection.key === sectionKey) {
        lastSection.rows.push({ rowKey, seats: rowSeats });
      } else {
        sections.push({
          key: sectionKey,
          type: primaryType,
          price: primaryPrice,
          rows: [{ rowKey, seats: rowSeats }],
        });
      }
    });

    return sections;
  }, [seats]);

  const handleConfirmBooking = async () => {
    if (!user) {
      toast.info('Please sign in to confirm your booking');
      navigate('/login');
      return;
    }
    if (selectedIds.length === 0) {
      toast.warning('Please select at least one seat');
      return;
    }

    setBooking(true);
    setConflictMsg('');
    try {
      const result = await bookingService.bookSeats(Number(showId), selectedIds);
      toast.success('Booking confirmed!');
      navigate('/booking-confirmation', { state: { booking: result } });
    } catch (err) {
      const msg = err.response?.data?.message || 'Booking failed. Please try again.';
      if (err.response?.status === 409) {
        setConflictMsg(msg);
        toast.error('Seat conflict! Another user booked one of your selected seats.');
        await fetchSeatMap();
      } else {
        toast.error(msg);
      }
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-[#5815FD] transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Showtimes
        </button>
        <button
          onClick={fetchSeatMap}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 bg-white border border-zinc-200 hover:border-[#5815FD] hover:text-[#5815FD] px-3.5 py-2 rounded-full transition"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Availability
        </button>
      </div>

      {showMeta && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <TheatreLogo logoUrl={showMeta.theatreLogoUrl} name={showMeta.theatreName} size="md" />
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900">
                {showMeta.movieName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-zinc-500 mt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                  {showMeta.theatreName}
                  {showMeta.theatreLocation ? `, ${showMeta.theatreLocation}` : ''}
                </span>
                <span>&middot; {showMeta.screenName}</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-zinc-400" /> {showMeta.showDate}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#5815FD]">
                  <Clock className="h-3.5 w-3.5" /> {showMeta.startTime?.slice(0, 5)}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-500 bg-zinc-50 border border-zinc-200 px-3.5 py-2 rounded-xl">
            <span className="font-bold text-[#5815FD]">
              {seats.filter((s) => !s.booked).length}
            </span>{' '}
            of {seats.length} seats available
          </div>
        </div>
      )}

      {conflictMsg && (
        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold">Seat No Longer Available</p>
            <p className="text-rose-700 mt-0.5">
              {conflictMsg}. The seat map has been refreshed with live availability—please pick another seat.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-zinc-200 p-5 sm:p-8">
          {loading ? (
            <div className="py-20 text-center text-sm text-zinc-500">Loading cinema layout...</div>
          ) : seats.length === 0 ? (
            <div className="py-20 text-center text-sm text-zinc-500">
              No seats have been configured for this screen yet.
            </div>
          ) : (
            <div className="overflow-x-auto pb-4">
              <div className="min-w-max mx-auto space-y-8 px-2">
                {categorySections.map((section) => (
                  <div key={section.key}>
                    <div className="flex items-center justify-center gap-3 mb-4">
                      <div className="h-px flex-1 bg-zinc-100 max-w-[120px]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                        {section.type} &middot; ₹{section.price}
                      </span>
                      <div className="h-px flex-1 bg-zinc-100 max-w-[120px]" />
                    </div>

                    <div className="space-y-2.5">
                      {section.rows.map(({ rowKey, seats: rowSeats }) => {
                        const midIndex =
                          rowSeats.length >= 8 ? Math.floor(rowSeats.length / 2) : -1;

                        return (
                          <div key={rowKey} className="flex items-center justify-center gap-1.5 sm:gap-2">
                            <span className="w-6 text-xs font-bold text-zinc-400 text-right mr-2 select-none">
                              {rowKey}
                            </span>

                            <div className="flex items-center gap-1.5 sm:gap-2">
                              {rowSeats.map((seat, idx) => {
                                const prevSeat = idx > 0 ? rowSeats[idx - 1] : null;
                                const hasNumberGap =
                                  prevSeat && seat.seatNum - prevSeat.seatNum > 1;
                                const showCenterAisle =
                                  !hasNumberGap && midIndex > 0 && idx === midIndex;

                                const status = seat.booked
                                  ? 'booked'
                                  : selectedIds.includes(seat.seatId)
                                  ? 'selected'
                                  : 'available';

                                return (
                                  <div key={seat.seatId} className="flex items-center">
                                    {(hasNumberGap || showCenterAisle) && (
                                      <div className="w-5 sm:w-7 shrink-0" aria-hidden="true" />
                                    )}
                                    <SeatIcon
                                      seatNumber={seat.seatNum}
                                      status={status}
                                      type={seat.type}
                                      price={seat.seatPrice}
                                      label={`${seat.seatRow}${seat.seatNum}`}
                                      onClick={() => toggleSeat(seat)}
                                    />
                                  </div>
                                );
                              })}
                            </div>

                            <span className="w-6 text-xs font-bold text-zinc-400 text-left ml-2 select-none">
                              {rowKey}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Curved Cinema Screen Positioned After Final Row */}
          <div className="max-w-lg mx-auto mt-10 mb-2 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-1.5">
              All Eyes This Way &middot; Screen
            </p>
            <svg viewBox="0 0 400 32" className="w-full h-8 mx-auto" preserveAspectRatio="none">
              <path
                d="M 24 2 Q 200 24 376 2"
                fill="none"
                stroke="#E4E4E7"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 16 6 Q 200 30 384 6"
                fill="none"
                stroke="#5815FD"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="mt-6 pt-6 border-t border-zinc-100 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-zinc-600">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded border-2 border-emerald-500 bg-emerald-50 inline-block" />
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded border-2 border-[#430DC9] bg-[#5815FD] inline-block" />
              <span>Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded border-2 border-zinc-400 bg-zinc-200 inline-block" />
              <span>Booked</span>
            </div>
          </div>
        </div>

        <aside className="bg-white rounded-3xl border border-zinc-200 p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 pb-4 border-b border-zinc-100">
            <Ticket className="h-5 w-5 text-[#5815FD]" />
            <h2 className="text-lg font-extrabold text-zinc-900">Booking Summary</h2>
          </div>

          {showMeta && (
            <div className="py-4 border-b border-zinc-100 text-xs space-y-1.5 text-zinc-500">
              <p className="text-sm font-bold text-zinc-900">{showMeta.movieName}</p>
              <p>{showMeta.theatreName} &middot; {showMeta.screenName}</p>
              <p>{showMeta.showDate} &middot; {showMeta.startTime?.slice(0, 5)}</p>
            </div>
          )}

          <div className="py-4 border-b border-zinc-100">
            <div className="flex justify-between text-xs font-semibold text-zinc-500 mb-3">
              <span>SELECTED SEATS</span>
              <span>{selectedSeats.length} {selectedSeats.length === 1 ? 'Ticket' : 'Tickets'}</span>
            </div>

            {selectedSeats.length === 0 ? (
              <p className="text-sm text-zinc-400 py-4 text-center">
                Tap available seats on the map to select them.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {selectedSeats.map((s) => (
                  <div
                    key={s.seatId}
                    className="flex items-center justify-between text-sm bg-zinc-50 px-3 py-2 rounded-xl"
                  >
                    <div>
                      <span className="font-bold text-zinc-900">
                        {s.seatRow}{s.seatNum}
                      </span>
                      <span className="text-xs text-zinc-500 ml-2">({s.type})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-zinc-800">₹{s.seatPrice}</span>
                      <button
                        type="button"
                        onClick={() => toggleSeat(s)}
                        className="text-xs text-zinc-400 hover:text-rose-600"
                        title="Remove seat"
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="py-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-600">Total Amount</span>
            <span className="text-2xl font-extrabold text-[#5815FD]">₹{totalAmount}</span>
          </div>

          <button
            onClick={handleConfirmBooking}
            disabled={booking || selectedIds.length === 0}
            className="w-full bg-[#5815FD] hover:bg-[#4910D6] text-white font-semibold py-3.5 rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {booking && <Loader2 className="h-4 w-4 animate-spin" />}
            {booking ? 'Confirming Seats...' : 'Continue to Booking'}
          </button>
        </aside>
      </div>
    </div>
  );
}
