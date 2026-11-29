import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, Search, X } from 'lucide-react';
import { getStoredPrograms, getStoredAssets, getStoredMustahik, useZiforaSync } from '../services/dataStore';
import { ZiswafMap, MapPoint } from '../components/map/ZiswafMap';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';
import {
  formatRupiah,
  getCategoryBadgeClass,
  getCategoryLabel,
  resolveCheckoutTargetForPoint,
} from '../utils/format';

type FilterType = 'ALL' | 'zakat' | 'wakaf' | 'infak_sedekah' | 'mustahik';

const TYPE_DOT_COLORS: Record<MapPoint['type'], string> = {
  zakat: 'bg-[#1F3A8B]',
  wakaf: 'bg-[#E59A1A]',
  infak_sedekah: 'bg-[#0284C7]',
  mustahik: 'bg-[#E11D48]',
};

export const PetaZiswafPage: React.FC = () => {
  useZiforaSync();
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
        amountLabel: `Bantuan: ${formatRupiah(m.assistance_received_amount)}`,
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

  const selectedCheckout = selectedPoint
    ? resolveCheckoutTargetForPoint(selectedPoint, programs)
    : null;

  return (
    <div className="min-h-screen pt-6 sm:pt-8 lg:pt-28 pb-24 lg:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#13265E] via-[#1F3A8B] to-[#2C4A92] text-white rounded-3xl p-7 sm:p-9 shadow-zifora-lg">
          <GeometricBackdrop variant="banner" />
          <div className="max-w-2xl space-y-2 relative z-10">
            <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
              Peta Sebaran Zakat, Wakaf, Infak &amp; Mustahik
            </h1>
            <p className="text-sm text-[#DCE7F9] leading-relaxed">
              Lokasi fisik aset wakaf produktif, titik penyaluran aktif, dan persebaran penerima manfaat terverifikasi.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3.5 sm:p-5 shadow-zifora border border-[#1F3A8B]/10">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0 md:flex-wrap">
              {[
                { id: 'ALL', label: `Semua (${points.length})`, dot: null },
                { id: 'zakat', label: 'Zakat', dot: TYPE_DOT_COLORS.zakat },
                { id: 'wakaf', label: 'Aset Wakaf', dot: TYPE_DOT_COLORS.wakaf },
                { id: 'infak_sedekah', label: 'Infak & Sedekah', dot: TYPE_DOT_COLORS.infak_sedekah },
                { id: 'mustahik', label: 'Mustahik', dot: TYPE_DOT_COLORS.mustahik },
              ].map((btn) => {
                const active = filter === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => handleFilterChange(btn.id as FilterType)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition inline-flex items-center space-x-2 border ${
                      active
                        ? 'bg-[#1F3A8B] text-white border-[#1F3A8B] shadow-sm'
                        : 'bg-[#F5F8FE] text-gray-700 border-gray-200 hover:bg-[#E8F0FC]'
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
                placeholder="Cari lokasi atau program..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-[#1F3A8B] focus:border-[#1F3A8B]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 shadow-zifora-lg border border-[#1F3A8B]/10 space-y-3">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="font-semibold text-[#13265E] tabular-nums">
                {filteredPoints.length} titik lokasi aktif
              </span>
            </div>

            <div className="relative w-full h-[390px] sm:h-[490px] lg:h-[540px] rounded-2xl overflow-hidden border border-gray-200">
              <ZiswafMap
                points={filteredPoints}
                selectedPoint={selectedPoint}
                onSelectPoint={setSelectedPoint}
              />

              <div className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-[#1F3A8B]/15 shadow-md text-[11px] space-y-1.5 z-20">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1F3A8B]" />
                  <span>Zakat</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E59A1A]" />
                  <span>Wakaf</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7]" />
                  <span>Infak &amp; Sedekah</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]" />
                  <span>Mustahik</span>
                </div>
              </div>

              {selectedPoint && (
                <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 bg-white/95 backdrop-blur-md p-5 rounded-2xl border border-[#1F3A8B]/25 shadow-2xl z-30 animate-fadeIn">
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

                  <h4 className="font-bold text-sm text-[#13265E] mt-2.5">{selectedPoint.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">{selectedPoint.subtitle}</p>

                  {selectedPoint.imageUrl && (
                    <img
                      src={selectedPoint.imageUrl}
                      alt={selectedPoint.title}
                      className="w-full h-28 object-cover rounded-xl mt-2.5 border border-gray-100"
                    />
                  )}

                  <div className="mt-3 p-3 bg-[#F0F6FE] rounded-xl text-xs space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600">Lokasi</span>
                      <span className="font-semibold text-gray-900 text-right">{selectedPoint.location}</span>
                    </div>
                    <div className="flex justify-between gap-2 tabular-nums">
                      <span className="text-gray-600">Realisasi</span>
                      <span className="font-bold text-[#1F3A8B] text-right">{selectedPoint.amountLabel}</span>
                    </div>
                  </div>

                  <div className="mt-3">
                    {selectedCheckout ? (
                      <Link
                        to={`/checkout?programId=${selectedCheckout.programId}&type=${selectedCheckout.type}`}
                        className="w-full py-2.5 px-3 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition flex items-center justify-center space-x-1.5 shadow-sm"
                      >
                        <span>
                          {selectedPoint.type === 'mustahik'
                            ? 'Dukung Program Wilayah Ini'
                            : selectedPoint.type === 'wakaf'
                              ? 'Tunaikan Wakaf Aset Ini'
                              : 'Salurkan Bantuan'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <div className="w-full py-2 px-3 rounded-xl text-[11px] font-semibold bg-[#F0F6FE] text-[#1F3A8B] text-center border border-[#D2E3FF]">
                        Belum ada program penyaluran aktif tertaut.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-zifora border border-[#1F3A8B]/10">
              <h3 className="text-base font-bold font-display text-[#13265E] mb-3.5">
                Daftar Titik Sebaran
              </h3>

              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {filteredPoints.length === 0 ? (
                  <p className="text-xs text-gray-500 py-8 text-center">
                    Data tidak ditemukan.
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
                            ? 'border-[#1F3A8B] bg-[#E8F0FC] shadow-sm'
                            : 'border-gray-200 bg-white hover:border-[#1F3A8B]/40 hover:bg-[#F5F8FE]'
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

                        <h4 className="text-xs font-bold text-[#13265E] line-clamp-1">{pt.title}</h4>
                        <p className="text-[11px] text-gray-500 flex items-center space-x-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-[#1F3A8B] flex-shrink-0" />
                          <span className="truncate">{pt.location}</span>
                        </p>

                        <div className="mt-2 text-[11px] font-semibold text-[#1F3A8B] tabular-nums">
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
