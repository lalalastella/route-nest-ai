# A5

RouteNest AI, A5 Group 7. Team repository: https://github.com/lalalastella/route-nest-ai

## Authors

Names: Stella Jiang, Tracy Chen

Emails: yuxuj10@uci.edu, zexic7@uci.edu

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics

### 1. What framework(s) did you use?

The frontend is Angular 21.2 (standalone components, Router, reactive forms, HttpClient) with RxJS 7.8, and it saves trips in the browser's localStorage. The backend is Node.js 20+ with Express 4. It calls the OpenAI Chat Completions API for the itinerary, the Open-Meteo Geocoding and Forecast APIs for weather, and the Wikipedia PageImages API for photos. Tests use Vitest on the frontend and Node's built-in test runner on the backend.

### 2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

You need Node.js 20 or newer. Start in the `route-nest-ai` folder and run:

    npm ci
    npm ci --prefix client
    npm ci --prefix server
    npm start

Then open http://localhost:4200. `npm start` runs the Express API on port 3000 and the Angular app on port 4200 in one terminal, and Angular forwards `/api` requests to Express.

You don't need an API key. Weather, photos, maps, and the Sample Trip all work without one. To try live AI planning, copy `server/.env.example` to `server/.env` and put an OpenAI key in `OPENAI_API_KEY`. Without a key, Plan my trip shows a message and offers the Sample Trip instead.

To run the tests, use `npm test` from the same folder. All 69 pass (18 backend, 51 frontend).

### 3. How long, in hours, did it take you to complete this assignment?

We spent about 3 hours discussing which topic we want to foucs on and the detailed function of the topic. Then, Stella spent about 8 hours to write her work; Tracy spent about 9 hours to write her work. Then we spent about 6 hours together to adjust the UI, do the testing, improve the function and write the README. 35 hours in total.

### 4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

- A5 starter repository: https://github.com/travislindenreid/a5
- Open-Meteo documentation: https://open-meteo.com/en/docs
- Open-Meteo Geocoding API: https://open-meteo.com/en/docs/geocoding-api
- MediaWiki PageImages API: https://www.mediawiki.org/wiki/API:Pageimages
- OpenStreetMap embedding: https://wiki.openstreetmap.org/wiki/Export_tab
- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
- Google Maps URLs: https://developers.google.com/maps/documentation/urls/get-started
- Reddit Data API Terms: https://redditinc.com/policies/data-api-terms
- iCalendar format (RFC 5545): https://datatracker.ietf.org/doc/html/rfc5545
Frameworks and libraries (from package.json)
- Angular docs: https://angular.dev
- RxJS: https://rxjs.dev
- Express: https://expressjs.com
- Node.js test runner: https://nodejs.org/api/test.html
- Vitest: https://vitest.dev
- cors: https://www.npmjs.com/package/cors
- dotenv: https://www.npmjs.com/package/dotenv
- concurrently: https://www.npmjs.com/package/concurrently
Fonts
- Newsreader: https://fonts.google.com/specimen/Newsreader
- Manrope: https://fonts.google.com/specimen/Manrope
- Fontsource: https://fontsource.org
Images and maps (licensing and credit)
- Wikimedia Commons reuse rules: https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia
- OpenStreetMap copyright and attribution: https://www.openstreetmap.org/copyright
Booking sites
https://www.google.com/travel/flights
https://www.google.com/travel/hotels
https://www.booking.com
https://www.airbnb.com

For AI use, Stella used OpenAI Codex and Tracy used Claude. Example queries:
- Stella: "I want to make a photo of the logo for our APP, which is about planning short traveling. Could you give some ideas?"
- Stella: "What's the use of Open-Meteo chaining? What's its advantages and disadvantages? Should we add it?"
- Tracy : "Help me brainstorm that how could the features be better? For example, could flights and hotels connect to the itinerary?"
- Tracy: "Give me a few examples the color to improve the appearance. "
- Tracy: "I found a bug (copy paste the bug). Could you please tell me why this is wrong and how to fix it?"


### 5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

We only worked with each other. Stella built the backend (the AI, weather, and photo endpoints, validation, and the shared data format) and the first version of the frontend, including the logo and colors. Tracy built the rest of the Angular frontend: the pages, saved trips, styling, responsive layout, accessibility, the booking and budget features, and the demo video. We talked through the project scope, the API between the two halves, the rubric, testing, and submission. We didn't consult anyone else.

## Requirements

### Overall

### 6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

12/10

* 1/1 Styling
* 1/1 Re-used Component
* 1/1 Multiple pages
* 2/2 Interactivity
* 3/3 Advanced feature
* 2/2 Use of design/ accessibility principle (1 base + 1 bonus)
* 2/2 Overall compelling submission (1 base + 1 bonus)

