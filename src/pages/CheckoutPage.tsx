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
  RefreshCw,
} from 'lucide-react';
import {
  getStoredPrograms,
  getStoredTransactions,
  createTransaction,
  verifyTransaction,
  generateUniqueCode,
  generateOrderNumber,
  buildNewTransaction,
  useZiforaSync,
} from '../services/dataStore';
import { formatRupiah, getCategoryLabel, parsePositiveNumber, formatDateID } from '../utils/format';
import { QrCodeSvg } from '../components/common/QrCodeSvg';
import { ZiforaLogo } from '../components/common/ZiforaLogo';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';

export const CheckoutPage: React.FC = () => {
  useZiforaSync();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const programId = searchParams.get('programId') || '';
  const defaultAmount = Math.max(10000, Number(searchParams.get('amount')) || 50000);

  const programs = getStoredPrograms();
  const program = programs.find((p) => p.id === programId) || programs[0];

  const [uniqueCode] = useState<number>(() => generateUniqueCode());
  const [baseAmount, setBaseAmount] = useState<number>(defaultAmount);
  const totalAmount = baseAmount + uniqueCode;

  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [step, setStep] = useState<'FORM' | 'WAITING_PAYMENT' | 'SUCCESS'>('FORM');
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [completedAt, setCompletedAt] = useState<string>('');
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (step !== 'WAITING_PAYMENT') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  // Auto-complete checkout in real time when Admin verifies from Dashboard via Supabase Realtime
  useEffect(() => {
    if (step !== 'WAITING_PAYMENT' || !orderNumber) return;

    const handleRealtimeUpdate = () => {
      const matched = getStoredTransactions().find((t) => t.order_number === orderNumber);
      if (matched && matched.status === 'VERIFIED') {
        setCompletedAt(matched.verified_at || new Date().toISOString());
        setIsVerifying(false);
        setStep('SUCCESS');
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#13265E', '#1F3A8B', '#D2E3FF', '#FFFFFF'],
        });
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
        uniqueCode,
        totalAmount,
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

  const handleCopyAmount = () => {
    navigator.clipboard.writeText(totalAmount.toString());
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2200);
  };

  const handlePaymentSuccess = async () => {
    if (isVerifying) return;
    setSubmitError('');
    setIsVerifying(true);

    try {
      const res = await verifyTransaction(orderNumber);
      if (!res.ok || !res.transaction) {
        setSubmitError(res.error || 'Gagal memverifikasi transaksi di database.');
        return;
      }

      setCompletedAt(res.transaction.verified_at || '');
      setStep('SUCCESS');
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#13265E', '#1F3A8B', '#D2E3FF', '#FFFFFF'],
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const formatMinutes = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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

        {/* Empty Guard if No Active Programs Exist */}
        {!program ? (
          <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-zifora border border-[#1F3A8B]/15 text-center space-y-4">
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
        {/* STEP 1: FORM */}
        {step === 'FORM' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-zifora border border-[#1F3A8B]/10">
              <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-[#E8F0FC] text-[#1F3A8B] mb-3">
                {getCategoryLabel(program.category)}
              </span>
              <h2 className="text-lg font-bold text-[#13265E] leading-snug mb-3">
                {program.title}
              </h2>
              <img
                src={program.image_url}
                alt={program.title}
                className="w-full h-44 object-cover rounded-2xl mb-4 border border-gray-100"
              />
              <p className="text-xs text-gray-600 leading-relaxed mb-4">{program.description}</p>
              <div className="p-3.5 bg-[#F0F6FE] rounded-xl text-xs text-[#13265E] space-y-1.5 tabular-nums">
                <div className="flex justify-between gap-2">
                  <span className="text-gray-600">Wilayah</span>
                  <span className="font-semibold text-right">{program.location_name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-600">Penerima Manfaat</span>
                  <span className="font-semibold">{program.beneficiary_count.toLocaleString('id-ID')} Jiwa</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleStartPayment}
                className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-6"
              >
                <div>
                  <h1 className="text-2xl font-bold text-[#13265E] font-display tracking-tight">
                    Formulir Penyaluran ZISWAF
                  </h1>
                  <p className="text-xs text-gray-500 mt-1">
                    Isi nominal dan data untuk penerbitan bukti setor.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Nominal Pokok
                  </label>
                  <div className="grid grid-cols-3 gap-2.5 mb-3">
                    {[25000, 50000, 100000, 250000, 500000, 1000000].map((amt) => (
                      <button
                        type="button"
                        key={amt}
                        onClick={() => setBaseAmount(amt)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border tabular-nums ${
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
                    <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-500">Rp</span>
                    <input
                      type="number"
                      min={10000}
                      step={5000}
                      value={baseAmount}
                      onChange={(e) => setBaseAmount(Math.max(10000, parsePositiveNumber(e.target.value)))}
                      className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#1F3A8B] font-bold text-gray-900 text-sm tabular-nums"
                      required
                    />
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
                      <span>Sembunyikan nama (Donatur Anonim)</span>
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

                <div className="p-4 bg-[#F0F6FE] rounded-2xl border border-[#1F3A8B]/15 text-xs space-y-2 tabular-nums">
                  <div className="flex justify-between text-gray-600">
                    <span>Nominal Pokok</span>
                    <span className="font-semibold text-gray-900">{formatRupiah(baseAmount)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Kode Verifikasi Unik</span>
                    <span className="font-mono font-bold text-[#1F3A8B]">+{formatRupiah(uniqueCode)}</span>
                  </div>
                  <div className="pt-2 border-t border-blue-200/80 flex justify-between items-baseline text-sm font-bold text-[#13265E]">
                    <span>Total Pembayaran</span>
                    <span className="text-base font-mono text-[#1F3A8B]">{formatRupiah(totalAmount)}</span>
                  </div>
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
                  className="w-full py-3.5 px-6 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#1F3A8B] to-[#13265E] hover:brightness-110 disabled:opacity-60 shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <span>{isSubmitting ? 'Menyimpan Invoice...' : 'Lanjutkan Pembayaran QRIS'}</span>
                  <ArrowRight className="w-4 h-4 text-[#D2E3FF]" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* STEP 2: WAITING PAYMENT */}
        {step === 'WAITING_PAYMENT' && (
          <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1F3A8B]/15 overflow-hidden animate-fadeIn">
            <div className="relative overflow-hidden bg-gradient-to-r from-[#13265E] to-[#1F3A8B] text-white p-6 sm:p-8 text-center">
              <GeometricBackdrop variant="banner" />
              <div className="relative z-10">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-[#D2E3FF] text-xs font-semibold mb-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Menunggu Pembayaran</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-white">
                  Pindai Kode QRIS
                </h2>
                <p className="text-xs text-[#DCE7F9] mt-1 tabular-nums">
                  Invoice: <strong className="font-mono text-white">{orderNumber}</strong> • Batas waktu:{' '}
                  <strong className="text-white font-mono">{formatMinutes(timeLeft)}</strong>
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-5 flex flex-col items-center text-center">
                <div className="p-5 bg-white rounded-2xl shadow-sm border border-[#1F3A8B]/20 w-full max-w-[270px]">
                  <div className="text-[10px] font-bold tracking-wider text-gray-500 mb-3 uppercase flex items-center justify-between w-full">
                    <span className="text-[#1F3A8B] font-extrabold">QRIS ZIFORA</span>
                    <span className="text-gray-400 font-mono">NMID: ID1029384756</span>
                  </div>

                  <div className="bg-white rounded-xl flex items-center justify-center p-2 border border-gray-100">
                    <QrCodeSvg
                      value={`https://zifora-kappa.vercel.app/pay/${orderNumber}?amount=${totalAmount}`}
                      size={210}
                    />
                  </div>

                  <div className="mt-3 text-[11px] font-bold text-[#13265E]">
                    YAYASAN ZIFORA ZISWAF
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    QRIS Nasional — Semua e-wallet &amp; bank
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-5">
                <div className="p-5 rounded-2xl bg-[#F0F6FE] border border-[#1F3A8B]/25 space-y-3">
                  <span className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block">
                    Total Transfer Tepat
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="tabular-nums">
                      <span className="text-3xl font-extrabold text-[#13265E] font-mono tracking-tight">
                        {formatRupiah(totalAmount)}
                      </span>
                      <div className="text-xs text-gray-500 mt-1">
                        Pokok {formatRupiah(baseAmount)} + Kode unik{' '}
                        <strong className="text-[#1F3A8B]">Rp {uniqueCode}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyAmount}
                      className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition shadow-sm"
                    >
                      {copiedAmount ? (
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

                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Transfer tepat sesuai nominal termasuk kode unik verifikasi (<strong>Rp {uniqueCode}</strong>) agar tercatat otomatis.
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-gray-200 bg-white space-y-3">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-[#13265E]">
                    <ShieldCheck className="w-4 h-4 text-[#1F3A8B]" />
                    <span>Konfirmasi Pembayaran</span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Setelah menyelesaikan pembayaran di aplikasi perbankan atau e-wallet Anda, klik tombol konfirmasi di bawah.
                  </p>
                  {submitError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handlePaymentSuccess}
                    disabled={isVerifying}
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] hover:bg-[#13265E] text-white shadow-sm transition flex items-center justify-center space-x-2"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-[#D2E3FF]" />
                        <span>Memverifikasi Mutasi...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#D2E3FF]" />
                        <span>Konfirmasi Sudah Membayar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS */}
        {step === 'SUCCESS' && (
          <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1F3A8B]/20 p-6 sm:p-10 text-center space-y-6 animate-fadeIn">
            <div className="no-print w-16 h-16 bg-[#E8F0FC] rounded-full flex items-center justify-center mx-auto text-[#1F3A8B] border border-[#1F3A8B]/25">
              <CheckCircle2 className="w-9 h-9 text-[#1F3A8B]" />
            </div>

            <div>
              <h2 className="text-3xl font-extrabold text-[#13265E] font-display tracking-tight">
                Pembayaran Terverifikasi
              </h2>
              <p className="text-sm text-gray-600 mt-1.5 max-w-lg mx-auto tabular-nums">
                Penyaluran sebesar <strong>{formatRupiah(totalAmount)}</strong> telah tercatat dalam sistem.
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
                  <span className="text-xs font-mono font-bold text-gray-800">{orderNumber}</span>
                  {completedAt && <p className="text-[10px] text-gray-400">{formatDateID(completedAt)}</p>}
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
                  <span className="text-gray-500 block">Total Terverifikasi</span>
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
                <span>Lihat Laporan Publik</span>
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
