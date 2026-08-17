interface Vehicle {
  latitude: number;
  longitude: number;
}

interface Bus extends Vehicle {
  type: 'bus';
}

interface Train extends Vehicle {
  type: 'train';
}