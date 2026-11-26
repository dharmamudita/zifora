import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Layers, ArrowRight, Search, X } from 'lucide-react';
import { getStoredPrograms, getStoredAssets, getStoredMustahik } from '../services/dataStore';
import { ZiswafMap, MapPoint } from '../components/map/ZiswafMap';
import {
  formatRupiah,
  getCategoryBadgeClass,
  getCategoryLabel,
  resolveCheckoutTargetForPoint,
} from '../utils/format';

type FilterType = 'ALL' | 'zakat' | 'wakaf' | 'infak_sedekah' | 'mustahik';

const TYPE_DOT_COLORS: Record<MapPoint['type'], string> = {
  zakat: 'bg-[#1B5E4B]',
  wakaf: 'bg-[#C5A059]',
  infak_sedekah: 'bg-teal-600',
  mustahik: 'bg-rose-600',
};

export const PetaZiswafPage: React.FC = () => {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null);

  const programs = getStoredPrograms();
  const assets = getStoredAssets();
  const mustahikList = getStoredMustahik();

  const points: MapPoint[] = useMemo(
    () => [
      ...programs
        .filter((p) => p.category === 'zakat')
        .map((p) => ({
          id: p.id,
          type: 'zakat' as const,
          title: p.title,
          subtitle: p.subcategory,
          location: p.location_name,
          latitude: p.latitude,
          longitude: p.longitude,
          amountLabel: `Terkumpul: ${formatRupiah(p.collected_amount)}`,
          imageUrl: p.image_url,
          beneficiaries: p.beneficiary_count,
        })),
      ...assets.map((a) => ({
        id: a.id,
        type: 'wakaf' as const,
        title: a.name,
        subtitle: `Aset ${a.asset_type.toUpperCase()} • ${a.manager_nazhir}`,
        location: a.location,
        latitude: a.latitude,
        longitude: a.longitude,
        amountLabel: `Valuasi: ${formatRupiah(a.estimated_value)}`,
        imageUrl: a.documentation_photos[0],
      })),
      ...programs
        .filter((p) => p.category === 'infak' || p.category === 'sedekah')
        .map((p) => ({
          id: p.id,
          type: 'infak_sedekah' as const,
          title: p.title,
          subtitle: p.subcategory,
          location: p.location_name,
          latitude: p.latitude,
          longitude: p.longitude,
          amountLabel: `Terkumpul: ${formatRupiah(p.collected_amount)}`,
          imageUrl: p.image_url,
          beneficiaries: p.beneficiary_count,
        })),
      ...mustahikList.map((m) => ({
        id: m.id,
        type: 'mustahik' as const,
        title: m.full_name,
        subtitle: `Asnaf ${m.asnaf_category.toUpperCase()} • NIK ${m.nik_masked}`,
        location: `${m.city}, ${m.province}`,
        latitude: m.latitude,
        longitude: m.longitude,
        amountLabel: `Bantuan Diterima: ${formatRupiah(m.assistance_received_amount)}`,
        asnaf: m.asnaf_category,
      })),
    ],
    [programs, assets, mustahikList]
  );

  const filteredPoints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return points.filter((pt) => {
      const matchesFilter = filter === 'ALL' || pt.type === filter;
      const matchesSearch =
        !q ||
        pt.title.toLowerCase().includes(q) ||
        pt.location.toLowerCase().includes(q) ||
        pt.subtitle.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [points, filter, searchQuery]);

  const handleFilterChange = (nextFilter: FilterType) => {
    setFilter(nextFilter);
    setSelectedPoint(null);
  };

  const selectedCheckout = selectedPoint ? resolveCheckoutTargetForPoint(selectedPoint) : null;

  return (
    <div className="min-h-screen bg-[#F7F9F8] pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#092820] via-[#0F3E32] to-[#1B5E4B] text-white rounded-3xl p-8 sm:p-10 shadow-zifora-lg relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-3">
            <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-[#D4AF37] text-xs font-semibold">
              <Layers className="w-3.5 h-3.5" />
              <span>Sistem Informasi Geografis (GIS)</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-black font-serif text-[#FAF5E8] tracking-tight">
              Peta Sebaran Zakat, Wakaf, Infak &amp; Mustahik
            </h1>
            <p className="text-sm text-[#CDE1D9] leading-relaxed">
              Pantau lokasi fisik aset wakaf produktif, titik program penyaluran aktif, dan persebaran penerima manfaat terverifikasi di Indonesia secara interaktif.
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-zifora border border-[#1B5E4B]/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {[
                { id: 'ALL', label: `Semua Titik (${points.length})`, dot: null },
                { id: 'zakat', label: 'Zakat', dot: TYPE_DOT_COLORS.zakat },
                { id: 'wakaf', label: 'Aset Wakaf', dot: TYPE_DOT_COLORS.wakaf },
                { id: 'infak_sedekah', label: 'Infak & Sedekah', dot: TYPE_DOT_COLORS.infak_sedekah },
                { id: 'mustahik', label: 'Mustahik (8 Asnaf)', dot: TYPE_DOT_COLORS.mustahik },
              ].map((btn) => {
                const active = filter === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => handleFilterChange(btn.id as FilterType)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition inline-flex items-center space-x-2 border ${
                      active
                        ? 'bg-[#0F3E32] text-white border-[#0F3E32] shadow-sm'
                        : 'bg-[#F8FAF9] text-gray-700 border-gray-200 hover:bg-[#E8F3EE]'
                    }`}
                  >
                    {btn.dot && (
                      <span
                        className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                          active ? 'ring-2 ring-white/80' : ''
                        } ${btn.dot}`}
                      />
                    )}
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari lokasi, kota, atau nama..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-[#1B5E4B] focus:border-[#1B5E4B]"
              />
            </div>
          </div>
        </div>

        {/* Map & Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Interactive Leaflet Map */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 shadow-zifora-lg border border-[#1B5E4B]/10 space-y-3.5">
            <div className="flex items-center justify-between text-xs text-gray-500 px-1">
              <span className="font-semibold text-[#092820] tabular-nums">
                Menampilkan {filteredPoints.length} titik sebaran aktif
              </span>
              <span className="text-[11px] text-[#1B5E4B] font-medium">
                Klik pin peta atau daftar untuk melihat detail
              </span>
            </div>

            <div className="relative w-full h-[540px] rounded-2xl overflow-hidden border border-gray-200">
              <ZiswafMap
                points={filteredPoints}
                selectedPoint={selectedPoint}
                onSelectPoint={setSelectedPoint}
              />

              {/* Compact Legend Overlay */}
              <div className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-[#1B5E4B]/15 shadow-md text-[11px] space-y-1.5 z-20">
                <span className="font-bold text-[#092820] block">Legenda Sebaran</span>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1B5E4B]" />
                  <span>Program Zakat</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C5A059]" />
                  <span>Aset Fisik Wakaf</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
                  <span>Infak &amp; Sedekah</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                  <span>Mustahik Terverifikasi</span>
                </div>
              </div>

              {/* Selected Point Detail Overlay */}
              {selectedPoint && selectedCheckout && (
                <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 bg-white/95 backdrop-blur-md p-5 rounded-2xl border border-[#1B5E4B]/25 shadow-2xl z-30 animate-fadeIn">
                  <div className="flex items-start justify-between">
                    <span
                      className={`inline-flex items-center space-x-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded border uppercase ${getCategoryBadgeClass(
                        selectedPoint.type
                      )}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${TYPE_DOT_COLORS[selectedPoint.type]}`} />
                      <span>{getCategoryLabel(selectedPoint.type)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedPoint(null)}
                      className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                      aria-label="Tutup detail titik"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h4 className="font-bold text-sm text-[#092820] mt-2.5">{selectedPoint.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">{selectedPoint.subtitle}</p>

                  {selectedPoint.imageUrl && (
                    <img
                      src={selectedPoint.imageUrl}
                      alt={selectedPoint.title}
                      className="w-full h-28 object-cover rounded-xl mt-2.5 border border-gray-100"
                    />
                  )}

                  <div className="mt-3 p-3 bg-[#F3FAF6] rounded-xl text-xs space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600">Lokasi</span>
                      <span className="font-semibold text-gray-900 text-right">{selectedPoint.location}</span>
                    </div>
                    <div className="flex justify-between gap-2 tabular-nums">
                      <span className="text-gray-600">Status Dana</span>
                      <span className="font-bold text-[#1B5E4B] text-right">{selectedPoint.amountLabel}</span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <Link
                      to={`/checkout?programId=${selectedCheckout.programId}&type=${selectedCheckout.type}`}
                      className="w-full py-2.5 px-3 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition flex items-center justify-center space-x-1.5 shadow-sm"
                    >
                      <span>
                        {selectedPoint.type === 'mustahik'
                          ? 'Dukung Program Wilayah Ini'
                          : selectedPoint.type === 'wakaf'
                            ? 'Tunaikan Wakaf untuk Aset Ini'
                            : 'Salurkan Bantuan Sekarang'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Directory List */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-zifora border border-[#1B5E4B]/10">
              <h3 className="text-base font-bold text-[#092820] mb-3.5">
                Daftar Titik Penyaluran &amp; Aset
              </h3>

              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {filteredPoints.length === 0 ? (
                  <p className="text-xs text-gray-500 py-8 text-center">
                    Tidak ditemukan titik yang sesuai dengan filter atau kata kunci pencarian.
                  </p>
                ) : (
                  filteredPoints.map((pt) => {
                    const active = selectedPoint?.id === pt.id;
                    return (
                      <button
                        type="button"
                        key={pt.id}
                        onClick={() => setSelectedPoint(pt)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                          active
                            ? 'border-[#1B5E4B] bg-[#E8F3EE] shadow-sm'
                            : 'border-gray-200 bg-white hover:border-[#1B5E4B]/40 hover:bg-[#F8FAF9]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`inline-flex items-center space-x-1.5 text-[10px] font-bold px-2 py-0.5 rounded border ${getCategoryBadgeClass(
                              pt.type
                            )}`}
                          >
                            <span className={`w-2 h-2 rounded-full ${TYPE_DOT_COLORS[pt.type]}`} />
                            <span>{getCategoryLabel(pt.type)}</span>
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono tabular-nums">
                            {pt.latitude.toFixed(2)}, {pt.longitude.toFixed(2)}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-[#092820] line-clamp-1">{pt.title}</h4>
                        <p className="text-[11px] text-gray-500 flex items-center space-x-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-[#1B5E4B] flex-shrink-0" />
                          <span className="truncate">{pt.location}</span>
                        </p>

                        <div className="mt-2 text-[11px] font-semibold text-[#1B5E4B] tabular-nums">
                          {pt.amountLabel}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
