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
  ExternalLink,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import {
  getStoredPrograms,
  createTransaction,
  verifyTransaction,
  generateUniqueCode,
  generateOrderNumber,
  buildNewTransaction,
} from '../services/dataStore';
import { getCurrentUser } from '../services/authStore';
import { formatRupiah, getCategoryLabel, parsePositiveNumber, formatDateID } from '../utils/format';
import { QrCodeSvg } from '../components/common/QrCodeSvg';

export const CheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const programId = searchParams.get('programId') || 'prog-zakat-1';
  const defaultAmount = Math.max(10000, Number(searchParams.get('amount')) || 50000);

  const programs = getStoredPrograms();
  const program = programs.find((p) => p.id === programId) || programs[0];

  const currentUser = getCurrentUser();
  const prefilledName = currentUser
    ? currentUser.name.replace(/\s*\((Donatur|Muzaki)\)\s*$/i, '')
    : '';

  // Unique verification code strictly between 1 and 499
  const [uniqueCode] = useState<number>(() => generateUniqueCode());
  const [baseAmount, setBaseAmount] = useState<number>(defaultAmount);
  const totalAmount = baseAmount + uniqueCode;

  // Donor form
  const [donorName, setDonorName] = useState(prefilledName);
  const [donorEmail, setDonorEmail] = useState(currentUser?.email || '');
  const [donorPhone, setDonorPhone] = useState(currentUser?.phone || '');
  const [notes, setNotes] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Flow states
  const [step, setStep] = useState<'FORM' | 'WAITING_PAYMENT' | 'SUCCESS'>('FORM');
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [completedAt, setCompletedAt] = useState<string>('');
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (step !== 'WAITING_PAYMENT') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const handleStartPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrderNumber = generateOrderNumber();
    setOrderNumber(newOrderNumber);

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

    createTransaction(newTrx);
    setStep('WAITING_PAYMENT');
  };

  const handleCopyAmount = () => {
    navigator.clipboard.writeText(totalAmount.toString());
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2200);
  };

  const handlePaymentSuccess = () => {
    setIsVerifying(true);
    setTimeout(() => {
      const verified = verifyTransaction(orderNumber);
      setCompletedAt(verified?.verified_at || '');
      setIsVerifying(false);
      setStep('SUCCESS');

      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#0F3E32', '#1B5E4B', '#D4AF37', '#E8F3EE'],
      });
    }, 900);
  };

  const formatMinutes = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Top Navigation */}
        <div className="no-print mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center space-x-2 text-xs sm:text-sm text-[#1B5E4B] hover:text-[#0F3E32] font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>
          <span className="text-xs text-[#1B5E4B] bg-[#E8F3EE] px-3 py-1 rounded-full font-semibold">
            Pembayaran QRIS Terverifikasi
          </span>
        </div>

        {/* STEP 1: FORM */}
        {step === 'FORM' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Program Summary */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-3xl p-6 shadow-zifora border border-[#1B5E4B]/10">
                <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-[#E8F3EE] text-[#1B5E4B] mb-3">
                  {getCategoryLabel(program.category)}
                </span>
                <h2 className="text-lg font-bold text-[#092820] leading-snug mb-3">
                  {program.title}
                </h2>
                <img
                  src={program.image_url}
                  alt={program.title}
                  className="w-full h-44 object-cover rounded-2xl mb-4 border border-gray-100"
                />
                <p className="text-xs text-gray-600 leading-relaxed mb-4">{program.description}</p>
                <div className="p-3.5 bg-[#F3FAF6] rounded-xl text-xs text-[#0F3E32] space-y-1.5 tabular-nums">
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-600">Wilayah Penyaluran</span>
                    <span className="font-semibold text-right">{program.location_name}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-600">Sasaran Manfaat</span>
                    <span className="font-semibold">{program.beneficiary_count.toLocaleString('id-ID')} Jiwa</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#0F3E32] text-white p-5 rounded-3xl space-y-2.5 shadow-sm">
                <div className="flex items-center space-x-2 text-[#D4AF37]">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Pencatatan Terbuka</span>
                </div>
                <p className="text-xs text-[#CDE1D9] leading-relaxed">
                  Dana yang masuk langsung tercatat pada buku kas publik, terhubung ke nomor invoice, dan diterbitkan bukti setor digitalnya.
                </p>
              </div>
            </div>

            {/* Payment Input Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleStartPayment}
                className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-6"
              >
                <div>
                  <h1 className="text-2xl font-bold text-[#092820] font-serif">
                    Formulir Penyaluran ZISWAF
                  </h1>
                  <p className="text-xs text-gray-500 mt-1">
                    Lengkapi nominal dan data donatur untuk penerbitan sertifikat digital.
                  </p>
                </div>

                {/* Presets & Input */}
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
                            ? 'bg-[#1B5E4B] text-white border-[#1B5E4B] shadow-sm'
                            : 'bg-[#F8FAF9] text-gray-700 border-gray-200 hover:border-[#1B5E4B]/50'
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
                      className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#1B5E4B] font-bold text-gray-900 text-sm tabular-nums"
                      required
                    />
                  </div>
                </div>

                {/* Donor Info */}
                <div className="space-y-4 pt-3 border-t border-gray-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Identitas Muzaki / Donatur
                    </label>
                    <label className="flex items-center space-x-2 text-xs text-gray-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="rounded text-[#1B5E4B] focus:ring-[#1B5E4B]"
                      />
                      <span>Sembunyikan nama (Hamba Allah)</span>
                    </label>
                  </div>

                  {!isAnonymous && (
                    <input
                      type="text"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="Nama Lengkap / Muzaki"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                      required={!isAnonymous}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="Email (untuk bukti setor)"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                      required
                    />
                    <input
                      type="tel"
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                      placeholder="No. WhatsApp (08xxxx)"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                      required
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Doa atau catatan penyaluran (opsional)"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                  />
                </div>

                {/* Total Breakdown */}
                <div className="p-4 bg-[#F3FAF6] rounded-2xl border border-[#1B5E4B]/15 text-xs space-y-2 tabular-nums">
                  <div className="flex justify-between text-gray-600">
                    <span>Nominal Pokok</span>
                    <span className="font-semibold text-gray-900">{formatRupiah(baseAmount)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Kode Verifikasi Unik</span>
                    <span className="font-mono font-bold text-[#1B5E4B]">+{formatRupiah(uniqueCode)}</span>
                  </div>
                  <div className="pt-2 border-t border-emerald-200/80 flex justify-between items-baseline text-sm font-bold text-[#092820]">
                    <span>Total Pembayaran</span>
                    <span className="text-base font-mono text-[#0F3E32]">{formatRupiah(totalAmount)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#1B5E4B] to-[#0F3E32] hover:brightness-105 shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <span>Buat Invoice &amp; Tampilkan QRIS</span>
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* STEP 2: WAITING PAYMENT */}
        {step === 'WAITING_PAYMENT' && (
          <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1B5E4B]/15 overflow-hidden animate-fadeIn">
            <div className="bg-gradient-to-r from-[#092820] to-[#1B5E4B] text-white p-6 sm:p-8 text-center">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-[#D4AF37] text-xs font-semibold mb-2">
                <Clock className="w-3.5 h-3.5" />
                <span>Menunggu Penyelesaian Pembayaran</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black font-serif text-[#FAF5E8]">
                Pindai QRIS Pembayaran
              </h2>
              <p className="text-xs text-[#CDE1D9] mt-1 tabular-nums">
                Invoice: <strong className="font-mono text-white">{orderNumber}</strong> • Batas waktu:{' '}
                <strong className="text-[#D4AF37] font-mono">{formatMinutes(timeLeft)}</strong>
              </p>
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Left QRIS Box (rendered locally, zero external outage risk) */}
              <div className="md:col-span-5 flex flex-col items-center text-center">
                <div className="p-5 bg-white rounded-2xl shadow-sm border border-[#1B5E4B]/20 w-full max-w-[270px]">
                  <div className="text-[10px] font-bold tracking-wider text-gray-500 mb-3 uppercase flex items-center justify-between w-full">
                    <span className="text-[#0F3E32] font-extrabold">QRIS ZIFORA</span>
                    <span className="text-gray-400 font-mono">NMID: ID1029384756</span>
                  </div>

                  <div className="bg-white rounded-xl flex items-center justify-center p-2 border border-gray-100">
                    <QrCodeSvg
                      value={`https://zifora-kappa.vercel.app/pay/${orderNumber}?amount=${totalAmount}`}
                      size={210}
                    />
                  </div>

                  <div className="mt-3 text-[11px] font-bold text-[#092820]">
                    MERCHANT: YAYASAN ZIFORA ZISWAF
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    Mendukung seluruh aplikasi e-wallet &amp; mobile banking berlogo QRIS
                  </div>
                </div>
              </div>

              {/* Right Payment Instructions & Confirmation */}
              <div className="md:col-span-7 space-y-5">
                <div className="p-5 rounded-2xl bg-[#F3FAF6] border border-[#1B5E4B]/25 space-y-3">
                  <span className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block">
                    Total Nominal Tepat
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="tabular-nums">
                      <span className="text-3xl font-extrabold text-[#0F3E32] font-mono tracking-tight">
                        {formatRupiah(totalAmount)}
                      </span>
                      <div className="text-xs text-gray-500 mt-1">
                        Pokok {formatRupiah(baseAmount)} + Kode unik{' '}
                        <strong className="text-[#1B5E4B]">Rp {uniqueCode}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyAmount}
                      className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition shadow-sm"
                    >
                      {copiedAmount ? (
                        <>
                          <Check className="w-4 h-4 text-[#D4AF37]" />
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
                      Pastikan nominal transfer tepat hingga 3 digit kode unik (<strong>{uniqueCode}</strong>) agar verifikasi sistem berjalan otomatis.
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-gray-200 bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#092820] flex items-center space-x-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#1B5E4B]" />
                      <span>Konfirmasi Status Pembayaran</span>
                    </span>
                    <span className="text-[10px] bg-[#E8F3EE] text-[#1B5E4B] px-2.5 py-0.5 rounded-full font-bold">
                      Otomatis
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Setelah melakukan scan dan menyelesaikan pembayaran melalui aplikasi keuangan Anda, tekan tombol konfirmasi di bawah untuk memperbarui status invoice.
                  </p>
                  <button
                    type="button"
                    onClick={handlePaymentSuccess}
                    disabled={isVerifying}
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1B5E4B] hover:bg-[#0F3E32] text-white shadow-sm transition flex items-center justify-center space-x-2"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
                        <span>Memverifikasi Mutasi...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                        <span>Konfirmasi Sudah Membayar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS RECEIPT */}
        {step === 'SUCCESS' && (
          <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1B5E4B]/20 p-6 sm:p-10 text-center space-y-6 animate-fadeIn">
            <div className="no-print w-16 h-16 bg-[#E8F3EE] rounded-full flex items-center justify-center mx-auto text-[#1B5E4B] border border-[#1B5E4B]/25">
              <CheckCircle2 className="w-9 h-9 text-[#1B5E4B]" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                Pembayaran Terverifikasi
              </span>
              <h2 className="text-3xl font-extrabold text-[#092820] font-serif mt-2">
                Terima Kasih atas Amanah Anda
              </h2>
              <p className="text-sm text-gray-600 mt-1 max-w-lg mx-auto tabular-nums">
                Penyaluran sebesar <strong>{formatRupiah(totalAmount)}</strong> telah tercatat dalam sistem dan siap didistribusikan kepada mustahik.
              </p>
            </div>

            <div className="max-w-xl mx-auto p-6 rounded-2xl bg-[#F8FAF9] border-2 border-dashed border-[#1B5E4B]/35 text-left space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                <div>
                  <span className="text-base font-extrabold text-[#0F3E32]">SERTIFIKAT ZIFORA</span>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">
                    Tanda Bukti Setor ZISWAF Digital
                  </p>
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
                    {isAnonymous ? 'Hamba Allah' : donorName || 'Donatur ZIFORA'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Kategori</span>
                  <span className="font-bold text-[#1B5E4B] uppercase">
                    {getCategoryLabel(program.category)}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-gray-500 block">Program Tujuan</span>
                  <span className="font-bold text-gray-900">{program.title}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-gray-500 block">Total Terverifikasi</span>
                  <span className="font-bold text-lg text-[#0F3E32] tabular-nums">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-gray-200 text-[11px] text-gray-600 italic leading-relaxed">
                “Semoga Allah memberikan pahala atas apa yang telah engkau berikan, menjadikannya penyuci bagimu, dan melimpahkan berkah pada harta yang masih tinggal padamu.”
              </div>
            </div>

            <div className="no-print flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition flex items-center justify-center space-x-2 shadow-sm"
              >
                <Printer className="w-4 h-4 text-[#D4AF37]" />
                <span>Cetak / Simpan Bukti (PDF)</span>
              </button>

              <Link
                to="/transparansi"
                className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-[#E8F3EE] text-[#1B5E4B] hover:bg-[#CDE1D9] transition flex items-center justify-center space-x-2"
              >
                <span>Lihat Buku Kas Publik</span>
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
