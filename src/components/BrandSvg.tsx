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
        ARENA KUIS FISIKA · REWARD SALDO E-WALLET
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
  if (provider === 'gopay') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#00AA13" />
        <circle cx="18" cy="18" r="9.5" fill="#FFFFFF" />
        <circle cx="18" cy="18" r="4.5" fill="#00AA13" />
      </svg>
    );
  }
  if (provider === 'dana') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#118EEA" />
        <path
          d="M8.5 14.5C12.5 11.5 16.5 17 20.5 17C23.5 17 26 14.8 27.5 13.5V22.5C25.5 24.5 22.8 25.5 19.5 25.5C15.5 25.5 12 21.5 8.5 22.5V14.5Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="#4C3494" />
      <circle cx="18" cy="18" r="8.5" stroke="#FFFFFF" strokeWidth="4" />
    </svg>
  );
}
