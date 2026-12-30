interface LogoProps {
  className?: string;
}

/**
 * Original Sizeforge Docs SVG logo: a stylized orange forge hammer resting
 * across a folded-corner dark navy document page with a teal corner accent.
 */
export function SizeforgeLogo({ className = 'w-8 h-8' }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 10C12 7.79086 13.7909 6 16 6H36L50 20V54C50 56.2091 48.2091 58 46 58H16C13.7909 58 12 56.2091 12 54V10Z"
        fill="#0F172A"
      />
      <path d="M17 11H34V22H45V53H17V11Z" fill="#FFFFFF" />
      <path d="M36 6L50 20H38C36.8954 20 36 19.1046 36 18V6Z" fill="#0F766E" />
      <rect x="21" y="39" width="19" height="3" rx="1.5" fill="#CBD5E1" />
      <rect x="21" y="45" width="13" height="3" rx="1.5" fill="#CBD5E1" />
      <g transform="rotate(-34 31 28)">
        <rect x="29" y="25" width="5.5" height="23" rx="2.5" fill="#0F172A" />
        <path
          d="M18 16C18 14.3431 19.3431 13 21 13H41C43.2091 13 45 14.7909 45 17V22C45 24.2091 43.2091 26 41 26H21C19.3431 26 18 24.6569 18 23V16Z"
          fill="#EA580C"
        />
        <rect x="22" y="15.5" width="18" height="2.5" rx="1.25" fill="#FDBA74" fillOpacity="0.7" />
      </g>
    </svg>
  );
}
