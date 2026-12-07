export type TravelStyle = 'relaxed' | 'photography' | 'food' | 'landmarks' | 'nature' | 'culture';
export type BudgetLevel = 'low' | 'medium' | 'high';
export type Pace = 'light' | 'moderate' | 'active';
export type Transportation = 'driving' | 'walking' | 'transit';

export interface ApiSuccess<T> { ok: true; data: T; }
export interface ApiFailure { ok: false; error: { code: string; message: string; retryable: boolean }; }

export interface ItineraryRequest {
  destination: string;
  startDate: string;
  days: 1 | 2 | 3;
  styles: TravelStyle[];
  budgetLevel: BudgetLevel;
  pace: Pace;
  transportation: Transportation;
}

export interface LodgingSuggestion {
  name: string;
  neighborhood: string;
  costLevel: '$' | '$$' | '$$$';
  reason: string;
}

export interface Stop {
  id: string;
  name: string;
  category: 'attraction' | 'restaurant';
  startTime: string;
  durationMinutes: number;
  estimatedCostUSD: number;
  reason: string;
}

export interface ItineraryDay {
  day: number;
  date: string;
  walkingMilesEstimate: number;
  stops: Stop[];
}

export interface ItineraryData {
  destination: string;
  summary: string;
  lodgingSuggestions: LodgingSuggestion[];
  days: ItineraryDay[];
}

export interface WeatherDay {
  date: string;
  temperatureMaxF: number;
  temperatureMinF: number;
  precipitationProbabilityMax: number;
  weatherCode: number;
}

export interface WeatherData {
  location: { name: string; state: string; country: string; latitude: number; longitude: number };
  forecastStatus: 'available' | 'unavailable';
  days: WeatherDay[];
}

export interface PlaceImageData {
  query: string;
  imageStatus: 'available' | 'unavailable';
  imageUrl?: string;
  sourcePageUrl?: string;
  sourceTitle?: string;
  attribution?: string;
}

export interface StoredTrip extends ItineraryData {
  id: string;
  createdAt: string;
  updatedAt: string;
  source: 'ai' | 'sample';
  preferences: ItineraryRequest;
  weather?: WeatherData;
  /** Front-end only: the lodging suggestion the traveler picked. Day routes start and end there. */
  stayAt?: string;
  /** Front-end only: numbers the traveler types in for the budget panel. */
  budget?: TripBudget;
}

export interface TripBudget {
  travelers: number;
  flightsUSD: number | null;
  hotelPerNightUSD: number | null;
}

/** Where a stop should go: one slot up or down in its day, or to the end of another day. */
export type StopMove = { id: string; to: 'up' | 'down' | number };
