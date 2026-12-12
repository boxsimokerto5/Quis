import { BarChart3, Gift, Play, SlidersHorizontal, Volume2, VolumeX, Wallet } from 'lucide-react';
import { QUIZ_CATEGORIES } from '../data/quizQuestions';
import { GameMode, QuizCategory } from '../types/game';
import { CoinIcon, KoinKuisLogoLockup } from './BrandSvg';

interface TitleScreenProps {
  coinBalance: number;
  selectedMode: GameMode;
  selectedCategory: QuizCategory;
  muted: boolean;
  hasClaimableReward: boolean;
  onSelectMode: (mode: GameMode) => void;
  onSelectCategory: (cat: QuizCategory) => void;
  onStart: () => void;
  onOpenWallet: () => void;
  onOpenMissions: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
}

export function TitleScreen({
  coinBalance,
  selectedMode,
  selectedCategory,
  muted,
  hasClaimableReward,
  onSelectMode,
  onSelectCategory,
  onStart,
  onOpenWallet,
  onOpenMissions,
  onOpenStats,
  onOpenSettings,
  onToggleMute,
}: TitleScreenProps) {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-5 sm:p-8 lg:p-10">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onOpenWallet}
          className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-[#0f1422]/90 px-4 py-2.5 text-left transition-transform duration-150 hover:scale-[1.02] hover:border-amber-400/60 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
        >
          <CoinIcon className="w-6 h-6 shrink-0" />
          <div>
            <div className="text-[11px] font-medium text-slate-400 leading-none">
              Total Saldo Koin
            </div>
            <div className="font-mono-num text-base font-bold text-amber-300 mt-0.5 leading-tight">
              {coinBalance.toLocaleString('id-ID')} Koin
            </div>
          </div>
          <span className="ml-2 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300 whitespace-nowrap">
            Tukar
          </span>
        </button>

        {/* Top-Right Game Menus */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenMissions}
            className={`flex h-11 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              hasClaimableReward
                ? 'border-amber-400/60 bg-amber-500/18 text-amber-200 hover:bg-amber-500/25'
                : 'border-white/12 bg-[#0f1422]/90 text-slate-200 hover:border-white/25 hover:text-white'
            }`}
          >
            <Gift className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Misi & Bonus</span>
            {hasClaimableReward && (
              <span className="font-mono-num text-[11px] font-bold text-emerald-300">
                Klaim
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Statistik Pemain"
            className="flex h-11 items-center gap-2 rounded-xl border border-white/12 bg-[#0f1422]/90 px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline">Statistik</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Pengaturan Game"
            className="flex h-11 items-center gap-2 rounded-xl border border-white/12 bg-[#0f1422]/90 px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-slate-300" />
            <span className="hidden md:inline">Pengaturan</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-[#0f1422]/90 text-slate-200 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Left Negative-Space Hero Lockup */}
      <div className="my-auto max-w-md pointer-events-auto">
        <KoinKuisLogoLockup />

        <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
          Jawab benar untuk memicu hujan koin 3D (<span className="text-emerald-400 font-semibold">+100 s/d +275 Koin</span>), hati-hati jika salah saldo berkurang (<span className="text-rose-400 font-semibold">−50 Koin</span>). Tersedia <span className="text-amber-300 font-semibold">5.000+ variasi soal acak</span> siap ditukar ke GoPay, DANA, atau OVO.
        </p>

        {/* Mode Selector */}
        <div className="mt-6">
          <div className="text-xs font-semibold text-slate-400 mb-2">Mode Permainan</div>
          <div className="inline-flex rounded-xl border border-white/10 bg-[#0f1422]/95 p-1 gap-1">
            <button
              type="button"
              onClick={() => onSelectMode('classic')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedMode === 'classic'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              Klasik (10 Soal)
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('marathon')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedMode === 'marathon'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              Maraton (50 Soal)
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-400 mb-2">Kategori Kuis</div>
          <div className="flex flex-wrap gap-1.5">
            {QUIZ_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                    : 'border-white/10 bg-[#0f1422]/90 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Primary CTA Row */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="flex items-center gap-2.5 rounded-xl bg-amber-500 px-6 py-3.5 font-display text-base font-bold text-slate-950 transition-transform duration-150 hover:bg-amber-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            Mulai Kuis
          </button>

          <button
            type="button"
            onClick={onOpenWallet}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#121829]/95 px-5 py-3.5 text-sm font-semibold text-slate-100 transition-colors hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
          >
            <Wallet className="w-4 h-4 text-amber-400" />
            Tukar GoPay · DANA · OVO
          </button>
        </div>
      </div>

      {/* Single Flat Control-Hint Line */}
      <div className="text-xs text-slate-400 font-medium">
        Enter / Space Mulai · Klik Pedestal 3D atau Tekan A–D / 1–4 untuk Menjawab · Seret untuk Putar Kamera · Klik Lantai untuk Pantulkan Koin
      </div>
    </div>
  );
}
