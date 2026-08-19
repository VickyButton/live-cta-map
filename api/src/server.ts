import { VehicleControllerH3 } from './controllers/vehicleController/h3/VehicleControllerH3';
import { VehicleProviderCta } from './providers/vehicleProvider/cta/VehicleProviderCta';
import { VehicleServiceBase } from './services/vehicleSerivce/base/VehicleServiceBase';
import { H3, serve } from 'h3';

export function createServer() {
  return createDevServer();
}

function createDevServer() {
  const config = {
    serverPort: process.env.SERVER_PORT ?? '3000',
    busApiBaseUrl: process.env.BUS_PROVIDER_API_BASE_URL ?? '',
    busApiKey: process.env.BUS_PROVIDER_API_KEY ?? '',
    trainProviderApiBaseUrl: process.env.TRAIN_PROVIDER_API_BASE_URL ?? '',
    trainProviderApiKey: process.env.TRAIN_PROVIDER_API_KEY ?? '',
  };

  /* Providers */
  const vehicleProvider = new VehicleProviderCta({
    busApiBaseUrl: config.busApiBaseUrl,
    busApiKey: config.busApiKey,
    trainApiBaseUrl: config.trainProviderApiBaseUrl,
    trainApiKey: config.trainProviderApiKey,
  });

  /* Services */
  const vehicleService = new VehicleServiceBase({
    vehicleProvider,
  });

  /* Controllers */
  const vehicleController = new VehicleControllerH3({
    vehicleService,
  });

  const app = new H3();

  return {
    setup() {
      /* Vehicles */
      app.get('/buses', vehicleController.getBuses);
      app.get('/trains', vehicleController.getTrains);
    },
    start() {
      serve(app, {
        port: config.serverPort,
      });
    },
  };
}
