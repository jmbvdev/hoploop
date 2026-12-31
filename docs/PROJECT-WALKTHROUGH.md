# Walkthrough

## Worldwide itineraries

Choose a traveler, search for a country in either language, then optionally set a city. The traveler selects a default route style. Change the style or edit individual activities before creating the itinerary. Each stop can hold a place, a private note and a visit. Maps links include the destination and search term. The browser does not retrieve venue details. Use **My trips** to resume a saved plan or open the Budapest walking guide.

## Budapest and local accounts

1. Play sample. The four-stop order is stored with the app. No account, inference, GPS or reservation. Select a pin or an equivalent timeline entry. Open the group budget to inspect the full-price assumptions and meal reserve.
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

The root entry mounts React and registers the worker. App composes the active account and trip. Setup owns editable fields. Journey owns selection, budget and previews. Travel owns facts, money, scheduling and progression. The server validates every request independently. Plain fetch and a narrow sync hook suffice for one library. TanStack Query would add a second cache without resolving conflicting revisions.

### How the planner works

[plan.ts](../src/travel/plan.ts) builds a matrix of local equirectangular distances at 111,195 m per degree times a 1.45 walking detour assumption. Speed is 48/63/76 metres per minute and visit length varies by pace. It explores feasible visit prefixes without repetitions, with 3/4/5 stops per day, starting at the selected park landmark each day. The score rewards class and interest matches, penalizes long transfers, waiting and uneven loading, and discounts outdoor stops in rain mode. Filters enforce hard constraints, protected windows and ticket ceiling. Ordered manual edits replay a specific sequence. The estimate omits the return journey. No mathematical claim about optimal street routes. Enumeration is tractable for seven stops and two days. Larger cities will need clustering and bounded search.

Budapest civil minutes run from 06:00 to 22:00. ISO dates are calendar labels, UTC is used only for weekday and day-difference arithmetic. This avoids browser timezone shifts and both DST transition hours. A late lunch buffer is included for qualifying midday sequences. Budget is in integer euro cents or whole HUF. Full group EUR ticket charges round up per stop. Reserves cover the whole trip or each person as selected. Actual expenses are recorded as group amounts and do not rewrite quoted tickets.

[adventure.ts](../src/travel/adventure.ts) separates up to 50 route revisions from completed IDs, locks, notes and actuals. Each unique manual completion earns 25 XP. Badges unlock at 1, 3 and 5. Changes derive scores again from the same ledger. A duplicate awards nothing. A completion can block undo if its visit would disappear. Server saves use optimistic versions. Compatible offline completions merge by union. Other changes pause for explicit choice or forking. No background tracking.

### API contract

POST JSON to the local origin with the HttpOnly SameSite Strict cookie. Successful responses are JSON, errors are objects with an error message. Requests above 128 KiB fail. All data below uses fictional fixtures in tests.

| Path under /api | Body → result |
| --- | --- |
| session, logout, delete | null → current identity, opaque space, remaining credits, admin and sandbox state |
| register, login | username field named name and password → rotated session. Salted scrypt with random 16-byte salt. |
| extract | string → validated draft and token usage. Optional loopback process only. No raw text persisted by Hoploop. |
| generate | key UUID, confirmed [brief](../src/travel/brief.ts), optional invitation → chapters and session. Invalid plans consume no credit. |
| list, save | null → private trips, or space, trip and expected version → new version. Version mismatch returns 409. |
| request | name, email, company, type, linkedin, message and empty website → local pending record. Honeypot and rate limits. |
| claim, inbox | local bootstrap secret → admin session, or null → pending and reviewed entries. No secret bundled. |
| approve, reject, revoke | request UUID → optional 256-bit invitation secret. A fragment keeps it out of HTTP request URLs. Only its digest is stored. |
| simulate, premium | active, canceled, payment_failed or expired → test session. Null → gated feature. Local timestamped HMAC fixtures reject live mode, replayed IDs and invalid signatures. No Stripe endpoint. |

### Verification on Windows

Node 26.15.0. Local check runs Biome lint, strict TypeScript, node:test and Vite. Browser suite uses an isolated SQLite memory database, installed Chrome with sandbox enabled, and reduced motion. No remote CI. See [tests](../tests).

- PASS locally for lint, typecheck, 11 unit/integration and 7 Playwright cases, and production build. Widths 360/390/820/1366 px, keyboard sample entry, denied location fallback, account save, offline reload, reconnection, journal, ticket changes, invitation and simulated checkout. Browser errors, warnings and HTTP failures are asserted in the main journey suite. Production JS approximately 111 kB gzip.
- PASS for the checked structure. Empty source baseline to one browser entry, feature folders and separate server, scripts and tests. Static relative-import trace found no cycles or client imports from server. No local model endpoint or admin variable in the built JS. This is a targeted check, not an external audit.
- PARTIAL for accessibility and performance. No field data, Lighthouse, full keyboard or assistive technology audit, DevTools Issues inspection, physical mobile, Safari, physical microphone, positive GPS or speech-pack verification. Public indexing N/A for loopback.
- BLOCKED by local-only scope for provider usage measurements, hosted CI, RLS on PostgreSQL, live email, public sharing and real Stripe sandbox integration. Fixtures validate domain behavior only. Browser storage and SQLite are not encrypted. Never enter sensitive data. Local sessions expire in seven days. The browser cache may outlive that session. Delete data before leaving the device.

Interview prompt: describe why interpreting preferences and charging a generation belong to different boundaries. Then explain what happens when two devices complete different stops offline and one also moves a locked visit.
