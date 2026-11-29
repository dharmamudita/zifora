import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Coins,
  Landmark,
  ShieldCheck,
  TrendingUp,
  MapPin,
  CheckCircle2,
  Calculator,
  Users,
  Building2,
  Lock,
} from 'lucide-react';
import {
  getStoredPrograms,
  getStoredAssets,
  getStoredMustahik,
  getStoredSettings,
  useZiforaSync,
} from '../services/dataStore';
import { formatRupiah, parsePositiveNumber, getCategoryLabel } from '../utils/format';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';
import { ZiforaLogo } from '../components/common/ZiforaLogo';
import { MotionReveal, AnimatedNumber } from '../components/common/MotionReveal';

const QUICK_INCOME_PRESETS = [8000000, 10000000, 15000000, 25000000];

export const HomePage: React.FC = () => {
  useZiforaSync();
  const programs = getStoredPrograms();
  const assets = getStoredAssets();
  const mustahikList = getStoredMustahik();
  const settings = getStoredSettings();

  const [calcMonthlyIncome, setCalcMonthlyIncome] = useState<number>(10000000);
  const goldPricePerGram = settings.gold_price_per_gram;
  const nisabTahunan = 85 * goldPricePerGram;
  const nisabBulanan = nisabTahunan / 12;
  const isWajibZakat = calcMonthlyIncome >= nisabBulanan;
  const quickZakatDue = isWajibZakat ? calcMonthlyIncome * 0.025 : 0;

  const totalCollected = programs.reduce((acc, p) => acc + p.collected_amount, 0);
  const totalBeneficiaries = programs.reduce((acc, p) => acc + p.beneficiary_count, 0);
  const totalAssetValue = assets.reduce((acc, a) => acc + a.estimated_value, 0);

  const defaultZakatProg = programs.find((p) => p.category === 'zakat') || programs[0];
  const defaultInfakProg =
    programs.find((p) => p.category === 'infak' || p.category === 'sedekah') || programs[0];
  const heroCtaTarget = isWajibZakat ? defaultZakatProg : defaultInfakProg;

  return (
    <div className="space-y-12 sm:space-y-16 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#13265E] via-[#1F3A8B] to-[#1A337B] text-white pt-5 sm:pt-8 lg:pt-36 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-8">
        <GeometricBackdrop variant="hero" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Mobile Compact Brand Strip (Since Mobile Navbar is Bottom App Bar) */}
          <div className="flex lg:hidden items-center justify-between mb-6 pb-3.5 border-b border-white/15">
            <Link to="/" className="flex items-center space-x-2.5">
              <ZiforaLogo variant="dark" className="w-8 h-8 flex-shrink-0" />
              <div>
                <span className="text-base font-extrabold tracking-tight text-white font-display block leading-none">
                  ZIFORA
                </span>
                <span className="text-[10px] text-[#D2E3FF] font-medium block mt-0.5">
                  ZISWAF Digital
                </span>
              </div>
            </Link>
            <Link
              to="/zakat"
              className="btn-specular relative overflow-hidden inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#13265E] hover:bg-[#E8F0FC] shadow-sm transition"
            >
              <span>Donasi</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#1F3A8B]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <h1 className="text-2xl sm:text-5xl lg:text-[3.1rem] font-extrabold font-display tracking-tight leading-[1.15] text-white">
                Kelola Zakat, Infak &amp; Wakaf secara Terintegrasi
              </h1>

              <p className="text-sm sm:text-lg text-[#DCE7F9] font-normal leading-relaxed max-w-xl mx-auto lg:mx-0">
                Menghubungkan muzaki, mustahik, transaksi real-time, dan aset wakaf produktif dalam satu platform akuntabel.
              </p>

              <div className="grid grid-cols-2 sm:flex sm:flex-row items-center justify-center lg:justify-start gap-2.5 sm:gap-3.5 pt-1 max-w-md mx-auto lg:mx-0 sm:max-w-none">
                <Link
                  to="/zakat"
                  className="btn-specular relative overflow-hidden w-full sm:w-auto px-4 sm:px-7 py-3 sm:py-3.5 rounded-2xl font-bold text-xs sm:text-sm bg-white text-[#13265E] hover:bg-[#E8F0FC] shadow-lg transition-all flex items-center justify-center space-x-1.5 sm:space-x-2"
                >
                  <span>Tunaikan ZISWAF</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1F3A8B]" />
                </Link>

                <Link
                  to="/peta"
                  className="w-full sm:w-auto px-4 sm:px-7 py-3 sm:py-3.5 rounded-2xl font-bold text-xs sm:text-sm bg-[#2C4A92]/80 hover:bg-[#2749A3] text-white border border-white/25 transition-all flex items-center justify-center space-x-1.5 sm:space-x-2 backdrop-blur-sm"
                >
                  <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D2E3FF]" />
                  <span>Peta Satelit GIS</span>
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-[#DCE7F9]">
                <span className="flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#D2E3FF]" />
                  <span>Kalkulasi Nisab Syariah</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Lock className="w-4 h-4 text-[#D2E3FF]" />
                  <span>Pencatatan Real-Time</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#D2E3FF]" />
                  <span>Pembayaran QRIS Terintegrasi</span>
                </span>
              </div>
            </div>

            {/* Hero Right: Quick Zakat Calculator */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-[#D2E3FF]/40 text-[#111827] space-y-5">
                <div className="flex items-center space-x-3 pb-3 border-b border-gray-100">
                  <div className="w-9 h-9 rounded-xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B] flex-shrink-0">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#13265E] font-display">Kalkulator Zakat Profesi</h3>
                    <p className="text-[11px] text-gray-500 tabular-nums">
                      Nisab bulanan {formatRupiah(nisabBulanan)} (85g emas)
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label
                    htmlFor="hero-income-input"
                    className="block text-xs font-semibold text-gray-700"
                  >
                    Penghasilan Bersih Bulanan
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-500">Rp</span>
                    <input
                      id="hero-income-input"
                      type="number"
                      min={0}
                      step={500000}
                      value={calcMonthlyIncome}
                      onChange={(e) => setCalcMonthlyIncome(parsePositiveNumber(e.target.value))}
                      className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm font-bold text-gray-900 tabular-nums focus:ring-2 focus:ring-[#1F3A8B] focus:border-[#1F3A8B]"
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {QUICK_INCOME_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCalcMonthlyIncome(preset)}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition tabular-nums ${
                          calcMonthlyIncome === preset
                            ? 'bg-[#1F3A8B] text-white border-[#1F3A8B]'
                            : 'bg-[#F5F8FE] text-gray-700 border-gray-200 hover:border-[#1F3A8B]/40'
                        }`}
                      >
                        {preset / 1000000} Jt
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F0F6FE] border border-[#1F3A8B]/15 space-y-2">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Status</span>
                    <span className={`font-bold ${isWajibZakat ? 'text-[#1F3A8B]' : 'text-amber-700'}`}>
                      {isWajibZakat ? 'Wajib Zakat (2,5%)' : 'Belum Wajib Zakat'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-blue-200/80 flex justify-between items-baseline">
                    <span className="text-xs font-semibold text-gray-700">Nominal Zakat</span>
                    <span className="text-xl font-extrabold text-[#13265E] font-mono tabular-nums">
                      {formatRupiah(quickZakatDue)}
                    </span>
                  </div>
                </div>

                {heroCtaTarget ? (
                  <Link
                    to={`/checkout?programId=${heroCtaTarget.id}&amount=${
                      isWajibZakat ? Math.round(quickZakatDue) : 50000
                    }&type=${isWajibZakat ? 'zakat' : 'sedekah'}`}
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] hover:bg-[#13265E] text-white transition flex items-center justify-center space-x-2 shadow-sm"
                  >
                    <span>
                      {isWajibZakat
                        ? `Tunaikan Zakat (${formatRupiah(quickZakatDue)})`
                        : 'Salurkan sebagai Infak (Rp 50.000)'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    to="/zakat"
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#E8F0FC] text-[#1F3A8B] hover:bg-[#D2E3FF] transition flex items-center justify-center space-x-2"
                  >
                    <span>Buka Halaman Zakat</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KEY IMPACT METRICS (2-col kiri-kanan on mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <MotionReveal delayMs={0}>
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 h-full">
              <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B] flex-shrink-0">
                <TrendingUp className="w-5 h-5 sm:w-7 sm:h-7" />
              </div>
              <div className="min-w-0 w-full">
                <span className="text-[10px] sm:text-[11px] text-gray-500 font-semibold uppercase tracking-wider block">
                  Dana Terhimpun
                </span>
                <span className="text-base sm:text-2xl font-black text-[#13265E] font-display tabular-nums block mt-0.5 truncate">
                  <AnimatedNumber value={totalCollected} format={formatRupiah} />
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                  {programs.length} program aktif
                </span>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal delayMs={70}>
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 h-full">
              <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#2749A3] flex-shrink-0">
                <Building2 className="w-5 h-5 sm:w-7 sm:h-7" />
              </div>
              <div className="min-w-0 w-full">
                <span className="text-[10px] sm:text-[11px] text-gray-500 font-semibold uppercase tracking-wider block">
                  Valuasi Wakaf
                </span>
                <span className="text-base sm:text-2xl font-black text-[#13265E] font-display tabular-nums block mt-0.5 truncate">
                  <AnimatedNumber value={totalAssetValue} format={formatRupiah} />
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                  {assets.length} aset produktif
                </span>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal delayMs={140} className="col-span-2 lg:col-span-1">
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover flex items-center gap-3.5 sm:gap-4 h-full">
              <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B] flex-shrink-0">
                <Users className="w-5 h-5 sm:w-7 sm:h-7" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] sm:text-[11px] text-gray-500 font-semibold uppercase tracking-wider block">
                  Penerima Manfaat
                </span>
                <span className="text-lg sm:text-2xl font-black text-[#13265E] font-display tabular-nums block mt-0.5">
                  <AnimatedNumber
                    value={totalBeneficiaries}
                    format={(n) => `${Math.round(n).toLocaleString('id-ID')} Jiwa`}
                  />
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                  {mustahikList.length} mustahik terdata di GIS
                </span>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 3. EKOSISTEM */}
      <section className="relative overflow-hidden bg-white/85 border-y border-[#D2E3FF]/70 py-10 sm:py-14">
        <GeometricBackdrop variant="light-band" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <MotionReveal className="text-center max-w-2xl mx-auto space-y-2 mb-7 sm:mb-10">
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#13265E] font-display tracking-tight">
              Alur Pengelolaan Terpadu
            </h2>
            <p className="text-xs sm:text-sm text-gray-600">
              Dari perhitungan kewajiban syariah hingga pelaporan distribusi berbasis peta.
            </p>
          </MotionReveal>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {[
              {
                title: 'Portal Muzaki',
                desc: 'Kalkulasi nisab dan arsip bukti setor digital.',
                icon: Coins,
              },
              {
                title: 'Data Mustahik',
                desc: 'Verifikasi penerima berbasis 8 asnaf dengan privasi NIK.',
                icon: Users,
              },
              {
                title: 'Aset Wakaf',
                desc: 'Pantauan progres fisik serta imbal hasil produktif.',
                icon: Landmark,
              },
              {
                title: 'Pembayaran QRIS',
                desc: 'Nominal transaksi langsung terisi otomatis saat pemindaian kode QRIS.',
                icon: CheckCircle2,
              },
              {
                title: 'Audit Geospasial',
                desc: 'Pelacakan invoice dan peta sebaran penyaluran.',
                icon: ShieldCheck,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <MotionReveal
                  key={item.title}
                  delayMs={idx * 60}
                  className={idx === 4 ? 'col-span-2 lg:col-span-1' : ''}
                >
                  <div className="bg-white/95 p-4 sm:p-5 rounded-2xl border border-[#D2E3FF] shadow-sm zifora-card-hover text-left space-y-2.5 h-full">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E8F0FC] flex items-center justify-center">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#1F3A8B]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm text-[#13265E] mb-1">{item.title}</h3>
                      <p className="text-[11px] sm:text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. PROGRAM PRIORITAS (Kiri-kanan horizontal snap di mobile, 3-col di desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-5 sm:mb-8">
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#13265E] font-display tracking-tight">
            Program Penyaluran Prioritas
          </h2>
          <Link
            to="/zakat"
            className="text-xs font-bold text-[#1F3A8B] hover:text-[#13265E] inline-flex items-center space-x-1 whitespace-nowrap"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {programs.length === 0 ? (
          <MotionReveal>
            <div className="max-w-md mx-auto bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center border border-[#D2E3FF] shadow-zifora">
              <p className="text-xs sm:text-sm font-semibold text-[#13265E]">
                Belum ada program penyaluran aktif.
              </p>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-1">
                Program baru yang dipublikasikan pengelola melalui database akan tampil secara real-time di sini.
              </p>
            </div>
          </MotionReveal>
        ) : (
        <div className="flex md:grid md:grid-cols-3 gap-3.5 md:gap-7 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-3 no-scrollbar">
          {programs.slice(0, 3).map((prog, idx) => {
            const pct =
              prog.target_amount > 0
                ? Math.min(Math.round((prog.collected_amount / prog.target_amount) * 100), 100)
                : 0;
            return (
              <MotionReveal
                key={prog.id}
                delayMs={idx * 75}
                className={`w-[74vw] max-w-[270px] md:w-auto md:max-w-none flex-shrink-0 snap-start flex ${
                  programs.length === 1 ? 'mx-auto md:mx-0' : ''
                }`}
              >
                <div className="w-full bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-zifora border border-[#1F3A8B]/10 flex flex-col zifora-card-hover group">
                  <div className="relative h-36 sm:h-48 overflow-hidden bg-gray-100">
                    <img
                      src={prog.image_url}
                      alt={prog.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-[#13265E]/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase backdrop-blur-sm">
                      {getCategoryLabel(prog.category)}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 bg-white/95 text-[#13265E] text-[10px] font-semibold px-2 py-0.5 rounded-md shadow-sm">
                      {prog.location_name}
                    </span>
                  </div>

                  <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-3 sm:space-y-4">
                    <div>
                      <span className="text-[10px] sm:text-[11px] font-semibold text-[#1F3A8B] block mb-1">
                        {prog.subcategory}
                      </span>
                      <h3 className="font-bold text-sm sm:text-base text-[#13265E] line-clamp-2 leading-snug">
                        {prog.title}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-gray-600 line-clamp-2 mt-1.5 leading-relaxed">
                        {prog.description}
                      </p>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                      <div className="w-full bg-[#EEF4FC] rounded-full h-1.5 sm:h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#1F3A8B] to-[#4B79D4] h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] sm:text-xs tabular-nums">
                        <div>
                          <span className="text-gray-400 block text-[10px]">Terkumpul</span>
                          <span className="font-bold text-[#13265E]">{formatRupiah(prog.collected_amount)}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-gray-400 block text-[10px]">Capaian</span>
                          <span className="font-bold text-[#1F3A8B]">{pct}%</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/checkout?programId=${prog.id}&type=${prog.category}`}
                      className="w-full py-2 sm:py-2.5 rounded-xl font-bold text-[11px] sm:text-xs bg-[#F0F6FE] text-[#1F3A8B] hover:bg-[#1F3A8B] hover:text-white transition flex items-center justify-center space-x-1.5 border border-[#1F3A8B]/15"
                    >
                      <span>Salurkan Sekarang</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </MotionReveal>
            );
          })}
        </div>
        )}
      </section>
    </div>
  );
};
