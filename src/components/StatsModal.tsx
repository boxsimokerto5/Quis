import { Award, BarChart3, X } from 'lucide-react';
import { PlayerProfile, RedemptionRecord } from '../types/game';

interface StatsModalProps {
  coinBalance: number;
  profile: PlayerProfile;
  history: RedemptionRecord[];
  onClose: () => void;
}

export function StatsModal({ coinBalance, profile, history, onClose }: StatsModalProps) {
  const accuracy =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : 0;

  const totalRedeemedIdr = history.reduce((sum, r) => sum + r.idrAmount, 0);

  const badges = [
    {
      title: 'Langkah Pertama',
      desc: 'Mainkan 1 sesi kuis',
      unlocked: profile.gamesPlayed >= 1,
    },
    {
      title: 'Otak Encer',
      desc: 'Jawab benar 15 soal',
      unlocked: profile.totalCorrect >= 15,
    },
    {
      title: 'Raja Kombo',
      desc: 'Capai seri ×5 berturut-turut',
      unlocked: profile.bestStreakEver >= 5,
    },
    {
      title: 'Kolektor Koin',
      desc: 'Kumpulkan 2.000+ Koin',
      unlocked: profile.totalCoinsEarned >= 2000,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Statistik & Pencapaian"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#111626] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white leading-tight">
                Statistik & Pencapaian
              </h2>
              <p className="text-xs text-slate-400">
                Rekam jejak permainanmu di KoinKuis 3D
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup statistik"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/25 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="modal-scroll overflow-y-auto p-5 space-y-5">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3.5">
              <div className="text-[11px] text-slate-400">Total Sesi Selesai</div>
              <div className="font-mono-num text-xl font-bold text-white mt-0.5">
                {profile.gamesPlayed}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3.5">
              <div className="text-[11px] text-slate-400">Akurasi Keseluruhan</div>
              <div className="font-mono-num text-xl font-bold text-emerald-400 mt-0.5">
                {accuracy}% ({profile.totalCorrect}/{profile.totalAnswered})
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3.5">
              <div className="text-[11px] text-slate-400">Seri Terbaik</div>
              <div className="font-mono-num text-xl font-bold text-amber-300 mt-0.5">
                ×{profile.bestStreakEver}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3.5">
              <div className="text-[11px] text-slate-400">Total Koin Diraih</div>
              <div className="font-mono-num text-xl font-bold text-amber-300 mt-0.5">
                {profile.totalCoinsEarned.toLocaleString('id-ID')}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3.5">
              <div className="text-[11px] text-slate-400">Saldo Saat Ini</div>
              <div className="font-mono-num text-lg font-bold text-white mt-0.5">
                {coinBalance.toLocaleString('id-ID')} Koin
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#161c2e] p-3.5">
              <div className="text-[11px] text-slate-400">Total Ditukar (Simulasi)</div>
              <div className="font-mono-num text-lg font-bold text-emerald-400 mt-0.5">
                Rp {totalRedeemedIdr.toLocaleString('id-ID')}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-300 mb-2.5 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              Lencana Pencapaian
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {badges.map((b) => (
                <div
                  key={b.title}
                  className={`rounded-xl border p-3 ${
                    b.unlocked
                      ? 'border-amber-400/50 bg-amber-500/12'
                      : 'border-white/8 bg-[#141928] opacity-55'
                  }`}
                >
                  <div className="text-xs font-bold text-white">{b.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{b.desc}</div>
                  <div
                    className={`text-[11px] font-semibold mt-1.5 ${
                      b.unlocked ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {b.unlocked ? 'Terbuka' : 'Terkunci'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
