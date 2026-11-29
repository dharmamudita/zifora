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
    <div className="space-y-16 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#13265E] via-[#1F3A8B] to-[#1A337B] text-white pt-6 sm:pt-8 lg:pt-36 pb-24 px-4 sm:px-6 lg:px-8">
        <GeometricBackdrop variant="hero" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Mobile Compact Brand Strip (Since Mobile Navbar is Bottom App Bar) */}
          <div className="flex lg:hidden items-center justify-between mb-7 pb-4 border-b border-white/15">
            <Link to="/" className="flex items-center space-x-2.5">
              <ZiforaLogo variant="dark" className="w-9 h-9 flex-shrink-0" />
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
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#13265E] hover:bg-[#E8F0FC] shadow-sm transition"
            >
              <span>Donasi</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#1F3A8B]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <h1 className="text-3xl sm:text-5xl lg:text-[3.1rem] font-extrabold font-display tracking-tight leading-[1.14] text-white">
                Kelola Zakat, Infak &amp; Wakaf secara Terintegrasi
              </h1>

              <p className="text-base sm:text-lg text-[#DCE7F9] font-normal leading-relaxed max-w-xl mx-auto lg:mx-0">
                Menghubungkan muzaki, mustahik, transaksi real-time, dan aset wakaf produktif dalam satu platform akuntabel.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
                <Link
                  to="/zakat"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-sm bg-white text-[#13265E] hover:bg-[#E8F0FC] shadow-lg transition-all flex items-center justify-center space-x-2"
                >
                  <span>Tunaikan ZISWAF</span>
                  <ArrowRight className="w-4 h-4 text-[#1F3A8B]" />
                </Link>

                <Link
                  to="/peta"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-sm bg-[#2C4A92]/80 hover:bg-[#2749A3] text-white border border-white/25 transition-all flex items-center justify-center space-x-2 backdrop-blur-sm"
                >
                  <MapPin className="w-4 h-4 text-[#D2E3FF]" />
                  <span>Peta Sebaran GIS</span>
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
                  <span>Kode Unik QRIS</span>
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

      {/* 2. KEY IMPACT METRICS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1F3A8B]/10 flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B] flex-shrink-0">
              <TrendingUp className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider block">
                Dana Terhimpun
              </span>
              <span className="text-2xl font-black text-[#13265E] font-display tabular-nums block mt-0.5">
                {formatRupiah(totalCollected)}
              </span>
              <span className="text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                {programs.length} program aktif
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1F3A8B]/10 flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#2749A3] flex-shrink-0">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider block">
                Valuasi Aset Wakaf
              </span>
              <span className="text-2xl font-black text-[#13265E] font-display tabular-nums block mt-0.5">
                {formatRupiah(totalAssetValue)}
              </span>
              <span className="text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                {assets.length} aset produktif
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1F3A8B]/10 flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B] flex-shrink-0">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider block">
                Penerima Manfaat
              </span>
              <span className="text-2xl font-black text-[#13265E] font-display tabular-nums block mt-0.5">
                {totalBeneficiaries.toLocaleString('id-ID')} Jiwa
              </span>
              <span className="text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                {mustahikList.length} mustahik terdata di GIS
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. EKOSISTEM */}
      <section className="relative overflow-hidden bg-white/85 border-y border-[#D2E3FF]/70 py-14">
        <GeometricBackdrop variant="light-band" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#13265E] font-display tracking-tight">
              Alur Pengelolaan Terpadu
            </h2>
            <p className="text-sm text-gray-600">
              Dari perhitungan kewajiban syariah hingga pelaporan distribusi berbasis peta.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
                title: 'Verifikasi QRIS',
                desc: 'Rekonsiliasi pembayaran lewat kode verifikasi unik.',
                icon: CheckCircle2,
              },
              {
                title: 'Audit Geospasial',
                desc: 'Pelacakan invoice dan peta sebaran penyaluran.',
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white/95 p-5 rounded-2xl border border-[#D2E3FF] shadow-sm hover:shadow-zifora transition text-left space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#E8F0FC] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#1F3A8B]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#13265E] mb-1">{item.title}</h3>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. PROGRAM PRIORITAS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#13265E] font-display tracking-tight">
            Program Penyaluran Prioritas
          </h2>
          <Link
            to="/zakat"
            className="text-xs font-bold text-[#1F3A8B] hover:text-[#13265E] inline-flex items-center space-x-1"
          >
            <span>Lihat Semua Program</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {programs.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-[#D2E3FF] shadow-zifora">
            <p className="text-sm font-semibold text-[#13265E]">
              Belum ada program penyaluran aktif.
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Program baru yang dipublikasikan pengelola melalui database akan tampil secara real-time di sini.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {programs.slice(0, 3).map((prog) => {
            const pct = Math.min(Math.round((prog.collected_amount / prog.target_amount) * 100), 100);
            return (
              <div
                key={prog.id}
                className="bg-white rounded-3xl overflow-hidden shadow-zifora border border-[#1F3A8B]/10 flex flex-col hover:shadow-zifora-lg transition-all group"
              >
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  <img
                    src={prog.image_url}
                    alt={prog.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-[#13265E]/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase backdrop-blur-sm">
                    {getCategoryLabel(prog.category)}
                  </span>
                  <span className="absolute bottom-3 right-3 bg-white/95 text-[#13265E] text-[10px] font-semibold px-2.5 py-0.5 rounded-md shadow-sm">
                    {prog.location_name}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[11px] font-semibold text-[#1F3A8B] block mb-1">
                      {prog.subcategory}
                    </span>
                    <h3 className="font-bold text-base text-[#13265E] line-clamp-2 leading-snug">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-2 mt-2 leading-relaxed">
                      {prog.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="w-full bg-[#EEF4FC] rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-[#1F3A8B] to-[#4B79D4] h-2 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs tabular-nums">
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
                    className="w-full py-2.5 rounded-xl font-bold text-xs bg-[#F0F6FE] text-[#1F3A8B] hover:bg-[#1F3A8B] hover:text-white transition flex items-center justify-center space-x-1.5 border border-[#1F3A8B]/15"
                  >
                    <span>Salurkan Sekarang</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </section>
    </div>
  );
};
