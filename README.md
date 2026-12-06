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

- Stella Jiang: [TODO: add UCI email in the final Canvas submission copy]
- Tracy Chen: [TODO: add UCI email]

Responsibility split:

- **Stella:** Backend, AI itinerary API, weather API, data contract, validation, and final integration.
- **Tracy:** Angular frontend, routing, forms, itinerary UI, local persistence, styling, responsive design, and accessibility.
- **Joint:** Contract review, integration testing, README review, demo recording, and submission.

Note: the README template uses the word “app” to mean the website or mobile app built for this project.

## Project Summary

RouteNest AI is an AI-assisted U.S. travel planner. Users provide a destination, dates, travel styles, budget level, pace, and transportation mode. The app generates a structured multi-day itinerary, displays weather information, builds Google Maps route links, provides external booking and guide links, and saves trips locally for later use.

> Project status: preparation and contract phase. Replace all TODO markers and planned-language statements with verified final information before submission.

## Project Basics

### 1. What framework(s) did you use?

Implemented backend and integration stack:

- Node.js 20+ and Express 4 backend
- Open-Meteo Geocoding and Forecast APIs
- OpenAI Chat Completions structured JSON output for itinerary generation
- Native Node test runner for validation, service, and HTTP integration tests
- Angular development proxy configuration for relative `/api` requests

Frontend target stack agreed in the team contract:

- Angular frontend
- Browser localStorage for draft and saved-trip persistence

TODO before submission: add the exact Angular version and final frontend package list after integration.

### 2. How can we run your app?

Integrated fallback command:

    npm install
    npm run install:all
    npm start

This starts the Express API on port 3000 and the Angular app on port 4200 from one terminal. The frontend development proxy forwards relative `/api` requests to Express.

TODO before submission: repeat these instructions in a newly extracted copy of the final ZIP and record the clean-run result.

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
- Google Maps URLs documentation: https://developers.google.com/maps/documentation/urls/get-started
- Reddit Data API Terms: https://redditinc.com/policies/data-api-terms
- Project API contract: docs/api-contract.md
- AI prompt log: ai-log.md

TODO before submission: add every source actually used and copy representative, real AI queries from ai-log.md.

### 5. What classmates or other individuals did you consult?

- Stella Jiang and Tracy Chen discussed project scope, the frontend/backend API contract, feature ownership, rubric coverage, testing, and submission responsibilities.

TODO before submission: add any other classmates, course staff, or individuals consulted. If there were none, explicitly write “None.”

## Requirements

### Overall

### 6. How many assignment points do you believe you completed?

    */10 total
    */1 Styling
    */1 Re-used Component
    */1 Multiple pages
    */2 Interactivity
    */3 Advanced feature
    */2 Use of design/accessibility principle (1 base + 1 bonus)
    */2 Overall compelling submission (1 base + 1 bonus)

TODO before submission: replace every asterisk with an evidence-based self-assessment.

### Part 1: Styling

### 7. Describe the styling applied to the app.

TODO after implementation: identify the final font, color system, and additional pervasive CSS properties such as spacing, card radius, shadows, borders, or timeline styling.

### Part 2: Basic Features

### 8. Describe the app’s re-usable components.

TODO after implementation: document components such as AppHeader, PlaceCard, TripDay, WeatherCard, ResourceLinks, and StateMessage, but list only components actually implemented and reused.

### 9. Describe the app’s pages.

Planned pages:

- Plan Trip
- Itinerary
- Saved Trips

TODO after implementation: describe the final purpose and navigation behavior of each page.

### 10. Describe the app’s interactive features.

Planned interactions include form validation, itinerary generation, Sample Trip loading, stop removal, budget recalculation, Google Maps route generation, trip saving, refresh recovery, saved-trip reopening, and deletion.

TODO after implementation: keep only verified working features.

### Part 3: Advanced Feature

### 11. What advanced feature did the app implement?

Implemented backend evidence:

- The weather endpoint performs two parameterized API requests in sequence. It first searches the Open-Meteo Geocoding API with the user's destination and a U.S. country filter. It then passes the returned latitude and longitude, requested dates, Fahrenheit unit, daily variables, and automatic timezone into the Forecast API. This was verified with a live Seattle request returning three forecast days.
- The AI endpoint requests strict structured JSON, enforces the selected 1–3 day length and pace limit, requires an attraction and restaurant every day, checks unique stop IDs, dates, times, durations, and non-negative cost estimates, and retries one malformed or invalid result.
- The implementation has 14 passing automated tests covering validation, AI retry behavior, common error envelopes, weather chaining, out-of-window forecasts, and Express routes.

Complex local trip persistence remains part of the frozen frontend contract and must be verified after Angular integration. The primary Advanced Feature evidence does not depend on an AI key or browser storage because the Open-Meteo chain is directly runnable without credentials.

### Part 4: Design & Accessibility

### 12. Describe the design or accessibility principles demonstrated.

Planned principles:

- Responsive Design for phone, tablet, and desktop use.
- Accessibility through a skip link, focus management, accessible error summaries, aria-live status announcements, and a complete keyboard workflow.

TODO after implementation: explain why these principles matter specifically for travelers and point to the final interface evidence.

## Final Submission Checklist

- [ ] Replace every TODO marker.
- [x] Add the exact Canvas group: A5 Group 7.
- [ ] Add Tracy’s UCI email.
- [ ] Verify the framework and package list.
- [ ] Verify installation and start commands from a clean extraction.
- [ ] Record actual development hours.
- [ ] List every external resource and URL actually used.
- [ ] Copy representative real prompts from ai-log.md.
- [ ] Complete the consultation answer.
- [ ] Complete the rubric self-assessment.
- [ ] Replace planned descriptions with implemented evidence.
- [ ] Add demo timestamps.
- [ ] Make readme.txt identical to README.md.
- [ ] Confirm demo.mp4 is included and playable.
- [ ] Confirm no API keys, .env files, node_modules, or .angular cache are in the ZIP.
