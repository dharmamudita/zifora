import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, Map as MapIcon, MapPin, Search, Loader2 } from 'lucide-react';
import { applyMapBaseLayers, MapStyleMode } from './mapTiles';

export interface PickedLocation {
  lat: number;
  lng: number;
  suggestedLabel?: string;
  suggestedCity?: string;
  suggestedProvince?: string;
}

interface LocationPickerMapProps {
  latitude: number;
  longitude: number;
  locationLabel?: string;
  onChangeLocation: (loc: PickedLocation) => void;
}

interface SearchHit {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    city?: string;
    town?: string;
    county?: string;
    municipality?: string;
    state?: string;
    suburb?: string;
  };
}

const INDONESIA_PRESETS = [
  { label: 'Jakarta', province: 'DKI Jakarta', lat: -6.2088, lng: 106.8456 },
  { label: 'Bandung', province: 'Jawa Barat', lat: -6.9175, lng: 107.6191 },
  { label: 'Yogyakarta', province: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695 },
  { label: 'Surabaya', province: 'Jawa Timur', lat: -7.2575, lng: 112.7521 },
  { label: 'Banda Aceh', province: 'Aceh', lat: 5.5483, lng: 95.3238 },
];

function createPickerIcon(): L.DivIcon {
  return L.divIcon({
    className: 'zifora-marker-wrapper',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `<div class="zifora-marker-pulse" style="
      width:34px;
      height:34px;
      border-radius:9999px;
      background:#1F3A8B;
      border:3px solid #FFFFFF;
      box-shadow:0 0 0 6px rgba(31,58,139,0.28), 0 8px 18px rgba(0,0,0,0.4);
      display:flex;
      align-items:center;
      justify-content:center;
    "><div style="width:9px;height:9px;border-radius:9999px;background:#FFFFFF;"></div></div>`,
  });
}

function extractCityProvince(address?: SearchHit['address']): { city?: string; province?: string } {
  if (!address) return {};
  const city = address.city || address.town || address.county || address.municipality || address.suburb;
  const province = address.state;
  return { city, province };
}

