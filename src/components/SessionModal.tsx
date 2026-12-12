import { Film, Home, Play, RotateCcw, Trophy, Wallet } from 'lucide-react';
import { useState } from 'react';
import { SessionStats } from '../types/game';
import { CoinIcon } from './BrandSvg';

interface SessionModalProps {
  mode: 'paused' | 'gameover';
  coinBalance: number;
  stats: SessionStats;
  canWatchBonusAd?: boolean;
  onWatchBonusAd?: () => Promise<{ rewarded: boolean; error?: string }>;
  onResume: () => void;
  onRestart: () => void;
  onOpenWallet: () => void;
  onExitToTitle: () => void;
}

export function SessionModal({
  mode,
  coinBalance,
  stats,
  canWatchBonusAd = false,
  onWatchBonusAd,
  onResume,
  onRestart,
  onOpenWallet,
  onExitToTitle,
}: SessionModalProps) {
  const [adLoading, setAdLoading] = useState(false);
  const [adStatus, setAdStatus] = useState<string | null>(null);
  const [adClaimed, setAdClaimed] = useState(false);

  const accuracy =
    stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

  const handleBonusAdClick = async () => {
    if (!onWatchBonusAd || adLoading || adClaimed) return;
    setAdLoading(true);
    setAdStatus(null);
    const result = await onWatchBonusAd();
    setAdLoading(false);
    if (result.rewarded) {
      setAdClaimed(true);
      setAdStatus('+100 Koin bonus berhasil ditambahkan!');
    } else if (result.error) {
      setAdStatus(result.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'paused' ? 'Permainan Dijeda' : 'Hasil Sesi Kuis'}
    >
      <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto modal-scroll rounded-2xl border border-white/12 bg-[#111626] p-5 sm:p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center gap-3">
          {mode === 'gameover' ? (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <Trophy className="w-6 h-6" />
            </div>
          ) : (
            <CoinIcon className="w-10 h-10" />
          )}
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {mode === 'paused' ? 'Permainan Dijeda' : 'Sesi Kuis Selesai'}
            </h2>
            <p className="text-xs text-slate-400">
              {mode === 'paused'
                ? 'Ambil napas sejenak atau cek saldo koinmu.'
                : 'Ringkasan perolehan koin dan ketepatan jawabanmu.'}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3">
            <div className="text-[11px] text-slate-400">Jawaban Benar</div>
            <div className="font-mono-num text-lg font-bold text-emerald-400 mt-0.5">
              {stats.correct} / {stats.answered} ({accuracy}%)
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3">
            <div className="text-[11px] text-slate-400">Seri Terbaik</div>
            <div className="font-mono-num text-lg font-bold text-amber-300 mt-0.5">
              ×{stats.bestStreak}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3">
            <div className="text-[11px] text-slate-400">Koin Didapat</div>
            <div className="font-mono-num text-base font-bold text-emerald-400 mt-0.5">
              +{stats.coinsEarned.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3">
            <div className="text-[11px] text-slate-400">Koin Berkurang</div>
            <div className="font-mono-num text-base font-bold text-rose-400 mt-0.5">
              −{stats.coinsLost.toLocaleString('id-ID')}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
          <span className="text-xs font-semibold text-amber-200">Total Saldo Koin Sekarang</span>
          <span className="font-mono-num text-lg font-bold text-amber-300">
            {coinBalance.toLocaleString('id-ID')} Koin
          </span>
        </div>

        {canWatchBonusAd && onWatchBonusAd && (
          <div className="mt-3">
            <button
              type="button"
              disabled={adLoading || adClaimed}
              onClick={handleBonusAdClick}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer"
            >
              <Film className="w-4 h-4" />
              {adClaimed
                ? 'Bonus Iklan Diklaim (+100 Koin)'
                : adLoading
                  ? 'Memuat Iklan...'
                  : 'Tonton Iklan Video (+100 Koin)'}
            </button>
            {adStatus && (
              <p className="mt-1.5 text-center text-[11px] text-slate-300">{adStatus}</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2.5">
          {mode === 'paused' ? (
            <button
              type="button"
              onClick={onResume}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 font-display text-sm font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Lanjut Bermain
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestart}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 font-display text-sm font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Main Lagi
            </button>
          )}

          <button
            type="button"
            onClick={onOpenWallet}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-[#161c2e] py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-500/15 cursor-pointer"
          >
            <Wallet className="w-4 h-4" />
            Tukar Saldo (GoPay · DANA · OVO)
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            {mode === 'paused' && (
              <button
                type="button"
                onClick={onRestart}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ulang Sesi
              </button>
            )}
            <button
              type="button"
              onClick={onExitToTitle}
              className={`flex items-center justify-center gap-1.5 rounded-xl border border-white/12 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 cursor-pointer ${
                mode === 'gameover' ? 'col-span-2' : ''
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
