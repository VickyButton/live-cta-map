import { injectDependencies } from './main';
import { useGlobalMap } from './services/globalMap';

window.addEventListener('load', () => {
  mountMap();
});

const { config, GlobalMapConstructor } = injectDependencies();
const { load, setCenter, setZoom } = useGlobalMap(GlobalMapConstructor, {
  mapTilesDefaultApiUrl: config.mapTilesDefaultApiUrl,
  mapTilesSatelliteApiUrl: config.mapTilesSatelliteApiUrl,
  minZoom: 0,
  maxZoom: 20,
});

function mountMap() {
  // Load map.
  load('map-container');

  // Set center to Chicago coordinates.
  setCenter({
    latitude: -87.6232,
    longitude: 41.8818,
  });
  setZoom(11);
}
