import type { Bus, Train } from '../domain/vehicle.types';

export interface VehicleProvider {
  /**
   * Retrieves a list of active buses from the provider.
   */
  getBuses(routes: string[]): Promise<Bus[]>;
  /**
   * Retrieves a list of active trains from the provider.
   */
  getTrains(routes: string[]): Promise<Train[]>;
}
