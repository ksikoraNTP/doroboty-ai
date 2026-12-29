# Release runbook

Operational procedure for publishing the DoRoboty.ai teaching prototype. The application is a static Vite build with no server, database, accounts or secrets. The durable readiness evidence lives in `docs/production-readiness.html`.

## Version and scope

- Assessed version: the commit recorded in the readiness report. Re-run the report after any source or configuration change.
- Artifact: `dist/` produced by `npm ci` and `npm run build`.
- Publication target: Vercel, project `doroboty-ai` on the owner's personal (Hobby) account. Production address: `https://doroboty-ai-delta-three.vercel.app`. Hosting is static; no function, database or environment variable is configured.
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
2. Do not add environment files or secrets. `vercel link` writes `.env.local` with a `VERCEL_OIDC_TOKEN`; the static app does not need it, so delete the file. `.vercel/` and `.env*` stay git-ignored.
3. Record the exact address and deployment identifier in the readiness report environment entry and in the deployment record below.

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
4. Reload and confirm the scenario survived. Confirm no request goes to an external service.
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
