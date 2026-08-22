import type { Bus, Train } from '../types/vehicle.types';
import type { VehicleApi } from '../types/vehicleApi.types';
import { apiFetch } from '../utils/apiFetch';

export class VehicleApiBase implements VehicleApi {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  public getBuses() {
    return apiFetch.get<Bus[]>(`${this.baseUrl}/buses`);
  }

  public getTrains() {
    return apiFetch.get<Train[]>(`${this.baseUrl}/trains`);
  }
}
