# RouteNest API

This directory is Stella's independently testable backend deliverable. The frozen response shapes are documented in `../docs/api-contract.md`.

## Run locally

Requires Node.js 20 or newer.

```bash
cd server
npm install
cp .env.example .env
npm start
```

`OPENAI_API_KEY` is optional for the server to start. Without it, `POST /api/itinerary` returns the documented `AI_NOT_CONFIGURED` response so the frontend can offer the Sample Trip. Weather and health endpoints still work.

## Environment

- `OPENAI_API_KEY`: private OpenAI API key; never commit it.
- `OPENAI_MODEL`: defaults to `gpt-4o-mini`.
- `PORT`: defaults to `3000`.
- `CLIENT_ORIGIN`: allowed frontend origin; defaults to `http://localhost:4200`.

## Endpoints

- `GET /api/health`
- `POST /api/itinerary`
- `GET /api/weather?city=Seattle%2C%20Washington&startDate=2026-12-10&endDate=2026-12-12`
- `GET /api/place-image?query=Pike%20Place%20Market&destination=Seattle%2C%20Washington`

## Verify

```bash
npm test
```

The suite tests input validation, generated-itinerary validation, retry behavior, error envelopes, chained weather calls, out-of-window handling, relevant free-image selection, visual fallbacks, and real Express routes with mocked external services.

The Open-Meteo implementation follows the official [Geocoding API](https://open-meteo.com/en/docs/geocoding-api) and [Forecast API](https://open-meteo.com/en/docs) parameter documentation.
