interface Vehicle {
  latitude: number;
  longitude: number;
}

export interface Bus extends Vehicle {
  type: 'bus';
}

export interface Train extends Vehicle {
  type: 'train';
}
