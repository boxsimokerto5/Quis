import React, { useState } from 'react';
import { CheckCircle2, Film, History, X } from 'lucide-react';
import { EWalletProvider, ExchangeTier, RedemptionRecord } from '../types/game';
import { CoinIcon, WalletProviderLogo } from './BrandSvg';

export const EXCHANGE_TIERS: ExchangeTier[] = [
  { id: 'tier-5k', coins: 10000, idr: 5000, label: 'Rp 5.000' },
  { id: 'tier-10k', coins: 20000, idr: 10000, label: 'Rp 10.000' },
  { id: 'tier-25k', coins: 50000, idr: 25000, label: 'Rp 25.000' },
  { id: 'tier-50k', coins: 100000, idr: 50000, label: 'Rp 50.000' },
];

const PROVIDERS: { id: EWalletProvider; name: string; accent: string }[] = [
  { id: 'gopay', name: 'GoPay', accent: 'border-[#00AA13] bg-[#00AA13]/15 text-emerald-300' },
  { id: 'dana', name: 'DANA', accent: 'border-[#118EEA] bg-[#118EEA]/15 text-sky-300' },
  { id: 'ovo', name: 'OVO', accent: 'border-[#7C5CE6] bg-[#4C3494]/25 text-violet-300' },
];

interface WalletModalProps {
  coinBalance: number;
  history: RedemptionRecord[];
  requireAdOnRedeem?: boolean;
  onWatchRewardedAd?: () => Promise<{ rewarded: boolean; error?: string }>;
  onRedeem: (
    provider: EWalletProvider,
    phoneNumber: string,
    tier: ExchangeTier
  ) => RedemptionRecord | null;
  onClose: () => void;
}

