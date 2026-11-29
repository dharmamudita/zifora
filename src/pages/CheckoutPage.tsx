import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Printer,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Download,
  QrCode,
  Landmark,
} from 'lucide-react';
import {
  getStoredPrograms,
  getStoredTransactions,
  getStoredSettings,
  createTransaction,
  generateOrderNumber,
  buildNewTransaction,
  useZiforaSync,
} from '../services/dataStore';
import { formatRupiah, getCategoryLabel, parsePositiveNumber, formatDateID } from '../utils/format';
import { generateDynamicQris, parseQrisMetadata } from '../utils/qris';
import { QrCodeSvg } from '../components/common/QrCodeSvg';
import { ZiforaLogo } from '../components/common/ZiforaLogo';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';

export const CheckoutPage: React.FC = () => {
  useZiforaSync();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const programId = searchParams.get('programId') || '';
  const defaultAmount = Math.max(1000, Number(searchParams.get('amount')) || 50000);

  const programs = getStoredPrograms();
  const settings = getStoredSettings();
  const program = programs.find((p) => p.id === programId) || programs[0];

  const [baseAmount, setBaseAmount] = useState<number>(defaultAmount);
  const totalAmount = baseAmount;

  const hasBankConfigured = Boolean(settings.bank_name.trim() && settings.bank_account_number.trim());
  const [paymentChannel, setPaymentChannel] = useState<'QRIS_DINAMIS' | 'MANUAL_TRANSFER'>(
    'QRIS_DINAMIS'
  );

  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [step, setStep] = useState<'FORM' | 'WAITING_PAYMENT' | 'SUCCESS'>('FORM');
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [verifiedAt, setVerifiedAt] = useState<string>('');
  const [isVerifiedByAdmin, setIsVerifiedByAdmin] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [qrPngUrl, setQrPngUrl] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const qrisMeta = parseQrisMetadata(settings.qris_static_payload);
  const dynamicQrisPayload = generateDynamicQris(settings.qris_static_payload, totalAmount);

  // Listen in real time if Admin clicks Verifikasi on this invoice
  useEffect(() => {
    if (!orderNumber || (step !== 'WAITING_PAYMENT' && step !== 'SUCCESS')) return;

    const handleRealtimeUpdate = () => {
      const matched = getStoredTransactions().find((t) => t.order_number === orderNumber);
      if (matched && matched.status === 'VERIFIED') {
        setIsVerifiedByAdmin(true);
        setVerifiedAt(matched.verified_at || new Date().toISOString());
        if (step === 'WAITING_PAYMENT') {
          setStep('SUCCESS');
          confetti({
            particleCount: 85,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#13265E', '#1F3A8B', '#D2E3FF', '#FFFFFF'],
          });
        }
      }
    };

    window.addEventListener('zifora_data_change', handleRealtimeUpdate);
    return () => window.removeEventListener('zifora_data_change', handleRealtimeUpdate);
  }, [step, orderNumber]);

  const handleStartPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!program || isSubmitting) return;
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const newOrderNumber = generateOrderNumber();
      const newTrx = buildNewTransaction({
        orderNumber: newOrderNumber,
        program,
        donorName,
        donorEmail,
        donorPhone,
        baseAmount,
        uniqueCode: 0,
        totalAmount,
        paymentMethod: paymentChannel,
        notes,
        isAnonymous,
      });

      const res = await createTransaction(newTrx);
      if (!res.ok) {
        setSubmitError(res.error || 'Gagal membuat invoice transaksi di database.');
        return;
      }

      setOrderNumber(newOrderNumber);
      setStep('WAITING_PAYMENT');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyText = (key: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCompleteConfirmation = () => {
    setVerifiedAt((prev) => prev || new Date().toISOString());
    setStep('SUCCESS');
    confetti({
      particleCount: 65,
      spread: 65,
      origin: { y: 0.6 },
      colors: ['#13265E', '#1F3A8B', '#D2E3FF', '#FFFFFF'],
    });
  };

  return (
    <div className="min-h-screen pt-6 sm:pt-8 lg:pt-28 pb-24 lg:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="no-print mb-6 flex items-center">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center space-x-2 text-xs sm:text-sm text-[#1F3A8B] hover:text-[#13265E] font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>
        </div>

        {!program ? (
          <div className="max-w-md mx-auto bg-white rounded-3xl p-8 shadow-zifora border border-[#1F3A8B]/15 text-center space-y-4">
            <h2 className="text-xl font-bold text-[#13265E] font-display">
              Program Penyaluran Belum Tersedia
            </h2>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              Belum ada program ZISWAF aktif di database saat ini. Silakan kembali atau tunggu publikasi program oleh pengelola.
            </p>
            <Link
              to="/"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition"
            >
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        ) : (
          <>
            {/* STEP 1: FORM NOMINAL & IDENTITAS */}
            {step === 'FORM' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 shadow-zifora border border-[#1F3A8B]/10">
                  <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-[#E8F0FC] text-[#1F3A8B] mb-3">
                    {getCategoryLabel(program.category)}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-[#13265E] leading-snug mb-3">
                    {program.title}
                  </h2>
                  <img
                    src={program.image_url}
                    alt={program.title}
                    className="w-full h-40 sm:h-44 object-cover rounded-2xl mb-4 border border-gray-100"
                  />
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">{program.description}</p>
                  <div className="p-3.5 bg-[#F0F6FE] rounded-xl text-xs text-[#13265E] space-y-1.5 tabular-nums">
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600">Wilayah</span>
                      <span className="font-semibold text-right">{program.location_name}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600">Penerima Manfaat</span>
                      <span className="font-semibold">
                        {program.beneficiary_count.toLocaleString('id-ID')} Jiwa
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleStartPayment}
                    className="bg-white rounded-3xl p-5 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-5 sm:space-y-6"
                  >
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#13265E] font-display tracking-tight">
                        Formulir Penyaluran ZISWAF
                      </h1>
                      <p className="text-xs text-gray-500 mt-1">
                        Masukkan nominal yang diinginkan; kode QRIS akan dibuat otomatis sesuai nominal Anda.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Nominal Penyaluran
                      </label>
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {[25000, 50000, 100000, 250000, 500000, 1000000].map((amt) => (
                          <button
                            type="button"
                            key={amt}
                            onClick={() => setBaseAmount(amt)}
                            className={`py-2 px-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all border tabular-nums ${
                              baseAmount === amt
                                ? 'bg-[#1F3A8B] text-white border-[#1F3A8B] shadow-sm'
                                : 'bg-[#F5F8FE] text-gray-700 border-gray-200 hover:border-[#1F3A8B]/50'
                            }`}
                          >
                            {formatRupiah(amt)}
                          </button>
                        ))}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-500">
                          Rp
                        </span>
                        <input
                          type="number"
                          min={1000}
                          step={1000}
                          value={baseAmount}
                          onChange={(e) =>
                            setBaseAmount(Math.max(1000, parsePositiveNumber(e.target.value)))
                          }
                          className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#1F3A8B] font-bold text-gray-900 text-sm tabular-nums"
                          required
                        />
                      </div>
                    </div>

                    {/* Payment Channel Selector */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Metode Pembayaran
                      </label>
                      <div
                        className={`grid gap-2.5 ${
                          hasBankConfigured ? 'grid-cols-2' : 'grid-cols-1'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setPaymentChannel('QRIS_DINAMIS')}
                          className={`p-3 rounded-2xl border text-left transition-all flex items-center space-x-2.5 ${
                            paymentChannel === 'QRIS_DINAMIS'
                              ? 'border-[#1F3A8B] bg-[#F0F6FE] ring-2 ring-[#1F3A8B]/15'
                              : 'border-gray-200 bg-white hover:border-[#1F3A8B]/40'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-xl bg-[#1F3A8B] text-white flex items-center justify-center flex-shrink-0">
                            <QrCode className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-[#13265E] block truncate">
                              QRIS Otomatis
                            </span>
                            <span className="text-[10px] text-gray-500 block truncate">
                              DANA, GoPay, BCA, Mandiri, BRI
                            </span>
                          </div>
                        </button>

                        {hasBankConfigured && (
                          <button
                            type="button"
                            onClick={() => setPaymentChannel('MANUAL_TRANSFER')}
                            className={`p-3 rounded-2xl border text-left transition-all flex items-center space-x-2.5 ${
                              paymentChannel === 'MANUAL_TRANSFER'
                                ? 'border-[#1F3A8B] bg-[#F0F6FE] ring-2 ring-[#1F3A8B]/15'
                                : 'border-gray-200 bg-white hover:border-[#1F3A8B]/40'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-xl bg-[#E8F0FC] text-[#1F3A8B] flex items-center justify-center flex-shrink-0">
                              <Landmark className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-[#13265E] block truncate">
                                Transfer {settings.bank_name}
                              </span>
                              <span className="text-[10px] text-gray-500 block truncate">
                                Rekening bank lembaga
                              </span>
                            </div>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4 pt-3 border-t border-gray-100">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Identitas Donatur
                        </label>
                        <label className="flex items-center space-x-2 text-xs text-gray-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isAnonymous}
                            onChange={(e) => setIsAnonymous(e.target.checked)}
                            className="rounded text-[#1F3A8B] focus:ring-[#1F3A8B]"
                          />
                          <span>Sembunyikan nama (Hamba Allah)</span>
                        </label>
                      </div>

                      {!isAnonymous && (
                        <input
                          type="text"
                          value={donorName}
                          onChange={(e) => setDonorName(e.target.value)}
                          placeholder="Nama Lengkap"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                          required={!isAnonymous}
                        />
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="email"
                          value={donorEmail}
                          onChange={(e) => setDonorEmail(e.target.value)}
                          placeholder="Email (untuk bukti setor)"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                          required
                        />
                        <input
                          type="tel"
                          value={donorPhone}
                          onChange={(e) => setDonorPhone(e.target.value)}
                          placeholder="No. WhatsApp (08xxxx)"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                          required
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Doa atau catatan (opsional)"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>

                    <div className="p-4 bg-[#F0F6FE] rounded-2xl border border-[#1F3A8B]/15 text-xs space-y-1.5 tabular-nums">
                      <div className="flex justify-between items-baseline text-sm font-bold text-[#13265E]">
                        <span>Total Donasi</span>
                        <span className="text-lg font-mono text-[#1F3A8B]">
                          {formatRupiah(totalAmount)}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500">
                        {paymentChannel === 'QRIS_DINAMIS'
                          ? `QRIS dinamis untuk ${settings.qris_merchant_name || qrisMeta.merchantName} dibangkitkan sesuai nominal tepat di atas.`
                          : `Transfer tepat sesuai nominal ke rekening ${settings.bank_name}.`}
                      </p>
                    </div>

                    {submitError && (
                      <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start space-x-2">
                        <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-specular relative overflow-hidden w-full py-3.5 px-6 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#1F3A8B] to-[#13265E] hover:brightness-110 disabled:opacity-60 shadow-md transition-all flex items-center justify-center space-x-2"
                    >
                      <span>
                        {isSubmitting
                          ? 'Menyiapkan Pembayaran...'
                          : paymentChannel === 'QRIS_DINAMIS'
                            ? 'Buat QRIS Sesuai Nominal'
                            : 'Lanjutkan ke Rekening Tujuan'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#D2E3FF]" />
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* STEP 2: DYNAMIC QRIS & BANK PAYMENT SCREEN */}
            {step === 'WAITING_PAYMENT' && (
              <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1F3A8B]/15 overflow-hidden animate-fadeIn">
                <div className="relative overflow-hidden bg-gradient-to-r from-[#13265E] to-[#1F3A8B] text-white p-6 sm:p-8 text-center">
                  <GeometricBackdrop variant="banner" />
                  <div className="relative z-10 space-y-1.5">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-[#D2E3FF] text-xs font-semibold">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>QRIS Dinamis &amp; Transfer Terbuka</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-white">
                      {paymentChannel === 'QRIS_DINAMIS'
                        ? 'Scan QRIS untuk Membayar'
                        : `Transfer ke ${settings.bank_name}`}
                    </h2>
                    <p className="text-xs text-[#DCE7F9] tabular-nums">
                      No. Invoice: <strong className="font-mono text-white">{orderNumber}</strong>
                    </p>
                  </div>
                </div>

                {hasBankConfigured && (
                  <div className="px-6 pt-5 flex justify-center">
                    <div className="inline-flex p-1 rounded-xl bg-[#F0F6FE] border border-[#D2E3FF] gap-1">
                      <button
                        type="button"
                        onClick={() => setPaymentChannel('QRIS_DINAMIS')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                          paymentChannel === 'QRIS_DINAMIS'
                            ? 'bg-[#1F3A8B] text-white shadow-sm'
                            : 'text-[#13265E] hover:bg-white'
                        }`}
                      >
                        QRIS Dinamis
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentChannel('MANUAL_TRANSFER')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                          paymentChannel === 'MANUAL_TRANSFER'
                            ? 'bg-[#1F3A8B] text-white shadow-sm'
                            : 'text-[#13265E] hover:bg-white'
                        }`}
                      >
                        Transfer {settings.bank_name}
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
                  {/* Left Visual Card: Dynamic QR or Bank Card */}
                  <div className="md:col-span-5 flex flex-col items-center text-center">
                    {paymentChannel === 'QRIS_DINAMIS' ? (
                      <div className="p-5 bg-white rounded-2xl shadow-sm border border-[#1F3A8B]/20 w-full max-w-[280px] space-y-3">
                        <div className="text-[10px] font-bold tracking-wider text-gray-500 uppercase flex items-center justify-between w-full">
                          <span className="text-[#1F3A8B] font-extrabold">QRIS DINAMIS</span>
                          <span className="text-gray-500 font-mono">NMID: {qrisMeta.nmid}</span>
                        </div>

                        <div className="bg-white rounded-xl flex items-center justify-center p-1 border border-gray-100">
                          <QrCodeSvg
                            value={dynamicQrisPayload}
                            size={220}
                            onReady={setQrPngUrl}
                          />
                        </div>

                        <div>
                          <div className="text-xs font-extrabold text-[#13265E]">
                            {settings.qris_merchant_name || qrisMeta.merchantName}
                          </div>
                          <div className="text-[10px] text-gray-500 mt-0.5">
                            {qrisMeta.merchantCity} • Nominal otomatis terisi
                          </div>
                        </div>

                        {qrPngUrl && (
                          <a
                            href={qrPngUrl}
                            download={`QRIS-${orderNumber}-${totalAmount}.png`}
                            className="w-full py-2 px-3 rounded-xl text-[11px] font-bold bg-[#F0F6FE] text-[#1F3A8B] hover:bg-[#E8F0FC] border border-[#D2E3FF] inline-flex items-center justify-center space-x-1.5 transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh QRIS (.png)</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="p-6 bg-gradient-to-br from-[#13265E] to-[#1F3A8B] text-white rounded-2xl shadow-lg w-full max-w-[290px] text-left space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#D2E3FF]">
                            Transfer Bank
                          </span>
                          <Landmark className="w-5 h-5 text-[#D2E3FF]" />
                        </div>
                        <div>
                          <span className="text-[11px] text-[#B5C9EC] block">Bank Tujuan</span>
                          <strong className="text-lg font-extrabold font-display">
                            {settings.bank_name}
                          </strong>
                        </div>
                        <div className="p-3 rounded-xl bg-white/10 border border-white/15 space-y-1">
                          <span className="text-[10px] text-[#B5C9EC] block">Nomor Rekening</span>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-base tracking-wide">
                              {settings.bank_account_number}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText('rek', settings.bank_account_number)
                              }
                              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition"
                              aria-label="Salin nomor rekening"
                            >
                              {copiedKey === 'rek' ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#B5C9EC] block">Atas Nama</span>
                          <strong className="text-xs font-bold">
                            {settings.bank_account_holder || settings.qris_merchant_name}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Details & Confirmation */}
                  <div className="md:col-span-7 space-y-5">
                    <div className="p-5 rounded-2xl bg-[#F0F6FE] border border-[#1F3A8B]/20 space-y-3">
                      <span className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block">
                        Nominal Pembayaran Anda
                      </span>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="tabular-nums">
                          <span className="text-3xl font-extrabold text-[#13265E] font-mono tracking-tight">
                            {formatRupiah(totalAmount)}
                          </span>
                          <div className="text-xs text-[#1F3A8B] font-semibold mt-1">
                            {paymentChannel === 'QRIS_DINAMIS'
                              ? 'Nominal sudah tertanam otomatis di dalam QRIS'
                              : `Transfer ke rekening ${settings.bank_name} sesuai nominal`}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyText('amount', totalAmount.toString())}
                          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition shadow-sm"
                        >
                          {copiedKey === 'amount' ? (
                            <>
                              <Check className="w-4 h-4 text-[#D2E3FF]" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Salin Nominal</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-3 bg-white rounded-xl border border-blue-200 text-xs text-gray-700 leading-relaxed">
                        <strong>Cara Bayar dari HP yang sama:</strong> Klik{' '}
                        <em>Unduh QRIS (.png)</em> lalu buka aplikasi{' '}
                        <strong>DANA / BCA / Mandiri / BRI / GoPay / OVO</strong> -&gt; pilih menu{' '}
                        <strong>Scan QR -&gt; Galeri</strong>, nominal{' '}
                        <strong>{formatRupiah(totalAmount)}</strong> akan otomatis terisi.
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl border border-gray-200 bg-white space-y-3">
                      <div className="flex items-center space-x-1.5 text-xs font-bold text-[#13265E]">
                        <ShieldCheck className="w-4 h-4 text-[#1F3A8B]" />
                        <span>Konfirmasi Selesai Transfer</span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        Setelah Anda menyelesaikan transfer di aplikasi DANA atau bank Anda, klik tombol di bawah untuk menerbitkan tanda terima donasi Anda.
                      </p>
                      <button
                        type="button"
                        onClick={handleCompleteConfirmation}
                        className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] hover:bg-[#13265E] text-white shadow-sm transition flex items-center justify-center space-x-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#D2E3FF]" />
                        <span>Saya Sudah Transfer — Lihat Bukti Donasi</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: RECEIPT (Honest status synced real-time with Admin Verifikasi) */}
            {step === 'SUCCESS' && (
              <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1F3A8B]/20 p-6 sm:p-10 text-center space-y-6 animate-fadeIn">
                <div className="no-print w-16 h-16 bg-[#E8F0FC] rounded-full flex items-center justify-center mx-auto text-[#1F3A8B] border border-[#1F3A8B]/25">
                  {isVerifiedByAdmin ? (
                    <CheckCircle2 className="w-9 h-9 text-[#1F3A8B]" />
                  ) : (
                    <Clock className="w-9 h-9 text-[#1F3A8B]" />
                  )}
                </div>

                <div>
                  <span
                    className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-bold mb-2 ${
                      isVerifiedByAdmin
                        ? 'bg-[#E8F0FC] text-[#1F3A8B]'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <span>
                      {isVerifiedByAdmin
                        ? 'Terverifikasi Lunas oleh Pengelola'
                        : 'Tercatat • Menunggu Konfirmasi Pengelola'}
                    </span>
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#13265E] font-display tracking-tight">
                    {isVerifiedByAdmin
                      ? 'Pembayaran Terverifikasi'
                      : 'Konfirmasi Transfer Diterima'}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1.5 max-w-lg mx-auto tabular-nums">
                    Donasi sebesar <strong>{formatRupiah(totalAmount)}</strong> telah tercatat pada nomor invoice{' '}
                    <strong className="font-mono">{orderNumber}</strong>.
                  </p>
                </div>

                <div className="max-w-xl mx-auto p-6 rounded-2xl bg-[#F5F8FE] border border-[#D2E3FF] text-left space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-blue-200/70">
                    <div className="flex items-center space-x-3">
                      <ZiforaLogo variant="light" className="w-10 h-10 flex-shrink-0" />
                      <div>
                        <span className="text-base font-extrabold text-[#1F3A8B] font-display">
                          BUKTI SETOR ZISWAF
                        </span>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5">
                          Tanda Terima Elektronik ZIFORA
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-gray-800">
                        {orderNumber}
                      </span>
                      <p className="text-[10px] text-gray-400">
                        {verifiedAt ? formatDateID(verifiedAt) : 'Baru saja'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-gray-500 block">Muzaki / Donatur</span>
                      <span className="font-bold text-gray-900">
                        {isAnonymous ? 'Donatur Anonim' : donorName || 'Donatur ZIFORA'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Kategori</span>
                      <span className="font-bold text-[#1F3A8B] uppercase">
                        {getCategoryLabel(program.category)}
                      </span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-gray-500 block">Program Tujuan</span>
                      <span className="font-bold text-gray-900">{program.title}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-gray-500 block">Nominal Tercatat</span>
                      <span className="font-bold text-lg text-[#13265E] font-mono tabular-nums">
                        {formatRupiah(totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="no-print flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition flex items-center justify-center space-x-2 shadow-sm"
                  >
                    <Printer className="w-4 h-4 text-[#D2E3FF]" />
                    <span>Cetak / Simpan PDF</span>
                  </button>

                  <Link
                    to="/transparansi"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-[#E8F0FC] text-[#1F3A8B] hover:bg-[#D2E3FF] transition flex items-center justify-center space-x-2"
                  >
                    <span>Lihat Laporan &amp; Lacak Invoice</span>
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
