# RouteNest AI

## Course and Assignment Information

- **Course:** IN4MATX 133: User Interaction Software
- **Term:** Fall 2026
- **Assignment:** A5: Open-Ended Web/App Dev Project
- **Canvas group:** A5 Group 7
- **Project:** RouteNest AI
- **Due:** Monday, December 7, 2026 at 11:59 PM PT
- **Upstream starter:** [travislindenreid/a5](https://github.com/travislindenreid/a5)
- **Team repository:** [lalalastella/route-nest-ai](https://github.com/lalalastella/route-nest-ai)

## Authors

Names:

- Stella Jiang — GitHub: [@lalalastella](https://github.com/lalalastella)
- Tracy Chen — GitHub: [@TracyZexiChen](https://github.com/TracyZexiChen)

Emails:

- Stella Jiang: yuxuj10@uci.edu
- Tracy Chen: [TODO: add UCI email]

Responsibility split:

- **Stella:** Backend, AI itinerary API, weather API, data contract, validation, and integrated baseline.
- **Tracy:** Angular frontend, routing, forms, itinerary UI, local persistence, styling, responsive design, and accessibility.
- **Joint:** Final branch review and merge, integration testing, README review, and—when useful—demo recording and submission ZIP preparation.

Note: the README template uses the word “app” to mean the website or mobile app built for this project.

## Project Summary

RouteNest AI is an AI-assisted U.S. travel planner. Users provide a destination, dates, travel styles, budget level, pace, and transportation mode. The app generates a structured multi-day itinerary, displays weather and an interactive destination map, adds sourced place and hotel imagery, builds Google Maps route links, provides external booking and guide links, and saves trips locally for later use.

> Project status: the integrated Angular and Express MVP is implemented and tested. Only final team details, demo recording, and submission packaging remain.

## Project Basics

### 1. What framework(s) did you use?

Implemented backend and integration stack:

- Node.js 20+ and Express 4 backend
- Open-Meteo Geocoding and Forecast APIs
- Wikipedia PageImages API for relevant free-license place imagery
- OpenAI Chat Completions structured JSON output for itinerary generation
- Native Node test runner for validation, service, and HTTP integration tests
- Angular development proxy configuration for relative `/api` requests

Implemented frontend stack:

- Angular 21.2 standalone components, Router, reactive forms, and HttpClient
- RxJS 7.8 for API request state
- Browser localStorage for draft and saved-trip persistence
- Locally bundled Newsreader and Manrope fonts through `@fontsource`

### 2. How can we run your app?

Integrated start command:

    npm ci
    npm ci --prefix client
    npm ci --prefix server
    npm start

This starts the Express API on port 3000 and the Angular app on port 4200 from one terminal. The frontend development proxy forwards relative `/api` requests to Express.

These exact commands were verified in a fresh `/private/tmp` export containing only Git-tracked files. The clean copy installed successfully, and the current suite passes all 33 automated tests (18 backend and 15 frontend). The production build completes successfully, the integrated app returns HTTP 200 from ports 3000 and 4200, and the Angular client reports zero production-dependency vulnerabilities.

The backend can already be run and tested independently:

    cd server
    npm install
    npm test
    npm start

Copy `server/.env.example` to `server/.env` only when testing live AI generation. The server, health endpoint, weather endpoint, Sample Trip, and automated tests do not require an AI key.

### 3. How long, in hours, did it take you to complete this assignment?

TODO: record actual combined and per-person development hours.

### 4. What online resources did you consult?

Resources currently planned or consulted:

- A5 starter repository: https://github.com/travislindenreid/a5
- Open-Meteo documentation: https://open-meteo.com/en/docs
- Open-Meteo Geocoding API documentation: https://open-meteo.com/en/docs/geocoding-api
- MediaWiki PageImages API documentation: https://www.mediawiki.org/wiki/API:Pageimages
- OpenStreetMap embedding and export documentation: https://wiki.openstreetmap.org/wiki/Export_tab
- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
- Google Maps URLs documentation: https://developers.google.com/maps/documentation/urls/get-started
- Reddit Data API Terms: https://redditinc.com/policies/data-api-terms
- Project API contract: docs/api-contract.md
- Team integration handoff: docs/team-handoff.md
- Tracy start and branch synchronization guide: docs/tracy-start-here.md
- AI prompt log: ai-log.md

Representative development prompts are recorded as work happens in `ai-log.md`; no keys or private tokens are included.

AI development tool used: OpenAI Codex. Representative prompts include:

- “Review the IN4MATX 133 A5 requirements and create a rubric-aligned project plan for RouteNest AI.”
- “Implement Stella's independent Express backend from the frozen RouteNest API contract, including request and generated-output validation, Open-Meteo chaining, AI timeout/retry behavior, and automated tests.”
- “Create an isolated Angular frontend for RouteNest AI with three pages, accessible form errors and focus management, local trip persistence, editable itinerary cards, weather, maps, and external planning links.”
- “Reference Apple Human Interface Guidelines and Stella's preference for calm, comfortable, scenic, food-aware planning; design the RouteNest logo and theme before applying a broader UI refresh.”
- “Add map and scenic/hotel visual information throughout RouteNest without making the 12-hour project unstable or dependent on another paid key.”

Codex responses were used to draft and review code, tests, documentation, and the visual system. Stella verified the generated work through automated tests, clean-copy builds, and browser acceptance checks. The app itself optionally calls the OpenAI API to generate structured itineraries; Sample Trip remains available when no API key is configured.

### 5. What classmates or other individuals did you consult?

- Stella Jiang and Tracy Chen discussed project scope, the frontend/backend API contract, feature ownership, rubric coverage, testing, and submission responsibilities.
- Other individuals consulted: None.

## Requirements

### Overall

### 6. How many assignment points do you believe you completed?

    10/10 total
    1/1 Styling
    1/1 Re-used Component
    1/1 Multiple pages
    2/2 Interactivity
    3/3 Advanced feature
    2/2 Use of design/accessibility principle (1 base + 1 bonus)
    2/2 Overall compelling submission (1 base + 1 bonus)

This self-assessment is supported by the implemented evidence below and the staged acceptance record in `docs/implementation-checklist.md`. Final demo timestamps will be added after recording.

### Part 1: Styling

### 7. Describe the styling applied to the app.

The frontend uses a RouteNest brand system informed by Apple Human Interface Guidelines rather than framework-default styling or copied Apple components. The interface uses a familiar system-font stack for controls and body copy, with Newsreader reserved for destination and travel-display moments. Cloud neutral surfaces, Graphite text, Route Teal actions, and one restrained Waypoint orange accent make state and hierarchy consistent across all three pages. The custom Nested Route SVG mark combines nest-like route arcs with a warm destination point and also serves as the favicon. Shared CSS variables control 22-pixel card radii, quiet borders, low-opacity shadows, spacing, focus rings, the dotted itinerary timeline, and responsive stacking. Translucent material is reserved for the sticky navigation while content cards stay opaque and legible; hover and motion behavior respects reduced-motion preferences.

### Part 2: Basic Features

### 8. Describe the app’s re-usable components.

The frontend implements eight reusable standalone components:

- `AppHeader` provides the same brand and primary navigation on all pages.
- `PlaceCard` renders each attraction or restaurant and emits its remove action; it appears nine times in the Sample Trip.
- `TripDay` groups and totals each day while reusing `PlaceCard` for every stop.
- `WeatherCard` displays loading, available, unavailable, and error forecast states.
- `MapPreview` turns verified destination coordinates into an interactive OpenStreetMap view with a Google Maps handoff.
- `PlaceVisual` loads relevant free-license images for lodging and stops, displays source attribution, and provides a branded fallback.
- `ResourceLinks` derives Google Flights, Booking.com, Airbnb, Google Hotels, Google Maps, and Reddit URLs from the active trip.
- `StateMessage` gives consistent empty and error guidance on itinerary and saved-trip pages.

### 9. Describe the app’s pages.

The app has three routed pages:

- **Plan Trip (`/plan`)** collects seven preferences, validates them accessibly, generates an AI route, or loads the credential-free Sample Trip.
- **Itinerary (`/itinerary/:id`)** restores a draft or saved route, loads weather, displays lodging and daily stops, recalculates costs and Maps links after edits, and saves the trip locally.
- **Saved Trips (`/saved`)** lists the browser's saved routes and lets users reopen or delete each one. A missing or cleared trip produces a directed empty state instead of a blank page.

### 10. Describe the app’s interactive features.

Verified interactions include form validation with a focused error summary, AI request loading/error/retry states, credential-free Sample Trip loading, weather and map loading, sourced place/hotel visuals with graceful fallbacks, stop removal, immediate budget recalculation, automatic Google Maps route updates, trip saving, refresh recovery, saved-trip reopening, and deletion. Browser acceptance confirmed that removing the Sample Trip lunch changed the visible estimate from $163 to $128 and removed that stop from the Maps waypoint list.

### Part 3: Advanced Feature

### 11. What advanced feature did the app implement?

Implemented backend evidence:

- The weather endpoint performs two parameterized API requests in sequence. It first searches the Open-Meteo Geocoding API with the user's destination and a U.S. country filter. It then passes the returned latitude and longitude, requested dates, Fahrenheit unit, daily variables, and automatic timezone into the Forecast API. This was verified with a live Seattle request returning three forecast days.
- The visual endpoint searches Wikipedia PageImages, restricts results to free-license thumbnails, ranks titles against the requested hotel or stop, caches successful and unavailable results, and returns a normal fallback state when no trustworthy match exists. The same Open-Meteo coordinates drive a key-free OpenStreetMap iframe rather than another geocoding request.
- The AI endpoint requests strict structured JSON, enforces the selected 1–3 day length and pace limit, requires an attraction and restaurant every day, checks unique stop IDs, dates, times, durations, and non-negative cost estimates, and retries one malformed or invalid result.
- Live AI acceptance used a local, Git-ignored key to generate a two-day Seattle trip through both the HTTP endpoint and Angular form. The response passed the production validator, rendered six real place stops and two lodging suggestions, loaded live weather, persisted at `/itinerary/draft`, and produced no browser console errors. The key and raw response were not logged or committed.
- The backend has 18 passing automated tests covering validation, AI retry behavior, common error envelopes, weather chaining, timeouts, out-of-window forecasts, relevant image selection, visual fallbacks, and Express routes. Fifteen frontend tests cover the application shell, local persistence, API contract handling, weather and image parameters, dynamic external URLs, map URL construction and fallback guidance, and zoneless async visual updates.

Complex local trip persistence is also implemented and browser-verified for drafts, saved routes, refresh recovery, edits, and deletion. The primary Advanced Feature evidence does not depend on an AI key or browser storage because the Open-Meteo chain is directly runnable without credentials.

### Part 4: Design & Accessibility

### 12. Describe the design or accessibility principles demonstrated.

The app demonstrates **Responsive Design** because travelers frequently check routes while moving between places on a phone, but may plan on a larger screen. The same interface changes from a two-column desktop planner to a single-column phone layout, reorganizes weather, the interactive map, visual lodging cards, day totals, and resource cards, and was visually inspected at desktop and 390-pixel phone widths with zero horizontal overflow.

It also demonstrates **Accessibility and clear system feedback**. Every control has a programmatic label; a skip link reaches the main content; route changes focus the page heading; invalid submission focuses a linked error summary; loading, saving, removal, and error updates use live regions; all actions use semantic buttons or links; focus rings are visible; and reduced-motion preferences disable nonessential transitions. These choices let keyboard and assistive-technology users plan and revisit trips without losing context.

## Final Submission Checklist

- [ ] Replace every remaining placeholder.
- [x] Add the exact Canvas group: A5 Group 7.
- [ ] Add Tracy’s UCI email.
- [x] Verify the framework and package list.
- [x] Verify installation and start commands from a clean extraction.
- [ ] Record actual development hours.
- [x] List every external resource and URL actually used.
- [x] Copy representative real prompts from ai-log.md.
- [x] Complete the consultation answer.
- [x] Complete the rubric self-assessment.
- [x] Replace planned descriptions with implemented evidence.
- [ ] Add demo timestamps.
- [x] Make readme.txt identical to README.md using `npm run sync:readme`.
- [ ] Confirm demo.mp4 is included and playable.
- [ ] Confirm no API keys, .env files, node_modules, or .angular cache are in the ZIP.

After the final team details and `demo.mp4` are present, create the submission with:

    npm run sync:readme
    npm run verify:submission
    npm run package:submission

The packaging command fails closed when a required artifact, README answer, safe branch, allowed author, or exclusion check is not satisfied. A passing run creates `RouteNest_AI_A5_Group7.zip` beside the repository, using only Git-tracked source files plus the required README copy and demo video.
