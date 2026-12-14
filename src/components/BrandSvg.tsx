import { EWalletProvider } from '../types/game';

export function CoinIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#B45309" />
      <circle cx="16" cy="16" r="12" fill="url(#coinGrad)" />
      <circle cx="16" cy="16" r="9.5" stroke="#FEF08A" strokeWidth="1.2" strokeOpacity="0.7" />
      <path
        d="M12.6 10.5H15.2V15.1L19.1 10.5H22.2L17.4 15.8L22.4 21.5H19.1L15.2 16.8V21.5H12.6V10.5Z"
        fill="#78350F"
      />
      <defs>
        <linearGradient id="coinGrad" x1="5" y1="4" x2="27" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF08A" />
          <stop offset="0.5" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function KoinKuisLogoLockup() {
  return (
    <svg
      viewBox="0 0 380 88"
      fill="none"
      className="w-full max-w-[340px] h-auto"
      role="img"
      aria-label="KoinKuis 3D"
    >
      {/* Emblem hexagon + coin */}
      <path
        d="M36 8L62 23V53L36 68L10 53V23L36 8Z"
        fill="#151B2C"
        stroke="#F59E0B"
        strokeWidth="2.5"
      />
      <circle cx="36" cy="38" r="18" fill="url(#logoCoin)" />
      <circle cx="36" cy="38" r="14" stroke="#FEF08A" strokeWidth="1.4" strokeOpacity="0.65" />
      <path
        d="M30.5 29.5H34.2V36.4L40.1 29.5H44.6L37.4 37.6L44.9 46.5H40.1L34.2 39.2V46.5H30.5V29.5Z"
        fill="#78350F"
      />

      {/* Wordmark */}
      <text
        x="78"
        y="46"
        fill="#F8FAFC"
        fontFamily="Outfit, sans-serif"
        fontWeight="800"
        fontSize="36"
        letterSpacing="-0.8"
      >
        KoinKuis
      </text>
      <text
        x="234"
        y="46"
        fill="#FBBF24"
        fontFamily="Outfit, sans-serif"
        fontWeight="800"
        fontSize="36"
        letterSpacing="-0.5"
      >
        3D
      </text>

      {/* Clean unboxed editorial kicker */}
      <text
        x="79"
        y="68"
        fill="#94A3B8"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="600"
        fontSize="12.5"
        letterSpacing="1.6"
      >
        ARENA KUIS FISIKA · KUMPULKAN KOIN REWARD
      </text>

      <defs>
        <linearGradient id="logoCoin" x1="20" y1="20" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF08A" />
          <stop offset="0.55" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function WalletProviderLogo({
  provider,
  className = 'w-8 h-8',
}: {
  provider: EWalletProvider;
  className?: string;
}) {
  if (provider === 'voucher') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#0F766E" />
        <rect x="8.5" y="11.5" width="19" height="13" rx="2.5" stroke="#CCFBF1" strokeWidth="2" />
        <path d="M14.5 11.5V24.5" stroke="#CCFBF1" strokeWidth="1.8" strokeDasharray="2.5 2" />
        <circle cx="21.5" cy="18" r="2" fill="#CCFBF1" />
      </svg>
    );
  }
  if (provider === 'bank') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#1D4ED8" />
        <path d="M18 9L27 14H9L18 9Z" fill="#DBEAFE" />
        <path d="M11.5 16V23M18 16V23M24.5 16V23" stroke="#DBEAFE" strokeWidth="2" strokeLinecap="round" />
        <rect x="9" y="24.5" width="18" height="2" rx="1" fill="#DBEAFE" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="#B45309" />
      <rect x="9" y="11" width="18" height="14" rx="2.5" stroke="#FEF3C7" strokeWidth="2" />
      <path d="M21 16H27V20H21C19.9 20 19 19.1 19 18C19 16.9 19.9 16 21 16Z" fill="#FEF3C7" />
    </svg>
  );
}
