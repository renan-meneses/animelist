import { useId } from "react";

interface LogoProps {
  className?: string;
}

/**
 * Anime List brand mark — a retro TV with a play button on the
 * rose→violet brand gradient. Also used as the app icon (app/icon.svg).
 */
export function Logo({ className }: LogoProps) {
  const gradientId = useId();
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="Anime List logo"
      className={className}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FB7185" />
          <stop offset=".55" stopColor="#F43F5E" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradientId})`} />
      <path
        d="M21 11 L32 21 M43 11 L32 21"
        stroke="#ffffff"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".9"
      />
      <rect x="13" y="21" width="38" height="28" rx="8" fill="#ffffff" />
      <path d="M28 29 L39 35 L28 41 Z" fill="#E11D48" />
    </svg>
  );
}

export default Logo;
