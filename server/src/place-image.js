const WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php';
const DEFAULT_TIMEOUT_MS = 8000;
const MAX_CACHE_ENTRIES = 100;
const imageCache = new Map();

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function relevance(title, query) {
  const normalizedTitle = normalize(title);
  const normalizedQuery = normalize(query);
  if (normalizedTitle === normalizedQuery) return 2;
  if (normalizedTitle.includes(normalizedQuery) || normalizedQuery.includes(normalizedTitle)) return 1.5;
  const queryWords = new Set(normalizedQuery.split(' ').filter((word) => word.length > 2));
  if (!queryWords.size) return 0;
  const titleWords = new Set(normalizedTitle.split(' '));
  return [...queryWords].filter((word) => titleWords.has(word)).length / queryWords.size;
}

function unavailable(query) {
  return { query, imageStatus: 'unavailable' };
}

function setCached(key, value) {
  if (imageCache.size >= MAX_CACHE_ENTRIES) imageCache.delete(imageCache.keys().next().value);
  imageCache.set(key, value);
  return value;
}

export async function getPlaceImage({ query, destination = '' }, options = {}) {
  const cacheKey = `${normalize(query)}|${normalize(destination)}`;
  if (!options.fetchImpl && imageCache.has(cacheKey)) return imageCache.get(cacheKey);

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const params = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', generator: 'search',
    gsrsearch: [query, destination].filter(Boolean).join(' '), gsrnamespace: '0', gsrlimit: '5',
    prop: 'pageimages|info', inprop: 'url', piprop: 'thumbnail|name', pithumbsize: '900',
    pilicense: 'free', origin: '*'
  });

  try {
    const response = await fetchImpl(`${WIKIPEDIA_API}?${params}`, {
      signal: controller.signal,
      headers: { 'Api-User-Agent': 'RouteNestAI/1.0 (IN4MATX 133 student project)' }
    });
    if (!response.ok) return setCached(cacheKey, unavailable(query));
    const payload = await response.json();
    const pages = Array.isArray(payload?.query?.pages) ? payload.query.pages : [];
    const candidates = pages
      .filter((page) => page?.thumbnail?.source && page?.fullurl)
      .map((page) => ({ page, score: relevance(page.title ?? '', query) }))
      .filter((candidate) => candidate.score >= 0.5)
      .sort((a, b) => b.score - a.score);
    if (!candidates.length) return setCached(cacheKey, unavailable(query));

    const page = candidates[0].page;
    return setCached(cacheKey, {
      query,
      imageStatus: 'available',
      imageUrl: page.thumbnail.source,
      sourcePageUrl: page.fullurl,
      sourceTitle: page.title,
      attribution: 'Wikipedia / Wikimedia Commons'
    });
  } catch {
    return setCached(cacheKey, unavailable(query));
  } finally {
    clearTimeout(timeout);
  }
}
