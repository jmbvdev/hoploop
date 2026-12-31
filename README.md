# Hoploop

Choose one of four illustrated travelers and search for a destination. Move between interests, time and budget in any order. Switch between English and Spanish without losing the itinerary.

**Adventure** shows stop order over a pixel-art scene. **Streets** requests the visible map tiles from [OpenStreetMap](https://www.openstreetmap.org/copyright) on demand. Lines connect stops in order. Open the walking route for directions. The illustrated view works offline after the app has cached its files.

**Travel journal** combines notes, ratings, visits, extra memories and discoveries. The browser builds the illustrated PDF on the device. It includes private notes. Anyone with a copy can read them.

**My trips** also includes a detailed walking guide for seven City Park stops in Budapest. Plan one or two days, compare revisions, track expenses and save visits.

## Run locally

Use Node 26.15 and npm. With dependencies already installed, start at the second command. The first requires a populated local npm cache.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run build
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173). The Node server binds only to loopback. Keep the same origin for cookies and offline data. The production shell is cached on first use. Rebuild and restart after changes. Use `npm run verify` for all local checks with installed Chrome or `npm run check` without browser tests.

No GitHub Actions, billing credentials, tokens or model downloads needed. Use synthetic data on a private device. SQLite lives in the ignored `.local` folder. Guest routes stay on the device. Sign in before creating a trip for private server saves.

## Public Netlify demo

Run `npm run build:demo` and `npm run test:demo`. The output is a separate, browser-only planner. For a Git-connected project, `netlify.toml` selects that build and publishes only `netlify-demo/`. No GitHub Actions workflow is needed. Verify the team's Free plan and remaining usage before triggering production. The build checks the output file list and rejects local server references. For a manual deploy, upload only `netlify-demo/`, never the repository or the local app's `dist/`.

The public version uses keyword hints and deterministic scheduling. Trips and progress stay in the current browser. There is no login, model, email service, billing, server sync or generation credit use. In the footer, **Settings and privacy → Clear saved trips** removes this browser's demo data. The local-only server features described below remain available separately.

## Optional local features

- Text hints work without inference. To enable actual extraction separately, use an existing llama.cpp server with Qwen3 4B Instruct 2507 Q4_K_M on 127.0.0.1 port 18776, context 4096, one slot. Set `LOCAL_AI=1` for the Node process. The optional `npm run proof` directly invokes that model on a synthetic request, regardless of the app setting. Leave it unused for zero inference.
- For the test inbox, set a private random `ADMIN_SECRET` of at least 32 characters in the server environment before starting. Enter it under Administrator while signed in. Clear it and restart after enrollment. Never commit it. [Environment example](.env.example) lists settings, with no automatic dotenv loading.
- Invitations stay local. Email is off. Membership uses signed local events only. No card fields or payment processor.

## What to inspect

[Walkthrough, architecture, API and verification](docs/PROJECT-WALKTHROUGH.md) · [Data sources, costs, model evidence and backlog](docs/BUILD.md)

The Budapest map shows estimated legs. Check actual paths, accessibility, holiday hours and prices before traveling. Worldwide itineraries are activity suggestions. Only the Budapest guide includes sourced stops, estimated distances, opening hours and ticket budgets. There is no live routing, weather or booking. The Node backend is for local use only.
