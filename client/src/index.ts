import { GlobalMapOL } from './models/GlobalMapOL';
import { VehicleApiBase } from './models/VehicleApiBase';
import { useGlobalMap } from './services/globalMap';
import { useVehicleApi } from './services/vehicleApi';
import { provide } from './utils/dependencyInjection';

window.addEventListener('load', setup);

async function setup() {
  provideDependencies();

  loadMap();
  setMapView();

  await loadVehicles();
  drawVehicles();
}

function provideDependencies() {
  provide('config', config);
  provide('GlobalMap', GlobalMap);
}

function loadMap() {
  load('map-container');
}

function setMapView() {
  // Set center to Chicago coordinates.
  setCenter({
    latitude: -87.6232,
    longitude: 41.8818,
  });
  setZoom(12);
}

function loadVehicles() {
  return Promise.all([loadBuses(), loadTrains()]);
}

function drawVehicles() {
  drawBuses();
  drawTrains();
}

function drawBuses() {
  for (const bus of buses) {
    addMarker(bus.id, {
      latitude: bus.latitude,
      longitude: bus.longitude,
    }, {
      radius: 4,
      fillColor: 'rgba(0, 0, 255, 0.5)',
    });
  }
}

function drawTrains() {
  for (const train of trains) {
    addMarker(train.id, {
      latitude: train.latitude,
      longitude: train.longitude,
    }, {
      radius: 4,
      fillColor: 'rgba(255, 0, 0, 0.5)',
    });
  }
}

/* Dependencies */
const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  mapTilesDefaultApiUrl: import.meta.env.VITE_MAP_TILES_DEFAULT_API_URL ?? '',
  mapTilesSatelliteApiUrl: import.meta.env.VITE_MAP_TILES_SATELLITE_API_URL ?? '',
};
const GlobalMap = GlobalMapOL;
const vehicleApi = new VehicleApiBase(config.apiBaseUrl);

/* Map */
const { load, setCenter, setZoom, addMarker } = useGlobalMap(GlobalMap, {
  mapTilesDefaultApiUrl: config.mapTilesDefaultApiUrl,
  mapTilesSatelliteApiUrl: config.mapTilesSatelliteApiUrl,
  minZoom: 0,
  maxZoom: 20,
});

/* Vehicle API */
const { buses, trains, loadBuses, loadTrains } = useVehicleApi(vehicleApi);