export function WalletModal({
  coinBalance,
  history,
  requireAdOnRedeem = false,
  onWatchRewardedAd,
  onRedeem,
  onClose,
}: WalletModalProps) {
  const [tab, setTab] = useState<'redeem' | 'history'>('redeem');
  const [provider, setProvider] = useState<EWalletProvider>('gopay');
  const [selectedTier, setSelectedTier] = useState<ExchangeTier>(EXCHANGE_TIERS[0]);
  const [phone, setPhone] = useState('081234567890');
  const [errorMsg, setErrorMsg] = useState('');
  const [adLoading, setAdLoading] = useState(false);
  const [receipt, setReceipt] = useState<RedemptionRecord | null>(null);

  const cleanPhone = phone.replace(/\D/g, '');
  const isPhoneValid = /^08\d{8,11}$/.test(cleanPhone);
  const canAfford = coinBalance >= selectedTier.coins;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adLoading) return;
    setErrorMsg('');

    if (!isPhoneValid) {
      setErrorMsg('Masukkan nomor HP Indonesia yang valid (diawali 08, 10–13 digit).');
      return;
    }
    if (!canAfford) {
      setErrorMsg(`Saldo koin belum cukup. Dibutuhkan ${selectedTier.coins.toLocaleString('id-ID')} Koin.`);
      return;
    }

    if (requireAdOnRedeem && onWatchRewardedAd) {
      setAdLoading(true);
      const adResult = await onWatchRewardedAd();
      setAdLoading(false);

      if (!adResult.rewarded) {
        setErrorMsg(
          adResult.error ||
            'Tonton iklan video sampai selesai untuk memverifikasi penarikan saldo.'
        );
        return;
      }
    }

    const record = onRedeem(provider, cleanPhone, selectedTier);
    if (record) {
      setReceipt(record);
    }
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Dompet & Penukaran Koin"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#111626] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <CoinIcon className="w-7 h-7" />
            <div>
              <h2 className="font-display text-lg font-bold text-white leading-tight">
                Dompet & Tukar Koin
              </h2>
              <p className="text-xs text-slate-400">
                Simulasi penukaran reward game ke GoPay, DANA, dan OVO
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal dompet"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/25 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Balance Banner + Tabs */}
        <div className="border-b border-white/10 bg-[#0d111d] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium text-slate-400">Saldo Koin Tersedia</div>
            <div className="font-mono-num text-xl font-bold text-amber-300">
              {coinBalance.toLocaleString('id-ID')} Koin
            </div>
          </div>

          <div className="flex rounded-xl border border-white/10 bg-[#151c2f] p-1 gap-1">
            <button
              type="button"
              onClick={() => {
                setTab('redeem');
                setReceipt(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'redeem' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Tukar Saldo
            </button>
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'history' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Riwayat ({history.length})
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-scroll overflow-y-auto p-5 space-y-5">
          {tab === 'redeem' ? (
            receipt ? (
              <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/35 p-5 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="font-display text-lg font-bold text-white">
                  Penukaran Berhasil Diproses!
                </h3>
                <p className="text-xs text-slate-300">
                  Reward virtual sebesar{' '}
                  <span className="font-bold text-emerald-300">
                    Rp {receipt.idrAmount.toLocaleString('id-ID')}
                  </span>{' '}
                  telah dicatat untuk{' '}
                  <span className="uppercase font-bold text-white">{receipt.provider}</span> ({receipt.phoneNumber}).
                </p>

                <div className="rounded-xl border border-white/10 bg-[#0d111d] p-3 text-left text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Kode Referensi</span>
                    <span className="font-mono-num font-bold text-amber-300">
                      {receipt.referenceCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Koin Ditukar</span>
                    <span className="font-mono-num text-slate-200">
                      −{receipt.coinsSpent.toLocaleString('id-ID')} Koin
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Sisa Saldo Koin</span>
                    <span className="font-mono-num font-bold text-emerald-300">
                      {coinBalance.toLocaleString('id-ID')} Koin
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex gap-2.5 justify-center">
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5 cursor-pointer"
                  >
                    Tukar Lagi
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Provider Select */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    1. Pilih Tujuan E-Wallet
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {PROVIDERS.map((p) => {
                      const active = provider === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setProvider(p.id)}
                          className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition-colors cursor-pointer ${
                            active
                              ? p.accent
                              : 'border-white/10 bg-[#161c2e] text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <WalletProviderLogo provider={p.id} className="w-9 h-9" />
                          <span className="text-xs font-bold">{p.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tier Select */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    2. Pilih Nominal Penukaran
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {EXCHANGE_TIERS.map((tier) => {
                      const active = selectedTier.id === tier.id;
                      const affordable = coinBalance >= tier.coins;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setSelectedTier(tier)}
                          className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-amber-400 bg-amber-500/15'
                              : 'border-white/10 bg-[#161c2e] hover:border-white/25'
                          }`}
                        >
                          <div className="font-display text-base font-bold text-white">
                            {tier.label}
                          </div>
                          <div
                            className={`font-mono-num text-xs mt-0.5 ${
                              affordable ? 'text-amber-300' : 'text-rose-400'
                            }`}
                          >
                            {tier.coins.toLocaleString('id-ID')} Koin
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    htmlFor="ewallet-phone"
                    className="block text-xs font-semibold text-slate-300 mb-2"
                  >
                    3. Nomor HP Terdaftar ({PROVIDERS.find((p) => p.id === provider)?.name})
                  </label>
                  <input
                    id="ewallet-phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full rounded-xl border border-white/15 bg-[#0d111d] px-3.5 py-2.5 font-mono-num text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {requireAdOnRedeem && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                    <Film className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>Tonton 1 iklan video singkat untuk memproses penarikan saldo.</span>
                  </div>
                )}

                {errorMsg && (
                  <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-300">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!canAfford || adLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 font-display text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
                >
                  {adLoading
                    ? 'Menyiapkan Iklan Video...'
                    : canAfford
                      ? requireAdOnRedeem
                        ? `Tonton Iklan & Tarik ${selectedTier.label}`
                        : `Tukar ${selectedTier.coins.toLocaleString('id-ID')} Koin → ${selectedTier.label}`
                      : `Kurang ${(selectedTier.coins - coinBalance).toLocaleString('id-ID')} Koin Lagi`}
                </button>
              </form>
            )
          ) : history.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Belum ada riwayat penukaran koin. Jawab kuis untuk mengumpulkan koin pertamamu!
            </div>
          ) : (
            <div className="space-y-2.5">
              {history.map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#161c2e] px-3.5 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <WalletProviderLogo provider={rec.provider} className="w-9 h-9 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {rec.provider.toUpperCase()} · Rp {rec.idrAmount.toLocaleString('id-ID')}
                      </div>
                      <div className="text-xs text-slate-400 font-mono-num truncate">
                        {rec.phoneNumber} · {rec.referenceCode}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-num text-xs font-bold text-amber-300">
                      −{rec.coinsSpent.toLocaleString('id-ID')} Koin
                    </div>
                    <div className="text-[11px] text-emerald-400">Berhasil</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
