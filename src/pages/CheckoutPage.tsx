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
  Upload,
  Image as ImageIcon,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  getStoredPrograms,
  getStoredTransactions,
  getStoredSettings,
  getRealtimeInfo,
  createTransaction,
  attachTransactionProof,
  generateOrderNumber,
  buildNewTransaction,
  useZiforaSync,
} from '../services/dataStore';
import { uploadPaymentProofToCloudinary } from '../services/cloudinaryService';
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
  const realtimeInfo = getRealtimeInfo();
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
  const [proofUrl, setProofUrl] = useState<string>('');
  const [isUploadingProof, setIsUploadingProof] = useState<boolean>(false);
  const [proofError, setProofError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const qrisMeta = parseQrisMetadata(settings.qris_static_payload);
  const dynamicQrisPayload = generateDynamicQris(settings.qris_static_payload, totalAmount);
  const displayMerchantCity = qrisMeta.merchantCity.startsWith('Kota Bandar Lam')
    ? 'Kota Bandar Lampung'
    : qrisMeta.merchantCity;

  // Listen in real time if Admin clicks Verifikasi or proof attaches on this invoice
  useEffect(() => {
    if (!orderNumber || (step !== 'WAITING_PAYMENT' && step !== 'SUCCESS')) return;

    const handleRealtimeUpdate = () => {
      const matched = getStoredTransactions().find((t) => t.order_number === orderNumber);
      if (matched?.payment_proof_url) {
        setProofUrl(matched.payment_proof_url);
      }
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
      setProofUrl('');
      setProofError('');
      setStep('WAITING_PAYMENT');
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !orderNumber) return;

    setProofError('');
    setIsUploadingProof(true);
    try {
      const uploaded = await uploadPaymentProofToCloudinary(file, orderNumber);
      const saveRes = await attachTransactionProof(orderNumber, uploaded.url);
      if (!saveRes.ok) {
        setProofError(saveRes.error || 'Bukti terunggah, namun gagal ditautkan ke invoice.');
        return;
      }
      setProofUrl(uploaded.url);
    } catch (err) {
      setProofError(
        err instanceof Error ? err.message : 'Gagal mengunggah screenshot bukti transfer.'
      );
    } finally {
      setIsUploadingProof(false);
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied && typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore fallback failure
      }
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadQr = async () => {
    if (!qrPngUrl) return;
    const filename = `QRIS-${orderNumber || 'ZIFORA'}-${totalAmount}.png`;
    try {
      const res = await fetch(qrPngUrl);
      const blob = await res.blob();
      const file = new File([blob], filename, { type: 'image/png' });

      // Prefer native iOS Share Sheet ("Simpan Gambar") on Safari / mobile when supported
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] }) &&
        typeof navigator.share === 'function'
      ) {
        await navigator.share({
          files: [file],
          title: `QRIS Pembayaran ${formatRupiah(totalAmount)}`,
        });
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch {
      const a = document.createElement('a');
      a.href = qrPngUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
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
    <div className="min-h-screen pt-6 sm:pt-8 lg:pt-28 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] lg:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="no-print mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center space-x-2 text-xs sm:text-sm text-[#1F3A8B] hover:text-[#13265E] font-semibold w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          {program && (
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {[
                { key: 'FORM', num: '1', label: 'Nominal & Data' },
                { key: 'WAITING_PAYMENT', num: '2', label: 'Bayar & Upload SS' },
                { key: 'SUCCESS', num: '3', label: 'Bukti Setor' },
              ].map((s, idx) => {
                const active = step === s.key;
                const passed =
                  (step === 'WAITING_PAYMENT' && idx === 0) ||
                  (step === 'SUCCESS' && idx < 2);
                return (
                  <div
                    key={s.key}
                    className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all border ${
                      active
                        ? 'bg-[#1F3A8B] text-white border-[#1F3A8B] shadow-sm'
                        : passed
                          ? 'bg-[#E8F0FC] text-[#1F3A8B] border-[#C5D8FA]'
                          : 'bg-white/85 text-gray-500 border-gray-200'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full text-[10px] inline-flex items-center justify-center font-mono ${
                        active
                          ? 'bg-white text-[#1F3A8B]'
                          : passed
                            ? 'bg-[#1F3A8B] text-white'
                            : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {passed ? '✓' : s.num}
                    </span>
                    <span>{s.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {!program ? (
          realtimeInfo.isLoading ? (
            <div className="max-w-md mx-auto bg-white rounded-3xl p-8 shadow-zifora border border-[#1F3A8B]/15 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#1F3A8B] animate-spin mx-auto" />
              <h2 className="text-base font-bold text-[#13265E] font-display">
                Memuat Program &amp; Kanal Pembayaran...
              </h2>
              <p className="text-xs text-gray-500">
                Menghubungkan data penyaluran dan konfigurasi QRIS secara real-time.
              </p>
            </div>
          ) : (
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
          )
        ) : (
          <>
            {/* STEP 1: FORM NOMINAL & IDENTITAS */}
            {step === 'FORM' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start animate-fadeIn">
                <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-3xl overflow-hidden shadow-zifora-lg border border-[#1F3A8B]/12">
                  <div className="relative h-44 sm:h-48 overflow-hidden bg-gradient-to-br from-[#13265E] to-[#1F3A8B]">
                    <img
                      src={program.image_url}
                      alt={program.title}
                      loading="eager"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0D1B44]/85 via-[#0D1B44]/20 to-transparent"
                    />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 text-[#13265E] shadow-sm">
                      <Sparkles className="w-3 h-3 text-[#1F3A8B]" />
                      <span>{getCategoryLabel(program.category)}</span>
                    </span>
                    <div className="absolute bottom-3.5 inset-x-4">
                      <span className="text-[10px] font-semibold text-[#D2E3FF] uppercase tracking-wider block">
                        {program.subcategory}
                      </span>
                      <h2 className="text-base sm:text-lg font-extrabold text-white font-display leading-snug line-clamp-2 mt-0.5">
                        {program.title}
                      </h2>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <p className="text-xs text-gray-600 leading-relaxed">{program.description}</p>
                    <div className="p-4 bg-[#F5F8FE] rounded-2xl border border-[#D2E3FF] text-xs text-[#13265E] space-y-2 tabular-nums">
                      <div className="flex justify-between gap-2">
                        <span className="text-gray-500">Wilayah Penyaluran</span>
                        <span className="font-bold text-right">{program.location_name}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-gray-500">Sasaran Penerima</span>
                        <span className="font-bold">
                          {program.beneficiary_count.toLocaleString('id-ID')} Jiwa
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 pt-2 border-t border-blue-200/70">
                        <span className="text-gray-500">Target Program</span>
                        <span className="font-mono font-bold text-[#1F3A8B]">
                          {formatRupiah(program.target_amount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleStartPayment}
                    className="bg-white rounded-3xl p-5 sm:p-8 shadow-zifora-lg border border-[#1F3A8B]/12 space-y-5 sm:space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                      <div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-[#13265E] font-display tracking-tight">
                          Formulir Penyaluran ZISWAF
                        </h1>
                        <p className="text-xs text-gray-500 mt-1">
                          Masukkan nominal; QRIS dinamis dibuat otomatis tanpa kode unik acak.
                        </p>
                      </div>
                      <div className="px-3.5 py-2 rounded-2xl bg-[#F0F6FE] border border-[#D2E3FF] text-right flex-shrink-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                          Nominal Anda
                        </span>
                        <span className="text-base font-extrabold font-mono text-[#1F3A8B] tabular-nums">
                          {formatRupiah(totalAmount)}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2.5">
                        Nominal Penyaluran
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                        {[25000, 50000, 100000, 250000, 500000, 1000000].map((amt) => (
                          <button
                            type="button"
                            key={amt}
                            onClick={() => setBaseAmount(amt)}
                            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border tabular-nums ${
                              baseAmount === amt
                                ? 'bg-gradient-to-r from-[#1F3A8B] to-[#13265E] text-white border-[#1F3A8B] shadow-sm ring-2 ring-[#1F3A8B]/15'
                                : 'bg-[#F5F8FE] text-[#13265E] border-[#D2E3FF] hover:bg-[#E8F0FC]'
                            }`}
                          >
                            {formatRupiah(amt)}
                          </button>
                        ))}
                      </div>

                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-[#1F3A8B] pointer-events-none">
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
                          className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#1F3A8B] focus:border-[#1F3A8B] font-extrabold text-[#13265E] text-sm tabular-nums bg-[#FAFCFF]"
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
                          hasBankConfigured ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setPaymentChannel('QRIS_DINAMIS')}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2.5 ${
                            paymentChannel === 'QRIS_DINAMIS'
                              ? 'border-[#1F3A8B] bg-[#F0F6FE] ring-2 ring-[#1F3A8B]/15 shadow-xs'
                              : 'border-gray-200 bg-white hover:border-[#1F3A8B]/40'
                          }`}
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1F3A8B] to-[#13265E] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                              <QrCode className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-extrabold text-[#13265E] block truncate">
                                QRIS Dinamis Otomatis
                              </span>
                              <span className="text-[10px] text-gray-500 block truncate">
                                DANA, GoPay, OVO, BCA, Mandiri, BRI
                              </span>
                            </div>
                          </div>
                          {paymentChannel === 'QRIS_DINAMIS' && (
                            <CheckCircle2 className="w-4 h-4 text-[#1F3A8B] flex-shrink-0" />
                          )}
                        </button>

                        {hasBankConfigured && (
                          <button
                            type="button"
                            onClick={() => setPaymentChannel('MANUAL_TRANSFER')}
                            className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2.5 ${
                              paymentChannel === 'MANUAL_TRANSFER'
                                ? 'border-[#1F3A8B] bg-[#F0F6FE] ring-2 ring-[#1F3A8B]/15 shadow-xs'
                                : 'border-gray-200 bg-white hover:border-[#1F3A8B]/40'
                            }`}
                          >
                            <div className="flex items-center space-x-3 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-[#E8F0FC] text-[#1F3A8B] flex items-center justify-center flex-shrink-0">
                                <Landmark className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <span className="text-xs font-extrabold text-[#13265E] block truncate">
                                  Transfer {settings.bank_name}
                                </span>
                                <span className="text-[10px] text-gray-500 block truncate">
                                  Rekening bank lembaga
                                </span>
                              </div>
                            </div>
                            {paymentChannel === 'MANUAL_TRANSFER' && (
                              <CheckCircle2 className="w-4 h-4 text-[#1F3A8B] flex-shrink-0" />
                            )}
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
                        <span>Total Pembayaran</span>
                        <span className="text-lg font-mono text-[#1F3A8B]">
                          {formatRupiah(totalAmount)}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500">
                        {paymentChannel === 'QRIS_DINAMIS'
                          ? `QRIS dinamis ${settings.qris_merchant_name || qrisMeta.merchantName} dibangkitkan sesuai nominal tepat di atas.`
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
                            ? 'Lanjut & Buat QRIS Sesuai Nominal'
                            : 'Lanjutkan ke Rekening Tujuan'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#D2E3FF]" />
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* STEP 2: DYNAMIC QRIS, BANK PAYMENT & CLOUDINARY PROOF UPLOAD */}
            {step === 'WAITING_PAYMENT' && (
              <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1F3A8B]/15 overflow-x-clip animate-fadeIn">
                <div className="relative overflow-hidden rounded-t-3xl bg-gradient-to-br from-[#0D1B44] via-[#13265E] to-[#1F3A8B] text-white p-6 sm:p-8 text-center">
                  <GeometricBackdrop variant="banner" />
                  <div className="relative z-10 space-y-2.5">
                    <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-[#D2E3FF] text-xs font-semibold backdrop-blur-sm">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>QRIS Dinamis &amp; Upload Bukti Terintegrasi</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-white">
                      {paymentChannel === 'QRIS_DINAMIS'
                        ? 'Scan QRIS untuk Membayar'
                        : `Transfer ke ${settings.bank_name}`}
                    </h2>
                    <div className="inline-flex flex-wrap items-center justify-center gap-2 text-xs text-[#DCE7F9]">
                      <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/15 font-mono">
                        Invoice: <strong className="text-white">{orderNumber}</strong>
                      </span>
                      <span className="px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-300/30 text-amber-100 font-semibold">
                        Menunggu Transfer &amp; Upload SS
                      </span>
                    </div>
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

                <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                  {/* Left Visual Card: Studio Dynamic QR or Bank Card */}
                  <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center text-center">
                    {paymentChannel === 'QRIS_DINAMIS' ? (
                      <div className="p-5 bg-gradient-to-b from-white to-[#F8FAFD] rounded-3xl shadow-md border border-[#1F3A8B]/20 w-full max-w-[300px] space-y-3.5">
                        <div className="text-[10px] font-bold tracking-wider uppercase flex items-center justify-between w-full pb-2.5 border-b border-gray-100">
                          <span className="px-2 py-0.5 rounded-md bg-[#E8F0FC] text-[#1F3A8B] font-extrabold">
                            QRIS DINAMIS
                          </span>
                          <span className="text-gray-500 font-mono">NMID: {qrisMeta.nmid}</span>
                        </div>

                        <div className="relative bg-white rounded-2xl flex items-center justify-center p-2.5 border border-[#D2E3FF] shadow-xs">
                          <span className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#1F3A8B] rounded-tl" />
                          <span className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#1F3A8B] rounded-tr" />
                          <span className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#1F3A8B] rounded-bl" />
                          <span className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#1F3A8B] rounded-br" />
                          <QrCodeSvg
                            value={dynamicQrisPayload}
                            size={220}
                            onReady={setQrPngUrl}
                          />
                        </div>

                        <div>
                          <div className="text-sm font-extrabold text-[#13265E] font-display">
                            {settings.qris_merchant_name || qrisMeta.merchantName}
                          </div>
                          <div className="text-[11px] text-gray-500 mt-0.5">
                            {displayMerchantCity} • Nominal terkunci otomatis
                          </div>
                        </div>

                        {qrPngUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              void handleDownloadQr();
                            }}
                            className="w-full py-2.5 px-3 rounded-xl text-[11px] font-bold bg-[#F0F6FE] text-[#1F3A8B] hover:bg-[#E8F0FC] border border-[#D2E3FF] inline-flex items-center justify-center space-x-1.5 transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Simpan / Unduh QRIS (.png)</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="p-6 bg-gradient-to-br from-[#13265E] to-[#1F3A8B] text-white rounded-3xl shadow-lg w-full max-w-[300px] text-left space-y-4">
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
                              onClick={() => {
                                void handleCopyText('rek', settings.bank_account_number);
                              }}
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

                  {/* Right Details, Cloudinary SS Upload & Confirmation */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-[#F0F6FE] to-[#F8FAFD] border border-[#1F3A8B]/20 space-y-3">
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
                          onClick={() => {
                            void handleCopyText('amount', totalAmount.toString());
                          }}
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
                        <strong>Cara Bayar dari HP yang sama (Android &amp; iPhone):</strong> Tekan{' '}
                        <em>Simpan / Unduh QRIS (.png)</em> (atau tahan gambar QR di iPhone Safari -&gt;{' '}
                        <em>Simpan Gambar</em>), lalu buka{' '}
                        <strong>DANA / BCA / Mandiri / BRI / GoPay / OVO</strong> -&gt; pilih{' '}
                        <strong>Scan QR -&gt; Galeri</strong>, nominal{' '}
                        <strong>{formatRupiah(totalAmount)}</strong> otomatis terkunci.
                      </div>
                    </div>

                    {/* Cloudinary Screenshot Bukti Transfer Upload + Konfirmasi */}
                    <div className="p-5 rounded-2xl border border-[#1F3A8B]/15 bg-white shadow-xs space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-2 text-xs font-extrabold text-[#13265E]">
                          <ShieldCheck className="w-4 h-4 text-[#1F3A8B]" />
                          <span>Konfirmasi &amp; Upload SS Bukti Transfer</span>
                        </div>
                        {proofUrl && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>SS Terlampir</span>
                          </span>
                        )}
                      </div>

                      <div
                        className={`p-4 rounded-2xl border-2 border-dashed transition ${
                          proofUrl
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-[#C5D8FA] bg-[#F5F8FE]/80'
                        }`}
                      >
                        {proofUrl ? (
                          <div className="flex flex-col sm:flex-row items-center gap-4">
                            <a
                              href={proofUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full sm:w-28 h-28 rounded-xl overflow-hidden border border-gray-200 bg-white flex-shrink-0 shadow-xs block"
                            >
                              <img
                                src={proofUrl}
                                alt="Preview screenshot bukti transfer"
                                className="w-full h-full object-cover"
                              />
                            </a>
                            <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
                              <div className="text-xs font-bold text-emerald-900">
                                Screenshot bukti transfer berhasil diunggah ke Cloudinary!
                              </div>
                              <p className="text-[11px] text-gray-600">
                                Pengelola langsung melihat tangkapan layar ini secara real-time untuk memverifikasi donasi Anda.
                              </p>
                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                <label className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white border border-gray-300 text-[#13265E] hover:bg-gray-50 cursor-pointer transition">
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>{isUploadingProof ? 'Mengunggah...' : 'Ganti Foto SS'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    disabled={isUploadingProof}
                                    onChange={(e) => {
                                      void handleProofUpload(e);
                                    }}
                                    className="hidden"
                                  />
                                </label>
                                <a
                                  href={proofUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-[#1F3A8B] hover:underline"
                                >
                                  <ImageIcon className="w-3.5 h-3.5" />
                                  <span>Lihat Gambar</span>
                                </a>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center text-center cursor-pointer space-y-2 py-2">
                            <div className="w-11 h-11 rounded-2xl bg-[#E8F0FC] text-[#1F3A8B] flex items-center justify-center">
                              {isUploadingProof ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                              ) : (
                                <Upload className="w-5 h-5" />
                              )}
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-xs font-bold text-[#13265E] block">
                                {isUploadingProof
                                  ? 'Sedang mengunggah screenshot ke Cloudinary...'
                                  : 'Unggah Screenshot (SS) Bukti Transfer'}
                              </span>
                              <span className="text-[11px] text-gray-500 block">
                                Pilih foto struk DANA / m-Banking (PNG/JPG, maks 10 MB) agar tampil di Admin Dashboard
                              </span>
                            </div>
                            <span className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-xl text-[11px] font-bold bg-white border border-[#1F3A8B]/25 text-[#1F3A8B] hover:bg-[#E8F0FC] transition shadow-xs">
                              <ImageIcon className="w-3.5 h-3.5" />
                              <span>{isUploadingProof ? 'Memproses...' : 'Pilih Foto Bukti'}</span>
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={isUploadingProof}
                              onChange={(e) => {
                                void handleProofUpload(e);
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      {proofError && (
                        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-medium text-rose-700 flex items-start space-x-2">
                          <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                          <span>{proofError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={isUploadingProof}
                        onClick={handleCompleteConfirmation}
                        className="btn-specular relative overflow-hidden w-full py-3.5 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-[#1F3A8B] to-[#13265E] hover:brightness-110 disabled:opacity-60 text-white shadow-md transition flex items-center justify-center space-x-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#D2E3FF]" />
                        <span>
                          {proofUrl
                            ? 'Selesai & Terbitkan Bukti Donasi'
                            : 'Saya Sudah Transfer — Lihat Bukti Donasi'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: RECEIPT (Honest status synced real-time with Admin Verifikasi + SS Proof) */}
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

                  {proofUrl && (
                    <div className="p-3.5 rounded-xl bg-white border border-blue-200 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#13265E]">
                        <span className="inline-flex items-center space-x-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#1F3A8B]" />
                          <span>Lampiran Screenshot Bukti Transfer</span>
                        </span>
                        <a
                          href={proofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#1F3A8B] hover:underline"
                        >
                          Buka Penuh
                        </a>
                      </div>
                      <img
                        src={proofUrl}
                        alt={`Bukti transfer ${orderNumber}`}
                        className="w-full max-h-56 object-contain rounded-lg border border-gray-100 bg-[#F8FAFD]"
                      />
                    </div>
                  )}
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