export const LocationPickerMap: React.FC<LocationPickerMapProps> = ({
  latitude,
  longitude,
  locationLabel,
  onChangeLocation,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const cleanupTilesRef = useRef<(() => void) | null>(null);
  const reverseAbortRef = useRef<AbortController | null>(null);
  const onChangeRef = useRef(onChangeLocation);

  const [mapStyle, setMapStyle] = useState<MapStyleMode>('satellite');
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<SearchHit[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [resolvedPlace, setResolvedPlace] = useState(locationLabel || '');

  useEffect(() => {
    onChangeRef.current = onChangeLocation;
  }, [onChangeLocation]);

  useEffect(() => {
    if (locationLabel) {
      setResolvedPlace(locationLabel);
    }
  }, [locationLabel]);

  const reverseLookup = async (lat: number, lng: number) => {
    reverseAbortRef.current?.abort();
    const ctrl = new AbortController();
    reverseAbortRef.current = ctrl;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`,
        { signal: ctrl.signal }
      );
      if (!res.ok) return;
      const data = (await res.json()) as { address?: SearchHit['address']; name?: string };
      const { city, province } = extractCityProvince(data.address);
      const friendly = [city, province].filter(Boolean).join(', ') || data.name || '';
      if (friendly) {
        setResolvedPlace(friendly);
        onChangeRef.current({
          lat,
          lng,
          suggestedLabel: friendly,
          suggestedCity: city,
          suggestedProvince: province,
        });
      }
    } catch {
      // Ignore abort / network failures silently
    }
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initLat = Number.isFinite(latitude) ? latitude : -6.2088;
    const initLng = Number.isFinite(longitude) ? longitude : 106.8456;

    const map = L.map(containerRef.current, {
      center: [initLat, initLng],
      zoom: 11,
      scrollWheelZoom: true,
      zoomControl: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    const marker = L.marker([initLat, initLng], {
      icon: createPickerIcon(),
      draggable: true,
    }).addTo(map);

    const handlePickPoint = (lat: number, lng: number) => {
      const roundedLat = Number(lat.toFixed(5));
      const roundedLng = Number(lng.toFixed(5));
      marker.setLatLng([roundedLat, roundedLng]);
      onChangeRef.current({ lat: roundedLat, lng: roundedLng });
      void reverseLookup(roundedLat, roundedLng);
    };

    map.on('click', (e: L.LeafletMouseEvent) => {
      handlePickPoint(e.latlng.lat, e.latlng.lng);
    });

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      handlePickPoint(pos.lat, pos.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    // Ensure Leaflet measures container accurately inside animated modals
    const resizeTimer = setTimeout(() => map.invalidateSize(), 180);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(containerRef.current);

    return () => {
      clearTimeout(resizeTimer);
      observer.disconnect();
      reverseAbortRef.current?.abort();
      cleanupTilesRef.current?.();
      cleanupTilesRef.current = null;
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initial coords read once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    cleanupTilesRef.current?.();
    cleanupTilesRef.current = applyMapBaseLayers(map, mapStyle);
  }, [mapStyle]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    const current = marker.getLatLng();
    if (Math.abs(current.lat - latitude) > 0.0001 || Math.abs(current.lng - longitude) > 0.0001) {
      marker.setLatLng([latitude, longitude]);
      mapRef.current?.panTo([latitude, longitude], { animate: true });
    }
  }, [latitude, longitude]);

  const handleSearchPlace = async () => {
    const q = searchText.trim();
    if (!q) return;
    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=id&limit=5&q=${encodeURIComponent(q)}`
      );
      if (!res.ok) return;
      const items = (await res.json()) as SearchHit[];
      setSearchResults(items);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchHit = (hit: SearchHit) => {
    const lat = Number(Number(hit.lat).toFixed(5));
    const lng = Number(Number(hit.lon).toFixed(5));
    const { city, province } = extractCityProvince(hit.address);
    const friendly = [city, province].filter(Boolean).join(', ') || hit.display_name.split(',')[0];

    setSearchResults([]);
    setResolvedPlace(friendly);
    markerRef.current?.setLatLng([lat, lng]);
    mapRef.current?.flyTo([lat, lng], 12, { duration: 0.65 });
    onChangeRef.current({
      lat,
      lng,
      suggestedLabel: friendly,
      suggestedCity: city,
      suggestedProvince: province,
    });
  };

  const handleSelectPreset = (preset: (typeof INDONESIA_PRESETS)[number]) => {
    const friendly = `${preset.label}, ${preset.province}`;
    setResolvedPlace(friendly);
    setSearchResults([]);
    markerRef.current?.setLatLng([preset.lat, preset.lng]);
    mapRef.current?.flyTo([preset.lat, preset.lng], 11, { duration: 0.65 });
    onChangeRef.current({
      lat: preset.lat,
      lng: preset.lng,
      suggestedLabel: friendly,
      suggestedCity: preset.label,
      suggestedProvince: preset.province,
    });
  };

  return (
    <div className="space-y-2.5 p-3.5 rounded-2xl bg-[#F0F6FE] border border-[#1F3A8B]/20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-[#13265E] uppercase tracking-wider inline-flex items-center space-x-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#1F3A8B]" />
          <span>Klik Peta untuk Tandai Lokasi</span>
        </span>
        {resolvedPlace && (
          <span className="text-[11px] font-semibold text-[#1F3A8B] bg-white px-2.5 py-0.5 rounded-full border border-[#D2E3FF] truncate max-w-[230px]">
            {resolvedPlace}
          </span>
        )}
      </div>

      {/* Location Search Box inside Modal (avoid submitting parent form) */}
      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleSearchPlace();
                }
              }}
              placeholder="Cari kota, kecamatan, atau wilayah di peta..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-blue-200 bg-white text-xs focus:ring-2 focus:ring-[#1F3A8B]"
            />
          </div>
          <button
            type="button"
            onClick={() => void handleSearchPlace()}
            disabled={isSearching}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition inline-flex items-center space-x-1"
          >
            {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Cari</span>}
          </button>
        </div>

        {searchResults.length > 0 && (
          <div className="absolute left-0 right-0 mt-1 bg-white rounded-xl border border-[#D2E3FF] shadow-xl z-30 max-h-44 overflow-y-auto divide-y divide-gray-100">
            {searchResults.map((hit) => (
              <button
                key={hit.place_id}
                type="button"
                onClick={() => handleSelectSearchHit(hit)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-[#F0F6FE] text-[#13265E] transition"
              >
                <span className="line-clamp-1 font-medium">{hit.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick City Jump Chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-semibold text-gray-500">Cepat:</span>
        {INDONESIA_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => handleSelectPreset(preset)}
            className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white text-[#1F3A8B] border border-[#D2E3FF] hover:bg-[#1F3A8B] hover:text-white transition"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Interactive Clickable Satellite Map */}
      <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#1F3A8B]/20 shadow-sm">
        <div ref={containerRef} className="w-full h-full bg-[#0E1E4A] cursor-crosshair" />

        <div className="absolute bottom-2.5 left-2.5 z-20 inline-flex items-center p-0.5 rounded-lg bg-white/95 backdrop-blur border border-[#1F3A8B]/20 shadow">
          <button
            type="button"
            onClick={() => setMapStyle('satellite')}
            className={`inline-flex items-center space-x-1 px-2 py-1 rounded-md text-[10px] font-bold transition ${
              mapStyle === 'satellite' ? 'bg-[#1F3A8B] text-white' : 'text-gray-600'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Satelit</span>
          </button>
          <button
            type="button"
            onClick={() => setMapStyle('street')}
            className={`inline-flex items-center space-x-1 px-2 py-1 rounded-md text-[10px] font-bold transition ${
              mapStyle === 'street' ? 'bg-[#1F3A8B] text-white' : 'text-gray-600'
            }`}
          >
            <MapIcon className="w-3 h-3" />
            <span>Jalan</span>
          </button>
        </div>

        <div className="hidden sm:block absolute bottom-2.5 right-2.5 z-20 px-2.5 py-1 rounded-lg bg-[#0E1E4A]/85 text-white text-[10px] font-medium backdrop-blur">
          Klik peta atau seret pin
        </div>
      </div>
    </div>
  );
};
