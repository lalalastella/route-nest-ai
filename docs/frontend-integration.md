# Frontend Integration Handoff

This guide contains frontend-specific setup details. The unified shared-field, persistence, ownership, and change-handoff rules now live in `docs/team-handoff.md`. The exact HTTP examples remain authoritative in `docs/api-contract.md`.

## Available backend

- Integrated branch: `stella/frontend-fallback`
- Required baseline commit: `34e2242`
- Historical backend checkpoint: `fc3bb8c` on `stella/backend-data`
- Server port: `3000`
- Health check: `GET /api/health`
- Contract: `docs/api-contract.md`
- Unified handoff: `docs/team-handoff.md`
- Valid request fixture: `shared/contracts/sample-itinerary-request.json`
- Itinerary fixture: `shared/contracts/sample-itinerary-response.json`
- Weather fixture: `shared/contracts/sample-weather-response.json`

## Local integration

1. Follow `docs/tracy-start-here.md`: create `tracy/ui-final` from `origin/main`, then merge `origin/stella/frontend-fallback` before development.
2. Copy or retain the root `proxy.conf.json`.
3. Make Angular's development command use `ng serve --proxy-config proxy.conf.json`.
4. Send requests to relative URLs such as `/api/itinerary`, never hard-code `http://localhost:3000` in Angular.
5. Start the backend from `server/` with `npm start`.

## Frontend request rules

- Send `Content-Type: application/json` for the itinerary request.
- Preserve the seven-field form when any API error occurs.
- Show Retry only when `error.retryable` is `true`.
- Always show Load Sample Trip, including when AI is not configured.
- After generation, add frontend-only persistence fields (`id`, `createdAt`, `updatedAt`, and `source`) before writing the trip to localStorage.
- Do not add those frontend-only fields to API request or response interfaces.

## Weather rules

- `endDate` is the final itinerary date, not checkout day.
- `forecastStatus: "unavailable"` is a normal state, not an error.
- The weather card should display a friendly out-of-range message when `days` is empty.
- Weather request failure must not erase or block the itinerary.

## TypeScript shapes

```ts
export interface ApiSuccess<T> { ok: true; data: T; }
export interface ApiFailure {
  ok: false;
  error: { code: string; message: string; retryable: boolean };
}

export interface ItineraryRequest {
  destination: string;
  startDate: string;
  days: 1 | 2 | 3;
  styles: Array<'relaxed' | 'photography' | 'food' | 'landmarks' | 'nature' | 'culture'>;
  budgetLevel: 'low' | 'medium' | 'high';
  pace: 'light' | 'moderate' | 'active';
  transportation: 'driving' | 'walking' | 'transit';
}
```

The complete nested response is authoritative in `docs/api-contract.md`; do not rename fields while reproducing it in TypeScript.

## Independent acceptance check

With both processes running:

```bash
curl http://localhost:3000/api/health
curl "http://localhost:3000/api/weather?city=Seattle%2C%20Washington&startDate=2026-12-10&endDate=2026-12-12"
```

Expected:

- Health returns HTTP 200 with `{"ok":true,"data":{"status":"ready"}}`.
- Weather returns HTTP 200 and either `available` with three days or the documented normal `unavailable` state if the dates have moved outside the forecast window.
- The Angular browser console has no CORS errors because requests pass through the development proxy.

## Integration ownership

- Stella resolves server, API, proxy, and contract defects.
- Tracy resolves Angular models, services, UI state, and rendering defects.
- A field mismatch is a joint contract issue and must not be silently patched on only one side.
