import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, Map as MapIcon } from 'lucide-react';
import { getCategoryLabel } from '../../utils/format';
import { applyMapBaseLayers, MapStyleMode } from './mapTiles';

export interface MapPoint {
  id: string;
  type: 'zakat' | 'wakaf' | 'infak_sedekah' | 'mustahik';
  title: string;
  subtitle: string;
  location: string;
  latitude: number;
  longitude: number;
  amountLabel: string;
  imageUrl?: string;
  beneficiaries?: number;
  asnaf?: string;
}

interface ZiswafMapProps {
  points: MapPoint[];
  selectedPoint: MapPoint | null;
  onSelectPoint: (pt: MapPoint) => void;
}

const MARKER_COLORS: Record<MapPoint['type'], { fill: string; ring: string }> = {
  zakat: { fill: '#1F3A8B', ring: 'rgba(31, 58, 139, 0.36)' },
  wakaf: { fill: '#E59A1A', ring: 'rgba(229, 154, 26, 0.42)' },
  infak_sedekah: { fill: '#0284C7', ring: 'rgba(2, 132, 199, 0.36)' },
  mustahik: { fill: '#E11D48', ring: 'rgba(225, 29, 72, 0.34)' },
};

function createMarkerIcon(type: MapPoint['type'], isSelected: boolean): L.DivIcon {
  const palette = MARKER_COLORS[type];
  const size = isSelected ? 30 : 22;
  const ringStyle = isSelected
    ? `box-shadow: 0 0 0 8px ${palette.ring}, 0 6px 14px rgba(0,0,0,0.35);`
    : `box-shadow: 0 3px 10px rgba(0,0,0,0.38);`;

  return L.divIcon({
    className: 'zifora-marker-wrapper',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div class="${isSelected ? 'zifora-marker-pulse' : ''}" style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${palette.fill};
      border:3px solid #FFFFFF;
      ${ringStyle}
      transition:transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    "></div>`,
  });
}

export const ZiswafMap: React.FC<ZiswafMapProps> = ({
  points,
  selectedPoint,
  onSelectPoint,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const cleanupTilesRef = useRef<(() => void) | null>(null);
  const [mapStyle, setMapStyle] = useState<MapStyleMode>('satellite');

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-6.95, 107.6],
      zoom: 7,
      scrollWheelZoom: true,
      zoomControl: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);
    const layerGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      cleanupTilesRef.current?.();
      cleanupTilesRef.current = null;
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Switch between Satellite Hybrid and Street view
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    cleanupTilesRef.current?.();
    cleanupTilesRef.current = applyMapBaseLayers(map, mapStyle);
  }, [mapStyle]);

  // Re-render markers whenever filtered points or selected point change
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    points.forEach((pt) => {
      const isSelected = selectedPoint?.id === pt.id;
      const marker = L.marker([pt.latitude, pt.longitude], {
        icon: createMarkerIcon(pt.type, isSelected),
        zIndexOffset: isSelected ? 500 : 0,
      });

      marker.bindTooltip(
        `<div style="font-size:11px;line-height:1.35;">
          <strong style="color:#13265E;">${pt.title}</strong><br/>
          <span style="color:#4B5563;">${getCategoryLabel(pt.type)} • ${pt.location}</span>
        </div>`,
        { direction: 'top', offset: [0, -10] }
      );

      marker.on('click', () => {
        onSelectPoint(pt);
      });

      marker.addTo(layerGroup);
    });
  }, [points, selectedPoint, onSelectPoint]);

  // Fly smoothly to selected point, or fit all markers when selection is cleared
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (selectedPoint) {
      map.flyTo([selectedPoint.latitude, selectedPoint.longitude], 12, {
        duration: 0.7,
      });
    } else if (points.length > 0) {
      const bounds = L.latLngBounds(points.map((p) => [p.latitude, p.longitude] as [number, number]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 9 });
      }
    }
  }, [selectedPoint, points]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full bg-[#0E1E4A]" />

      {/* Google-Maps-style Satellite / Street switcher */}
      <div
        className="absolute bottom-3.5 left-3.5 z-20 inline-flex items-center p-1 rounded-xl bg-white/95 backdrop-blur-md border border-[#1F3A8B]/20 shadow-lg"
        role="group"
        aria-label="Mode tampilan peta"
      >
        <button
          type="button"
          onClick={() => setMapStyle('satellite')}
          className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
            mapStyle === 'satellite'
              ? 'bg-[#1F3A8B] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#13265E] hover:bg-[#F0F6FE]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Satelit</span>
        </button>
        <button
          type="button"
          onClick={() => setMapStyle('street')}
          className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
            mapStyle === 'street'
              ? 'bg-[#1F3A8B] text-white shadow-sm'
              : 'text-gray-600 hover:text-[#13265E] hover:bg-[#F0F6FE]'
          }`}
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>Peta Jalan</span>
        </button>
      </div>
    </div>
  );
};
