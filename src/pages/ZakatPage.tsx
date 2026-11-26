import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coins, ArrowRight, BookOpen } from 'lucide-react';
import { getStoredPrograms } from '../services/dataStore';
import { formatRupiah, parsePositiveNumber } from '../utils/format';

type ZakatTab = 'penghasilan' | 'emas' | 'tabungan' | 'perdagangan' | 'fitrah';

const GOLD_PRICE_PER_GRAM = 1350000;
const NISAB_TAHUNAN = 85 * GOLD_PRICE_PER_GRAM;
const NISAB_BULANAN = NISAB_TAHUNAN / 12;
const FITRAH_PER_SOUL = 45000;

export const ZakatPage: React.FC = () => {
  const zakatPrograms = getStoredPrograms().filter((p) => p.category === 'zakat');

  const [activeTab, setActiveTab] = useState<ZakatTab>('penghasilan');
  const [selectedProgramId, setSelectedProgramId] = useState<string>(
    zakatPrograms[0]?.id || 'prog-zakat-1'
  );

  // Input States
  const [income, setIncome] = useState<number>(12000000);
  const [otherIncome, setOtherIncome] = useState<number>(0);
  const [expenses, setExpenses] = useState<number>(2000000);

  const [goldGrams, setGoldGrams] = useState<number>(95);
  const [savingsAmount, setSavingsAmount] = useState<number>(125000000);

  const [tradeAssets, setTradeAssets] = useState<number>(200000000);
  const [tradeReceivables, setTradeReceivables] = useState<number>(20000000);
  const [tradeDebts, setTradeDebts] = useState<number>(40000000);

  const [fitrahSouls, setFitrahSouls] = useState<number>(4);

  const calcZakat = () => {
    switch (activeTab) {
      case 'penghasilan': {
        const netIncome = Math.max(0, income + otherIncome - expenses);
        const isWajib = netIncome >= NISAB_BULANAN;
        return {
          isWajib,
          totalBase: netIncome,
          nisab: NISAB_BULANAN,
          due: isWajib ? netIncome * 0.025 : 0,
          desc: isWajib
            ? 'Wajib zakat profesi (2,5% dari penghasilan bersih bulanan)'
            : 'Belum mencapai nisab bulanan; dianjurkan menyalurkan infak',
        };
      }
      case 'emas': {
        const goldVal = goldGrams * GOLD_PRICE_PER_GRAM;
        const isWajib = goldGrams >= 85;
        return {
          isWajib,
          totalBase: goldVal,
          nisab: NISAB_TAHUNAN,
          due: isWajib ? goldVal * 0.025 : 0,
          desc: isWajib
            ? 'Wajib zakat emas (2,5% per tahun setelah mencapai haul 1 tahun)'
            : 'Kepemilikan emas belum mencapai batas nisab 85 gram',
        };
      }
      case 'tabungan': {
        const isWajib = savingsAmount >= NISAB_TAHUNAN;
        return {
          isWajib,
          totalBase: savingsAmount,
          nisab: NISAB_TAHUNAN,
          due: isWajib ? savingsAmount * 0.025 : 0,
          desc: isWajib
            ? 'Wajib zakat simpanan/tabungan (2,5% per tahun)'
            : 'Saldo simpanan belum mencapai nisab setara 85 gram emas',
        };
      }
      case 'perdagangan': {
        const netTrade = Math.max(0, tradeAssets + tradeReceivables - tradeDebts);
        const isWajib = netTrade >= NISAB_TAHUNAN;
        return {
          isWajib,
          totalBase: netTrade,
          nisab: NISAB_TAHUNAN,
          due: isWajib ? netTrade * 0.025 : 0,
          desc: isWajib
            ? 'Wajib zakat perniagaan (2,5% atas modal berputar bersih)'
            : 'Aset usaha bersih belum mencapai batas nisab tahunan',
        };
      }
      case 'fitrah': {
        const totalFitrah = fitrahSouls * FITRAH_PER_SOUL;
        return {
          isWajib: fitrahSouls > 0,
          totalBase: totalFitrah,
          nisab: 0,
          due: totalFitrah,
          desc: `Kewajiban zakat fitrah untuk ${fitrahSouls} jiwa`,
        };
      }
    }
  };

  const result = calcZakat();
  const hasDue = result.due > 0;
  const checkoutUrl = hasDue
    ? `/checkout?programId=${selectedProgramId}&amount=${Math.round(result.due)}&type=zakat`
    : `/checkout?programId=prog-infak-1&amount=50000&type=infak`;

  return (
    <div className="min-h-screen bg-[#F7F9F8] pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#092820] via-[#0F3E32] to-[#1B5E4B] text-white rounded-3xl p-8 sm:p-11 shadow-zifora-lg relative overflow-hidden">
          <div className="max-w-3xl space-y-3.5 relative z-10">
            <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-[#D4AF37] text-xs font-semibold">
              <Coins className="w-3.5 h-3.5" />
              <span>Kalkulator & Penyaluran Zakat</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black font-serif text-[#FAF5E8] tracking-tight">
              Hitung & Tunaikan Zakat Sesuai Nisab
            </h1>
            <p className="text-sm sm:text-base text-[#CDE1D9] leading-relaxed">
              Perhitungan otomatis mengikuti acuan harga emas terkini (Rp 1.350.000/gram) dan disalurkan langsung kepada 8 golongan asnaf terverifikasi.
            </p>
          </div>
        </div>

        {/* Interactive Calculator */}
        <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1B5E4B]/10 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100 overflow-x-auto bg-[#F8FAF9]">
            {[
              { id: 'penghasilan', label: 'Zakat Penghasilan' },
              { id: 'emas', label: 'Zakat Emas' },
              { id: 'tabungan', label: 'Zakat Tabungan' },
              { id: 'perdagangan', label: 'Zakat Perdagangan' },
              { id: 'fitrah', label: 'Zakat Fitrah' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as ZakatTab)}
                className={`py-4 px-5 sm:px-6 text-xs sm:text-sm font-bold whitespace-nowrap transition-all border-b-2 ${
                  activeTab === tab.id
                    ? 'border-[#1B5E4B] text-[#0F3E32] bg-white'
                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Inputs */}
            <div className="lg:col-span-7 space-y-6">
              {activeTab === 'penghasilan' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Penghasilan Utama Bulanan
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={500000}
                        value={income}
                        onChange={(e) => setIncome(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Bonus / Pendapatan Lainnya (Bulanan)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={250000}
                        value={otherIncome}
                        onChange={(e) => setOtherIncome(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Pengeluaran Pokok / Cicilan Jatuh Tempo (Opsional)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={250000}
                        value={expenses}
                        onChange={(e) => setExpenses(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'emas' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Berat Emas Tersimpan (Gram)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={goldGrams}
                      onChange={(e) => setGoldGrams(parsePositiveNumber(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                    />
                    <p className="text-xs text-gray-500 mt-1.5 tabular-nums">
                      Nisab emas adalah 85 gram tersimpan minimal 1 tahun (haul), acuan nilai {formatRupiah(GOLD_PRICE_PER_GRAM)}/gram.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'tabungan' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Saldo Akhir Tabungan / Deposito (Haul 1 Tahun)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={1000000}
                        value={savingsAmount}
                        onChange={(e) => setSavingsAmount(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5 tabular-nums">
                      Wajib zakat 2,5% jika saldo mengendap 1 tahun mencapai nisab {formatRupiah(NISAB_TAHUNAN)}.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'perdagangan' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Nilai Stok Barang & Modal Lancar
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={1000000}
                        value={tradeAssets}
                        onChange={(e) => setTradeAssets(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Piutang Usaha Lancar
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={500000}
                        value={tradeReceivables}
                        onChange={(e) => setTradeReceivables(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Kewajiban / Utang Jatuh Tempo
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={500000}
                        value={tradeDebts}
                        onChange={(e) => setTradeDebts(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'fitrah' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Jumlah Jiwa yang Ditanggung
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={fitrahSouls}
                      onChange={(e) => setFitrahSouls(Math.max(1, parsePositiveNumber(e.target.value)))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                    />
                    <p className="text-xs text-gray-500 mt-1.5 tabular-nums">
                      Standar zakat fitrah: {formatRupiah(FITRAH_PER_SOUL)} per jiwa (setara 2,5 kg beras kualitas baik).
                    </p>
                  </div>
                </div>
              )}

              {/* Akad Niat Zakat */}
              <div className="p-4 bg-[#F3FAF6] rounded-2xl border border-[#1B5E4B]/15 space-y-1.5">
                <span className="text-xs font-bold text-[#092820] flex items-center space-x-1.5">
                  <BookOpen className="w-4 h-4 text-[#1B5E4B]" />
                  <span>Niat Menunaikan Zakat</span>
                </span>
                <p className="text-xs font-serif italic text-gray-800">
                  “Nawaitu an ukhrija zakaata maali fardhan lillaahi ta’aala.”
                </p>
                <p className="text-[11px] text-gray-500">
                  Artinya: Aku berniat mengeluarkan zakat hartaku fardu karena Allah Ta’ala.
                </p>
              </div>
            </div>

            {/* Result Summary */}
            <div className="lg:col-span-5 bg-[#0F3E32] text-white p-6 sm:p-8 rounded-3xl space-y-5 shadow-xl">
              <div>
                <span className="text-[11px] text-[#D4AF37] font-bold uppercase tracking-widest block mb-1">
                  Ringkasan Perhitungan
                </span>
                <h3 className="text-2xl font-extrabold text-[#FAF5E8]">
                  {result.isWajib ? 'Wajib Zakat' : 'Belum Wajib Zakat'}
                </h3>
                <p className="text-xs text-[#CDE1D9] mt-1 leading-relaxed">{result.desc}</p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-white/15 tabular-nums">
                {result.nisab > 0 && (
                  <div className="flex justify-between text-xs text-[#CDE1D9]">
                    <span>Ambang Nisab</span>
                    <span className="font-mono font-semibold">{formatRupiah(result.nisab)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-[#CDE1D9]">
                  <span>Nilai Harta Bersih</span>
                  <span className="font-mono font-semibold">{formatRupiah(result.totalBase)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-white/15">
                  <span className="text-sm font-bold text-white">Kewajiban Zakat</span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#D4AF37] font-mono">
                    {formatRupiah(result.due)}
                  </span>
                </div>
              </div>

              {hasDue && zakatPrograms.length > 0 && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#CDE1D9] mb-1.5">
                    Pilih Program Penyaluran Tujuan
                  </label>
                  <select
                    value={selectedProgramId}
                    onChange={(e) => setSelectedProgramId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#092820] border border-[#2D7D67] text-xs font-semibold text-white focus:outline-none focus:border-[#D4AF37]"
                  >
                    {zakatPrograms.map((prog) => (
                      <option key={prog.id} value={prog.id}>
                        {prog.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Link
                to={checkoutUrl}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#092820] hover:brightness-105 shadow-md transition flex items-center justify-center space-x-2"
              >
                <span>
                  {hasDue
                    ? `Tunaikan Zakat (${formatRupiah(Math.round(result.due))})`
                    : 'Salurkan sebagai Infak (Rp 50.000)'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Zakat Programs */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[#092820] font-serif">
              Program Penyaluran Zakat
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Penyaluran terarah untuk asnaf mustahik terverifikasi
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {zakatPrograms.map((prog) => {
              const pct = Math.min(Math.round((prog.collected_amount / prog.target_amount) * 100), 100);
              return (
                <div
                  key={prog.id}
                  className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10 flex flex-col justify-between space-y-4"
                >
                  <div className="flex items-start space-x-4">
                    <img
                      src={prog.image_url}
                      alt={prog.title}
                      loading="lazy"
                      className="w-24 h-24 rounded-2xl object-cover flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <span className="inline-block text-[10px] font-bold text-[#1B5E4B] bg-[#E8F3EE] px-2 py-0.5 rounded">
                        {prog.subcategory}
                      </span>
                      <h3 className="font-bold text-base text-[#092820] leading-snug">{prog.title}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2">{prog.description}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-[#1B5E4B] h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between pt-1.5 text-xs tabular-nums">
                      <span className="text-gray-600">
                        Terkumpul <strong className="text-[#1B5E4B]">{formatRupiah(prog.collected_amount)}</strong> ({pct}%)
                      </span>
                      <Link
                        to={`/checkout?programId=${prog.id}&type=zakat`}
                        className="py-2 px-4 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition"
                      >
                        Salurkan Zakat
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
