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

  public async getTrains() {
    const response = await this.fetchTrains(ctaTrainRoutes);

    return this.mapTrainsFromResponse(response);
  }

  private async fetchTrains(routes: string[]) {
    const params = this.createParams();

    params.append('rt', routes.join(','));

    const url = `${this.apiBaseUrl}/ttpositions.aspx`;

    return await apiFetch.get<FetchTrainsResponseCta>(url, params);
  }

  private createParams() {
    return new URLSearchParams({
      key: this.apiKey,
      outputType: 'JSON',
    });
  }

  private mapTrainsFromResponse(response: FetchTrainsResponseCta) {
    const trains: Train[] = [];

    // Iterate through routes.
    for (const route of response.ctatt.route) {
      // If no trains included in response, exit iteration early.
      if (!route.train) {
        continue;
      }

      // If train is a single object, push formatted object to array.
      if (!Array.isArray(route.train)) {
        trains.push(this.toDomainTrain(route['@name'], route.train));

        continue;
      }

      // Map trains to array of formatted objects.
      trains.push(...route.train.map((train) => this.toDomainTrain(route['@name'], train)));
    }

    return trains;
  }

  private toDomainTrain(route: string, train: TrainCta): Train {
    return {
      system: 'cta',
      id: train.rn,
      latitude: Number(train.lat),
      longitude: Number(train.lon),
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
  lat: string;
  lon: string;
}

const ctaTrainRoutes = ['red', 'blue', 'brn', 'g', 'org', 'p', 'pink', 'y'];
