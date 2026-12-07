import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Printer, Ticket } from 'lucide-react';

export default function BookingConfirmationPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const booking = state?.booking;

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-zinc-600 mb-4">No booking details found.</p>
        <button onClick={() => navigate('/my-bookings')} className="text-[#5815FD] font-semibold hover:underline">
          Go to My Bookings
        </button>
      </div>
    );
  }

  const seatsDisplay =
    booking.seatLabels && booking.seatLabels.length > 0
      ? booking.seatLabels.join(', ')
      : booking.seatIds?.join(', ');

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden">
        <div className="bg-[#5815FD] text-white p-8 text-center">
          <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-white" />
          <h1 className="text-2xl font-extrabold tracking-tight">Booking Confirmed</h1>
          <p className="text-white/80 text-sm mt-1">Booking Reference #{booking.bookingId}</p>
        </div>

        <div className="p-6 sm:p-8 space-y-4 text-sm">
          <div className="flex justify-between py-2.5 border-b border-zinc-100">
            <span className="text-zinc-500">Movie</span>
            <span className="font-bold text-zinc-900">{booking.movieName}</span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-zinc-100">
            <span className="text-zinc-500">Theatre</span>
            <span className="font-semibold text-zinc-900 text-right">
              {booking.theatreName}
              {booking.theatreLocation ? `, ${booking.theatreLocation}` : ''}
            </span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-zinc-100">
            <span className="text-zinc-500">Screen</span>
            <span className="font-semibold text-zinc-900">{booking.screenName}</span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-zinc-100">
            <span className="text-zinc-500">Show Date &amp; Time</span>
            <span className="font-semibold text-zinc-900">{booking.showDate} &middot; {booking.startTime?.slice(0, 5)}</span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-zinc-100">
            <span className="text-zinc-500">Seats</span>
            <span className="font-bold text-[#5815FD]">{seatsDisplay}</span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-zinc-100">
            <span className="text-zinc-500">Status</span>
            <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              {booking.status}
            </span>
          </div>
          <div className="flex justify-between pt-2 text-base">
            <span className="font-bold text-zinc-700">Total Paid</span>
            <span className="font-extrabold text-[#5815FD] text-xl">₹{booking.totalAmount}</span>
          </div>
        </div>

        <div className="p-6 bg-zinc-50 border-t border-zinc-100 flex flex-wrap gap-3 justify-between no-print">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white hover:border-[#5815FD] hover:text-[#5815FD] text-sm font-semibold transition"
          >
            <Printer className="h-4 w-4" /> Print Ticket
          </button>
          <button
            onClick={() => navigate('/my-bookings')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5815FD] hover:bg-[#4910D6] text-white text-sm font-semibold transition"
          >
            <Ticket className="h-4 w-4" /> View My Bookings
          </button>
        </div>
      </div>
    </div>
  );
}
