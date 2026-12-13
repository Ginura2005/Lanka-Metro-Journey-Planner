# Lanka Metro Journey Planner

A journey planner for Colombo that tries the Lanka Metro bus corridors first, and falls back to driving with a fuel cost estimate when the metro doesn't make sense.

Everything runs in the browser. There is no backend: the routes, stops and fuel prices are seed data in the repo, and the routing is plain TypeScript.

## What's interesting

- **Routing written from scratch.** `src/lib/routingEngine.ts` finds candidate stops near the origin and destination (widening the search radius if nothing is close), tries direct single-route trips, then tries trips with one transfer at a shared interchange stop. The circular route (CM06) is checked in both directions and the shorter one wins.
- **Driving fallback on a small road graph.** `src/lib/roadRouter.ts` has a hand-built graph of Colombo's main roads and runs Dijkstra over it. Fuel cost uses the car type you pick (petrol car, diesel SUV, motorcycle, three-wheeler) and the current fuel prices in the seed data.
- **Lines follow the roads.** Metro legs are drawn using road-following waypoints for each corridor (`src/data/corridorGeometries.ts`), cut to the part between your boarding and alighting stops.
- **The data says how sure it is.** Every route and stop has a source, a source date and a confidence level, and stops can be flagged `NEEDS_VERIFICATION`. Stop names are stored in English, Sinhala and Tamil. Users can report wrong data from the planner, and the admin view has a queue for resolving data conflicts.

## Features

- Plan a trip from a search box, a list of popular places or your current location
- Leave now, depart at or arrive by
- Metro-first journeys with walking legs, transfers, fare estimate and CO2 saved compared to driving
- Driving option with distance, time and fuel cost
- Step-by-step directions on a timeline, with optional voice readout (Web Speech API)
- Share or copy a journey
- Leaflet map with street, light, dark and satellite base maps, full-screen mode and a network overlay
- Route explorer for the 7 seeded corridors
- Nearby stops based on your location
- Simulated live bus positions
- Service alerts
- Saved places
- Admin view: data conflicts, stop verification, fuel price editing and an audit log
- Mobile layout with a bottom nav and drawers

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS 4, Motion, lucide-react
- Leaflet
- Firebase Hosting

## Running locally

```bash
npm install
npm run dev
```

It runs on port 3000. No environment variables are needed for the current code. `.env.example` lists `GEMINI_API_KEY` and `APP_URL`, which come from the Google AI Studio template the project started from. Nothing in `src/` uses them yet.

Other scripts:

```bash
npm run build
npm run lint      # tsc --noEmit
```

## Project structure

```
src/lib/routingEngine.ts      Stop search, direct and transfer journeys, fares, CO2, fuel cost
src/lib/roadRouter.ts         Colombo main road graph and Dijkstra
src/lib/realtimeService.ts    Simulated live vehicles
src/data/seedTransitData.ts   Routes, stops, route-stop order, fuel prices, vehicles, alerts
src/data/corridorGeometries.ts  Road-following waypoints per corridor
src/components/               Planner, map, routes, stops, live, alerts, favorites, admin
src/types/transit.ts          Data model
```

## Status

Prototype. Please don't rely on it for real trips yet.

- Routes, stops and timings were typed in by hand from public route info. Check them against official sources.
- Fares come from a simple distance formula, not an official fare table.
- Live bus positions are simulated. There is no real GTFS-RT feed.
- Reports, saved places and admin edits only live in the browser session. Nothing is stored on a server.
