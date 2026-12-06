# RouteNest AI Team Handoff

This document contains only the shared information Stella and Tracy need to integrate their work without frequent coordination. Task ownership remains in `docs/team-ownership.md`; the exact HTTP examples remain in `docs/api-contract.md`.

## 1. Source of truth

Use these files in this order when information differs:

1. `docs/tracy-start-here.md` — current branch workflow and final UI scope.
2. `docs/api-contract.md` — HTTP endpoints, request and response JSON, error codes.
3. `client/src/app/models.ts` — TypeScript types used by the Angular app.
4. `shared/contracts/*.json` — copyable request and response fixtures.
5. `docs/team-handoff.md` — integration behavior and ownership boundaries.

Current integrated branch: `stella/frontend-fallback`.

Do not rename, remove, or change the meaning of a shared field on only one side.

## 2. Shared request contract

`POST /api/itinerary` receives exactly these seven planning fields:

| Field | Type | Allowed values / rule | Owner |
|---|---|---|---|
| `destination` | string | Trimmed, 2–100 characters | Angular collects; Express validates |
| `startDate` | string | `YYYY-MM-DD` | Angular collects; Express validates |
| `days` | number | `1`, `2`, or `3` | Angular collects; Express validates |
| `styles` | string[] | One or more of `relaxed`, `photography`, `food`, `landmarks`, `nature`, `culture` | Angular maps selected controls; Express validates |
| `budgetLevel` | string | `low`, `medium`, or `high` | Angular collects; Express validates |
| `pace` | string | `light`, `moderate`, or `active` | Angular collects; Express applies stop limit |
| `transportation` | string | `driving`, `walking`, or `transit` | Angular collects and uses for Maps links |

Pace mapping is frozen for this assignment:

- `light`: no more than 3 stops per day.
- `moderate`: no more than 4 stops per day.
- `active`: no more than 5 stops per day.

The Angular form must send enum values, not the display labels shown to the user. For example, “Comfort & ease” sends `relaxed`.

## 3. Shared itinerary response contract

The server returns `ItineraryData`; it does not return browser persistence fields.

| Level | Required fields | Notes |
|---|---|---|
| Trip | `destination`, `summary`, `lodgingSuggestions`, `days` | `destination` is normalized from the request |
| Lodging | `name`, `neighborhood`, `costLevel`, `reason` | 1–2 suggestions; `costLevel` is `$`, `$$`, or `$$$` |
| Day | `day`, `date`, `walkingMilesEstimate`, `stops` | Day numbers start at 1; dates are consecutive |
| Stop | `id`, `name`, `category`, `startTime`, `durationMinutes`, `estimatedCostUSD`, `reason` | `category` is only `attraction` or `restaurant`; IDs are unique |

Every generated day must contain at least one attraction and one restaurant. `walkingMilesEstimate` is an estimate and should be labeled as such in the UI.

The frontend computes these values instead of requesting extra backend fields:

- Trip cost: sum of every `stop.estimatedCostUSD`.
- Date range: first day date through last day date.
- Google Maps route: current stop names plus destination and selected transportation.
- Route after deletion: recompute from the remaining stops.

## 4. Frontend-only persistence fields

After a successful API response, Angular creates a `StoredTrip` by adding:

| Field | Rule |
|---|---|
| `id` | Use `draft` before Save; Save converts it to `trip-{UUID}` |
| `createdAt` | ISO timestamp created with the draft |
| `updatedAt` | ISO timestamp updated on every write |
| `source` | `ai` or `sample` |
| `preferences` | The exact seven-field `ItineraryRequest` used to create the trip |
| `weather` | Optional; added after weather succeeds |

These fields must never be added to `POST /api/itinerary` or expected in its response.

Storage keys are versioned and frozen:

- Draft: `routenest.draft.v1`
- Saved trips: `routenest.savedTrips.v1`

Routes are also frozen:

- Planner: `/plan`
- Draft or saved itinerary: `/itinerary/:id`
- Saved trips: `/saved`

