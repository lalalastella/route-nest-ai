# RouteNest AI — Subtasks, Tests, and Acceptance Gates

Every stage must meet its exit gate before the next stage is considered accepted. A passing build alone is not final acceptance.

## Stage 1 — Frozen data contract and backend

Owner: Stella  
Status: accepted on `stella/backend-data` and inherited by `stella/frontend-fallback`

Subtasks:

- Validate all seven form fields.
- Generate strict structured itinerary JSON with a 45-second timeout and one validation retry.
- Chain Open-Meteo geocoding into forecast using returned coordinates.
- Return stable success and error envelopes.
- Provide a valid three-day Sample Trip.

Tests and exit gate:

- `cd server && npm test` passes all 15 tests.
- Live Seattle weather call returns three forecast days.
- Sample request and response pass the backend validator.
- Missing AI key returns `AI_NOT_CONFIGURED` without breaking health or weather.

## Stage 2 — Three-page Angular workflow

Owner: Tracy primary; Stella fallback on `stella/frontend-fallback`  
Status: accepted on the fallback branch

Subtasks:

- Plan Trip, Itinerary, and Saved Trips routes.
- Reusable AppHeader, PlaceCard, TripDay, WeatherCard, ResourceLinks, and StateMessage.
- Seven-field form with AI generation and Sample Trip fallback.
- Empty, loading, error, and success states.

Tests and exit gate:

- Angular production build passes.
- Direct navigation to all three routes works.
- Invalid form shows actionable errors and preserves entered values.
- Sample Trip reaches `/itinerary/draft` without an AI key.

## Stage 3 — Persistence and editing

Status: accepted on the fallback branch

Subtasks:

- Write draft before routing to the itinerary.
- Restore `/itinerary/:id` after refresh.
- Save a draft as a permanent trip.
- Reopen and delete saved trips.
- Remove stops and recalculate visible costs and Maps route.

Tests and exit gate:

- Storage unit tests pass.
- Refreshing draft and saved itinerary pages does not produce a blank screen.
- Deleting one stop changes the activity total and removes it from the Maps URL.
- Deleting one saved trip does not delete another.

## Stage 4 — Weather, maps, and resource links

Status: accepted on the fallback branch

Subtasks:

- Load weather without blocking itinerary rendering.
- Treat an out-of-range forecast as a normal unavailable state.
- Generate driving/walking Maps URLs with stops; transit falls back to origin/destination.
- Link to flights, hotels, Google Maps, and Reddit research.
- Render a coordinate-driven OpenStreetMap preview and sourced place/hotel visuals without another API key.

Tests and exit gate:

- Weather success, unavailable, and failure UI are understandable.
- External links open in a new tab with `noopener noreferrer`.
- All dynamic URLs contain the destination.
- The UI clearly says booking and prices are confirmed externally.
- Automated tests verify destination-specific links, driving waypoints, transit waypoint fallback, success-envelope unwrapping, retryable API errors, and weather query parameters.
- Visual API tests verify exact-title ranking, free-license filtering, irrelevant-result fallback, endpoint validation, destination query parameters, map bounds, markers, and async UI settlement.

Visual acceptance evidence (2026-12-06):

- Confirmed live OpenStreetMap tiles, Seattle marker, zoom controls, coordinate label, attribution, and Google Maps handoff.
- Confirmed Wikipedia/Wikimedia images and visible source links for Pike Place Market, Pike Place Chowder, Olympic Sculpture Park, Chihuly Garden and Glass, Kerry Park, Museum of Pop Culture, Serious Pie, and The Edgewater Hotel.
- Confirmed branded RouteNest fallbacks for unavailable or insufficiently relevant images, including one sample hotel, without breaking any itinerary content.
- Browser testing exposed a zoneless Angular bug where completed weather and image requests stayed visually in loading state; added explicit change-detection notifications and a regression test.
- Re-tested at 390×844: zero horizontal overflow, readable hotel imagery and fallback cards, and intact mobile hero/actions.
- Browser console contained zero errors after all visual requests settled.

## Stage 5 — Styling, responsive design, and accessibility

Status: accepted on the fallback branch

Subtasks:

- Apply one consistent RouteNest brand system across all pages.
- Use locally bundled Newsreader and Manrope fonts.
- Support desktop, tablet, and phone layouts.
- Add skip link, visible focus, route focus management, error-summary focus, and live status announcements.
- Respect reduced-motion preferences.

Tests and exit gate:

- Browser screenshots inspected at desktop, tablet, and phone widths.
- Complete Plan → Sample → Save → Delete Stop → Saved Trips flow works by keyboard.
- Each route has one focusable `h1`, labeled controls, semantic buttons/links, and no horizontal overflow.
- Text and controls remain readable at 200% browser zoom.

Acceptance evidence (2026-12-06):

