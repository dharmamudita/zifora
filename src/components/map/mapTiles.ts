import L from 'leaflet';

export type MapStyleMode = 'satellite' | 'street';

/**
 * Attach Google-Maps-style Satellite Hybrid (imagery + place labels) or crisp Street tiles.
 * Returns a cleanup callback to detach the active base layer(s).
 */
export function applyMapBaseLayers(map: L.Map, mode: MapStyleMode): () => void {
  const layers: L.TileLayer[] = [];

  if (mode === 'satellite') {
    const imagery = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
        maxZoom: 19,
      }
    ).addTo(map);

    const labels = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Labels &copy; Esri',
        maxZoom: 19,
        opacity: 0.9,
      }
    ).addTo(map);

    layers.push(imagery, labels);
  } else {
    const street = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 19,
      }
    ).addTo(map);

    layers.push(street);
  }

  return () => {
    layers.forEach((layer) => {
      if (map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    });
  };
}