If an itinerary ID is missing, the page shows an empty state instead of crashing or redirecting silently.

## 5. Weather handoff

Angular calls:

```text
GET /api/weather?city={destination}&startDate={first date}&endDate={last itinerary date}
```

The last date is the final itinerary day, not a checkout day. The result is either:

- `forecastStatus: "available"` with weather days; or
- `forecastStatus: "unavailable"` with an empty `days` array.

`unavailable` is a normal HTTP 200 state for dates outside the forecast window. A weather failure must never erase or block an itinerary.

## 6. Success and error envelopes

All API successes use:

```json
{ "ok": true, "data": {} }
```

All API failures use:

```json
{
  "ok": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message.",
    "retryable": true
  }
}
```

Frontend behavior is frozen:

- Preserve all form values after an error.
- Show Retry only when `retryable` is `true`.
- Always keep Load Sample Trip available.
- Treat a network failure as retryable.
- Keep the itinerary visible when only weather fails.

## 6A. Map and visual media handoff

- `MapPreview` builds an OpenStreetMap iframe only from numeric coordinates already returned by `WeatherData.location`.
- `PlaceVisual` calls `GET /api/place-image` for lodging suggestions and daily stops.
- Visual data is presentation-only; do not add image URLs to AI output, `ItineraryData`, `StoredTrip`, fixtures, or localStorage.
- A missing image, failed thumbnail, or failed visual API request must settle into the branded fallback instead of leaving a loading state or raising a page-level error.
- Every remote image must keep its visible Wikipedia/Wikimedia source link, lazy loading, meaningful alt text, and `noopener noreferrer` on the external source.
- Do not replace the free image endpoint with scraped hotel/booking images or a key-requiring provider without a contract review.

## 7. Independent development setup

Tracy can build and test the UI without an AI key by using:

- `client/src/app/sample-trip.ts`
- `shared/contracts/sample-itinerary-response.json`
- `shared/contracts/sample-weather-response.json`

Stella can build and test the backend without the Angular UI by using:

- `shared/contracts/sample-itinerary-request.json`
- server unit and endpoint tests
- `GET /api/health`

Angular must call relative `/api/...` URLs. `proxy.conf.json` sends them to `http://localhost:3000`; do not hard-code that host inside Angular services.

## 8. What requires a handoff

A teammate must leave a short handoff note when changing any of the following:

- API endpoint, HTTP method, query parameter, or response envelope.
- Shared field name, type, enum, required/optional status, or meaning.
- Fixture shape or storage version/key.
- Route path used by another feature.
- Error code or `retryable` behavior.
- Setup command, proxy behavior, environment variable, or port.

The note must include:

1. Old behavior.
2. New behavior and reason.
3. Files the other teammate must update.
4. One request or test that proves the change works.

Pure CSS polish, internal component layout, internal prompt wording, and refactors that preserve the contract do not require a handoff.

## 9. Final integration acceptance

Before merging work, verify together:

- `GET /api/health` returns HTTP 200.
- A valid request generates or loads a complete 1–3 day trip.
- Every day renders an attraction and restaurant.
- Draft survives refresh at `/itinerary/draft`.
- Save creates a stable itinerary URL and Saved Trips entry.
- Delete Stop updates cost and Maps route.
- Weather available, unavailable, and failure states do not break the trip.
- API errors preserve the form and follow the Retry rule.
- `npm test` and `npm run build` pass.

## 10. Current handoff status

- Backend implementation checkpoint: `fc3bb8c` on `stella/backend-data`.
- Current full integration and branded frontend: commit `34e2242` on `stella/frontend-fallback`.
- Tracy must accept the pending collaborator invitation, create `tracy/ui-final` from `origin/main`, and merge `origin/stella/frontend-fallback` before editing.
- The exact start, verification, independent completion, and joint final-review steps are in `docs/tracy-start-here.md`.
- Contract fixtures, Angular proxy, Sample Trip fallback, persistence, and API services are already present.
- Remaining final-submission inputs are tracked separately in the README and submission preflight; they do not change this contract.
