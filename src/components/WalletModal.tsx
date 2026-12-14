import React, { useState } from 'react';
import { Clock, History, ShieldCheck, X } from 'lucide-react';
import { EWalletProvider, ExchangeTier, RedemptionRecord } from '../types/game';
import { CoinIcon, WalletProviderLogo } from './BrandSvg';

export const EXCHANGE_TIERS: ExchangeTier[] = [
  { id: 'tier-5k', coins: 10000, idr: 5000, label: 'Rp 5.000' },
  { id: 'tier-10k', coins: 20000, idr: 10000, label: 'Rp 10.000' },
  { id: 'tier-25k', coins: 50000, idr: 25000, label: 'Rp 25.000' },
  { id: 'tier-50k', coins: 100000, idr: 50000, label: 'Rp 50.000' },
];

const PAYOUT_CHANNELS: {
  id: 'ewallet' | 'voucher' | 'bank';
  name: string;
  subtitle: string;
  accent: string;
}[] = [
  {
    id: 'ewallet',
    name: 'Dompet Digital',
    subtitle: 'E-Wallet Umum',
    accent: 'border-amber-400 bg-amber-500/15 text-amber-200',
  },
  {
    id: 'voucher',
    name: 'Voucher Digital',
    subtitle: 'Pulsa / Gift Card',
    accent: 'border-teal-400 bg-teal-500/15 text-teal-200',
  },
  {
    id: 'bank',
    name: 'Transfer Bank',
    subtitle: 'Rekening Lokal',
    accent: 'border-blue-400 bg-blue-500/15 text-blue-200',
  },
];

function getChannelDisplayName(rec: RedemptionRecord): string {
  if (rec.channelLabel && rec.channelLabel.trim()) return rec.channelLabel.trim();
  if (rec.provider === 'voucher') return 'Voucher Digital';
  if (rec.provider === 'bank') return 'Transfer Bank';
  if (rec.provider === 'ewallet') return 'Dompet Digital';
  return rec.provider.toUpperCase();
}

interface WalletModalProps {
  coinBalance: number;
  history: RedemptionRecord[];
  onRedeem: (
    provider: EWalletProvider,
    channelLabel: string,
    phoneNumber: string,
    tier: ExchangeTier,
    note?: string
  ) => RedemptionRecord | null;
  onClose: () => void;
}

