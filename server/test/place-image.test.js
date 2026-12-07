import assert from 'node:assert/strict';
import test from 'node:test';
import { getPlaceImage } from '../src/place-image.js';

function response(data, ok = true) {
  return { ok, json: async () => data };
}

test('selects the most relevant freely licensed Wikipedia thumbnail', async () => {
  let requestedUrl;
  const result = await getPlaceImage(
    { query: 'Pike Place Market', destination: 'Seattle, Washington' },
    { fetchImpl: async (url) => {
      requestedUrl = new URL(url);
      return response({ query: { pages: [
        { title: 'Pike Place Fish Market', fullurl: 'https://example.com/fish', thumbnail: { source: 'https://example.com/fish.jpg' } },
        { title: 'Pike Place Market', fullurl: 'https://example.com/market', thumbnail: { source: 'https://example.com/market.jpg' } }
      ] } });
    } }
  );
  assert.equal(requestedUrl.searchParams.get('pilicense'), 'free');
  assert.equal(requestedUrl.searchParams.get('pithumbsize'), '900');
  assert.equal(result.imageStatus, 'available');
  assert.equal(result.sourceTitle, 'Pike Place Market');
  assert.equal(result.imageUrl, 'https://example.com/market.jpg');
});

test('returns a normal unavailable state for irrelevant or failed image lookups', async () => {
  const irrelevant = await getPlaceImage(
    { query: 'Tilikum Place Cafe', destination: 'Seattle' },
    { fetchImpl: async () => response({ query: { pages: [
      { title: 'Completely unrelated subject', fullurl: 'https://example.com/other', thumbnail: { source: 'https://example.com/other.jpg' } }
    ] } }) }
  );
  assert.deepEqual(irrelevant, { query: 'Tilikum Place Cafe', imageStatus: 'unavailable' });

  const failed = await getPlaceImage(
    { query: 'Space Needle', destination: 'Seattle' },
    { fetchImpl: async () => { throw new Error('network unavailable'); } }
  );
  assert.deepEqual(failed, { query: 'Space Needle', imageStatus: 'unavailable' });
});
