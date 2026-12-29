# Release runbook

Operational procedure for publishing the DoRoboty.ai teaching prototype. The application is a static Vite build with no server, database, accounts or secrets. The durable readiness evidence lives in `docs/production-readiness.html`.

## Version and scope

- Assessed version: the commit recorded in the readiness report. Re-run the report after any source or configuration change.
- Artifact: `dist/` produced by `npm ci` and `npm run build`.
- Publication target: Vercel, project `doroboty-ai` on the owner's personal (Hobby) account. Production address: `https://doroboty-ai-delta-three.vercel.app`. Hosting is static; no function or database. The only optional environment variables are the public PostHog analytics pair described under [Analytics](#analytics-optional).
- The production address is public over HTTPS. Vercel Deployment Protection is enabled at project level, but the production alias responds to anonymous requests (verified with a plain HTTP client and an unauthenticated browser session).

## Build and verify

```sh
npm ci
npm run build
```

`npm run check` runs formatting, design-system integrity, lint, types, unit tests, static build and Playwright against the preview. It needs a provisioned Playwright Chromium; if the browser binary is missing, report that limitation instead of claiming the browser gate passed. A system Edge can be used for a local equivalent by supplying a Playwright config with `channel: "msedge"`.

Expected build output: `dist/index.html` plus fingerprinted assets. The app uses hash routing (`./#/...`), so static hosting needs no rewrites. `base` is `./`, so the build works in a subdirectory.

## Publish (Vercel)

Build settings used by Vercel: framework Vite, build command `npm run build` (`tsc --noEmit && vite build`), output directory `dist`, project root at the repository root. Node 24 is requested by `.nvmrc` and `engines`.

Publishing uses the Git integration: the Vercel project `doroboty-ai` is connected to `ksikoraNTP/doroboty-ai` (Vercel GitHub App installed, verified 2026-12-29), so a push to `main` deploys production and pull requests get preview deployments.

Command line is the fallback when the Git integration is unavailable or a deploy must bypass Git:

```sh
npx vercel login
npx vercel link --yes --project doroboty-ai
npx vercel deploy --prod
```

Publishing rules:

