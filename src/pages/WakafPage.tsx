import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Landmark, MapPin, ArrowRight } from 'lucide-react';
import { getStoredAssets, getStoredPrograms } from '../services/dataStore';
import { formatRupiah, resolveCheckoutTargetForPoint } from '../utils/format';

export const WakafPage: React.FC = () => {
  const assets = getStoredAssets();
  const wakafPrograms = getStoredPrograms().filter((p) => p.category === 'wakaf');
  const [selectedAsset, setSelectedAsset] = useState(assets[0]);

  const totalWakafValuation = assets.reduce((acc, a) => acc + a.estimated_value, 0);
  const totalYieldMonthly = assets.reduce((acc, a) => acc + (a.yield_monthly || 0), 0);

  const selectedCheckoutTarget = selectedAsset
    ? resolveCheckoutTargetForPoint({
        id: selectedAsset.id,
        type: 'wakaf',
        location: selectedAsset.location,
      })
    : { programId: 'prog-wakaf-1', type: 'wakaf' as const };

  return (
    <div className="min-h-screen bg-[#F7F9F8] pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#092820] via-[#0F3E32] to-[#1B5E4B] text-white rounded-3xl p-8 sm:p-11 shadow-zifora-lg relative overflow-hidden">
          <div className="max-w-3xl space-y-3.5 relative z-10">
            <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-[#D4AF37] text-xs font-semibold">
              <Landmark className="w-3.5 h-3.5" />
              <span>Wakaf Produktif & Aset Jariyah</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black font-serif text-[#FAF5E8] tracking-tight">
              Pengembangan Aset Wakaf Produktif
            </h1>
            <p className="text-sm sm:text-base text-[#CDE1D9] leading-relaxed">
              Setiap aset wakaf dikelola di bawah pengawasan nazhir resmi terdaftar, dipantau progres fisiknya secara berkala, dan imbal hasilnya dialirkan bagi kemaslahatan umat.
            </p>
          </div>
        </div>

        {/* Highlight Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10">
            <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
              Total Valuasi Aset Wakaf
            </span>
            <span className="text-2xl font-black text-[#092820] tabular-nums mt-1.5 block">
              {formatRupiah(totalWakafValuation)}
            </span>
            <span className="text-xs text-emerald-700 font-medium mt-1 block">
              {assets.length} portofolio aset terdata
            </span>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10">
            <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
              Imbal Hasil Produktif
            </span>
            <span className="text-2xl font-black text-[#1B5E4B] tabular-nums mt-1.5 block">
              {formatRupiah(totalYieldMonthly)} / bln
            </span>
            <span className="text-xs text-gray-500 mt-1 block">
              Surplus dialirkan ke program mustahik & beasiswa
            </span>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10">
            <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
              Tata Kelola & Kemitraan
            </span>
            <span className="text-xl font-extrabold text-[#C5A059] mt-1.5 block">
              Nazhir Terdaftar BWI
            </span>
            <span className="text-xs text-gray-500 mt-1 block">
              Dokumentasi legalitas dan progres fisik terbuka
            </span>
          </div>
        </div>

        {/* Physical Asset Tracker */}
        {selectedAsset && (
          <div className="space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#1B5E4B]">
                Portofolio Fisik
              </span>
              <h2 className="text-2xl font-bold text-[#092820] font-serif mt-1">
                Aset Wakaf dalam Pengelolaan
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Selector */}
              <div className="lg:col-span-5 space-y-3.5">
                {assets.map((asset) => {
                  const selected = selectedAsset.id === asset.id;
                  return (
                    <button
                      type="button"
                      key={asset.id}
                      onClick={() => setSelectedAsset(asset)}
                      className={`w-full text-left p-5 rounded-2xl border transition-all ${
                        selected
                          ? 'border-[#1B5E4B] bg-[#E8F3EE] shadow-sm'
                          : 'border-gray-200 bg-white hover:border-[#1B5E4B]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                          {asset.asset_type}
                        </span>
                        <span className="text-xs font-bold text-[#1B5E4B] tabular-nums">
                          Progres {asset.progress_percentage}%
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-[#092820]">{asset.name}</h3>
                      <p className="text-xs text-gray-500 flex items-center space-x-1 mt-1">
                        <MapPin className="w-3 h-3 text-[#1B5E4B] flex-shrink-0" />
                        <span>{asset.location}</span>
                      </p>
                      <div className="w-full bg-white/80 rounded-full h-1.5 mt-3 overflow-hidden border border-gray-200/70">
                        <div
                          className="bg-[#1B5E4B] h-1.5 rounded-full"
                          style={{ width: `${asset.progress_percentage}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Asset Detail */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-zifora-lg border border-[#1B5E4B]/10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-[#E8F3EE] px-2.5 py-0.5 rounded">
                      Status: {selectedAsset.status}
                    </span>
                    <h3 className="text-xl font-extrabold text-[#092820] mt-1.5">
                      {selectedAsset.name}
                    </h3>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-[10px] text-gray-400 uppercase block">Estimasi Valuasi</span>
                    <span className="text-base font-mono font-bold text-[#1B5E4B] tabular-nums">
                      {formatRupiah(selectedAsset.estimated_value)}
                    </span>
                  </div>
                </div>

                {/* Responsive Photo Gallery */}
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

                <div className="p-4 bg-[#F3FAF6] rounded-2xl text-xs space-y-2 border border-[#1B5E4B]/15">
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">Pengelola / Nazhir</span>
                    <span className="font-bold text-gray-900 text-right">{selectedAsset.manager_nazhir}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">Koordinat Lokasi</span>
                    <span className="font-mono text-gray-900 tabular-nums">
                      {selectedAsset.latitude}, {selectedAsset.longitude}
                    </span>
                  </div>
                  {selectedAsset.area_sqm && (
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-600">Luas Aset</span>
                      <span className="font-semibold text-gray-900 tabular-nums">
                        {selectedAsset.area_sqm.toLocaleString('id-ID')} m²
                      </span>
                    </div>
                  )}
                  {selectedAsset.yield_monthly && (
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-600">Imbal Hasil Produktif</span>
                      <span className="font-bold text-emerald-700 tabular-nums">
                        {formatRupiah(selectedAsset.yield_monthly)} / bulan
                      </span>
                    </div>
                  )}
                </div>

                <Link
                  to={`/checkout?programId=${selectedCheckoutTarget.programId}&type=wakaf`}
                  className="w-full py-3.5 px-4 rounded-xl text-xs font-bold bg-[#1B5E4B] hover:bg-[#0F3E32] text-white transition flex items-center justify-center space-x-2 shadow-sm"
                >
                  <span>Tunaikan Wakaf Uang untuk Aset Ini</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Active Cash Wakaf Programs */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[#092820] font-serif">
              Program Wakaf Uang Berjalan
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Mulai dari Rp 50.000 untuk berpartisipasi dalam pembangunan aset wakaf
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wakafPrograms.map((prog) => {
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
                      <div className="bg-[#C5A059] h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between pt-1.5 text-xs tabular-nums">
                      <span className="text-gray-600">
                        Terkumpul <strong className="text-[#1B5E4B]">{formatRupiah(prog.collected_amount)}</strong> ({pct}%)
                      </span>
                      <Link
                        to={`/checkout?programId=${prog.id}&type=wakaf`}
                        className="py-2 px-4 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition"
                      >
                        Ikut Wakaf Uang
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
