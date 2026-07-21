export const SephoraLogo = ({ className = "w-8 h-8" }: { className?: string }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* S shape in Sephora style */}
      <path
        d="M50 10 L30 25 L30 40 L50 55 L70 40 L70 25 Z"
        fill="#C9A962"
        stroke="#000000"
        strokeWidth="2"
      />
      <path
        d="M50 45 L70 60 L70 75 L50 90 L30 75 L30 60 Z"
        fill="#C9A962"
        stroke="#000000"
        strokeWidth="2"
      />

      {/* Center accent */}
      <circle cx="50" cy="50" r="8" fill="#000000" />
      <circle cx="50" cy="50" r="5" fill="#C9A962" />
    </svg>
  );
};
