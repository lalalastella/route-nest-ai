import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';

async function withServer(dependencies, callback) {
  const server = createApp(dependencies).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  try {
    const address = server.address();
    await callback(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test('health endpoint reports ready', async () => {
  await withServer({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, data: { status: 'ready' } });
  });
});

test('itinerary endpoint rejects invalid input with the common envelope', async () => {
  await withServer({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/itinerary`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ destination: '' })
    });
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.equal(body.ok, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.equal(body.error.retryable, false);
  });
});

test('itinerary endpoint returns injected service data', async () => {
  const data = { destination: 'Seattle', summary: 'Test', lodgingSuggestions: [], days: [] };
  await withServer({ generateItinerary: async () => data }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/itinerary`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ destination: 'Seattle', startDate: '2026-12-10', days: 1, styles: ['food'], budgetLevel: 'medium', pace: 'light', transportation: 'driving' })
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, data });
  });
});

test('place-image endpoint validates input and returns injected visual data', async () => {
  const data = { query: 'Space Needle', imageStatus: 'available', imageUrl: 'https://example.com/space-needle.jpg' };
  await withServer({ getPlaceImage: async (input) => ({ ...data, destination: input.destination }) }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/place-image?query=Space%20Needle&destination=Seattle`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, data: { ...data, destination: 'Seattle' } });

    const invalid = await fetch(`${baseUrl}/api/place-image?query=`);
    assert.equal(invalid.status, 400);
    assert.equal((await invalid.json()).error.code, 'VALIDATION_ERROR');
  });
});
