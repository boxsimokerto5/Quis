import { CheckCircle2, Gift, Sparkles, X } from 'lucide-react';
import { PlayerProfile, RedemptionRecord } from '../types/game';
import { CoinIcon } from './BrandSvg';

interface MissionDef {
  id: string;
  title: string;
  description: string;
  reward: number;
  current: number;
  target: number;
}

interface MissionsModalProps {
  profile: PlayerProfile;
  history: RedemptionRecord[];
  todayStr: string;
  onClaimDaily: () => void;
  onClaimMission: (missionId: string, reward: number) => void;
  onClose: () => void;
}

export function MissionsModal({
  profile,
  history,
  todayStr,
  onClaimDaily,
  onClaimMission,
  onClose,
}: MissionsModalProps) {
  const dailyClaimed = profile.lastDailyClaimDate === todayStr;
  const dailyReward = 150 + Math.min(profile.dailyStreakDays, 6) * 25;

  const missions: MissionDef[] = [
    {
      id: 'm-correct-5',
      title: 'Pemburu Koin Pemula',
      description: 'Jawab benar minimal 5 soal secara keseluruhan.',
      reward: 150,
      current: profile.totalCorrect,
      target: 5,
    },
    {
      id: 'm-streak-3',
      title: 'Kombo Beruntun ×3',
      description: 'Capai seri 3 jawaban benar berturut-turut.',
      reward: 200,
      current: profile.bestStreakEver,
      target: 3,
    },
    {
      id: 'm-games-3',
      title: 'Penantang Arena',
      description: 'Selesaikan 3 sesi kuis di mode Klasik atau Maraton.',
      reward: 250,
      current: profile.gamesPlayed,
      target: 3,
    },
    {
      id: 'm-correct-25',
      title: 'Master KoinKuis',
      description: 'Kumpulkan total 25 jawaban benar di semua kategori.',
      reward: 500,
      current: profile.totalCorrect,
      target: 25,
    },
    {
      id: 'm-redeem-1',
      title: 'Penukaran Pertama',
      description: 'Tukarkan koin ke GoPay, DANA, atau OVO minimal 1 kali.',
      reward: 150,
      current: history.length,
      target: 1,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Misi & Bonus Harian"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#111626] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white leading-tight">
                Misi & Bonus Harian
              </h2>
              <p className="text-xs text-slate-400">
                Selesaikan target untuk klaim tambahan koin gratis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal misi"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/25 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="modal-scroll overflow-y-auto p-5 space-y-4">
          {/* Daily Check-in Card */}
          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CoinIcon className="w-10 h-10 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-white">
                    Bonus Hadir Harian
                  </span>
                  <span className="text-xs font-semibold text-amber-300">
                    · Hari ke-{profile.dailyStreakDays + (dailyClaimed ? 0 : 1)}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Klaim hadiah harianmu sebesar{' '}
                  <span className="font-mono-num font-bold text-amber-300">
                    +{dailyReward} Koin
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={dailyClaimed}
              onClick={onClaimDaily}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                dailyClaimed
                  ? 'border border-emerald-500/30 bg-emerald-950/50 text-emerald-300 cursor-default'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer'
              }`}
            >
              {dailyClaimed ? 'Sudah Diklaim' : 'Klaim Bonus'}
            </button>
          </div>

          {/* Missions List */}
          <div className="space-y-2.5">
            {missions.map((m) => {
              const claimed = profile.claimedMissionIds.includes(m.id);
              const completed = m.current >= m.target;
              const pct = Math.min(100, Math.round((m.current / m.target) * 100));

              return (
                <div
                  key={m.id}
                  className="rounded-xl border border-white/10 bg-[#161c2e] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white truncate">{m.title}</span>
                      <span className="font-mono-num text-xs font-semibold text-amber-300 whitespace-nowrap">
                        +{m.reward} Koin
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{m.description}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${
                            completed ? 'bg-emerald-400' : 'bg-amber-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-400">
                        {Math.min(m.current, m.target)}/{m.target}
                      </span>
                    </div>
                  </div>

                  {claimed ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Diklaim
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!completed}
                      onClick={() => onClaimMission(m.id, m.reward)}
                      className={`shrink-0 flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                        completed
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer'
                          : 'border border-white/10 bg-white/5 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Klaim
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
