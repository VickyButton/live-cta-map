interface Vehicle {
  /** The vehicle's unique identifier within its transit system. */
  id: string;
  /** The transit system to which the vehicle belongs to. */
  system: string;
  /** The vehicle's last pinged latitude, in decimal degrees. */
  latitude: number;
  /** The vehicle's last pinged longitude, in decimal degrees. */
  longitude: number;
}

export interface Bus extends Vehicle {
  type: 'bus';
  /** The route on which the bus is traveling. */
  route: string;
}

export interface Train extends Vehicle {
  type: 'train';
  /** The route on which the train is traveling. */
  route: string;
}
