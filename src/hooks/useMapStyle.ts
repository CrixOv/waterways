// OSM raster tiles require no glyph/font server — avoids MapLibre PBF
// format compatibility issues entirely. Attribution is included in the
// source so MapLibre's attribution control displays it automatically.
const OSM_RASTER_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
  },
  layers: [{
    id: 'osm-tiles',
    type: 'raster',
    source: 'osm',
    minzoom: 0,
    maxzoom: 19,
  }],
} as const;

export function useMapStyle(_styleKey: string): object {
  return OSM_RASTER_STYLE;
}
