# Hoploop walkthrough

[README](../README.md) · [City trips](#worldwide-itineraries) · [Budapest](#budapest-and-local-accounts) · [Architecture](#boundaries) · [Scheduling](#how-the-planner-works) · [API](#api-contract) · [Tests](#verification)

## Worldwide itineraries

Choose a traveler and search for a city or another destination. Jump between interests, time and budget. The planner keeps amounts by currency and custom activities by destination. Select a stop on the illustrated path or load street tiles to see the same stops on a real map. Directions open separately. Add a private note, mark a visit and rate it in the journal. Download a PDF or use **My trips** to resume planning.

## Budapest and local accounts

1. In the local app, choose a traveler, search for Budapest and select **Plan a walk in Budapest**. Include Heroes’ Square. Select a pin or an equivalent timeline entry. Open the group budget to inspect the full-price assumptions and meal reserve.
2. Mark Heroes’ Square visited. Inspect its unlocked fact, add a note and open the journal. Optional speech uses local voices. The location check compares a single browser reading and leaves the decision to the traveler.
3. Preview rain. Compare stops, walk times and ticket totals. Apply, verify 25 XP, undo, then try Spend less to drop the optional paid visit. Locking a visit protects its date and time. A required visit can block a replacement.
4. Sign in before creating a private trip. Try the guide or type “Budapest 2027-01-15 to 2027-01-16, 2 people, €40 architecture”. Confirm trip windows, walking preference, reserves and party. Unknown or unsupported constraints require review. Close and reopen the saved adventure offline after a successful online visit.
5. Separately, submit a fictional recruiter request, sign in, open Administrator, enter the locally configured secret and review. An approved link is shown once. Open it on this machine. A private window has its own visitor session. Monthly pass simulates success and failure for the signed-in test account.

## Boundaries

```mermaid
flowchart LR
  Browser[React workspace] --> Setup[Character and brief]
  Browser --> Route[Journal, timeline and map]
  Setup --> Domain[Travel rules and catalog]
  Route --> Domain
  Browser --> Cache[Versioned browser storage]
  Browser --> API[Same-origin POST API]
  API --> Domain
  API --> Store[SQLite transactions]
  API -. opt in .-> Local[Qwen on loopback]
  API --> Fixture[Signed billing fixtures]
```

[App](../src/app/components/App/App.tsx) scopes saved trips to the active account. [Workspace](../src/app/components/Workspace/Workspace.tsx) selects the current screen through [useNavigation](../src/app/hooks/useNavigation.ts). [TripLibrary](../src/features/library/components/TripLibrary/TripLibrary.tsx) displays both city itineraries and Budapest walks. Each row opens the trip or its journal by ID.

The city planner keeps the selected stop in React state. [useTripProgress](../src/features/itinerary/hooks/useTripProgress.ts) derives the next unvisited stop from the itinerary, so reading an earlier note leaves progress unchanged. [useLibrary](../src/features/library/hooks/useLibrary.ts) handles persistence and sync. The server validates incoming trips before saving them.

### How the planner works

[plan.ts](../src/domain/park-walk/plan.ts) builds a matrix of local equirectangular distances at 111,195 m per degree times a 1.45 walking detour assumption. Speed is 48/63/76 metres per minute and visit length varies by pace. It explores feasible visit prefixes without repetitions, with 3/4/5 stops per day, starting at the selected park landmark each day. The score rewards class and interest matches, penalizes long transfers, waiting and uneven loading, and discounts outdoor stops in rain mode. Filters enforce hard constraints, protected windows and ticket ceiling. Ordered manual edits replay a specific sequence. The estimate omits the return journey. No mathematical claim about optimal street routes. Enumeration is tractable for seven stops and two days. Larger cities will need clustering and bounded search.

Budapest civil minutes run from 06:00 to 22:00. ISO dates are calendar labels, UTC is used only for weekday and day-difference arithmetic. This avoids browser timezone shifts and both DST transition hours. A late lunch buffer is included for qualifying midday sequences. Budget is in integer euro cents or whole HUF. Full group EUR ticket charges round up per stop. Reserves cover the whole trip or each person as selected. Actual expenses are recorded as group amounts and do not rewrite quoted tickets.

[adventure.ts](../src/domain/park-walk/adventure.ts) separates up to 50 route revisions from completed IDs, locks, notes and actuals. Each unique manual completion earns 25 XP. Badges unlock at 1, 3 and 5. Changes derive scores again from the same ledger. A duplicate awards nothing. A completion can block undo if its visit would disappear. Server saves use optimistic versions. Compatible offline completions merge by union. Other changes pause for explicit choice or forking. No background tracking.

### API contract

POST JSON to the local origin with the HttpOnly SameSite Strict cookie. Successful responses are JSON, errors are objects with an error message. Requests above 128 KiB fail. All data below uses fictional fixtures in tests.

| Path under /api | Body → result |
| --- | --- |
| session, logout, delete | null → current identity, opaque space, remaining credits, admin and sandbox state |
| register, login | username field named name and password → rotated session. Salted scrypt with random 16-byte salt. |
| extract | string → validated draft and token usage. Optional loopback process only. No raw text persisted by Hoploop. |
| generate | key UUID, confirmed [brief](../src/domain/park-walk/brief.ts), optional invitation → chapters and session. Invalid plans consume no credit. |
| list, save | null → private trips, or space, trip and expected version → new version. Version mismatch returns 409. |
| request | name, email, company, type, linkedin, message and empty website → local pending record. Honeypot and rate limits. |
| claim, inbox | local bootstrap secret → admin session, or null → pending and reviewed entries. No secret bundled. |
| approve, reject, revoke | request UUID → optional 256-bit invitation secret. A fragment keeps it out of HTTP request URLs. Only its digest is stored. |
| simulate, premium | active, canceled, payment_failed or expired → test session. Null → gated feature. Local timestamped HMAC fixtures reject live mode, replayed IDs and invalid signatures. No Stripe endpoint. |

### Verification

Run `npm run verify` for the local app. Playwright uses Chrome with sandboxing, reduced motion and an isolated in-memory SQLite database. [The account flows](../tests/flows.spec.ts) cover request review and credit use. [The journey tests](../tests/adventure.spec.ts) cover the Budapest walk and offline recovery.

For the public build, run `npm run build:demo` followed by `npm run test:demo`. [The browser tests](../tests/public-demo.e2e.ts) exercise keyboard navigation, narrow layouts, translation, maps, journal exports and offline visits. Viewport and touch emulation cover a subset of real device behavior.

Use fictional data. Browser storage and SQLite are unencrypted. Local sessions expire after seven days, and cached data can remain on the device after sign-out.
