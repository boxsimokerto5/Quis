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
    <div className="fixed inset-0 z-10 h-[100dvh] overflow-y-auto overscroll-contain lg:overflow-visible pointer-events-none flex flex-col justify-between p-3.5 sm:p-6 lg:p-10 modal-scroll">
      {/* Top Perimeter Bar: Balance (Left) + Mute (Right) */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenWallet}
          className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-[#0d1220]/92 px-3.5 py-2 text-left transition-transform duration-150 hover:scale-[1.02] hover:border-amber-400/60 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
        >
          <CoinIcon className="w-6 h-6 shrink-0" />
          <div>
            <div className="text-[10px] sm:text-[11px] font-medium text-slate-400 leading-none">
              Total Saldo Koin
            </div>
            <div className="font-mono-num text-sm sm:text-base font-bold text-amber-300 mt-0.5 leading-tight">
              {coinBalance.toLocaleString('id-ID')} Koin
            </div>
          </div>
          <span className="ml-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300 whitespace-nowrap">
            Tukar
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
          className="pointer-events-auto flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-white/12 bg-[#0d1220]/92 text-slate-200 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Content Area: Open 3D Showcase above on Mobile / Left Structured Panel on Desktop */}
      <div className="mt-20 sm:mt-28 lg:my-auto w-full max-w-[460px] mx-auto lg:mx-0 pointer-events-auto">
        <div className="rounded-2xl border border-white/12 bg-[#0d1220]/94 p-4 sm:p-6 shadow-2xl">
          {/* Bespoke SVG Lockup */}
          <div className="max-w-[260px] sm:max-w-[300px]">
            <KoinKuisLogoLockup />
          </div>

          {/* Crisp Single-Line Unboxed Rule Summary */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300 font-medium">
            <span className="text-emerald-400 font-semibold">Benar +50 Koin</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-rose-400 font-semibold">Salah −30 Koin</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-amber-300 font-semibold">5.000+ Soal Acak</span>
          </div>

          {/* Mode Selector (2-Column Segmented Control) */}
          <div className="mt-4">
            <div className="text-[11px] font-semibold text-slate-400 mb-1.5">Mode Permainan</div>
            <div className="grid grid-cols-2 rounded-xl border border-white/10 bg-[#090d18] p-1 gap-1">
              <button
                type="button"
                onClick={() => onSelectMode('classic')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedMode === 'classic'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Klasik · 10 Soal
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('marathon')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedMode === 'marathon'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Maraton · 50 Soal
              </button>
            </div>
          </div>

          {/* Category Rail (1-Row Swipe on Mobile, Clean Wrap on Desktop) */}
          <div className="mt-3.5">
            <div className="text-[11px] font-semibold text-slate-400 mb-1.5">Kategori Kuis</div>
            <div className="flex lg:flex-wrap gap-1.5 overflow-x-auto lg:overflow-visible no-scrollbar pb-0.5">
              {QUIZ_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? 'border-amber-400/75 bg-amber-500/20 text-amber-200'
                      : 'border-white/10 bg-[#141a2c] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Dominant Primary CTA */}
          <button
            type="button"
            onClick={onStart}
            className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-xl bg-amber-500 px-6 py-3.5 font-display text-base font-bold text-slate-950 transition-transform duration-150 hover:bg-amber-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            Mulai Kuis Sekarang
          </button>

          {/* Symmetrical 4-Action Menu Dock */}
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={onOpenWallet}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#141a2c] py-2.5 px-1 text-[11px] font-semibold text-slate-200 transition-colors hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
            >
              <Wallet className="w-4 h-4 text-amber-400" />
              <span className="truncate max-w-full">Dompet</span>
            </button>

            <button
              type="button"
              onClick={onOpenMissions}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                hasClaimableReward
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                  : 'border-white/10 bg-[#141a2c] text-slate-200 hover:border-white/25 hover:text-white'
              }`}
            >
              <Gift className="w-4 h-4 text-emerald-400" />
              <span className="truncate max-w-full">
                {hasClaimableReward ? 'Misi · Klaim' : 'Misi'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenStats}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#141a2c] py-2.5 px-1 text-[11px] font-semibold text-slate-200 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-sky-400" />
              <span className="truncate max-w-full">Statistik</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#141a2c] py-2.5 px-1 text-[11px] font-semibold text-slate-200 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-slate-300" />
              <span className="truncate max-w-full">Atur</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Single Control-Hint Line (Desktop) */}
      <div className="hidden lg:block text-xs text-slate-400 font-medium shrink-0 pt-2">
        Enter / Space Mulai · Klik Pedestal 3D atau Tekan A–D / 1–4 untuk Menjawab · Seret untuk Putar Kamera · Klik Lantai untuk Pantulkan Koin
      </div>
    </div>
  );
}
