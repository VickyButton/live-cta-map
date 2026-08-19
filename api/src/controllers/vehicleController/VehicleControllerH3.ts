import type { VehicleService } from '../../services/vehicleService.types';
import { defineEventHandler } from 'h3';

export class VehicleControllerH3 {
  private vehicleService: VehicleService;

  constructor(config: {
    vehicleService: VehicleService;
  }) {
    this.vehicleService = config.vehicleService;
  }

  public getBuses = defineEventHandler(async () => {
    // TODO: Grab routes from request params.
    const routes = ['22'];

    return await this.vehicleService.getBuses(routes);
  });
  public getTrains = defineEventHandler(async () => {
    // TODO: Grab routes from request params.
    const routes = ['red', 'blue', 'brown', 'green', 'orange', 'purple', 'pink', 'yellow'];

    return await this.vehicleService.getTrains(routes);
  });
}
