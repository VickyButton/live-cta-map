import type { Train } from '../../domain/vehicle.types';
import type { VehicleProvider } from '../vehicleProvider.types';
import { apiFetch } from '../../utils/apiFetch';

/**
 * This provider implementation utilizes the official CTA Bus Tracker and CTA Train Tracker APIs to
 * fetch data on active vehicles.
 */
export class VehicleProviderCTA implements VehicleProvider {
  private busApi: BusApiCTA;
  private trainApi: TrainApiCTA;

  constructor(config: {
    busApiBaseUrl: string;
    busApiKey: string;
    trainApiBaseUrl: string;
    trainApiKey: string;
  }) {
    this.busApi = new BusApiCTA({
      apiBaseUrl: config.busApiBaseUrl,
      apiKey: config.busApiKey,
    });
    this.trainApi = new TrainApiCTA({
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

/**
 * Implements the CTA Bus Tracker API.
 * 
 * For API documentation, please refer to the {@link https://www.transitchicago.com/assets/1/6/cta_Bus_Tracker_API_Developer_Guide_and_Documentation_2025-04-21.pdf|offical documentation}.
 */
class BusApiCTA {
  private apiBaseUrl: string;
  private apiKey: string;

  constructor(config: {
    apiBaseUrl: string;
    apiKey: string;
  }) {
    this.apiBaseUrl = config.apiBaseUrl;
    this.apiKey = config.apiKey;
  }

  public async getBuses() {
    // TODO: Implement.
    return [];
  }
}

/**
 * Implements the CTA Train Tracker API.
 * 
 * For API documentation, please refer to the {@link https://www.transitchicago.com/assets/1/6/cta_Train_Tracker_API_Developer_Guide_and_Documentation.pdf|offical documentation}.
 */
class TrainApiCTA {
  private apiBaseUrl: string;
  private apiKey: string;

  constructor(config: {
    apiBaseUrl: string;
    apiKey: string;
  }) {
    this.apiBaseUrl = config.apiBaseUrl;
    this.apiKey = config.apiKey;
  }

  public async getTrains(routes: string[]) {
    const response = await this.fetchTrains(routes);

    return this.transformResponse(response);
  }

  private async fetchTrains(routes: string[]) {
    const params = this.createParams();
    const routesCTA = this.mapRoutesCTA(routes);

    params.append('rt', routesCTA.join(','));

    const url = `http://${this.apiBaseUrl}/ttpositions.aspx`;

    return await apiFetch.get<FetchTrainsResponseCTA>(url, params);
  }

  private createParams() {
    return new URLSearchParams({
      key: this.apiKey,
      outputType: 'JSON',
    });
  }

  private mapRoutesCTA(routes: string[]) {
    return routes.map((route) => {
      if (this.isValidRouteCTA(route)) {
        return trainRoutesCTA[route];
      }

      throw new Error(`Unknown CTA train route: ${route}`);
    });
  }

  private isValidRouteCTA(route: string): route is TrainRouteCTA {
    return route in trainRoutesCTA;
  }

  private transformResponse(response: FetchTrainsResponseCTA) {
    const trains: Train[] = [];

    for (const route of response.ctatt.route) {
      for (const train of route.train) {
        trains.push({
          system: 'cta',
          id: train.rn,
          latitude: train.lat,
          longitude: train.lon,
          type: 'train',
          route: route['@name'],
        });
      }
    }

    return trains;
  }
}

interface FetchTrainsResponseCTA {
  ctatt: {
    route: RouteCTA[];
  };
}

interface RouteCTA {
  '@name': string;
  train: TrainCTA[];
}

interface TrainCTA {
  rn: string;
  lat: number;
  lon: number;
}

const trainRoutesCTA = {
  red: 'red',
  blue: 'blue',
  brown: 'brn',
  green: 'g',
  orange: 'org',
  purple: 'p',
  pink: 'pink',
  yellow: 'y',
} as const;

type TrainRouteCTA = keyof typeof trainRoutesCTA;
