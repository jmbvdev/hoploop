# Hoploop

[Open the live demo](https://hoploop.netlify.app/) · [Run locally](#run-locally) · [Explore the code](#architecture)

How much of Kyoto can you see in six hours? Pick a travel style, set a budget and follow the stops on an illustrated map. Mark the places you visit and turn your notes into a PDF journal. You can switch between English and Spanish at any point in the trip.

## Contents

- [Try a trip](#try-a-trip)
- [Architecture](#architecture)
- [How a trip works](#how-a-trip-works)
- [Design system](#design-system)
- [Tools](#tools)
- [Run locally](#run-locally)
- [Checks and builds](#checks-and-builds)
- [Data and privacy](#data-and-privacy)
- [Optional local features](#optional-local-features)

## Try a trip

1. Choose **Explorer**, select **Kyoto** and allow six hours. On the budget screen, switch between **Free visits only** and **No limit**. Watch what happens to the museum visit.
2. Create the itinerary and select a stop. **Adventure** shows the route over an illustration. **Streets** shows the same stops on [OpenStreetMap](https://www.openstreetmap.org/copyright). Lines indicate visit order. Open the walking route for directions.
3. Mark a visit, add a note and open **Travel journal**. Give the stop a rating and download the PDF. Reopen the trip from **My trips** to pick up where you left off.

Budapest follows the same steps as any other city. Previously saved City Park walks are still available in **My trips**.

## Architecture

Hoploop has two builds. The **public demo** runs in the browser and saves trips on that device. The **local app** adds accounts, private trip sync and a Node.js API backed by SQLite. Both builds use the same React screens and scheduling rules.

```mermaid
flowchart TD
  App[App and Workspace] --> Screens[React features]
  Screens --> Shared[Shared UI, language and browser adapters]
  Screens --> Rules[Trip models and scheduling rules]
  Shared --> Rules
  Shared --> Storage[Browser storage]
  Shared -. Local app only .-> API[Node.js API]
  API --> Rules
  API --> DB[(SQLite)]
```

[App](src/app/components/App/App.tsx) restores the language and session. [Workspace](src/app/components/Workspace/Workspace.tsx) uses [useNavigation](src/app/hooks/useNavigation.ts) to keep track of the current screen and trip ID. It looks up the current trip in the library, so the itinerary and journal always read from the same saved record.

| Directory | Responsibility |
| --- | --- |
| [`src/app`](src/app) | Compose screens, load larger views on demand and render the shared header and footer. |
| [`src/features`](src/features) | Keep each screen’s components, hooks and styles together. The seven areas are home, planner, itinerary, library, journal, park walk and account. |
| [`src/domain`](src/domain) | Define trip schemas, build routes, calculate distances and reconcile edits. These modules run independently of React. |
| [`src/shared`](src/shared) | Provide reusable controls, city artwork, translations, storage and the HTTP client. |
| [`src/styles`](src/styles) | Define design tokens, document defaults, shared controls and interaction states. |
| [`server`](server) | Validate requests, manage sessions and store versioned trips. The optional model client lives here. |
| [`scripts`](scripts) and [`tests`](tests) | Prepare offline assets, inspect the demo build and exercise the app from individual rules through browser journeys. |

Features communicate through callbacks in `Workspace`. For example, the itinerary asks to open the journal by ID. It has no dependency on the journal component or PDF library. [Architecture tests](tests/architecture.test.ts) check import direction, cycles, component and hook locations, and stylesheet references.

To trace a change, start with the feature that owns the interaction. In [home](src/features/home), [Chooser](src/features/home/components/Chooser/Chooser.tsx) renders the traveler list. Each [TravelerCard](src/features/home/components/TravelerCard) pairs its markup with its CSS. [useTravelerKeyboard](src/features/home/hooks/useTravelerKeyboard.ts) moves focus and selection with the arrow keys, following the number of columns on screen. Home and End jump to the first and last travelers while a card has focus. Press Enter to confirm the focused traveler and open the destination picker. On first load, Enter confirms the default traveler.

The [screen imports](src/app/screens.ts) keep the planner, journal and city itinerary out of the initial render. [LoadingTrail](src/shared/ui/LoadingTrail) appears while a screen loads and stays still when reduced motion is enabled. Components that only use shared controls inherit their styles. Screens with several layouts load shared rules before component-specific rules.

## How a trip works

### Plan a city visit

[Destination](src/features/planner/components/Destination/Destination.tsx) uses [useDestinationSearch](src/features/planner/hooks/useDestinationSearch.ts) to combine the illustrated guides with a searchable catalog. [TripQuestions](src/features/planner/components/TripQuestions/TripQuestions.tsx) keeps activity choices by destination and budgets by currency. You can change cities and return without losing those choices.

[planStops](src/domain/city/itinerary.ts) scores the activities that fit the time left in each day. It weighs interests and walking distance, and reserves stops for later days. The result is a suggested order. Street directions come from a separate map link.

In the local app, choosing Budapest also gives you access to City Park walks. The [City Park planner](src/domain/park-walk/plan.ts) uses a different approach. With seven stops and a two-day limit, it can compare possible orders against opening hours, timed visits and ticket costs. [The walkthrough](docs/PROJECT-WALKTHROUGH.md#how-the-planner-works) explains the estimates and trade-offs.

### Save and resume

[useTripProgress](src/features/itinerary/hooks/useTripProgress.ts) keeps the selected stop separate from the next unvisited stop. Looking back at yesterday’s notes leaves today’s progress intact.

[useLibrary](src/features/library/hooks/useLibrary.ts) saves changes to the browser. For signed-in local users it also sends the expected trip version to the server. If two copies of a city trip differ only in which stops were visited, [reconciliation](src/domain/library.ts) combines those visits. Conflicting notes pause sync so the traveler can keep both copies or choose the server version.

### Export a journal

[Journal](src/features/journal/components/Journal/Journal.tsx) loads the [PDF renderer](src/features/journal/utils/journalPdf.ts) when you request an export. The browser builds the file on the device. It includes private notes, so read it before sharing.

## Design system

[Tokens](src/styles/tokens.css) define the palette, type scale, spacing, radii, shadows and touch targets. Controls use names tied to their purpose. For example, `--surface-selected` supplies the background for a selected option, while `--action-primary` fills the main action.

[The app stylesheet](src/app/site.css) sets the order for global rules. Screens such as [the planner](src/features/planner/components/Destination/Destination.css) and [the itinerary](src/features/itinerary/components/Schedule/Schedule.css) own their responsive layouts. [Shared controls](src/shared/ui) handle details such as picker navigation and dialog dismissal.

## Tools

| Tool | Use in Hoploop |
| --- | --- |
| React 19 and strict TypeScript | Screen composition, typed trip models and local interaction state |
| Vite | Separate local and demo builds, with code splitting for larger screens and PDF export |
| Zod | Validate trip data, user input and API payloads at runtime |
| Node.js and SQLite | Serve the local app and apply account and trip changes in transactions |
| pdf-lib | Create the illustrated journal in the browser |
| Biome, Node’s test runner and Playwright | Check source code, domain rules, API behavior and browser flows |

## Run locally

Use Node.js 26.15 and npm. Skip the first command if dependencies are already installed. With a populated npm cache, you can add `--offline` to `npm ci`.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173). The server listens on loopback. Keep the same origin for cookies and offline data. Rebuild and restart after changes.

## Checks and builds

| Command | What it covers |
| --- | --- |
| `npm run check` | Lint, TypeScript, unit and integration tests, local production build |
| `npm run verify` | Everything in `check` plus local Playwright flows in installed Chrome |
| `npm run build:demo` | Static build and checks for unexpected files and server references |
| `npm run test:demo` | Playwright against the static build, including keyboard, touch, translation and offline flows |

Run the demo build before its browser tests. [Netlify](netlify.toml) publishes only `netlify-demo/`. The local app uses `dist/`.

## Data and privacy

- [Six illustrated guides](src/domain/city/cities.ts) cover Barcelona, Budapest, Kyoto, Lisbon, Madrid and Paris. The [extended catalog](public/destinations.json) draws on 500 guides from [English Wikivoyage contributors](https://en.wikivoyage.org/wiki/) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Outside the catalog, you can choose activities and look up places manually.
- Times, distances and prices are estimates. Check access, opening times and ticket availability before you go. See [Budapest sources and assumptions](docs/BUILD.md#scope-and-evidence).
- The [service worker](public/sw.js) caches application assets for offline visits. It skips API responses and external map tiles. Opening directions shares the route with Google Maps.
- Clear public demo data under **Settings and privacy → Clear saved trips**. Local accounts use SQLite in `.local/`. Browser storage and the database are unencrypted. Use sample data on a private device.

## Optional local features

The server reads environment variables at startup. See [.env.example](.env.example). It does not load dotenv files automatically.

- **Request parsing** — Keyword matching works by default. To try the optional model, run llama.cpp with Qwen3 4B Instruct 2507 Q4_K_M at `127.0.0.1:18776` with a 4096-token context and one slot. Set `LOCAL_AI=1` for the Node process. The separate `npm run proof` script sends a synthetic request directly to the model regardless of that flag.
- **Demo access** — Set a random `ADMIN_SECRET` of at least 32 characters. Sign in, enter it under Administrator, then clear the variable and restart the server. Keep the secret out of Git.
- **Invitations and membership** — Invitations stay local. Membership changes use signed test events. The app sends no email and processes no payments.

[API contract](docs/PROJECT-WALKTHROUGH.md#api-contract) · [Local model notes](docs/BUILD.md#quotas-and-measurements) · [Back to top](#hoploop)
