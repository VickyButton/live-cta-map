import type { Bus, Train } from '../../domain/vehicle.types';
import type { VehicleProvider } from '../vehicleProvider.types';
import { apiFetch } from '../../utils/apiFetch';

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

  public async getBuses(routes: string[]) {
    return await this.busApi.getBuses(routes);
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
class BusApiCta {
  private apiBaseUrl: string;
  private apiKey: string;

  constructor(config: {
    apiBaseUrl: string;
    apiKey: string;
  }) {
    this.apiBaseUrl = config.apiBaseUrl;
    this.apiKey = config.apiKey;
  }

  public async getBuses(routes: string[]) {
    const response = await this.fetchBuses(routes);

    return this.mapBusesFromResponse(response);
  }

  private async fetchBuses(routes: string[]) {
    const params = this.createParams();

    params.append('rt', routes.join(','));

    const url = `${this.apiBaseUrl}/getvehicles`;

    return await apiFetch.get<FetchBusesResponseCta>(url, params);
  }

  private createParams() {
    return new URLSearchParams({
      key: this.apiKey,
      format: 'json',
    });
  }

  private mapBusesFromResponse(response: FetchBusesResponseCta) {
    const buses: Bus[] = [];

    for (const bus of response['bustime-response'].vehicle) {
      buses.push(this.toDomainBus(bus));
    }

    return buses;
  }

  private toDomainBus(bus: BusCta): Bus {
    return {
      id: bus.vid,
      system: 'cta',
      latitude: bus.lat,
      longitude: bus.lon,
      type: 'bus',
      route: bus.rt,
    };
  }
}

interface FetchBusesResponseCta {
  'bustime-response': {
    vehicle: BusCta[];
  };
}

interface BusCta {
  vid: string;
  lat: number;
  lon: number;
  rt: string;
}

/**
 * Implements the CTA Train Tracker API.
 * 
 * For API documentation, please refer to the {@link https://www.transitchicago.com/assets/1/6/cta_Train_Tracker_API_Developer_Guide_and_Documentation.pdf|offical documentation}.
 */
class TrainApiCta {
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

    return this.mapTrainsFromResponse(response);
  }

  private async fetchTrains(routes: string[]) {
    const params = this.createParams();
    const routesCta = this.mapCtaRoutes(routes);

    params.append('rt', routesCta.join(','));

    const url = `${this.apiBaseUrl}/ttpositions.aspx`;

    return await apiFetch.get<FetchTrainsResponseCta>(url, params);
  }

  private createParams() {
    return new URLSearchParams({
      key: this.apiKey,
      outputType: 'JSON',
    });
  }

  private mapCtaRoutes(routes: string[]) {
    return routes.map((route) => {
      if (this.isValidCtaRoute(route)) {
        return ctaTrainRoutes[route];
      }

      throw new Error(`Unknown CTA train route: ${route}`);
    });
  }

  private isValidCtaRoute(route: string): route is TrainRouteCta {
    return route in ctaTrainRoutes;
  }

  private mapTrainsFromResponse(response: FetchTrainsResponseCta) {
    const trains: Train[] = [];

    for (const route of response.ctatt.route) {
      const routeName = route['@name'];

      // NOTE: If a route only has one active train, `route.train` will be the train object instead of an array.
      if (Array.isArray(route.train)) {
        for (const train of route.train) {
          trains.push(this.toDomainTrain(routeName, train));
        }
      } else {
        trains.push(this.toDomainTrain(routeName, route.train));
      }
    }

    return trains;
  }

  private toDomainTrain(route: string, train: TrainCta): Train {
    return {
      system: 'cta',
      id: train.rn,
      latitude: train.lat,
      longitude: train.lon,
      type: 'train',
      route,
    };
  }
}

interface FetchTrainsResponseCta {
  ctatt: {
    route: RouteCta[];
  };
}

interface RouteCta {
  '@name': string;
  train: TrainCta | TrainCta[];
}

interface TrainCta {
  rn: string;
  lat: number;
  lon: number;
}

const ctaTrainRoutes = {
  red: 'red',
  blue: 'blue',
  brown: 'brn',
  green: 'g',
  orange: 'org',
  purple: 'p',
  pink: 'pink',
  yellow: 'y',
} as const;

type TrainRouteCta = keyof typeof ctaTrainRoutes;
