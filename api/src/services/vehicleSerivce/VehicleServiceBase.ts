import type { VehicleProvider } from '../../providers/vehicleProvider.types';
import type { VehicleService } from '../vehicleService.types';

export class VehicleServiceBase implements VehicleService {
  private vehicleProvider: VehicleProvider;

  constructor(config: {
    vehicleProvider: VehicleProvider;
  }) {
    this.vehicleProvider = config.vehicleProvider;
  }

  public async getBuses(routes: string[]) {
    return await this.vehicleProvider.getBuses(routes);
  }

  public async getTrains(routes: string[]) {
    return await this.vehicleProvider.getTrains(routes);
  }
}
