import type { Train } from '../../domain/vehicle.types';
import type { VehicleProvider } from '../vehicleProvider.types';
import { apiFetch } from '../../utils/apiFetch';

const trainRoutes = {
  red: 'red',
  blue: 'blue',
  brown: 'brn',
  green: 'g',
  orange: 'org',
  purple: 'p',
  pink: 'pink',
  yellow: 'y',
} as const;

type TrainRoute = keyof typeof trainRoutes;

/**
 * This provider implementation utilizes the official CTA Bus Tracker and CTA Train Tracker APIs to
 * fetch data on active vehicles.
 * 
 * For API documentation, please refer to the following documents:
 * - CTA Train Tracker API: https://www.transitchicago.com/assets/1/6/cta_Train_Tracker_API_Developer_Guide_and_Documentation.pdf
 * - CTA Bus Tracker API: https://www.transitchicago.com/assets/1/6/cta_Bus_Tracker_API_Developer_Guide_and_Documentation_2025-04-21.pdf
 */
export class VehicleProviderCTA implements VehicleProvider {
  private busApiBaseUrl: string;
  private busApiKey: string;
  private trainApiBaseUrl: string;
  private trainApiKey: string;

  constructor(config: {
    busApiBaseUrl: string;
    busApiKey: string;
    trainApiBaseUrl: string;
    trainApiKey: string;
  }) {
    this.busApiBaseUrl = config.busApiBaseUrl;
    this.busApiKey = config.busApiKey;
    this.trainApiBaseUrl = config.trainApiBaseUrl;
    this.trainApiKey = config.trainApiKey;
  }

  public async getTrains(routes: string[]) {
    return await this.fetchTrains(routes);
  }

  private async fetchTrains(routes: string[]) {
    const params = this.createTrainApiParams();
    const ctaRoutes = this.toCtaRoutes(routes);

    // Append train route parameter "rt" with mapped CTA routes.
    params.append('rt', ctaRoutes.join(','));

    const url = `http://${this.trainApiBaseUrl}/ttpositions.aspx`;

    return apiFetch.get<Train[]>(url, params);
  }

  private createTrainApiParams() {
    return new URLSearchParams({
      key: this.trainApiKey,
      outputType: 'JSON',
    });
  }

  private toCtaRoutes(routes: string[]) {
    return routes.map((route) => {
      if (this.isValidCtaRoute(route)) {
        return trainRoutes[route];
      }

      throw new Error(`Unknown train route: ${route}`);
    });
  }

  private isValidCtaRoute(route: string): route is TrainRoute {
    return route in trainRoutes;
  }

  public async getBuses() {
    // TODO: Implement.
    return [];
  }
}