export function WalletModal({
  coinBalance,
  history,
  onRedeem,
  onClose,
}: WalletModalProps) {
  const [tab, setTab] = useState<'redeem' | 'history'>('redeem');
  const [provider, setProvider] = useState<'ewallet' | 'voucher' | 'bank'>('ewallet');
  const [channelName, setChannelName] = useState('');
  const [selectedTier, setSelectedTier] = useState<ExchangeTier>(EXCHANGE_TIERS[0]);
  const [accountTarget, setAccountTarget] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<RedemptionRecord | null>(null);

  const trimmedChannel = channelName.trim();
  const cleanTarget = accountTarget.trim();
  const cleanDigits = cleanTarget.replace(/\D/g, '');
  const isTargetValid =
    provider === 'voucher'
      ? cleanDigits.length >= 10 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanTarget)
      : cleanDigits.length >= 8 && cleanDigits.length <= 18;
  const canAfford = coinBalance >= selectedTier.coins;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (trimmedChannel.length < 2) {
      setErrorMsg('Tuliskan nama layanan tujuan (minimal 2 karakter).');
      return;
    }
    if (!isTargetValid) {
      setErrorMsg(
        provider === 'voucher'
          ? 'Masukkan nomor HP atau alamat email tujuan yang valid.'
          : 'Masukkan nomor HP / nomor rekening tujuan yang valid (8–18 digit).'
      );
      return;
    }
    if (!canAfford) {
      setErrorMsg(
        `Saldo koin belum cukup. Dibutuhkan ${selectedTier.coins.toLocaleString('id-ID')} Koin.`
      );
      return;
    }

    const record = onRedeem(provider, trimmedChannel, cleanTarget, selectedTier, note.trim() || undefined);
    if (record) {
      setReceipt(record);
      setChannelName('');
      setAccountTarget('');
      setNote('');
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
                Ajukan penukaran koin kuis menjadi hadiah reward pilihanmu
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
              Ajukan Tukar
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
              <div className="rounded-2xl border border-amber-500/35 bg-amber-950/25 p-5 text-center space-y-3">
                <Clock className="w-12 h-12 text-amber-400 mx-auto" />
                <h3 className="font-display text-lg font-bold text-white">
                  Pengajuan Penukaran Dicatat
                </h3>
                <p className="text-xs text-slate-300">
                  Permintaan sebesar{' '}
                  <span className="font-bold text-amber-300">
                    Rp {receipt.idrAmount.toLocaleString('id-ID')}
                  </span>{' '}
                  melalui{' '}
                  <span className="font-bold text-white">{getChannelDisplayName(receipt)}</span> (
                  {receipt.phoneNumber}) sedang dalam antrean verifikasi.
                </p>

                <div className="rounded-xl border border-white/10 bg-[#0d111d] p-3 text-left text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Kode Referensi</span>
                    <span className="font-mono-num font-bold text-amber-300">
                      {receipt.referenceCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status</span>
                    <span className="font-semibold text-amber-300">
                      {receipt.status === 'completed' ? 'Selesai' : 'Menunggu Verifikasi (1–3 Hari)'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Koin Ditukar</span>
                    <span className="font-mono-num text-slate-200">
                      −{receipt.coinsSpent.toLocaleString('id-ID')} Koin
                    </span>
                  </div>
                  {receipt.note && (
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-400 shrink-0">Catatan</span>
                      <span className="text-slate-200 text-right break-words">
                        {receipt.note}
                      </span>
                    </div>
                  )}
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
                    Ajukan Lagi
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
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Channel Category Select (Brand-Neutral) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    1. Pilih Kategori Metode Tujuan
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {PAYOUT_CHANNELS.map((c) => {
                      const active = provider === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setProvider(c.id)}
                          className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors cursor-pointer ${
                            active
                              ? c.accent
                              : 'border-white/10 bg-[#161c2e] text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <WalletProviderLogo provider={c.id} className="w-9 h-9" />
                          <span className="text-xs font-bold leading-tight">{c.name}</span>
                          <span className="text-[10px] opacity-75 leading-tight">{c.subtitle}</span>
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

                {/* Plain-text Channel Name */}
                <div>
                  <label
                    htmlFor="payout-channel"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    3. Nama Layanan Tujuan
                  </label>
                  <input
                    id="payout-channel"
                    type="text"
                    value={channelName}
                    onChange={(e) => setChannelName(e.target.value)}
                    placeholder={
                      provider === 'ewallet'
                        ? 'Contoh: DANA, GoPay, OVO, atau ShopeePay'
                        : provider === 'voucher'
                          ? 'Contoh: Pulsa Telkomsel, Indosat, atau Voucher Game'
                          : 'Contoh: BCA, BRI, Mandiri, BNI, atau SeaBank'
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0d111d] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {/* Account / Phone Number */}
                <div>
                  <label
                    htmlFor="payout-target"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    4. {provider === 'bank' ? 'Nomor Rekening Tujuan' : provider === 'voucher' ? 'Nomor HP / Email Penerima' : 'Nomor HP Akun Dompet Digital'}
                  </label>
                  <input
                    id="payout-target"
                    type={provider === 'voucher' ? 'text' : 'tel'}
                    inputMode={provider === 'voucher' ? 'text' : 'numeric'}
                    value={accountTarget}
                    onChange={(e) => setAccountTarget(e.target.value)}
                    placeholder={
                      provider === 'bank'
                        ? 'Masukkan nomor rekening tujuan'
                        : provider === 'voucher'
                          ? 'Contoh: 081234567890 atau email'
                          : 'Contoh: 081234567890'
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0d111d] px-3.5 py-2.5 font-mono-num text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {/* Optional Note / Account Holder Name */}
                <div>
                  <label
                    htmlFor="payout-note"
                    className="block text-xs font-semibold text-slate-300 mb-1.5"
                  >
                    5. Catatan / Nama Pemilik Akun (Opsional)
                  </label>
                  <input
                    id="payout-note"
                    type="text"
                    maxLength={120}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: Atas nama Budi Santoso"
                    className="w-full rounded-xl border border-white/15 bg-[#0d111d] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-[#0d111d] px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-400">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>
                    Program hadiah dikelola independen oleh pengembang dan diproses dalam 1–3 hari
                    kerja setelah verifikasi antrean. Aplikasi ini tidak berafiliasi dengan pihak
                    penyedia pembayaran mana pun.
                  </span>
                </div>

                {errorMsg && (
                  <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-300">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!canAfford}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 font-display text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
                >
                  {canAfford
                    ? `Ajukan Tukar ${selectedTier.coins.toLocaleString('id-ID')} Koin → ${selectedTier.label}`
                    : `Kurang ${(selectedTier.coins - coinBalance).toLocaleString('id-ID')} Koin Lagi`}
                </button>
              </form>
            )
          ) : history.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Belum ada riwayat pengajuan penukaran koin. Jawab kuis untuk mengumpulkan koin pertamamu!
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
                        {getChannelDisplayName(rec)} · Rp {rec.idrAmount.toLocaleString('id-ID')}
                      </div>
                      <div className="text-xs text-slate-400 font-mono-num truncate">
                        {rec.phoneNumber} · {rec.referenceCode}
                      </div>
                      {rec.note && (
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                          Catatan: {rec.note}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-num text-xs font-bold text-amber-300">
                      −{rec.coinsSpent.toLocaleString('id-ID')} Koin
                    </div>
                    <div
                      className={`text-[11px] ${
                        rec.status === 'completed' ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {rec.status === 'completed' ? 'Selesai' : 'Menunggu Verifikasi'}
                    </div>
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
