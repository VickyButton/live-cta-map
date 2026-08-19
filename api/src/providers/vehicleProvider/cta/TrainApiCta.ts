import type { Train } from '../../../domain/vehicle.types';
import { apiFetch } from '../../../utils/apiFetch';

/**
 * Implements the CTA Train Tracker API.
 * 
 * For API documentation, please refer to the {@link https://www.transitchicago.com/assets/1/6/cta_Train_Tracker_API_Developer_Guide_and_Documentation.pdf|offical documentation}.
 */
export class TrainApiCta {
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

    // Iterate through routes.
    for (const route of response.ctatt.route) {
      const routeName = route['@name'];

      // If no trains included in response, exit early.
      if (!route.train) {
        return [];
      }

      // If train is a single object, return formatted object in array.
      if (!Array.isArray(route.train)) {
        return [this.toDomainTrain(routeName, route.train)];
      }

      // Map trains to array of formatted objects.
      return route.train.map((train) => this.toDomainTrain(routeName, train));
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
