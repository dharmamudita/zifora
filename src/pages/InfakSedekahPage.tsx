import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sun, ArrowRight } from 'lucide-react';
import { getStoredPrograms } from '../services/dataStore';
import { formatRupiah, parsePositiveNumber } from '../utils/format';

export const InfakSedekahPage: React.FC = () => {
  const infakPrograms = getStoredPrograms().filter(
    (p) => p.category === 'infak' || p.category === 'sedekah'
  );

  const [selectedQuickAmount, setSelectedQuickAmount] = useState<number>(25000);

  return (
    <div className="min-h-screen bg-[#F7F9F8] pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-9">
        {/* Compact Banner */}
        <div className="bg-gradient-to-r from-[#092820] via-[#0F3E32] to-[#1B5E4B] text-white rounded-3xl p-7 sm:p-10 shadow-zifora-lg">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-[#FAF5E8] tracking-tight">
              Program Infak &amp; Sedekah
            </h1>
            <p className="text-sm text-[#CDE1D9] leading-relaxed">
              Dukungan langsung untuk ketahanan pangan harian dan respons darurat kemanusiaan.
            </p>
          </div>
        </div>

        {/* Quick Sedekah Widget */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center space-x-2">
              <Sun className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1B5E4B]">
                Sedekah Pangan Harian
              </span>
            </div>
            <h2 className="text-2xl font-bold text-[#092820] font-display tracking-tight">
              Paket Pangan untuk Pekerja Rentan &amp; Yatim
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              “Tidak ada satu subuh pun yang dialami hamba Allah kecuali turun dua malaikat yang mendoakan ganti bagi orang yang berinfak.” (HR. Bukhari &amp; Muslim)
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#F3FAF6] p-5 rounded-2xl border border-[#1B5E4B]/15 space-y-4">
            <span className="text-xs font-bold text-gray-700 block">Nominal Sedekah</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[10000, 25000, 50000, 100000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSelectedQuickAmount(amt)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition border tabular-nums ${
                    selectedQuickAmount === amt
                      ? 'bg-[#1B5E4B] text-white border-[#1B5E4B] shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-[#1B5E4B]/50'
                  }`}
                >
                  {formatRupiah(amt)}
                </button>
              ))}
            </div>

            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-xs font-bold text-gray-500">Rp</span>
              <input
                type="number"
                min={10000}
                step={5000}
                value={selectedQuickAmount}
                onChange={(e) => setSelectedQuickAmount(Math.max(10000, parsePositiveNumber(e.target.value)))}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-900 tabular-nums focus:ring-2 focus:ring-[#1B5E4B]"
                aria-label="Nominal sedekah kustom"
              />
            </div>

            <Link
              to={`/checkout?programId=prog-infak-1&amount=${selectedQuickAmount}&type=sedekah`}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1B5E4B] hover:bg-[#0F3E32] text-white transition flex items-center justify-center space-x-2 shadow-sm tabular-nums"
            >
              <span>Tunaikan Sedekah ({formatRupiah(selectedQuickAmount)})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Program List */}
        <div className="space-y-5">
          <h2 className="text-2xl font-bold text-[#092820] font-display tracking-tight">
            Program Kemanusiaan Aktif
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {infakPrograms.map((prog) => {
              const pct = Math.min(Math.round((prog.collected_amount / prog.target_amount) * 100), 100);
              return (
                <div
                  key={prog.id}
                  className="bg-white rounded-3xl p-6 shadow-zifora border border-[#1B5E4B]/10 flex flex-col justify-between space-y-4"
                >
                  <div className="flex items-start space-x-4">
                    <img
                      src={prog.image_url}
                      alt={prog.title}
                      loading="lazy"
                      className="w-24 h-24 rounded-2xl object-cover flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <span className="inline-block text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded uppercase">
                        {prog.category} • {prog.subcategory}
                      </span>
                      <h3 className="font-bold text-base text-[#092820] leading-snug">{prog.title}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2">{prog.description}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-[#1B5E4B] h-2 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-gray-600 tabular-nums">
                      <span>
                        Terkumpul <strong className="text-[#1B5E4B]">{formatRupiah(prog.collected_amount)}</strong>
                      </span>
                      <span>Target {formatRupiah(prog.target_amount)}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-500 tabular-nums">
                      {prog.beneficiary_count.toLocaleString('id-ID')} Penerima Manfaat
                    </span>
                    <Link
                      to={`/checkout?programId=${prog.id}&type=${prog.category}`}
                      className="py-2 px-4 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition"
                    >
                      Salurkan
                    </Link>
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
