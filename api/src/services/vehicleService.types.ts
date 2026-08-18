import type { Bus, Train } from '../domain/vehicle.types';

export interface VehicleService {
  /**
   * Retrieves a list of active buses.
   */
  getBuses(routes: string[]): Promise<Bus[]>;
  /**
   * Retrieves a list of active trains.
   */
  getTrains(routes: string[]): Promise<Train[]>;
}
