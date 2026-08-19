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

  public async getBuses() {
    // NOTE: The CTA Bus Tracker API has a limit of ten routes per request. Thus, we need to make a batch of requests.
    const requestBatch: Promise<FetchBusesResponseCta>[] = [];
    const numRequests = ctaBusRoutes.length;

    for (let i = 0; i < numRequests; i += 10) {
      const routes = ctaBusRoutes.slice(i, i + 10);

      requestBatch.push(this.fetchBuses(routes));
    }

    const responseBatch = await Promise.all(requestBatch);
    const buses: Bus[] = [];

    for (const response of responseBatch) {
      console.log('res:', response);
      console.log('errors:', response['bustime-response'].error);
      buses.push(...this.mapBusesFromResponse(response));
    }

    return buses;
  }

  private fetchBuses(routes: string[]) {
    const params = this.createParams();

    params.append('rt', routes.join(','));

    const url = `${this.apiBaseUrl}/getvehicles`;

    return apiFetch.get<FetchBusesResponseCta>(url, params);
  }

  private createParams() {
    return new URLSearchParams({
      key: this.apiKey,
      format: 'json',
    });
  }

  private mapBusesFromResponse(response: FetchBusesResponseCta) {
    const buses: Bus[] = [];

    // If no vehicles included in response, exit early.
    if (!response['bustime-response'].vehicle) {
      return buses;
    }

    // If vehicle is not an array, but a single object, push to array and return.
    if (!Array.isArray(response['bustime-response'].vehicle)) {
      buses.push(this.toDomainBus(response['bustime-response'].vehicle));

      return buses;
    }

    // Iterate through vehicles and push to array.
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
    error: string | string[];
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

/* Constants */

const ctaBusRoutes = [
  '1',
  '2',
  '3',
  '4',
  'X4',
  '5',
  '6',
  '7',
  '8',
  '8A',
  'X9',
  '9',
  '10',
  '11',
  '12',
  'J14',
  '15',
  '18',
  '19',
  '20',
  '21',
  '22',
  '24',
  '26',
  '28',
  '29',
  '30',
  '31',
  '34',
  '35',
  '36',
  '37',
  '39',
  '43',
  '44',
  '47',
  '48',
  'X49',
  '49',
  '49B',
  '50',
  '51',
  '52',
  '52A',
  '53',
  '53A',
  '54',
  '54A',
  '54B',
  '55',
  '55A',
  '55N',
  '56',
  '57',
  '59',
  '60',
  '62',
  '62H',
  '63',
  '63W',
  '65',
  '66',
  '67',
  '68',
  '70',
  '71',
  '72',
  '73',
  '74',
  '75',
  '76',
  '77',
  '78',
  '79',
  '80',
  '81',
  '81W',
  '82',
  '84',
  '85',
  '85A',
  '86',
  '87',
  '88',
  '90',
  '91',
  '92',
  '93',
  '94',
  '95',
  '96',
  '97',
  '100',
  '103',
  '106',
  '108',
  '111',
  '111A',
  '112',
  '115',
  '119',
  '120',
  '121',
  '124',
  '125',
  '126',
  '128',
  '130',
  '134',
  '135',
  '136',
  '143',
  '146',
  '147',
  '148',
  '151',
  '152',
  '155',
  '156',
  '157',
  '165',
  '169',
  '171',
  '172',
  '192',
  '201',
  '206',
];
