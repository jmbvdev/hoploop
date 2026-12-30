# Hoploop

**Turn your trip into a quest.** Plan one or two days around seven City Park stops in Budapest. Explore a sample, confirm a personalized walking route, record expenses and visits, then compare revisions before changing plans.

## Run locally

Use Node 26.15 and npm. With dependencies already installed, start at the second command. The first requires a populated local npm cache.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run build
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173). The Node server binds only to loopback. Keep the same origin for cookies and offline data. The production shell is cached on first use. Rebuild and restart after changes. Use `npm run verify` for all local checks with installed Chrome or `npm run check` without browser tests.

No hosted deployment or GitHub Actions. No billing credentials, tokens or model downloads needed. Use synthetic data on a private device. SQLite lives in the ignored `.local` folder. Guest routes stay on the device. Sign in before creating a trip for private server saves.

## Optional local features

- Text hints work without inference. To enable actual extraction separately, use an existing llama.cpp server with Qwen3 4B Instruct 2507 Q4_K_M on 127.0.0.1 port 18776, context 4096, one slot. Set `LOCAL_AI=1` for the Node process. The optional `npm run proof` directly invokes that model on a synthetic request, regardless of the app setting. Leave it unused for zero inference.
- For the test inbox, set a private random `ADMIN_SECRET` of at least 32 characters in the server environment before starting. Enter it under Administrator while signed in. Clear it and restart after enrollment. Never commit it. [Environment example](.env.example) lists settings, with no automatic dotenv loading.
- Invitations stay local. Email is off. Membership uses signed local events only. No card fields or payment processor.

## What to inspect

[Walkthrough, architecture, API and verification](docs/PROJECT-WALKTHROUGH.md) · [Data sources, costs, model evidence and backlog](docs/BUILD.md)

The illustrated map shows estimated legs. Check actual paths, accessibility, holiday hours and prices before traveling. No live routing, weather, booking, verified restaurants or support outside this area. This is a local portfolio build and does not meet the requirements for public operation.
