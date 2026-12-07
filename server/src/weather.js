import { AppError } from './errors.js';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

function isoToday(now) {
  return now.toISOString().slice(0, 10);
}

function addUtcDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function fetchJson(url, fetchImpl, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetchImpl(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
  } catch (error) {
    throw new AppError('WEATHER_UNAVAILABLE', 'Weather information is temporarily unavailable.', 503, true, error);
  } finally {
    clearTimeout(timeout);
  }
  if (!response.ok) throw new AppError('WEATHER_UNAVAILABLE', 'Weather information is temporarily unavailable.', 503, true);
  return response.json();
}

export async function getWeather({ city, startDate, endDate }, options = {}) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? new Date();
  const timeoutMs = options.timeoutMs ?? 10000;
  const geocodeUrl = new URL(GEOCODING_URL);
  geocodeUrl.search = new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json', countryCode: 'US' });
  const geocode = await fetchJson(geocodeUrl, fetchImpl, timeoutMs);
  const place = geocode?.results?.[0];
  if (!place) throw new AppError('LOCATION_NOT_FOUND', 'No matching U.S. destination was found.', 404, false);

  const location = {
    name: place.name,
    state: place.admin1 ?? '',
    country: place.country ?? 'United States',
    latitude: place.latitude,
    longitude: place.longitude
  };
  const earliest = isoToday(now);
  const latest = addUtcDays(earliest, 15);
  if (startDate < earliest || endDate > latest) return { location, forecastStatus: 'unavailable', days: [] };

  const forecastUrl = new URL(FORECAST_URL);
  forecastUrl.search = new URLSearchParams({
    latitude: String(place.latitude), longitude: String(place.longitude),
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code',
    start_date: startDate, end_date: endDate, temperature_unit: 'fahrenheit', timezone: 'auto'
  });
  const forecast = await fetchJson(forecastUrl, fetchImpl, timeoutMs);
  const daily = forecast?.daily;
  if (!daily || !Array.isArray(daily.time)) throw new AppError('WEATHER_UNAVAILABLE', 'Weather information is temporarily unavailable.', 503, true);

  return {
    location,
    forecastStatus: 'available',
    days: daily.time.map((date, index) => ({
      date,
      temperatureMaxF: daily.temperature_2m_max[index],
      temperatureMinF: daily.temperature_2m_min[index],
      precipitationProbabilityMax: daily.precipitation_probability_max[index],
      weatherCode: daily.weather_code[index]
    }))
  };
}
