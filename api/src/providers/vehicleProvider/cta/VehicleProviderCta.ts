import type { VehicleProvider } from '../../vehicleProvider.types';
import { BusApiCta } from './BusApiCta';
import { TrainApiCta } from './TrainApiCta';

/**
 * This provider implementation utilizes the official CTA Bus Tracker and CTA Train Tracker APIs to
 * fetch data on active vehicles.
 */
export class VehicleProviderCta implements VehicleProvider {
  private busApi: BusApiCta;
  private trainApi: TrainApiCta;

  constructor(config: {
    busApiBaseUrl: string;
    busApiKey: string;
    trainApiBaseUrl: string;
    trainApiKey: string;
  }) {
    this.busApi = new BusApiCta({
      apiBaseUrl: config.busApiBaseUrl,
      apiKey: config.busApiKey,
    });
    this.trainApi = new TrainApiCta({
      apiBaseUrl: config.trainApiBaseUrl,
      apiKey: config.trainApiKey,
    });
  }

  public async getBuses() {
    return await this.busApi.getBuses();
  }

  public async getTrains(routes: string[]) {
    return await this.trainApi.getTrains(routes);
  }
}
