import { useEffect, useState } from 'react';
import { KoinKuisLogoLockup } from './BrandSvg';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [progress, setProgress] = useState(12);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1350;

    let raf = 0;
    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, 12 + (elapsed / duration) * 88);
      setProgress(pct);
      if (elapsed < duration) {
        raf = requestAnimationFrame(step);
      } else {
        setFading(true);
      }
    };
    raf = requestAnimationFrame(step);

    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, duration + 320);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    setFading(true);
    window.setTimeout(onFinish, 180);
  };

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0e17] px-6 transition-opacity duration-300 cursor-pointer ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-label="Memuat KoinKuis 3D"
    >
      <div className="flex flex-col items-center max-w-sm w-full">
        <div className="w-full flex justify-center">
          <KoinKuisLogoLockup />
        </div>

        <div className="mt-8 w-full max-w-[260px]">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-amber-400 transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span>Menyiapkan Arena Fisika 3D</span>
            <span className="font-mono-num text-amber-300 font-semibold">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="mt-8 text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
        >
          Ketuk di mana saja untuk masuk
        </button>
      </div>
    </div>
  );
}
