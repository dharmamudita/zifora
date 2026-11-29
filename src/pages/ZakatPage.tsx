import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { getStoredPrograms, getStoredSettings, useZiforaSync } from '../services/dataStore';
import { formatRupiah, parsePositiveNumber } from '../utils/format';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';

type ZakatTab = 'penghasilan' | 'emas' | 'tabungan' | 'perdagangan' | 'fitrah';

export const ZakatPage: React.FC = () => {
  useZiforaSync();
  const allPrograms = getStoredPrograms();
  const settings = getStoredSettings();
  const zakatPrograms = allPrograms.filter((p) => p.category === 'zakat');
  const infakFallbackProg =
    allPrograms.find((p) => p.category === 'infak' || p.category === 'sedekah') || allPrograms[0];

  const GOLD_PRICE_PER_GRAM = settings.gold_price_per_gram;
  const NISAB_TAHUNAN = 85 * GOLD_PRICE_PER_GRAM;
  const NISAB_BULANAN = NISAB_TAHUNAN / 12;
  const FITRAH_PER_SOUL = settings.fitrah_per_soul;

  const [activeTab, setActiveTab] = useState<ZakatTab>('penghasilan');
  const [selectedProgramId, setSelectedProgramId] = useState<string>('');
  const effectiveProgramId =
    zakatPrograms.find((p) => p.id === selectedProgramId)?.id ||
    zakatPrograms[0]?.id ||
    allPrograms[0]?.id ||
    '';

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
            ? 'Wajib zakat profesi (2,5% penghasilan bersih bulanan)'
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
            ? 'Wajib zakat emas (2,5% per tahun setelah haul 1 tahun)'
            : 'Kepemilikan emas belum mencapai nisab 85 gram',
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
            ? 'Wajib zakat simpanan (2,5% per tahun)'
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
            ? 'Wajib zakat perniagaan (2,5% aset lancar bersih)'
            : 'Aset usaha bersih belum mencapai nisab tahunan',
        };
      }
      case 'fitrah': {
        const totalFitrah = fitrahSouls * FITRAH_PER_SOUL;
        return {
          isWajib: fitrahSouls > 0,
          totalBase: totalFitrah,
          nisab: 0,
          due: totalFitrah,
          desc: `Zakat fitrah untuk ${fitrahSouls} jiwa`,
        };
      }
    }
  };

  const result = calcZakat();
  const hasDue = result.due > 0;
  const targetProgramId = hasDue ? effectiveProgramId : infakFallbackProg?.id || '';
  const checkoutUrl = targetProgramId
    ? hasDue
      ? `/checkout?programId=${targetProgramId}&amount=${Math.round(result.due)}&type=zakat`
      : `/checkout?programId=${targetProgramId}&amount=50000&type=infak`
    : '';

  return (
    <div className="min-h-screen pt-6 sm:pt-8 lg:pt-28 pb-24 lg:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-9">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#13265E] via-[#1F3A8B] to-[#2C4A92] text-white rounded-3xl p-7 sm:p-10 shadow-zifora-lg">
          <GeometricBackdrop variant="banner" />
          <div className="max-w-2xl space-y-2.5 relative z-10">
            <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
              Kalkulator &amp; Penyaluran Zakat
            </h1>
            <p className="text-sm text-[#DCE7F9] leading-relaxed">
              Perhitungan otomatis sesuai nisab emas terkini ({formatRupiah(GOLD_PRICE_PER_GRAM)}/gr) untuk 8 golongan asnaf.
            </p>
          </div>
        </div>

        {/* Interactive Calculator */}
        <div className="bg-white rounded-3xl shadow-zifora-lg border border-[#1F3A8B]/10 overflow-hidden">
          <div className="flex border-b border-gray-100 overflow-x-auto bg-[#F5F8FE]">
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
                    ? 'border-[#1F3A8B] text-[#13265E] bg-white'
                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-blue-50/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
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
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Pendapatan Tambahan (Bulanan)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={250000}
                        value={otherIncome}
                        onChange={(e) => setOtherIncome(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Pengeluaran Pokok Bulanan (Opsional)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={250000}
                        value={expenses}
                        onChange={(e) => setExpenses(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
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
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
                    />
                    <p className="text-xs text-gray-500 mt-1.5 tabular-nums">
                      Nisab 85 gram emas (haul 1 tahun).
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
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5 tabular-nums">
                      Nisab tahunan: {formatRupiah(NISAB_TAHUNAN)}.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'perdagangan' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Nilai Stok &amp; Modal Lancar
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={1000000}
                        value={tradeAssets}
                        onChange={(e) => setTradeAssets(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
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
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Utang Jatuh Tempo
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-sm font-bold text-gray-400">Rp</span>
                      <input
                        type="number"
                        min={0}
                        step={500000}
                        value={tradeDebts}
                        onChange={(e) => setTradeDebts(parsePositiveNumber(e.target.value))}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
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
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-900 text-sm tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
                    />
                    <p className="text-xs text-gray-500 mt-1.5 tabular-nums">
                      Tarif standar: {formatRupiah(FITRAH_PER_SOUL)} per jiwa.
                    </p>
                  </div>
                </div>
              )}

              {/* Akad Niat */}
              <div className="p-4 bg-[#F0F6FE] rounded-2xl border border-[#1F3A8B]/15 space-y-1">
                <span className="text-xs font-bold text-[#13265E] flex items-center space-x-1.5">
                  <BookOpen className="w-4 h-4 text-[#1F3A8B]" />
                  <span>Niat Menunaikan Zakat</span>
                </span>
                <p className="text-xs italic text-gray-800">
                  “Nawaitu an ukhrija zakaata maali fardhan lillaahi ta’aala.”
                </p>
                <p className="text-[11px] text-gray-500">
                  Artinya: Saya berniat mengeluarkan zakat harta fardu karena Allah Ta’ala.
                </p>
              </div>
            </div>

            {/* Result Panel */}
            <div className="lg:col-span-5 bg-[#1F3A8B] text-white p-6 sm:p-8 rounded-3xl space-y-5 shadow-xl">
              <div>
                <h3 className="text-2xl font-extrabold font-display text-white">
                  {result.isWajib ? 'Wajib Zakat' : 'Belum Wajib Zakat'}
                </h3>
                <p className="text-xs text-[#DCE7F9] mt-1 leading-relaxed">{result.desc}</p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-white/15 tabular-nums">
                {result.nisab > 0 && (
                  <div className="flex justify-between text-xs text-[#DCE7F9]">
                    <span>Ambang Nisab</span>
                    <span className="font-mono font-semibold">{formatRupiah(result.nisab)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-[#DCE7F9]">
                  <span>Nilai Harta Bersih</span>
                  <span className="font-mono font-semibold">{formatRupiah(result.totalBase)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-white/15">
                  <span className="text-sm font-bold text-white">Nominal Zakat</span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                    {formatRupiah(result.due)}
                  </span>
                </div>
              </div>

              {hasDue && zakatPrograms.length > 0 && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#DCE7F9] mb-1.5">
                    Program Penyaluran Tujuan
                  </label>
                  <select
                    value={effectiveProgramId}
                    onChange={(e) => setSelectedProgramId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#13265E] border border-[#3B5FA8] text-xs font-semibold text-white focus:outline-none focus:border-white"
                  >
                    {zakatPrograms.map((prog) => (
                      <option key={prog.id} value={prog.id}>
                        {prog.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {checkoutUrl ? (
                <Link
                  to={checkoutUrl}
                  className="w-full py-3.5 px-4 rounded-xl text-xs font-bold bg-white text-[#13265E] hover:bg-[#E8F0FC] shadow-md transition flex items-center justify-center space-x-2"
                >
                  <span>
                    {hasDue
                      ? `Tunaikan Zakat (${formatRupiah(Math.round(result.due))})`
                      : 'Salurkan sebagai Infak (Rp 50.000)'}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#1F3A8B]" />
                </Link>
              ) : (
                <div className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-white/15 text-[#DCE7F9] text-center border border-white/20">
                  Belum ada program zakat aktif tersedia saat ini.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Zakat Programs (Kiri-kanan horizontal snap di mobile) */}
        <div className="space-y-4 sm:space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#13265E] font-display tracking-tight">
            Program Penyaluran Zakat
          </h2>

          {zakatPrograms.length === 0 ? (
            <div className="max-w-md mx-auto bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center border border-[#D2E3FF] shadow-zifora">
              <p className="text-xs sm:text-sm font-semibold text-[#13265E]">
                Belum ada program zakat yang dipublikasikan.
              </p>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-1">
                Program yang ditambahkan oleh pengelola akan tampil real-time di sini.
              </p>
            </div>
          ) : (
          <div className="flex md:grid md:grid-cols-2 gap-3.5 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-2 no-scrollbar">
            {zakatPrograms.map((prog) => {
              const pct =
                prog.target_amount > 0
                  ? Math.min(Math.round((prog.collected_amount / prog.target_amount) * 100), 100)
                  : 0;
              return (
                <div
                  key={prog.id}
                  className={`w-[78vw] max-w-[300px] md:w-auto md:max-w-none flex-shrink-0 snap-start bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover flex flex-col justify-between space-y-4 ${
                    zakatPrograms.length === 1 ? 'mx-auto md:mx-0' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3 sm:space-x-4">
                    <img
                      src={prog.image_url}
                      alt={prog.title}
                      loading="lazy"
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover flex-shrink-0"
                    />
                    <div className="space-y-1 min-w-0">
                      <span className="inline-block text-[10px] font-bold text-[#1F3A8B] bg-[#E8F0FC] px-2 py-0.5 rounded">
                        {prog.subcategory}
                      </span>
                      <h3 className="font-bold text-sm sm:text-base text-[#13265E] leading-snug line-clamp-2">{prog.title}</h3>
                      <p className="text-[11px] sm:text-xs text-gray-500 line-clamp-2">{prog.description}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full bg-[#EEF4FC] rounded-full h-1.5 overflow-hidden">
                      <div className="bg-[#1F3A8B] h-1.5 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between pt-1.5 text-xs tabular-nums">
                      <span className="text-gray-600">
                        Terkumpul <strong className="text-[#1F3A8B]">{formatRupiah(prog.collected_amount)}</strong> ({pct}%)
                      </span>
                      <Link
                        to={`/checkout?programId=${prog.id}&type=zakat`}
                        className="py-2 px-3.5 rounded-xl text-[11px] sm:text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition whitespace-nowrap"
                      >
                        Salurkan
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      </div>
    </div>
  );
};
