interface BaseVehicle {
  latitude: number;
  longitude: number;
}

interface Bus extends BaseVehicle {
  type: 'bus';
}

interface Train extends BaseVehicle {
  type: 'train';
}

type Vehicle = Bus | Train;