import type { VehicleService } from '../../../services/vehicleService.types';
import { defineEventHandler, handleCors } from 'h3';

export class VehicleControllerH3 {
  private vehicleService: VehicleService;

  constructor(config: {
    vehicleService: VehicleService;
  }) {
    this.vehicleService = config.vehicleService;
  }

  public getBuses = defineEventHandler(async (event) => {
    handleCors(event, {
      origin: '*',
    });

    return await this.vehicleService.getBuses();
  });
  public getTrains = defineEventHandler(async (event) => {
    handleCors(event, {
      origin: '*',
    });

    return await this.vehicleService.getTrains();
  });
}
