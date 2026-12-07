export default function SeatIcon({ seatNumber, status, type, price, label, onClick }) {
  const isBooked = status === 'booked';
  const isSelected = status === 'selected';

  const colors = isBooked
    ? 'text-zinc-400 cursor-not-allowed'
    : isSelected
    ? 'text-[#5815FD] cursor-pointer scale-105'
    : 'text-emerald-600 hover:text-emerald-700 cursor-pointer hover:-translate-y-0.5';

  const fill = isBooked
    ? '#E4E4E7'
    : isSelected
    ? '#5815FD'
    : '#ECFDF5';

  const stroke = isBooked
    ? '#A1A1AA'
    : isSelected
    ? '#430DC9'
    : '#10B981';

  const numColor = isBooked
    ? '#71717A'
    : isSelected
    ? '#FFFFFF'
    : '#047857';

  return (
    <button
      type="button"
      disabled={isBooked}
      onClick={onClick}
      aria-label={`Seat ${label} ${type || ''} ₹${price} ${status}`}
      title={
        isBooked
          ? `${label} • Booked`
          : `${label} • ${type || 'Standard'} • ₹${price}`
      }
      className={`group relative flex flex-col items-center justify-center transition-all duration-150 focus:outline-none ${colors}`}
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 sm:w-9 sm:h-9"
      >
        {/* Backrest */}
        <path
          d="M7 10C7 6.68629 9.68629 4 13 4H23C26.3137 4 29 6.68629 29 10V22H7V10Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.75"
        />
        {/* Left & Right Armrests */}
        <rect
          x="3"
          y="14"
          width="4"
          height="13"
          rx="2"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
        />
        <rect
          x="29"
          y="14"
          width="4"
          height="13"
          rx="2"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
        />
        {/* Seat Cushion */}
        <rect
          x="6"
          y="22"
          width="24"
          height="7"
          rx="2.5"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.75"
        />
        {/* Seat Number */}
        <text
          x="18"
          y="16.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill={numColor}
          fontSize="10"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        >
          {seatNumber}
        </text>
      </svg>
    </button>
  );
}
