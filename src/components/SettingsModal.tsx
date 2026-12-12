import { useState } from 'react';
import { SlidersHorizontal, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { GameSettings } from '../types/game';

interface SettingsModalProps {
  settings: GameSettings;
  muted: boolean;
  onUpdateSettings: (next: GameSettings) => void;
  onToggleMute: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const DURATIONS: (10 | 15 | 20)[] = [10, 15, 20];

export function SettingsModal({
  settings,
  muted,
  onUpdateSettings,
  onToggleMute,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan & Panduan"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#111626] text-slate-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-slate-200">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white leading-tight">
                Pengaturan & Panduan
              </h2>
              <p className="text-xs text-slate-400">Sesuaikan audio, timer, dan kontrol</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/25 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Audio Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#161c2e] px-4 py-3">
            <div>
              <div className="text-sm font-bold text-white">Efek Suara & Audio Fisika</div>
              <div className="text-xs text-slate-400">Dentingan koin 3D dan nada jawaban</div>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                muted
                  ? 'border border-white/15 bg-white/5 text-slate-300'
                  : 'bg-amber-500 text-slate-950'
              }`}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {muted ? 'Mati' : 'Aktif'}
            </button>
          </div>

          {/* Timer Duration */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">
              Waktu Menjawab per Soal
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DURATIONS.map((sec) => {
                const active = settings.questionDurationSec === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, questionDurationSec: sec })}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-[#161c2e] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {sec} Detik
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rules & Controls Guide */}
          <div className="rounded-xl border border-white/10 bg-[#0d111d] p-3.5 text-xs text-slate-300 space-y-1.5 leading-relaxed">
            <div className="font-bold text-white">Aturan & Kontrol Arena 3D</div>
            <p>• Jawab benar: +50 Koin per soal.</p>
            <p>• Jawab salah / waktu habis: −30 Koin.</p>
            <p>• Penukaran e-wallet mulai dari 10.000 Koin = Rp 5.000.</p>
            <p>• Klik langsung pedestal A/B/C/D di scene 3D atau tekan tombol A–D / 1–4.</p>
            <p>• Tekan H untuk menyembunyikan panel bawah agar pemandangan 3D lebih luas.</p>
          </div>

          {/* Reset Progress */}
          <div className="pt-1 border-t border-white/10">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-950/40 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Reset Semua Data & Saldo Lokal
              </button>
            ) : (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/35 p-3 space-y-2.5">
                <p className="text-xs text-rose-200 text-center">
                  Yakin reset saldo koin, riwayat penukaran, dan statistik ke awal?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-white/15 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                      onClose();
                    }}
                    className="rounded-lg bg-rose-500 py-2 text-xs font-bold text-white hover:bg-rose-400 cursor-pointer"
                  >
                    Ya, Reset Data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
