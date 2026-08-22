import type { Bus, Train } from '../types/vehicle.types';

export interface VehicleApi {
  getBuses(): Promise<Bus[]>;
  getTrains(): Promise<Train[]>;
}
