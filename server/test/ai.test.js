import assert from 'node:assert/strict';
import test from 'node:test';
import { generateItinerary } from '../src/ai.js';

const request = {
  destination: 'Seattle, Washington', startDate: '2026-12-10', days: 1,
  styles: ['food'], budgetLevel: 'medium', pace: 'light', transportation: 'driving'
};

const valid = {
  summary: 'A food-focused Seattle day.',
  lodgingSuggestions: [{ name: 'Downtown hotel area', neighborhood: 'Downtown', costLevel: '$$', reason: 'Central.' }],
  days: [{
    day: 1, date: '2026-12-10', walkingMilesEstimate: 2,
    stops: [
      { id: 'one', name: 'Pike Place Market', category: 'attraction', startTime: '09:30', durationMinutes: 90, estimatedCostUSD: 0, reason: 'Food history.' },
      { id: 'two', name: 'Seafood restaurant', category: 'restaurant', startTime: '12:00', durationMinutes: 60, estimatedCostUSD: 35, reason: 'Local flavor.' }
    ]
  }]
};

function openAiResponse(content) {
  return { ok: true, json: async () => ({ choices: [{ message: { content } }] }) };
}

test('parses and validates structured AI output', async () => {
  const result = await generateItinerary(request, {
    apiKey: 'test', fetchImpl: async () => openAiResponse(JSON.stringify(valid)), timeoutMs: 100
  });
  assert.equal(result.destination, request.destination);
  assert.equal(result.days.length, 1);
});

test('retries one invalid AI response', async () => {
  let calls = 0;
  const result = await generateItinerary(request, {
    apiKey: 'test',
    fetchImpl: async () => {
      calls += 1;
      return openAiResponse(calls === 1 ? '{invalid' : JSON.stringify(valid));
    },
    timeoutMs: 100
  });
  assert.equal(calls, 2);
  assert.equal(result.summary, valid.summary);
});

test('reports a missing API key as a non-retryable configuration issue', async () => {
  await assert.rejects(generateItinerary(request, { apiKey: '' }), (error) => {
    assert.equal(error.code, 'AI_NOT_CONFIGURED');
    assert.equal(error.retryable, false);
    return true;
  });
});
