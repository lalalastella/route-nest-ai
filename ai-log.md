# RouteNest AI — AI Usage Log

The A5 README requires example queries given to AI tools. Record real usage here as development happens. Do not reconstruct or invent prompts at the end.

| Date/Time | Team member | Tool/model | Exact or representative prompt | How the response was used |
|---|---|---|---|---|
| 2026-12-06 | Stella | Codex | Review the IN4MATX 133 A5 requirements and create a rubric-aligned project plan for RouteNest AI. | Used to scope the project, prepare the contract, and define acceptance criteria. |
| 2026-12-06 | Stella | Codex | Implement Stella's independent Express backend from the frozen RouteNest API contract, including request and generated-output validation, Open-Meteo chaining, AI timeout/retry behavior, and automated tests. | Used to create and test the backend implementation on `stella/backend-data`. |
| 2026-12-06 | Stella | Codex | Create an isolated Angular fallback frontend for RouteNest AI with a road-journal visual identity, three pages, accessible form errors and focus management, local trip persistence, editable itinerary cards, weather, maps, and external planning links. | Used as deadline protection while the teammate frontend branch remained empty; kept on a separate branch to avoid conflicts. |
| 2026-12-06 | Stella | Codex | Reference Apple Human Interface Guidelines and Stella's preference for calm, comfortable, scenic, food-aware planning; design the RouteNest logo and theme before applying a broader UI refresh. | Used to create the Nested Route SVG mark, brand tokens, usage rules, and a Stella-informed default experience. |
| 2026-12-06 | Stella | Codex | Add map and scenic/hotel visual information throughout RouteNest without making the 12-hour project unstable or dependent on another paid key. | Used to add a coordinate-driven OpenStreetMap preview, a free-license Wikipedia/Wikimedia image endpoint, reusable visual cards, graceful brand fallbacks, attribution, responsive styling, and regression tests. |

## Rules

- Add an entry whenever AI materially contributes to code, design, debugging, documentation, or testing.
- Do not include passwords, API keys, private tokens, or sensitive personal data.
- Before submission, copy representative prompts into README.md.
