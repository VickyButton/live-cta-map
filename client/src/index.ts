import { GlobalMapOL } from './models/GlobalMapOL';
import { useGlobalMap } from './services/globalMap';
import { provide } from './utils/dependencyInjection';

window.addEventListener('load', () => setup);

function setup() {
  provideDependencies();
  loadMap();
  setMapView();
}

function provideDependencies() {
  provide('config', config);
  provide('GlobalMap', GlobalMap);
}

function loadMap() {
  // Load map.
  load('map-container');
}

function setMapView() {
  // Set center to Chicago coordinates.
  setCenter({
    latitude: -87.6232,
    longitude: 41.8818,
  });
  setZoom(11);
}

/* Dependencies */
const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  mapTilesDefaultApiUrl: import.meta.env.VITE_MAP_TILES_DEFAULT_API_URL ?? '',
  mapTilesSatelliteApiUrl: import.meta.env.VITE_MAP_TILES_SATELLITE_API_URL ?? '',
};
const GlobalMap = GlobalMapOL;

/* Map */
const { load, setCenter, setZoom } = useGlobalMap(GlobalMap, {
  mapTilesDefaultApiUrl: config.mapTilesDefaultApiUrl,
  mapTilesSatelliteApiUrl: config.mapTilesSatelliteApiUrl,
  minZoom: 0,
  maxZoom: 20,
});
