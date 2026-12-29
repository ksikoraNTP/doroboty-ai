# Release runbook

Operational procedure for publishing the DoRoboty.ai teaching prototype. The application is a static Vite build with no server, database, accounts or secrets. The durable readiness evidence lives in `docs/production-readiness.html`.

## Version and scope

- Assessed version: the commit recorded in the readiness report. Re-run the report after any source or configuration change.
- Artifact: `dist/` produced by `npm ci` and `npm run build`.
- Publication target: not chosen yet. Publication is deferred by the project owner; pick a static host before the first release.

## Build and verify

```sh
npm ci
npm run build
```

`npm run check` runs formatting, design-system integrity, lint, types, unit tests, static build and Playwright against the preview. It needs a provisioned Playwright Chromium; if the browser binary is missing, report that limitation instead of claiming the browser gate passed. A system Edge can be used for a local equivalent by supplying a Playwright config with `channel: "msedge"`.

Expected build output: `dist/index.html` plus fingerprinted assets. The app uses hash routing (`./#/...`), so static hosting needs no rewrites. `base` is `./`, so the build works in a subdirectory.

## Publish (after the host is chosen)

1. Confirm the host serves the repository over HTTPS and keeps the path stable.
2. Upload the contents of `dist/` as the site root (or the chosen subdirectory).
3. Do not add environment files or secrets; none are required.
4. Record the exact address and deployment identifier in the readiness report environment entry.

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

1. In the host, redeploy the previous deployment or build the previous commit.
2. Verify the same smoke steps on the previous version.
3. Local prototype data is not part of the deployment; participants keep their own browser storage. Exported scenarios remain importable after a rollback.

## Incident response

- Owner: project owner (repository maintainer).
- Contact channel: GitHub Issues at https://github.com/ksikoraNTP/doroboty-ai/issues.
- First steps: check whether the address responds, read the host's deployment and access logs, redeploy the previous working build, then post a short status in the issue.
- Do not ask users for passwords, tokens or real personal data.

## Support and data recovery

- Users report problems through GitHub Issues with the screen address and steps; screenshots are welcome, real personal data is not.
- Scenario data stays in the participant's browser. Export before reset; import restores a previously exported file. An unreadable save is preserved and can be downloaded from settings.
- Clearing site data removes the local scenario permanently; re-import an export to recover it.
