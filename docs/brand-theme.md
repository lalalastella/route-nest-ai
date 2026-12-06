# RouteNest AI — Logo and Theme Direction

## Brand idea

**Quietly capable travel planning.** RouteNest organizes the noisy parts of travel into a route that feels personal, calm, and easy to change. The experience should feel polished and familiar without pretending to be an Apple product.

Audience: U.S. travelers who value comfort, visual clarity, and realistic pacing over packing the maximum number of stops into a day.

## Logo: Nested Route

The mark combines three ideas in one continuous visual:

- Three curved route bands form a **nest**, making the RouteNest name memorable without spelling it inside the icon.
- The small white point is the **starting point**.
- The warm orange point is the **chosen destination**, the single intentional accent in the mark.

The arcs become progressively quieter toward the center, suggesting that a complex trip is being organized into a comfortable route. The mark avoids a generic map-pin silhouette and remains legible at favicon size.

Assets:

- `client/public/brand/routenest-mark.svg` — default color mark.
- `client/public/brand/routenest-mark-mono.svg` — one-color/high-contrast use.

Usage rules:

- Keep clear space equal to one destination dot around the mark.
- Do not rotate, add words inside, recolor individual arcs, or use it as a repeated background decoration.
- Use the mark once in navigation; content should remain more prominent than branding.
- Minimum digital size: 28 × 28 CSS pixels.

## Theme tokens

| Role | Token | Hex / value | Purpose |
|---|---|---:|---|
| Canvas | Cloud | `#F5F5F7` | Calm Apple-inspired neutral background |
| Elevated surface | Porcelain | `#FFFFFF` / translucent white | Forms, itinerary groups, modals |
| Primary text | Graphite | `#1D1D1F` | High-legibility titles and body copy |
| Secondary text | Slate | `#667076` | Supporting information |
| Brand/action | Route Teal | `#0A7A73` | Primary actions, selected state, route structure |
| Deep brand | Harbor | `#0C4F51` | Hero surfaces and logo depth |
| Destination only | Waypoint | `#FF9F4A` | Destination dot, focus, rare status emphasis |
| Divider | Mist Line | `rgba(60, 60, 67, .14)` | Quiet structural separation |

Color discipline follows Apple HIG guidance: brand color is applied sparingly so it communicates action and state instead of becoming decoration. Waypoint orange is never used for ordinary body text.

## Stella-informed signature

The product remains usable by any traveler, but its defaults and tone reflect Stella's planning style:

- **Comfort before quantity:** Light pace is the default and the interface explains that pace controls daily activity count.
- **Scenic but not performative:** Scenic photos are selected by default, while the visual language stays calm rather than becoming an image-heavy social feed.
- **Food with a plan:** Local food is a first-class preference and every generated day must include a restaurant.
- **Visible tradeoffs:** Budget, walking estimate, activity cost, and transportation remain visible instead of being hidden behind AI output.
- **Plain language:** Labels describe what people control; errors state what happened and what to do next.

The personal visual signature is **quiet teal plus one warm waypoint**: composed and structured overall, with one intentional point of energy. This carries Stella's preference into the product without putting a personal name into a general-purpose interface.

## Typography

- **Interface and body:** `-apple-system`, `BlinkMacSystemFont`, Manrope, system sans-serif. Use Regular, Medium, Semibold, and Bold only.
- **Destination/display moments:** Newsreader Semibold, reserved for the plan thesis, destination names, and day headings.
- **Data:** system sans-serif with tabular numerals for time, distance, cost, and weather.

The two-role system keeps the interface familiar and highly legible while preserving a travel-editorial personality. It avoids mixing additional typefaces.

## Shape and material

- Main surfaces: 18–24px continuous-feeling radii.
- Controls: 10–12px radii with at least 44px tap height.
- Shadows: low-opacity, wide, and used only to establish elevation.
- Translucency: reserved for the persistent header; content cards remain mostly opaque for readability.
- Borders: one-pixel neutral dividers instead of heavy outlines.

This references Apple’s hierarchy and material restraint without copying system components or using Apple trademarks.

## Map and travel imagery

- Treat each remote image as a quiet “route window,” using one consistent crop, rounded frame, and compact source label instead of a gallery treatment.
- Use verified free-license Wikipedia/Wikimedia thumbnails for recognizable stops and lodging; always preserve the source link.
- When no relevant photo is available, use the Nested Route arcs and Waypoint marker as an intentional fallback rather than a broken-image icon.
- Frame the destination map with the same teal, rounded geometry, coordinate typography, and restrained elevation as the rest of RouteNest.
- Visual media supports recognition and orientation; it never replaces the place name, reason, cost, time, or accessible text.

## Layout behavior

```text
Desktop                              Phone
┌ mark  Plan  Saved ┐               ┌ mark   Plan Saved ┐
│                   │               │                  │
│ thesis   planner  │               │ thesis           │
│          surface  │               │                  │
│                   │               │ planner surface  │
└───────────────────┘               └──────────────────┘
```

- Use a generous readable content width rather than edge-to-edge cards.
- Primary information stays at the top when text grows.
- Two-column structures stack before text or controls become crowded.
- Navigation stays familiar; no novelty gestures or hidden primary actions.

## Motion

- One coordinated page entrance at most; no scattered animation.
- Hover/focus transitions: 160–220ms.
- No parallax or looping decoration.
- Respect `prefers-reduced-motion` and keep every action understandable without motion.

## Voice

Plain, specific, and reassuring:

- “Build my itinerary,” not “Generate magic.”
- “Weather could not load. Your itinerary is unaffected,” not a generic error.
- “Light pace — up to 3 stops,” not an unexplained lifestyle label.

## Apple HIG references

- Branding: https://developer.apple.com/design/human-interface-guidelines/branding
- App icons: https://developer.apple.com/design/human-interface-guidelines/app-icons
- Typography: https://developer.apple.com/design/human-interface-guidelines/typography
- Layout: https://developer.apple.com/design/human-interface-guidelines/layout
- Color: https://developer.apple.com/design/human-interface-guidelines/color
