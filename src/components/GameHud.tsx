import { ChevronDown, ChevronUp, Pause, RotateCcw, Volume2, VolumeX, Wallet, ArrowRight } from 'lucide-react';
import { AnswerFeedback, QuizQuestion } from '../types/game';
import { CoinIcon } from './BrandSvg';

interface GameHudProps {
  coinBalance: number;
  lastCoinDelta: { amount: number; key: number } | null;
  streak: number;
  questionIndex: number;
  totalQuestions: number;
  question: QuizQuestion;
  timeLeft: number;
  maxTime: number;
  feedback: AnswerFeedback | null;
  hoveredPedestal: number | null;
  dockCollapsed: boolean;
  muted: boolean;
  onSelectAnswer: (index: number) => void;
  onHoverOption: (index: number | null) => void;
  onNextQuestion: () => void;
  onToggleDock: () => void;
  onPause: () => void;
  onOpenWallet: () => void;
  onToggleMute: () => void;
  onResetCamera: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function GameHud({
  coinBalance,
  lastCoinDelta,
  streak,
  questionIndex,
  totalQuestions,
  question,
  timeLeft,
  maxTime,
  feedback,
  hoveredPedestal,
  dockCollapsed,
  muted,
  onSelectAnswer,
  onHoverOption,
  onNextQuestion,
  onToggleDock,
  onPause,
  onOpenWallet,
  onToggleMute,
  onResetCamera,
}: GameHudProps) {
  const timerPct = Math.max(0, Math.min(100, (timeLeft / maxTime) * 100));
  const timerUrgent = timeLeft <= 4 && !feedback;

  return (
    <div className="fixed inset-0 z-10 h-[100dvh] pointer-events-none flex flex-col justify-between p-2.5 sm:p-5">
      {/* Top Perimeter HUD */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3 shrink-0">
        {/* Row 1 on mobile: Balance (Left) + Action Icons (Right) */}
        <div className="flex items-center justify-between gap-2 sm:contents">
          {/* Top-Left: Total Saldo Koin + Streak */}
          <div className="relative pointer-events-auto sm:order-1 flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-[#0e1320]/92 px-3 py-1.5 sm:px-3.5 sm:py-2">
            <CoinIcon className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
            <div>
              <div className="text-[10px] sm:text-[11px] font-medium text-slate-400 leading-none">
                Saldo Koin
              </div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="font-mono-num text-base sm:text-xl font-bold text-amber-300 leading-none">
                  {coinBalance.toLocaleString('id-ID')}
                </span>
                {streak > 0 && (
                  <span className="text-[11px] sm:text-xs font-semibold text-emerald-400 whitespace-nowrap">
                    · ×{streak}
                  </span>
                )}
              </div>
            </div>

            {lastCoinDelta && (
              <div
                key={lastCoinDelta.key}
                className={`animate-coin-delta pointer-events-none absolute -bottom-6 left-3 font-mono-num text-xs sm:text-sm font-bold ${
                  lastCoinDelta.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {lastCoinDelta.amount >= 0 ? `+${lastCoinDelta.amount}` : lastCoinDelta.amount} Koin
              </div>
            )}
          </div>

          {/* Top-Right: Wallet, Reset Cam, Mute, Pause */}
          <div className="pointer-events-auto sm:order-3 flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onOpenWallet}
              aria-label="Tukar Koin"
              className="flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border border-amber-500/35 bg-[#0e1320]/92 px-2.5 sm:px-3.5 text-xs font-semibold text-amber-300 transition-colors hover:border-amber-400/70 hover:bg-amber-500/15 whitespace-nowrap cursor-pointer"
            >
              <Wallet className="w-4 h-4" />
              <span className="hidden sm:inline">Tukar Koin</span>
            </button>

            <button
              type="button"
              onClick={onResetCamera}
              title="Reset Kamera"
              aria-label="Reset posisi kamera"
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/12 bg-[#0e1320]/92 text-slate-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Nyalakan Suara' : 'Matikan Suara'}
              aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/12 bg-[#0e1320]/92 text-slate-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onPause}
              title="Jeda (Esc)"
              aria-label="Jeda permainan"
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/12 bg-[#0e1320]/92 text-slate-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question Counter & Countdown */}
        <div className="pointer-events-auto sm:order-2 w-full sm:w-auto sm:min-w-[270px] rounded-xl border border-white/12 bg-[#0e1320]/92 px-3.5 py-1.5 sm:px-4 sm:py-2">
          <div className="flex items-center justify-between gap-3 text-[11px] sm:text-xs">
            <span className="font-semibold text-slate-200 whitespace-nowrap">
              Soal {questionIndex + 1} / {totalQuestions}
            </span>
            <span className="text-slate-400 truncate">{question.category}</span>
            <span
              className={`font-mono-num font-bold whitespace-nowrap ${
                timerUrgent ? 'text-rose-400' : 'text-amber-300'
              }`}
            >
              {Math.ceil(timeLeft)}d
            </span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full transition-[width] duration-150 ${
                timerUrgent ? 'bg-rose-500' : 'bg-amber-400'
              }`}
              style={{ width: `${timerPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Collapsible Quiz Dock */}
      <div className="flex flex-col items-center w-full shrink-0">
        <button
          type="button"
          onClick={onToggleDock}
          className="pointer-events-auto mb-1 flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/12 bg-[#0e1320]/94 px-3.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Tampilkan Panel Kuis (H)
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Sembunyikan Panel (H)
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-[860px] max-h-[55dvh] sm:max-h-none overflow-y-auto overscroll-contain modal-scroll rounded-2xl border border-white/12 bg-[#0e1320]/94 p-3 sm:p-5 shadow-2xl">
            {/* Question */}
            <h2 className="font-display text-sm sm:text-xl font-bold text-slate-50 leading-snug">
              {question.question}
            </h2>

            {/* 4 Interactive Answer Buttons (synchronized with 3D pedestals) */}
            <div className="mt-2.5 sm:mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2.5">
              {question.options.map((optText, idx) => {
                const isSelected = feedback?.selectedIndex === idx;
                const isCorrectOpt = feedback?.correctIndex === idx;
                const isHovered3D = hoveredPedestal === idx && !feedback;

                let btnStyle =
                  'border-white/12 bg-[#161d31] text-slate-100 hover:border-amber-400/70 hover:bg-[#1e2742]';
                let badgeStyle = 'bg-white/10 text-amber-300';

                if (isHovered3D) {
                  btnStyle = 'border-amber-400 bg-[#232b45] text-white';
                  badgeStyle = 'bg-amber-400 text-slate-950';
                }

                if (feedback) {
                  if (isCorrectOpt) {
                    btnStyle = 'border-emerald-400 bg-emerald-950/80 text-emerald-100';
                    badgeStyle = 'bg-emerald-400 text-slate-950';
                  } else if (isSelected && !feedback.isCorrect) {
                    btnStyle = 'border-rose-400 bg-rose-950/80 text-rose-100';
                    badgeStyle = 'bg-rose-400 text-slate-950';
                  } else {
                    btnStyle = 'border-white/5 bg-[#121726]/70 text-slate-500';
                    badgeStyle = 'bg-white/5 text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => onSelectAnswer(idx)}
                    onMouseEnter={() => !feedback && onHoverOption(idx)}
                    onMouseLeave={() => !feedback && onHoverOption(null)}
                    className={`flex items-center gap-2.5 sm:gap-3 rounded-xl border px-3 py-2 sm:px-3.5 sm:py-3 text-left transition-all duration-150 min-h-[42px] sm:min-h-[48px] cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    <span
                      className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold ${badgeStyle}`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-xs sm:text-sm font-medium leading-snug">{optText}</span>
                  </button>
                );
              })}
            </div>

            {/* Answer Feedback & Next Button (CTA placed first on mobile so never missed) */}
            {feedback && (
              <div className="mt-2.5 sm:mt-3.5 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 rounded-xl border border-white/10 bg-[#141a2c] px-3.5 py-2.5 sm:px-4 sm:py-3">
                <div className="text-xs sm:text-sm leading-relaxed">
                  <span
                    className={`font-bold ${
                      feedback.isCorrect ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {feedback.isTimeout
                      ? 'Waktu Habis! (−30 Koin)'
                      : feedback.isCorrect
                        ? `Benar! (+${feedback.coinDelta} Koin)`
                        : 'Kurang Tepat! (−30 Koin)'}
                  </span>{' '}
                  <span className="text-slate-300">{feedback.explanation}</span>
                </div>

                <button
                  type="button"
                  onClick={onNextQuestion}
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap cursor-pointer"
                >
                  {questionIndex + 1 < totalQuestions ? 'Soal Berikutnya' : 'Lihat Hasil'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
