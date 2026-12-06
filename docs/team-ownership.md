# RouteNest AI Team Ownership

## Stella — Backend / Data / Integration

- Express server
- POST /api/itinerary
- GET /api/weather
- AI prompt and structured output
- Validation, timeout, retry, and error envelopes
- Open-Meteo geocoding and forecast chaining
- Contract samples and backend tests
- Root start script, proxy support, and integrated baseline
- Technical and Advanced Feature README sections

Primary branch:

    stella/frontend-fallback (current integrated baseline)

Primary directories:

    server/
    shared/contracts/
    docs/api-contract.md

## Tracy — Angular Frontend / UX

- Angular routes and the seven-field form
- Itinerary, PlaceCard, TripDay, and lodging UI
- localStorage, draft, Saved Trips, and Delete Stop
- Cost totals and Google Maps URLs
- Booking and guide links
- Styling, responsive design, and accessibility
- UI and Design README sections

Primary branch:

    tracy/ui-final (create from origin/main, then merge origin/stella/frontend-fallback)

Primary directories:

    client/src/

## Joint work

- Contract freeze
- One API integration session
- Cross-testing
- Final branch review and merge
- README final review
- Demo and submission ZIP when joint work is useful
- Canvas submission

## Working rule

The frontend uses the sample responses while the backend is unfinished. The backend uses curl or test scripts while the frontend is unfinished. Both sides integrate only after their independent acceptance checks pass.

## Current handoff status

- Stella backend ready: commit `fc3bb8c` on `stella/backend-data`.
- Stella full integration ready for Tracy review: commit `34e2242` on `stella/frontend-fallback`.
- Tracy's collaborator invitation is pending; accept it before pushing.
- Start and merge instructions: `docs/tracy-start-here.md`.
- Shared handoff and field rules: `docs/team-handoff.md`.
- Exact HTTP examples: `docs/api-contract.md`.
- Angular development proxy: `proxy.conf.json`.
- Tracy can continue with fixtures even when no `OPENAI_API_KEY` is present.
