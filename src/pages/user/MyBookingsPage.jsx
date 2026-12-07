import { useEffect, useState } from 'react';
import { Ticket, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { bookingService } from '../../services/bookingService';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = () => {
    setLoading(true);
    bookingService
      .getMyBookings()
      .then((data) => setBookings((data || []).slice().reverse()))
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load bookings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking? Your seats will be released immediately.')) {
      return;
    }
    setCancellingId(bookingId);
    try {
      await bookingService.cancelBooking(bookingId);
      toast.success('Booking cancelled and seats released');
      loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Ticket className="h-7 w-7 text-[#5815FD]" />
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">My Bookings</h1>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-zinc-500">Loading your bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center text-sm text-zinc-500">
          You haven&apos;t booked any tickets yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const seatsDisplay =
              b.seatLabels && b.seatLabels.length > 0
                ? b.seatLabels.join(', ')
                : b.seatIds?.join(', ');

            return (
              <div
                key={b.bookingId}
                className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-zinc-400">#{b.bookingId}</span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-zinc-900 mt-1">{b.movieName}</h2>
                  <p className="text-sm text-zinc-500">
                    {b.theatreName} &middot; {b.screenName} &middot; {b.showDate} at {b.startTime?.slice(0, 5)}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1.5">
                    Seats: <span className="font-semibold text-[#5815FD]">{seatsDisplay}</span> &middot; Total:{' '}
                    <span className="font-bold text-zinc-900">₹{b.totalAmount}</span>
                  </p>
                </div>

                {b.status === 'CONFIRMED' && (
                  <button
                    onClick={() => handleCancel(b.bookingId)}
                    disabled={cancellingId === b.bookingId}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition disabled:opacity-50 self-start sm:self-center"
                  >
                    {cancellingId === b.bookingId ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    Cancel Booking
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