1. Serve over HTTPS and keep the address stable.
2. Do not add environment files or secrets. The only allowed build-time values are the public PostHog project key and its ingestion host (see [Analytics](#analytics-optional)); never add a personal API key. `vercel link` writes `.env.local` with a `VERCEL_OIDC_TOKEN`; the static app does not need it, so delete the file. `.vercel/` and `.env*` stay git-ignored, except the committed `.env.example` placeholder.
3. Record the exact address and deployment identifier in the readiness report environment entry and in the deployment record below.

## Analytics (optional)

The app can capture two anonymous PostHog events: `$pageview` for each hash route and `cta_clicked` for the home page primary call to action. The UI and local scenario are unchanged.

Configuration is build-time only, through Vite environment variables:

| Variable            | Value                                                                          |
| ------------------- | ------------------------------------------------------------------------------ |
| `VITE_POSTHOG_KEY`  | Public project key starting with `phc_`. Never a personal API key.             |
| `VITE_POSTHOG_HOST` | Ingestion host, e.g. `https://eu.i.posthog.com` or `https://us.i.posthog.com`. |

Run locally by creating `.env.local` from `.env.example` and restarting `npm run dev`. For production, add both variables in Vercel with the **Production** target only, then redeploy; preview and local builds stay silent.

Privacy defaults are fixed in `src/lib/analytics.ts`: in-memory persistence (no cookies or local storage), `person_profiles: "never"`, masked session replay, no surveys, no experiments, Do Not Track respected. The flags request is enabled only because session replay waits for remote configuration before loading the recorder; no feature flag is used. Form answers, notes and CV text are never readable in a replay. The privacy page states this boundary.

Click autocapture is enabled but deliberately narrow, configured in `src/lib/analytics-privacy.ts`: only `click` events on `a` and `button` elements. Typed values, selects, form submissions, `aria-label` and `title` attributes are never read, and a click inside `.ph-no-capture`, `.ph-no-autocapture`, `[data-private]` or their `data-ph-*` equivalents is dropped entirely. The CV block and candidate-name links carry `ph-no-capture`; application answers, summaries, recruiting notes and the profile preview carry `ph-mask`, which hides their text from session replay. Mark any new private region with the same classes before shipping it.

Session replay is enabled with masking configured in `src/lib/analytics-privacy.ts`: every input value is masked, text inside `ph-mask` is masked, `aria-label` and `title` attributes are replaced with `***`, and any `ph-no-capture` region is blocked and replaced with a placeholder. For session replay the SDK fetches remote configuration from the PostHog assets host, then loads `posthog-recorder.js`. `advanced_disable_flags` is therefore `false` and `disable_external_dependency_loading` stays `false`; no feature flag is evaluated and recordings post to the ingestion host like other events. Web vitals capture, conversations and experiments stay disabled so replay is the only extra payload.

Disable analytics by removing both Vercel variables and redeploying, or by leaving either value empty; `resolveAnalyticsConfig` then returns `null` and no PostHog code requests are made. The Playwright journeys allow only the PostHog ingestion hosts as external requests, so an enabled build still passes while any other third party fails them.

Verification: open the production address, click the primary call to action, and confirm `$pageview` and `cta_clicked` in the PostHog project activity within a minute.

Current production setting (verified 2026-12-29): project _Default project_ (`854069`) on the US region, `VITE_POSTHOG_HOST=https://us.i.posthog.com`, public key held only in Vercel Production; deployment `dpl_JrHuD25S43PpUJD5EAYkBs49Uod6` (commit `5423e9c`) serves it. Ingested from `https://doroboty-ai-delta-three.vercel.app/`: `$pageview` at 11:54:34 UTC, `cta_clicked` (`home_primary` → `/oferty`) at 11:54:41 UTC, `$pageview` for route `/oferty`, `$autocapture` at 12:20:57 UTC from the `Jak wybieramy role` link, and replay sessions at 12:20:56 and 12:21:48 UTC with one click each; Microsoft Edge on Windows, desktop.

PostHog drops events whose user agent looks like a bot or whose page reports `navigator.webdriver`, so a headless smoke run cannot confirm ingestion. Verify in a normal browser window, or query the project events directly.

## Deployment record

| Field                      | Value                                                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Production address         | `https://doroboty-ai-delta-three.vercel.app`                                                                                 |
| Branch alias               | `https://doroboty-ai-git-main-ksikorantp.vercel.app`                                                                         |
| Latest deployment          | `dpl_4jEsStq4GY8314uNcMyAMsvNGuX4` from commit `d5e09c4`, built by the Git integration                                       |
| Earlier manual deployments | `dpl_Dov9bND6WhUV6eq2XqavNUGp7dCZ`, `dpl_BjRqBtdhSE5fEAZCBSpArsH5F4T8`, `dpl_9z3dKa7cc4XwPJcLttj7Gi5zY2K1` (CLI, before Git) |
| Verified                   | HTTPS 200 with HSTS, assets 200, smoke test in Edge at 1440 px and 390 px, rollback and restore                              |

Each push to `main` creates a new deployment, so the identifier above is a snapshot; the project dashboard is the source of truth for the current one. CLI deployments produce a slightly different Tailwind bundle than Git builds (24 extra unused utilities, no missing classes); the Git build matches a local `npm run build`.

## Smoke test immediately after publishing

Executed by the project owner. Stop and roll back if any step fails.

1. Open the published address and the privacy page.
2. Choose Anna Kowalska as candidate, open an offer, save it, submit an application.
3. Switch to Karolina Wiśniewska (BrightLabs), open the queue, invite one candidate, open the application and record a recruiting decision.
4. Reload and confirm the scenario survived. Confirm no request goes to an external service, except the PostHog ingestion host when analytics is configured.
5. Check the layout at 390 px and keyboard navigation through the main navigation.
6. Roll back if the page is blank, the scenario does not save, or the main journey cannot be completed.

## Rollback

The previous working version is the previous commit on `main` with its `dist/` build. There is no server data to migrate.

1. In Vercel, use _Instant Rollback_ on the project, or `npx vercel rollback <previous-deployment-url> --yes`; restore with `npx vercel promote <newer-deployment-url> --yes`.
2. Verify the same smoke steps on the previous version.
3. Local prototype data is not part of the deployment; participants keep their own browser storage. Exported scenarios remain importable after a rollback.

Verified on 2026-12-29: production was rolled back from `dpl_BjRqBtdhSE5fEAZCBSpArsH5F4T8` to `dpl_Dov9bND6WhUV6eq2XqavNUGp7dCZ` (alias served the older build, HTTP 200) and then promoted back to `dpl_BjRqBtdhSE5fEAZCBSpArsH5F4T8`.

## Incident response

- Owner: project owner (repository maintainer).
- Contact channel: GitHub Issues at https://github.com/ksikoraNTP/doroboty-ai/issues.
- First steps: check whether the address responds (`https://doroboty-ai-delta-three.vercel.app`), read the Vercel deployment and request logs (`npx vercel logs <deployment-url>` or the project dashboard), redeploy the previous working build, then post a short status in the issue.
- Do not ask users for passwords, tokens or real personal data.

## Support and data recovery

- Users report problems through GitHub Issues with the screen address and steps; screenshots are welcome, real personal data is not.
- Scenario data stays in the participant's browser. Export before reset; import restores a previously exported file. An unreadable save is preserved and can be downloaded from settings.
- Clearing site data removes the local scenario permanently; re-import an export to recover it.
