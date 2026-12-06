import { AppError } from './errors.js';

export const ALLOWED = {
  styles: new Set(['relaxed', 'photography', 'food', 'landmarks', 'nature', 'culture']),
  budgetLevel: new Set(['low', 'medium', 'high']),
  pace: new Set(['light', 'moderate', 'active']),
  transportation: new Set(['driving', 'walking', 'transit'])
};

export const PACE_STOP_LIMIT = { light: 3, moderate: 4, active: 5 };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function invalid(message) {
  throw new AppError('VALIDATION_ERROR', message, 400, false);
}

export function isDateString(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function addDays(dateString, amount) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function validateItineraryRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) invalid('Request body must be a JSON object.');
  const destination = typeof body.destination === 'string' ? body.destination.trim() : '';
  if (destination.length < 2 || destination.length > 100) invalid('Destination must be between 2 and 100 characters.');
  if (!isDateString(body.startDate)) invalid('startDate must use YYYY-MM-DD.');
  if (!Number.isInteger(body.days) || body.days < 1 || body.days > 3) invalid('days must be 1, 2, or 3.');
  if (!Array.isArray(body.styles) || body.styles.length < 1 || body.styles.some((item) => !ALLOWED.styles.has(item))) {
    invalid('Choose at least one supported travel style.');
  }
  if (!ALLOWED.budgetLevel.has(body.budgetLevel)) invalid('budgetLevel must be low, medium, or high.');
  if (!ALLOWED.pace.has(body.pace)) invalid('pace must be light, moderate, or active.');
  if (!ALLOWED.transportation.has(body.transportation)) invalid('transportation must be driving, walking, or transit.');

  return {
    destination,
    startDate: body.startDate,
    days: body.days,
    styles: [...new Set(body.styles)],
    budgetLevel: body.budgetLevel,
    pace: body.pace,
    transportation: body.transportation
  };
}

export function validateWeatherQuery(query) {
  const city = typeof query.city === 'string' ? query.city.trim() : '';
  if (city.length < 2 || city.length > 100) invalid('city must be between 2 and 100 characters.');
  if (!isDateString(query.startDate) || !isDateString(query.endDate)) invalid('Dates must use YYYY-MM-DD.');
  if (query.endDate < query.startDate) invalid('endDate cannot be before startDate.');
  const span = Math.round((new Date(`${query.endDate}T00:00:00Z`) - new Date(`${query.startDate}T00:00:00Z`)) / 86400000);
  if (span > 2) invalid('Weather may be requested for at most 3 days.');
  return { city, startDate: query.startDate, endDate: query.endDate };
}

export function validatePlaceImageQuery(query) {
  const place = typeof query.query === 'string' ? query.query.trim() : '';
  const destination = typeof query.destination === 'string' ? query.destination.trim() : '';
  if (place.length < 2 || place.length > 120) invalid('query must be between 2 and 120 characters.');
  if (destination.length > 100) invalid('destination must be 100 characters or fewer.');
  return { query: place, destination };
}

export function validateGeneratedItinerary(data, request) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Response is not an object.');
  if (typeof data.summary !== 'string' || !data.summary.trim()) throw new Error('summary is required.');
  if (!Array.isArray(data.lodgingSuggestions) || data.lodgingSuggestions.length < 1 || data.lodgingSuggestions.length > 2) {
    throw new Error('One or two lodging suggestions are required.');
  }
  for (const lodging of data.lodgingSuggestions) {
    if (!lodging || ['name', 'neighborhood', 'costLevel', 'reason'].some((key) => typeof lodging[key] !== 'string' || !lodging[key].trim())) {
      throw new Error('Each lodging suggestion must contain all fields.');
    }
  }
  if (!Array.isArray(data.days) || data.days.length !== request.days) throw new Error('Generated day count does not match request.');

  const ids = new Set();
  data.days.forEach((day, index) => {
    if (day.day !== index + 1 || day.date !== addDays(request.startDate, index)) throw new Error('Day number or date is incorrect.');
    if (typeof day.walkingMilesEstimate !== 'number' || day.walkingMilesEstimate < 0) throw new Error('Walking estimate is invalid.');
    if (!Array.isArray(day.stops) || day.stops.length < 2 || day.stops.length > PACE_STOP_LIMIT[request.pace]) {
      throw new Error('Stop count does not match the selected pace.');
    }
    const categories = new Set();
    for (const stop of day.stops) {
      if (!stop || typeof stop.id !== 'string' || !stop.id.trim() || ids.has(stop.id)) throw new Error('Stop ids must be present and unique.');
      ids.add(stop.id);
      if (typeof stop.name !== 'string' || !stop.name.trim()) throw new Error('Stop name is required.');
      if (!['attraction', 'restaurant'].includes(stop.category)) throw new Error('Stop category is invalid.');
      categories.add(stop.category);
      if (!TIME_RE.test(stop.startTime)) throw new Error('Stop time is invalid.');
      if (!Number.isInteger(stop.durationMinutes) || stop.durationMinutes < 15 || stop.durationMinutes > 480) throw new Error('Stop duration is invalid.');
      if (typeof stop.estimatedCostUSD !== 'number' || stop.estimatedCostUSD < 0) throw new Error('Stop cost is invalid.');
      if (typeof stop.reason !== 'string' || !stop.reason.trim()) throw new Error('Stop reason is required.');
    }
    if (!categories.has('attraction') || !categories.has('restaurant')) throw new Error('Every day needs an attraction and a restaurant.');
  });

  return {
    destination: request.destination,
    summary: data.summary.trim(),
    lodgingSuggestions: data.lodgingSuggestions,
    days: data.days
  };
}
