import { GlobalMapOL } from './models/GlobalMapOL';

export function injectDependencies() {
  return {
    config: {
      apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
      mapTilesDefaultApiUrl: import.meta.env.VITE_MAP_TILES_DEFAULT_API_URL ?? '',
      mapTilesSatelliteApiUrl: import.meta.env.VITE_MAP_TILES_SATELLITE_API_URL ?? '',
    },
    GlobalMapConstructor: GlobalMapOL,
  };
}
