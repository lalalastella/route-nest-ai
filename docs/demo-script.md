# RouteNest AI Demo Script

Target length: 75–90 seconds. Record one continuous `demo.mp4` at 1080p or 720p. Use the Sample Trip for a stable recording; briefly explain that live AI uses the same contract and the Sample Trip is the credential-free fallback.

## Before recording

- Start from a clean browser profile or clear RouteNest local storage.
- Run `npm start` from the repository root.
- Open `http://localhost:4200/plan` at desktop width.
- Keep DevTools closed and browser zoom at 100%.
- Confirm Sample Trip and weather can load.
- Prepare a 390px responsive view or a narrow browser window for the final segment.

## Recording sequence

| Time | Action | What to say / prove |
|---|---|---|
| 0:00–0:08 | Show the RouteNest planner and brand. | “RouteNest AI creates comfortable U.S. trips around scenery, food, budget, pace, and transportation.” |
| 0:08–0:18 | Point out the seven preference controls and select one different option. | Proves meaningful user input and custom form styling. |
| 0:18–0:24 | Select **Load Sample Trip**. | “The sample follows the same structured contract and keeps the app usable without an API key.” |
| 0:24–0:38 | Show itinerary summary, weather, interactive destination map, hotel imagery, and repeated visual place cards. | Proves multiple reusable components, chained weather data, map coordinates, and sourced free-license imagery. |
| 0:38–0:49 | Show planning links, then remove one stop. | Proves booking/guide/Maps links and editing. Point out that cost and route update immediately. |
| 0:49–0:59 | Save the trip, refresh the page, then open **Saved Trips**. | Proves complex local persistence and multiple routed pages. |
| 0:59–1:08 | Reopen the saved trip and briefly show delete/reopen controls. | Proves saved-trip interactivity and stable `/itinerary/:id` routing. |
| 1:08–1:20 | Narrow the browser to about 390px and keyboard-tab through visible actions. | Proves responsive layout, visible focus, semantic controls, and accessibility beyond basic compliance. |
| 1:20–1:28 | Return to the itinerary header. | “The app also supports AI generation with validated JSON, retryable errors, and a stable sample fallback.” |

## Recording acceptance

- Text is readable at normal playback size.
- No API key, terminal secret, notification, or unrelated browser tab appears.
- No loading spinner is left unresolved.
- Refresh visibly preserves the saved trip.
- The stop removal visibly changes the cost and route link.
- The mobile layout has no horizontal scrolling.
- The final file is named `demo.mp4`, opens successfully, and stays below the Canvas upload limit.

## README timestamps after recording

Replace the final times with the actual video:

```text
0:00 Planner, brand, and seven preferences
0:18 Sample Trip generation
0:24 Itinerary, weather, map, lodging imagery, and reusable cards
0:38 External resources, stop removal, cost, and Maps update
0:49 Save, refresh persistence, and Saved Trips
1:08 Responsive layout and keyboard accessibility
```
