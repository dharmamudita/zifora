import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { getStoredAssets, getStoredPrograms, useZiforaSync } from '../services/dataStore';
import { formatRupiah, resolveCheckoutTargetForPoint } from '../utils/format';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';
import { MotionReveal, AnimatedNumber } from '../components/common/MotionReveal';

export const WakafPage: React.FC = () => {
  useZiforaSync();
  const assets = getStoredAssets();
  const allPrograms = getStoredPrograms();
  const wakafPrograms = allPrograms.filter((p) => p.category === 'wakaf');
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');
  const selectedAsset = assets.find((a) => a.id === selectedAssetId) || assets[0] || null;

  const totalWakafValuation = assets.reduce((acc, a) => acc + a.estimated_value, 0);
  const totalYieldMonthly = assets.reduce((acc, a) => acc + (a.yield_monthly || 0), 0);
  const operationalCount = assets.filter((a) => a.status === 'OPERASIONAL' || a.status === 'SELESAI').length;

  const selectedCheckoutTarget = selectedAsset
    ? resolveCheckoutTargetForPoint(
        {
          id: selectedAsset.id,
          type: 'wakaf',
          location: selectedAsset.location,
        },
        allPrograms
      )
    : null;

  return (
    <div className="min-h-screen pt-6 sm:pt-8 lg:pt-28 pb-24 lg:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-9">
        {/* Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#13265E] via-[#1F3A8B] to-[#2C4A92] text-white rounded-3xl p-7 sm:p-10 shadow-zifora-lg">
          <GeometricBackdrop variant="banner" />
          <div className="max-w-2xl space-y-2.5 relative z-10">
            <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
              Portofolio &amp; Aset Wakaf Produktif
            </h1>
            <p className="text-sm text-[#DCE7F9] leading-relaxed">
              Pemantauan progres fisik dan imbal hasil aset wakaf di bawah pengelolaan nazhir resmi.
            </p>
          </div>
        </div>

        {/* Stats (kiri-kanan 2-col on mobile) */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
          <MotionReveal delayMs={0}>
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover h-full">
              <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                Valuasi Aset Wakaf
              </span>
              <span className="text-base sm:text-2xl font-black text-[#13265E] font-display tabular-nums mt-1 block truncate">
                <AnimatedNumber value={totalWakafValuation} format={formatRupiah} />
              </span>
              <span className="text-[10px] sm:text-xs text-[#1F3A8B] font-medium mt-1 block">
                {assets.length} aset aktif
              </span>
            </div>
          </MotionReveal>

          <MotionReveal delayMs={65}>
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover h-full">
              <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                Imbal Hasil Bulanan
              </span>
              <span className="text-base sm:text-2xl font-black text-[#1F3A8B] font-display tabular-nums mt-1 block truncate">
                <AnimatedNumber value={totalYieldMonthly} format={(n) => `${formatRupiah(n)} / bln`} />
              </span>
              <span className="text-[10px] sm:text-xs text-gray-500 mt-1 block">
                Surplus ke program mustahik
              </span>
            </div>
          </MotionReveal>

          <MotionReveal delayMs={130} className="col-span-2 md:col-span-1">
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover h-full">
              <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                Status Operasional Aset
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-[#2749A3] font-display mt-1 block tabular-nums">
                {operationalCount} Aset Aktif
              </span>
              <span className="text-[10px] sm:text-xs text-gray-500 mt-1 block tabular-nums">
                {assets.length - operationalCount} aset dalam progres pembangunan
              </span>
            </div>
          </MotionReveal>
        </div>

        {/* Physical Asset Tracker */}
        {selectedAsset ? (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#13265E] font-display tracking-tight">
              Aset Wakaf dalam Pengelolaan
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
              <div className="lg:col-span-5 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible snap-x snap-mandatory -mx-4 px-4 lg:mx-0 lg:px-0 pb-2 no-scrollbar">
                {assets.map((asset) => {
                  const selected = selectedAsset.id === asset.id;
                  return (
                    <button
                      type="button"
                      key={asset.id}
                      onClick={() => setSelectedAssetId(asset.id)}
                      className={`w-[68vw] max-w-[250px] lg:w-full lg:max-w-none flex-shrink-0 snap-start text-left p-4 sm:p-5 rounded-2xl border transition-all ${
                        selected
                          ? 'border-[#1F3A8B] bg-[#E8F0FC] shadow-sm'
                          : 'border-gray-200 bg-white hover:border-[#1F3A8B]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white text-[#1F3A8B] border border-[#D2E3FF]">
                          {asset.asset_type}
                        </span>
                        <span className="text-xs font-bold text-[#1F3A8B] tabular-nums">
                          {asset.progress_percentage}%
                        </span>
                      </div>
                      <h3 className="font-bold text-xs sm:text-sm text-[#13265E] line-clamp-1">{asset.name}</h3>
                      <p className="text-[11px] sm:text-xs text-gray-500 flex items-center space-x-1 mt-1">
                        <MapPin className="w-3 h-3 text-[#1F3A8B] flex-shrink-0" />
                        <span className="truncate">{asset.location}</span>
                      </p>
                      <div className="w-full bg-white rounded-full h-1.5 mt-3 overflow-hidden border border-blue-200/70">
                        <div
                          className="bg-[#1F3A8B] h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${asset.progress_percentage}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-zifora-lg border border-[#1F3A8B]/10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1F3A8B] bg-[#E8F0FC] px-2.5 py-0.5 rounded">
                      {selectedAsset.status}
                    </span>
                    <h3 className="text-xl font-extrabold text-[#13265E] mt-1.5">
                      {selectedAsset.name}
                    </h3>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-[10px] text-gray-400 uppercase block">Valuasi</span>
                    <span className="text-base font-mono font-bold text-[#1F3A8B] tabular-nums">
                      {formatRupiah(selectedAsset.estimated_value)}
                    </span>
                  </div>
                </div>

                <div
                  className={`grid gap-3 ${
                    selectedAsset.documentation_photos.length > 1
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-1'
                  }`}
                >
                  {selectedAsset.documentation_photos.map((photo, i) => (
                    <img
                      key={i}
                      src={photo}
                      alt={`${selectedAsset.name} - dokumentasi ${i + 1}`}
                      loading="lazy"
                      className="w-full h-48 object-cover rounded-2xl border border-gray-100"
                    />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {selectedAsset.description}
                </p>

                <div className="p-4 bg-[#F0F6FE] rounded-2xl text-xs space-y-2 border border-[#1F3A8B]/15">
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">Nazhir</span>
                    <span className="font-bold text-gray-900 text-right">{selectedAsset.manager_nazhir}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">Koordinat</span>
                    <span className="font-mono text-gray-900 tabular-nums">
                      {selectedAsset.latitude}, {selectedAsset.longitude}
                    </span>
                  </div>
                  {Boolean(selectedAsset.area_sqm) && (
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-600">Luas Aset</span>
                      <span className="font-semibold text-gray-900 tabular-nums">
                        {selectedAsset.area_sqm!.toLocaleString('id-ID')} m²
                      </span>
                    </div>
                  )}
                  {Boolean(selectedAsset.yield_monthly) && (
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-600">Imbal Hasil</span>
                      <span className="font-bold text-[#1F3A8B] tabular-nums">
                        {formatRupiah(selectedAsset.yield_monthly!)} / bulan
                      </span>
                    </div>
                  )}
                </div>

                {selectedCheckoutTarget ? (
                  <Link
                    to={`/checkout?programId=${selectedCheckoutTarget.programId}&type=wakaf`}
                    className="w-full py-3.5 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] hover:bg-[#13265E] text-white transition flex items-center justify-center space-x-2 shadow-sm"
                  >
                    <span>Tunaikan Wakaf Uang</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <div className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-[#F0F6FE] text-[#1F3A8B] text-center border border-[#D2E3FF]">
                    Program wakaf uang terkait belum tersedia.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center border border-[#D2E3FF] shadow-zifora">
            <p className="text-xs sm:text-sm font-semibold text-[#13265E]">
              Belum ada aset wakaf produktif yang terdaftar.
            </p>
            <p className="text-[11px] sm:text-xs text-gray-500 mt-1">
              Data aset wakaf yang ditambahkan oleh pengelola akan tampil real-time di halaman ini.
            </p>
          </div>
        )}

        {/* Active Wakaf Programs */}
        <div className="space-y-4 sm:space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#13265E] font-display tracking-tight">
            Program Wakaf Uang Berjalan
          </h2>

          {wakafPrograms.length === 0 ? (
            <div className="max-w-md mx-auto bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center border border-[#D2E3FF] shadow-zifora">
              <p className="text-xs sm:text-sm font-semibold text-[#13265E]">
                Belum ada program wakaf uang aktif.
              </p>
            </div>
          ) : (
          <div className="flex md:grid md:grid-cols-2 gap-3.5 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-2 no-scrollbar">
            {wakafPrograms.map((prog, idx) => {
              const pct =
                prog.target_amount > 0
                  ? Math.min(Math.round((prog.collected_amount / prog.target_amount) * 100), 100)
                  : 0;
              return (
                <MotionReveal
                  key={prog.id}
                  delayMs={idx * 70}
                  className={`w-[78vw] max-w-[300px] md:w-auto md:max-w-none flex-shrink-0 snap-start flex ${
                    wakafPrograms.length === 1 ? 'mx-auto md:mx-0' : ''
                  }`}
                >
                  <div className="w-full bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover flex flex-col justify-between space-y-4">
                  <div className="flex items-start space-x-4">
                    <img
                      src={prog.image_url}
                      alt={prog.title}
                      loading="lazy"
                      className="w-24 h-24 rounded-2xl object-cover flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <span className="inline-block text-[10px] font-bold text-[#1F3A8B] bg-[#E8F0FC] px-2 py-0.5 rounded">
                        {prog.subcategory}
                      </span>
                      <h3 className="font-bold text-base text-[#13265E] leading-snug">{prog.title}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2">{prog.description}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full bg-[#EEF4FC] rounded-full h-1.5 overflow-hidden">
                      <div className="bg-[#2749A3] h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between pt-1.5 text-xs tabular-nums">
                      <span className="text-gray-600">
                        Terkumpul <strong className="text-[#1F3A8B]">{formatRupiah(prog.collected_amount)}</strong> ({pct}%)
                      </span>
                      <Link
                        to={`/checkout?programId=${prog.id}&type=wakaf`}
                        className="py-2 px-3.5 rounded-xl text-[11px] sm:text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition whitespace-nowrap"
                      >
                        Tunaikan
                      </Link>
                    </div>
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