Demo timestamps for `demo.mp4` (about 2 minutes 15 seconds, captions on screen, no audio). The video uses the Sample Trip, so it doesn't show a live AI request.

    0:00 Planner and form validation (an empty submit lists what's missing)
    0:07 Filling in the seven preferences: typing the city and date, picking from the dropdowns
    0:24 Sample Trip and the itinerary header
    0:30 Live weather from the Open-Meteo geocoding and forecast chain, and the map
    0:35 Hotel photos, Check prices, and Stay here
    0:42 Removing a stop, Undo, moving stops, and the rain note
    1:04 Budget panel
    1:11 Booking links with the trip dates filled in
    1:15 Save, then refresh: the trip, hotel pick, and budget are still there
    1:30 Saved Trips, delete confirmation, and reopening a trip
    1:42 Responsive layout at 768px and 390px
    2:01 Keyboard: skip link and focus rings

## Part 1: Styling

### 7. In a couple of sentences, describe what styling you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

We built our own look loosely based on Apple's design guidelines instead of using Angular Material or default browser styles. Body text and controls use the system font, and Newsreader, a serif, is used for destination names and day headings. The palette is a light gray background (`#F5F5F7`), near-black text (`#1D1D1F`), one teal (`#0A7A73`) for buttons and selected states, and one orange (`#FF9F4A`, darkened to `#B4530B` on light backgrounds) for small labels and focus rings. Shared CSS variables set rounded cards (about 22px corners), thin borders, soft shadows, and a dotted timeline between stops. The custom SVG logo, three route lines forming a nest with an orange destination dot, doubles as the favicon, and the itinerary header pairs a dark teal panel with a photo of the trip's first sight.

## Part 2: Basic features

### 8. re-usable components.

We wrote nine standalone components. `PlaceCard` shows one attraction or restaurant with buttons to remove or move it, and `TripDay` uses one `PlaceCard` per stop while totaling the day's cost, so the Sample Trip renders `PlaceCard` nine times. `PlaceVisual` loads a free-license photo with its source link (or a logo-style placeholder) and is reused on stop cards, hotel cards, the itinerary header, saved-trip cards, and the planner's sample card. The others are `AppHeader`, `WeatherCard`, `MapPreview`, `ResourceLinks`, `TripBudgetPanel`, and `StateMessage`, which gives empty and error states the same look on every page.

### 9. pages.

There are three routed pages. Plan Trip (`/plan`) collects the seven preferences and either asks the AI for a plan or loads the Sample Trip. Itinerary (`/itinerary/:id`) shows the weather, map, hotels, and each day's stops, and lets you edit and save the trip. Saved Trips (`/saved`) lists every trip saved in the browser so you can reopen or delete it, and a missing trip gets a clear message instead of a blank page.

### 10. interactive feature(s).

On the planner, an incomplete form lists what's missing and moves focus to that list, and a failed AI request shows the error with a Retry button when it makes sense. On the itinerary you can remove a stop and Undo it, move stops earlier, later, or to another day, and pick a hotel with Stay here so each day's Google Maps route starts and ends there. Costs and map links update right away: removing the Sample Trip's lunch drops the estimate from $163 to $128. A budget panel adds your flight and hotel prices to the activity costs for the number of travelers, booking links open with the trip dates filled in, and Add to calendar downloads an .ics file. Saved trips stay after a refresh, and deleting one asks you to confirm first.

## Part 3: Advanced feature

### 11. What advanced feature did your app implement? In about a paragraph, describe the feature, making sure to justify how it meaningfully impacts the user experience.

Our advanced feature is chained API requests for weather. When a trip loads, the backend sends the destination to the Open-Meteo Geocoding API (limited to the U.S.), takes the latitude and longitude it returns, and passes them with the trip dates, Fahrenheit units, and an automatic time zone to the Forecast API. The same coordinates center the map, so there's no second lookup. This matters because travelers plan around the weather: the forecast sits next to the plan, and on any day with a 50% or higher chance of rain or snow, the app adds a note and flags stops that look like they're outdoors, so people can swap in an indoor stop before they go. It works without an API key, which means anyone grading or using the app sees live data right away. Behind it, the AI endpoint asks for strict JSON and checks every plan before showing it (day count, pace limit, a meal each day, valid times, no negative costs), retrying once if the AI returns something broken. Trips are also saved, edited, and restored from localStorage.

## Part 4: Design & accessibility

### 12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both WHY that principle mattered to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

We focused on responsive design, because people usually plan a trip on a laptop and then check it on a phone while walking between stops. On a desktop the planner has two columns and the weather sits beside the map; on a phone everything stacks into one column, the header photo moves to the top, the stop cards put their photos above the text, and we hide the less important preferences line to save space. We checked all three pages at desktop width, 768px, and 390px, and none of them scroll sideways. We also treated accessibility as part of the same goal, since a trip planner should work for everyone. Every control has a label, a skip link jumps past the header, new pages move focus to their heading, form errors link to each field, and changes like saving or removing a stop are announced to screen readers. When you remove something, focus moves to the next item so keyboard users don't lose their place. We also raised small text to at least 12px and darkened the orange so it meets WCAG contrast on light backgrounds.
