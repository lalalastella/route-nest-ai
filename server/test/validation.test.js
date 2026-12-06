import assert from 'node:assert/strict';
import test from 'node:test';
import { validateGeneratedItinerary, validateItineraryRequest, validateWeatherQuery } from '../src/validation.js';

const request = {
  destination: 'Seattle, Washington', startDate: '2026-12-10', days: 1,
  styles: ['food', 'photography'], budgetLevel: 'medium', pace: 'light', transportation: 'driving'
};

const generated = {
  summary: 'A relaxed Seattle day.',
  lodgingSuggestions: [{ name: 'Downtown hotel area', neighborhood: 'Downtown', costLevel: '$$', reason: 'Central.' }],
  days: [{
    day: 1, date: '2026-12-10', walkingMilesEstimate: 2,
    stops: [
      { id: 'one', name: 'Pike Place Market', category: 'attraction', startTime: '09:30', durationMinutes: 90, estimatedCostUSD: 0, reason: 'Food and photos.' },
      { id: 'two', name: 'Local seafood restaurant', category: 'restaurant', startTime: '12:00', durationMinutes: 60, estimatedCostUSD: 35, reason: 'Local food.' }
    ]
  }]
};

test('validates and normalizes an itinerary request', () => {
  assert.deepEqual(validateItineraryRequest({ ...request, destination: '  Seattle, Washington  ', styles: ['food', 'food'] }), {
    ...request, destination: 'Seattle, Washington', styles: ['food']
  });
});

test('rejects unsupported request values', () => {
  assert.throws(() => validateItineraryRequest({ ...request, days: 5 }), /days must be 1, 2, or 3/);
  assert.throws(() => validateItineraryRequest({ ...request, styles: [] }), /travel style/);
});

test('accepts a contract-compliant generated itinerary', () => {
  assert.equal(validateGeneratedItinerary(generated, request).destination, request.destination);
});

test('rejects generated days missing a restaurant', () => {
  const invalid = structuredClone(generated);
  invalid.days[0].stops[1].category = 'attraction';
  assert.throws(() => validateGeneratedItinerary(invalid, request), /attraction and a restaurant/);
});

test('validates a three-day weather query', () => {
  assert.deepEqual(validateWeatherQuery({ city: 'Seattle', startDate: '2026-12-10', endDate: '2026-12-12' }), {
    city: 'Seattle', startDate: '2026-12-10', endDate: '2026-12-12'
  });
  assert.throws(() => validateWeatherQuery({ city: 'Seattle', startDate: '2026-12-10', endDate: '2026-12-15' }), /at most 3 days/);
});
