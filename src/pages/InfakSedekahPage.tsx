import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sun, ArrowRight } from 'lucide-react';
import { getStoredPrograms, useZiforaSync } from '../services/dataStore';
import { formatRupiah, parsePositiveNumber } from '../utils/format';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';
import { MotionReveal } from '../components/common/MotionReveal';

export const InfakSedekahPage: React.FC = () => {
  useZiforaSync();
  const infakPrograms = getStoredPrograms().filter(
    (p) => p.category === 'infak' || p.category === 'sedekah'
  );

  const [selectedQuickAmount, setSelectedQuickAmount] = useState<number>(25000);

  return (
    <div className="min-h-screen pt-6 sm:pt-8 lg:pt-28 pb-24 lg:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-9">
        {/* Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#13265E] via-[#1F3A8B] to-[#2C4A92] text-white rounded-3xl p-7 sm:p-10 shadow-zifora-lg">
          <GeometricBackdrop variant="banner" />
          <div className="max-w-2xl space-y-2.5 relative z-10">
            <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
              Program Infak &amp; Sedekah
            </h1>
            <p className="text-sm text-[#DCE7F9] leading-relaxed">
              Dukungan langsung untuk ketahanan pangan harian dan respons darurat kemanusiaan.
            </p>
          </div>
        </div>

        {/* Quick Sedekah Widget */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center space-x-2">
              <Sun className="w-4 h-4 text-[#2749A3]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1F3A8B]">
                Sedekah Pangan Harian
              </span>
            </div>
            <h2 className="text-2xl font-bold text-[#13265E] font-display tracking-tight">
              Paket Pangan untuk Pekerja Rentan &amp; Yatim
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              “Tidak ada satu subuh pun yang dialami hamba Allah kecuali turun dua malaikat yang mendoakan ganti bagi orang yang berinfak.” (HR. Bukhari &amp; Muslim)
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#F0F6FE] p-5 rounded-2xl border border-[#1F3A8B]/15 space-y-4">
            <span className="text-xs font-bold text-gray-700 block">Nominal Sedekah</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[10000, 25000, 50000, 100000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSelectedQuickAmount(amt)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition border tabular-nums ${
                    selectedQuickAmount === amt
                      ? 'bg-[#1F3A8B] text-white border-[#1F3A8B] shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-[#1F3A8B]/50'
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
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-900 tabular-nums focus:ring-2 focus:ring-[#1F3A8B]"
                aria-label="Nominal sedekah kustom"
              />
            </div>

            {infakPrograms[0] ? (
              <Link
                to={`/checkout?programId=${infakPrograms[0].id}&amount=${selectedQuickAmount}&type=${infakPrograms[0].category}`}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] hover:bg-[#13265E] text-white transition flex items-center justify-center space-x-2 shadow-sm tabular-nums"
              >
                <span>Tunaikan Sedekah ({formatRupiah(selectedQuickAmount)})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <div className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-white text-[#1F3A8B] text-center border border-[#D2E3FF]">
                Program infak &amp; sedekah belum tersedia.
              </div>
            )}
          </div>
        </div>

        {/* Program List (Kiri-kanan horizontal snap di mobile) */}
        <div className="space-y-4 sm:space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#13265E] font-display tracking-tight">
            Program Kemanusiaan Aktif
          </h2>

          {infakPrograms.length === 0 ? (
            <div className="max-w-md mx-auto bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center border border-[#D2E3FF] shadow-zifora">
              <p className="text-xs sm:text-sm font-semibold text-[#13265E]">
                Belum ada program infak &amp; sedekah aktif.
              </p>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-1">
                Program yang ditambahkan oleh pengelola akan tampil real-time di sini.
              </p>
            </div>
          ) : (
          <div className="flex md:grid md:grid-cols-2 gap-3.5 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-2 no-scrollbar">
            {infakPrograms.map((prog, idx) => {
              const pct =
                prog.target_amount > 0
                  ? Math.min(Math.round((prog.collected_amount / prog.target_amount) * 100), 100)
                  : 0;
              return (
                <MotionReveal
                  key={prog.id}
                  delayMs={idx * 70}
                  className={`w-[78vw] max-w-[300px] md:w-auto md:max-w-none flex-shrink-0 snap-start flex ${
                    infakPrograms.length === 1 ? 'mx-auto md:mx-0' : ''
                  }`}
                >
                  <div className="w-full bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover flex flex-col justify-between space-y-4">
                    <div className="flex items-start space-x-3 sm:space-x-4">
                      <img
                        src={prog.image_url}
                        alt={prog.title}
                        loading="lazy"
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover flex-shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                        <span className="inline-block text-[10px] font-bold text-[#1F3A8B] bg-[#E8F0FC] px-2 py-0.5 rounded uppercase">
                          {prog.category} • {prog.subcategory}
                        </span>
                        <h3 className="font-bold text-sm sm:text-base text-[#13265E] leading-snug line-clamp-2">{prog.title}</h3>
                        <p className="text-[11px] sm:text-xs text-gray-500 line-clamp-2">{prog.description}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="w-full bg-[#EEF4FC] rounded-full h-2 overflow-hidden">
                        <div className="bg-[#1F3A8B] h-2 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-[11px] sm:text-xs text-gray-600 tabular-nums">
                        <span>
                          Terkumpul <strong className="text-[#1F3A8B]">{formatRupiah(prog.collected_amount)}</strong>
                        </span>
                        <span>Target {formatRupiah(prog.target_amount)}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[11px] sm:text-xs text-gray-500 tabular-nums">
                        {prog.beneficiary_count.toLocaleString('id-ID')} Penerima
                      </span>
                      <Link
                        to={`/checkout?programId=${prog.id}&type=${prog.category}`}
                        className="py-2 px-3.5 rounded-xl text-[11px] sm:text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition"
                      >
                        Salurkan
                      </Link>
                    </div>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
          )}
        </div>
      </div>
    </div>
  );
};