- Inspected desktop, 390px phone, and 640px zoom-equivalent layouts.
- Verified zero horizontal overflow at the 640px CSS viewport equivalent to a 1280px desktop viewed at 200%.
- Used keyboard activation for Sample Trip, save, Saved Trips navigation, and reopening the saved route.
- Confirmed the first Tab after route-heading focus reaches the first relevant form control.
- Corrected the route focus timing after browser evidence showed the initial implementation focused before the new heading rendered.
- Applied the Nested Route logo and shared Apple-informed RouteNest theme across navigation, forms, itinerary/weather/lodging/resource surfaces, saved trips, empty states, controls, and focus styling.
- Re-inspected desktop and 390px phone layouts after the theme pass; confirmed zero phone overflow and changed the mobile planner heading to a stacked hierarchy after visual review.

## Stage 6 — Integrated regression and one-command run

Status: accepted on the fallback branch

Subtasks:

- Start frontend and backend together with `npm start`.
- Run all server and client tests from the root.
- Build the production frontend.
- Check browser console for runtime errors.

Tests and exit gate:

- `npm test` passes.
- `npm run build` passes.
- `npm start` exposes health at port 3000 and the app at port 4200.
- Sample flow works with no `.env`; live weather works; missing AI key has a recoverable message.

Clean-copy evidence (2026-12-06):

- Exported only Git-tracked files into a new `/private/tmp` directory.
- Ran `npm ci` independently at root, `client/`, and `server/`.
- Passed 15 backend tests and 5 frontend tests.
- Completed the Angular production build at 362.81 kB raw / 94.09 kB estimated transfer.
- Started both processes with root `npm start`.
- Received HTTP 200 and expected content from `/api/health` on port 3000 and the Angular document on port 4200.
- `npm audit --omit=dev` reported zero client production-dependency vulnerabilities.

Stella responsibility revalidation (2026-12-06):

- Re-ran all 15 backend tests: 15 passed, 0 failed.
- Started the real Express process and received HTTP 200 from `GET /api/health`.
- Called the live Open-Meteo chain for Seattle for December 7–9 and received HTTP 200 with three forecast days.
- Sent a valid itinerary request without an API key and received the documented HTTP 503 `AI_NOT_CONFIGURED` envelope with `retryable: false`; health and weather remained available.
- Rebuilt the Angular production client successfully at 364.80 kB raw / 94.49 kB estimated transfer.
- The current complete automated suite contains 15 backend tests and 11 frontend tests. Structured output, invalid-output retry, timeout, and endpoint behavior are covered by automated tests.

Live AI acceptance evidence (2026-12-06):

- Stored the user-provided key only in Git-ignored `server/.env`; confirmed the file did not appear in Git status and never printed the key.
- Sent a valid two-day Seattle request through the real OpenAI-backed endpoint and received HTTP 200 in 5.4 seconds.
- Passed the returned data through the production `validateGeneratedItinerary` function: 2 consecutive dates, 2 lodging suggestions, 3 stops per day, attraction and restaurant categories every day, unique stop IDs, and a non-negative $110 activity estimate.
- Submitted the same preferences through the Angular planner and reached `/itinerary/draft` with a second valid live itinerary.
- Browser acceptance showed two itinerary days, six place cards, two lodging suggestions, a $125 estimate, destination-specific planning links, and two days of live weather.
- Directly reopened `/itinerary/draft`; the generated itinerary and weather persisted from localStorage and the page focused its Seattle heading.
- Browser console contained zero errors. The temporary response file was deleted after validation.

## Stage 7 — Submission materials

Status: integrated product accepted; pending final team information and submission artifacts

Subtasks:

- Remove all README TODOs using verified evidence.
- Add authors, emails, hours, consultations, self-assessment, resources, AI log examples, and demo timestamps.
- Make `readme.txt` identical to `README.md`.
- Record `demo.mp4` and verify playback and size.
- Produce a clean ZIP without secrets, dependencies, caches, or build output.

Tests and exit gate:

- A clean extracted copy installs, tests, builds, and starts using README instructions.
- ZIP inventory contains every required deliverable and none of the excluded directories/files.
- Canvas receives an initial safety submission before final polish, then the verified final ZIP.

Packaging dry-run evidence (2026-12-06):

- Cloned the current branch into a new `/private/tmp` directory so the real repository and final team fields were not modified.
- Added temporary test-only team details and a one-second synthetic MP4, then ran `npm run package:submission`.
- Strict verification passed and produced `RouteNest_AI_A5_Group7.zip` with the expected `route-nest-ai/` top-level folder.
- `unzip -t` validated every archived file with no compression errors.
- ZIP inventory contained `README.md`, identical `readme.txt`, `demo.mp4`, source, contracts, tests, documentation, and both `.env.example` files.
- ZIP inventory contained no `.git`, `node_modules`, `dist`, `.angular`, real `.env`, API key, or build cache.
- The real final ZIP remains intentionally blocked until Tracy's email, verified development hours, and the actual demo video replace the temporary test inputs.
