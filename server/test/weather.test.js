import assert from 'node:assert/strict';
import test from 'node:test';
import { getWeather } from '../src/weather.js';

function response(data, ok = true) {
  return { ok, json: async () => data };
}

test('chains geocoding coordinates into a forecast request', async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(new URL(url));
    if (urls.length === 1) return response({ results: [{ name: 'Seattle', admin1: 'Washington', country: 'United States', latitude: 47.6, longitude: -122.3 }] });
    return response({ daily: { time: ['2026-12-10'], temperature_2m_max: [48], temperature_2m_min: [39], precipitation_probability_max: [60], weather_code: [61] } });
  };
  const result = await getWeather(
    { city: 'Seattle, Washington', startDate: '2026-12-10', endDate: '2026-12-10' },
    { fetchImpl, now: new Date('2026-12-06T12:00:00Z') }
  );
  assert.equal(urls.length, 2);
  assert.equal(urls[0].searchParams.get('countryCode'), 'US');
  assert.equal(urls[1].searchParams.get('latitude'), '47.6');
  assert.equal(urls[1].searchParams.get('temperature_unit'), 'fahrenheit');
  assert.equal(result.forecastStatus, 'available');
  assert.equal(result.days[0].temperatureMaxF, 48);
});

test('returns unavailable without calling forecast for an out-of-window date', async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return response({ results: [{ name: 'Seattle', admin1: 'Washington', country: 'United States', latitude: 47.6, longitude: -122.3 }] });
  };
  const result = await getWeather(
    { city: 'Seattle', startDate: '2027-01-10', endDate: '2027-01-10' },
    { fetchImpl, now: new Date('2026-12-06T12:00:00Z') }
  );
  assert.equal(calls, 1);
  assert.equal(result.forecastStatus, 'unavailable');
  assert.deepEqual(result.days, []);
});

test('returns a not-found error for an unknown U.S. location', async () => {
  await assert.rejects(
    getWeather({ city: 'Unknown', startDate: '2026-12-10', endDate: '2026-12-10' }, { fetchImpl: async () => response({ results: [] }) }),
    (error) => error.code === 'LOCATION_NOT_FOUND' && error.status === 404
  );
});

test('times out a weather request instead of hanging', async () => {
  const fetchImpl = async (_url, options) => new Promise((_resolve, reject) => {
    options.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
  });
  await assert.rejects(
    getWeather(
      { city: 'Seattle', startDate: '2026-12-10', endDate: '2026-12-10' },
      { fetchImpl, timeoutMs: 5 }
    ),
    (error) => error.code === 'WEATHER_UNAVAILABLE' && error.retryable === true
  );
});
