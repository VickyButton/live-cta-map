import type { Bus, Train } from '../types/vehicle.types';
import type { VehicleApi } from '../types/vehicleApi.types';

export function useVehicleApi(api: VehicleApi) {
  const buses = new Set<Bus>();
  const trains = new Set<Train>();

  async function loadBuses() {
    for (const bus of await api.getBuses()) {
      buses.add(bus);
    }
  }

  async function loadTrains() {
    for (const train of await api.getTrains()) {
      trains.add(train);
    }
  }

  return {
    get buses() {
      return buses;
    },
    get trains() {
      return trains;
    },
    loadBuses,
    loadTrains,
  };
}
