interface LogoProps {
  size?: number;
  className?: string;
  showWordmark?: boolean;
}

export default function Logo({ size = 48, className = "", showWordmark = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Icon: stylised pot/bowl with steam on rounded-square Saffron bg */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Rounded square background */}
        <rect width="48" height="48" rx="12" fill="#C8441A" />
        {/* Bowl body */}
        <ellipse cx="24" cy="31" rx="13" ry="5" fill="#E8A020" />
        <path
          d="M11 29 Q11 38 24 38 Q37 38 37 29"
          fill="#E8A020"
          stroke="#C8441A"
          strokeWidth="0.5"
        />
        {/* Bowl rim highlight */}
        <ellipse cx="24" cy="29" rx="13" ry="4" fill="#FDF3DC" opacity="0.25" />
        {/* Steam lines */}
        <path d="M18 23 Q17 20 18 17 Q19 14 18 11" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.9" />
        <path d="M24 22 Q23 19 24 16 Q25 13 24 10" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.9" />
        <path d="M30 23 Q29 20 30 17 Q31 14 30 11" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.9" />
      </svg>

      {showWordmark && (
        <span
          className="font-medium text-charcoal leading-none"
          style={{ fontSize: size * 0.45 }}
        >
          Addakhana
        </span>
      )}
    </div>
  );
}
