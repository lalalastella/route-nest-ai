# RouteNest AI API Contract

This file is the frozen integration contract between Stella's backend and Tracy's Angular frontend.

## Common response envelope

Success:

    {
      "ok": true,
      "data": {}
    }

Error:

    {
      "ok": false,
      "error": {
        "code": "ERROR_CODE",
        "message": "Human-readable message.",
        "retryable": true
      }
    }

Dates use YYYY-MM-DD. Times use 24-hour HH:mm.

## GET /api/health

Success:

    {
      "ok": true,
      "data": {
        "status": "ready"
      }
    }

This endpoint verifies that the Express process is available. It does not require an AI key and does not call an external service.

## POST /api/itinerary

Request:

    {
      "destination": "Seattle, Washington",
      "startDate": "2026-12-10",
      "days": 3,
      "styles": ["relaxed", "photography", "food"],
      "budgetLevel": "medium",
      "pace": "light",
      "transportation": "driving"
    }

Allowed values:

- days: 1, 2, or 3
- styles: relaxed, photography, food, landmarks, nature, culture
- budgetLevel: low, medium, high
- pace: light, moderate, active
- transportation: driving, walking, transit

Success data:

    {
      "destination": "Seattle, Washington",
      "summary": "A relaxed three-day food and photography trip.",
      "lodgingSuggestions": [
        {
          "name": "Downtown Seattle hotel area",
          "neighborhood": "Downtown Seattle",
          "costLevel": "$$",
          "reason": "Close to several planned stops."
        }
      ],
      "days": [
        {
          "day": 1,
          "date": "2026-12-10",
          "walkingMilesEstimate": 2.5,
          "stops": [
            {
              "id": "day1-stop1",
              "name": "Pike Place Market",
              "category": "attraction",
              "startTime": "09:30",
              "durationMinutes": 90,
              "estimatedCostUSD": 0,
              "reason": "Matches the food and photography preferences."
            }
          ]
        }
      ]
    }

Backend validation:

- days must match the request.
- light allows at most 3 stops per day.
- moderate allows at most 4 stops per day.
- active allows at most 5 stops per day.
- Every day must include at least one attraction and one restaurant.
- Every stop must include a unique id.
- estimatedCostUSD must be a non-negative number.
- AI parsing or validation may retry once, then must return an error.

Error codes:

| Code | HTTP | Retryable |
|---|---:|---:|
| VALIDATION_ERROR | 400 | false |
| AI_NOT_CONFIGURED | 503 | false |
| AI_TIMEOUT | 504 | true |
| AI_UNAVAILABLE | 503 | true |
| AI_INVALID_RESPONSE | 502 | true |
| INTERNAL_ERROR | 500 | true |

Frontend behavior:

- Keep the completed form after every error.
- Show Retry when retryable is true.
- Always offer Load Sample Trip.
- On success, add id=draft, timestamps, and source=ai before saving locally.

## GET /api/weather

Example:

    GET /api/weather?city=Seattle%2C%20Washington&startDate=2026-12-10&endDate=2026-12-12

Available response:

    {
      "ok": true,
      "data": {
        "location": {
          "name": "Seattle",
          "state": "Washington",
          "country": "United States",
          "latitude": 47.6062,
          "longitude": -122.3321
        },
        "forecastStatus": "available",
        "days": [
          {
            "date": "2026-12-10",
            "temperatureMaxF": 48,
            "temperatureMinF": 39,
            "precipitationProbabilityMax": 60,
            "weatherCode": 61
          }
        ]
      }
    }

Dates outside the supported forecast window return HTTP 200:

    {
      "ok": true,
      "data": {
        "location": {
          "name": "Seattle",
          "state": "Washington",
          "country": "United States",
          "latitude": 47.6062,
          "longitude": -122.3321
        },
        "forecastStatus": "unavailable",
        "days": []
      }
    }

Weather error codes:

| Code | HTTP | Retryable |
|---|---:|---:|
| VALIDATION_ERROR | 400 | false |
| LOCATION_NOT_FOUND | 404 | false |
| WEATHER_UNAVAILABLE | 503 | true |
| INTERNAL_ERROR | 500 | true |

## GET /api/place-image

Example:

    GET /api/place-image?query=Pike%20Place%20Market&destination=Seattle%2C%20Washington

Available response:

    {
      "ok": true,
      "data": {
        "query": "Pike Place Market",
        "imageStatus": "available",
        "imageUrl": "https://thumb.wikimedia.org/...jpg",
        "sourcePageUrl": "https://en.wikipedia.org/wiki/Pike_Place_Market",
        "sourceTitle": "Pike Place Market",
        "attribution": "Wikipedia / Wikimedia Commons"
      }
    }

No relevant, freely licensed thumbnail or an upstream failure is a normal state:

    {
      "ok": true,
      "data": {
        "query": "Example Hotel",
        "imageStatus": "unavailable"
      }
    }

Rules:

- `query` is required and 2–120 characters; `destination` is optional and up to 100 characters.
- The backend asks Wikipedia PageImages for free-license thumbnails and ranks results against the requested place name.
- The frontend links every loaded image to its Wikipedia source page.
- `unavailable` renders a RouteNest visual fallback and must not block itinerary, weather, editing, or saving.
- Image results are display-only and are not added to `StoredTrip` or localStorage.

## Contract change rule

Neither teammate may rename or remove a field without agreement. A proposed change must list the old field, new field, reason, and required changes on both sides.
