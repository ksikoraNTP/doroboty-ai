# Anonymous PostHog events for the published prototype

## Intent and acceptance

Connect the production prototype to PostHog so the owner can see that someone entered the page and clicked the primary call to action. Keep the interface, local scenario and role simulation unchanged.

Acceptance:

- A public PostHog project key (`phc_…`) plus its ingestion host configure the client at build time; without both values the app makes no analytics request.
- Each hash route sends one `$pageview`; the home primary action sends `cta_clicked` with a stable CTA name and destination.
- Events stay anonymous: memory persistence (no cookies or local storage), no person profiles, no session recording, surveys, autocapture or feature-flag calls.
- The privacy page and `docs/RELEASE.md` describe what is sent, how to enable it for production only, and how to disable it.
- Playwright journeys allow only the PostHog ingestion hosts as external requests; unit tests cover configuration parsing.
- `./scripts/verify` passes or every limitation is reported.

## Design/reuse

Analytics lives in `src/lib/analytics.ts` with configuration parsing in `src/lib/analytics-config.ts`, so the SDK is isolated from feature code. Pageviews come from a router listener inside `HashRouter`; the CTA click is a single `onClick` on the existing home link. No visual or layout change.

## Validation

Unit tests cover valid, missing, secret-looking and insecure configuration. Browser journeys keep their zero-external-request assertions with the PostHog hosts as the only allowance. Run formatting, lint, types, unit tests, packet verification, build and the Chromium journeys.

## Implementation and executed checks

Added `posthog-js@1.467.14`. `src/lib/analytics-config.ts` accepts only a `phc_…` key and an https host (normalized to its origin); `src/lib/analytics.ts` initializes with in-memory persistence, no person profiles, no recording/surveys/autocapture/flags and respects Do Not Track. `AnalyticsPageviews` captures one `$pageview` per hash route and the home primary action captures `cta_clicked`. Without both values the module is inert and no PostHog request is made.

- `npm run lint`, `npm run typecheck` and `npm test` passed; unit tests grew to 39 across 7 files, including the new configuration cases.
- `npm run build` passed. The entry bundle is 1,010.46 kB (335.92 kB gzip) and the chunk-size warning remains; `posthog-js` accounts for most of the increase, accepted for this task.
- Playwright 1.63 Chromium is not provisioned on this machine. The 35 journeys ran in Microsoft Edge through a temporary config with `channel: "msedge"` (deleted afterwards) and all passed, including the zero-external-request assertions.
- `npm run format:check`, `npm run design-system:check` and `npm run verify:packet` fail on this checkout because `core.autocrlf=true` materialized CRLF, while Prettier and the integrity scripts expect LF. Evidence: for the untouched `.nvmrc`, the `HEAD` blob SHA-256 is `68ca3f…` (the manifest value) and the disk file hash is `f6bca0…`; `public/case/baseline.csv` differs the same way. Changed files pass `prettier --check --end-of-line auto`; the only remaining formatting warning is the untouched `docs/production-readiness.html`. These two gates need a LF checkout (Linux/CI) to pass.

## Separate review

Reviewed the full diff: no UI, routing, storage or role changes; pageview listener sits inside the existing `HashRouter` and deduplicates the initial StrictMode effect; the SDK initializes before render and is a no-op without configuration; the e2e allowance covers only `https://eu.i.posthog.com` and `https://us.i.posthog.com`. Privacy copy, `FEATURES.md` PUB-09/PUB-14/AUTH-07 and `docs/RELEASE.md` match the implemented behavior. Remaining owner decision: consent banner versus the privacy-page notice, and the PostHog region/key needed to send real events.

Local checks do not establish deployment, PostHog ingestion or human acceptance.

## Production verification

PostHog MCP authorization completed on 2026-12-29 (OAuth, scopes include `project:read` and `query:read`). The active project is _Default project_ (`854069`) in the US region, so production uses `VITE_POSTHOG_HOST=https://us.i.posthog.com` and the project public key `phc_…` stored only as a Vercel Production variable. Both variables were added to project `doroboty-ai`; the production deployment was rebuilt as `dpl_AAotBwaZfNRzqKZ8YgYrVVEeGDgf` from `bd2d4ae`, and the served entry bundle `index-BgZqBZWB.js` contains the key and host.

Events confirmed by querying the project (counts observed at query time, 11:00 UTC bucket: `$pageview` 2, `cta_clicked` 1):

| Event         | Timestamp (UTC)      | URL                                                   | Detail                     |
| ------------- | -------------------- | ----------------------------------------------------- | -------------------------- |
| `$pageview`   | 2026-12-29T11:54:34Z | `https://doroboty-ai-delta-three.vercel.app/`         | route `/`                  |
| `cta_clicked` | 2026-12-29T11:54:41Z | `https://doroboty-ai-delta-three.vercel.app/`         | `home_primary` → `/oferty` |
| `$pageview`   | 2026-12-29T11:54:41Z | `https://doroboty-ai-delta-three.vercel.app/#/oferty` | route `/oferty`            |

All three came from Microsoft Edge on Windows, desktop, with no identified person. Ingestion returned `{"status":"Ok"}` for each batch.

Note for future checks: `posthog-js` drops events when `navigator.webdriver` is set or the user agent looks like a bot, so a stock headless Playwright run produces zero events by design. The verification above ran headless Edge with a normal Chrome user agent and the automation flag masked, so the page and its requests matched a regular visitor.
