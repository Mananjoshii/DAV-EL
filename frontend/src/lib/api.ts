import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Station {
  station_name: string;
  lat: number;
  lng: number;
}

export interface CarConfig {
  mileage: number;
  fuel_price: number;
  extra_cost: number;
}

export interface CompareRequest {
  source: string;
  destination: string;
  last_mile_km: number;
  car_config: CarConfig;
}

export interface CompareResponse {
  distance_km: number;
  metro_cost: number;
  car_cost: number;
  winner: 'metro' | 'car';
}

export interface ThresholdResponse {
  threshold_km: number;
}

export interface EquilibriumPoint {
  last_mile: number;
  metro_cost: number;
  car_cost: number;
}

export interface EquilibriumInfo {
  distance: number;
  metro_cost: number;
  car_cost: number;
}

export interface FavoredRegion {
  start: number;
  end: number | null;
}

export interface EquilibriumResponse {
  points: EquilibriumPoint[];
  equilibrium: EquilibriumInfo;
  regions: {
    metro_favored: FavoredRegion | null;
    car_favored: FavoredRegion | null;
  };
}

export interface ZoneResponse {
  metro_win_zone_km: number;
}

export interface MatrixItem {
  source: string;
  destination: string;
  winner: 'metro' | 'car';
  metro_cost: number;
  car_cost: number;
}

export interface MatrixResponse {
  data: MatrixItem[];
}

// API Functions
export const getStations = async (): Promise<Station[]> => {
  const response = await api.get<Station[]>('/stations');
  return response.data;
};

export const compareRoute = async (data: CompareRequest): Promise<CompareResponse> => {
  const response = await api.post<CompareResponse>('/compare', data);
  return response.data;
};

export const getThreshold = async (source: string, destination: string): Promise<ThresholdResponse> => {
  const response = await api.get<ThresholdResponse>('/threshold', {
    params: { source, destination },
  });
  return response.data;
};

export const getEquilibriumGraph = async (
  source: string,
  destination: string,
  minLastMile?: number,
  maxLastMile?: number,
  step?: number
): Promise<EquilibriumResponse> => {
  const response = await api.get<EquilibriumResponse>('/equilibrium-graph', {
    params: {
      source,
      destination,
      min_last_mile: minLastMile,
      max_last_mile: maxLastMile,
      step,
    },
  });
  return response.data;
};

export const getZone = async (source: string): Promise<ZoneResponse> => {
  const response = await api.get<ZoneResponse>('/zone', {
    params: { source },
  });
  return response.data;
};

export interface AuthorityStation {
  code: string;
  name: string;
}

export interface PredictionResponse {
  station_code: string;
  station_name: string;
  date: string;
  hour: number;
  predicted_passengers: number;
}

export const getAuthorityStations = async (): Promise<AuthorityStation[]> => {
  const response = await api.get<AuthorityStation[]>('/api/authority/stations');
  return response.data;
};

export const predictSingle = async (stationCode: string, date: string, hour: number): Promise<PredictionResponse> => {
  const response = await api.get<PredictionResponse>('/api/authority/predict', {
    params: { station_code: stationCode, date, hour }
  });
  return response.data;
};

export const predictBulk = async (date: string, hour: number): Promise<PredictionResponse[]> => {
  const response = await api.get<PredictionResponse[]>('/api/authority/predict/bulk', {
    params: { date, hour }
  });
  return response.data;
};

export const predictHourly = async (stationCode: string, date: string): Promise<PredictionResponse[]> => {
  const response = await api.get<PredictionResponse[]>('/api/authority/predict/hourly', {
    params: { station_code: stationCode, date }
  });
  return response.data;
};

export const getMatrix = async (lastMileKm: number): Promise<MatrixResponse> => {
  const response = await api.get<MatrixResponse>('/matrix', {
    params: { last_mile_km: lastMileKm },
  });
  return response.data;
};

export interface ReachableStation {
  station_name: string;
  hop_count: number;
}

export interface TraversedEdge {
  from_station: string;
  to_station: string;
}

export interface ReachableResponse {
  source: string;
  hop_limit: number;
  reachable_stations: ReachableStation[];
  edges: TraversedEdge[];
}

export interface NetworkEdge {
  from_station: string;
  to_station: string;
  distance_km: number;
}

export const getReachableStations = async (source: string, hops: number): Promise<ReachableResponse> => {
  const response = await api.get<ReachableResponse>('/network/reachable', {
    params: { source, hops },
  });
  return response.data;
};

export const getNetworkEdges = async (): Promise<NetworkEdge[]> => {
  const response = await api.get<NetworkEdge[]>('/network/edges');
  return response.data;
};

export default api;
