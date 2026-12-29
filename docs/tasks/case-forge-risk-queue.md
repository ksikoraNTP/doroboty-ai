# Case Forge — first-contact risk queue

Slug: `case-forge-risk-queue`
Created: 2026-12-14

## Goal

Extend the DoRoboty.ai prototype with the solution chosen in discovery: a one-role queue that shows which applications have waited without personal contact, who still declares that they are looking for work, and which applications are past the 14-day threshold. The employer must be able to invite a candidate from that queue and see the result immediately.

## Discovery basis

- **Problem (OP-2):** the recruiter does not know who is still available, while the candidate silently leaves for another process. The refusal only appears after the invitation. Joanna and Bartek describe the same event from two sides.
- **Signal that drove the decision:** in 2,400 June invitations, refusal rises with time to first contact: 4.20% at 0–3 days, 17.99% at 8–14 days, 19.51% at 15–21 days and 22.91% at 22+ days. All invitations have a recorded first contact, so this is not a missing-field artefact.
- **Chosen solution (A):** a single-role list built from fields that already exist: search status from the profile, days without contact counted from submission when first contact is empty, sorting by proximity to the 14-day threshold, an "overdue" section for 14+ days, and "Zaproś teraz" leading to the normal invitation. The prototype does not change application content or Match Score.
- **Decision source:** Supersprint week-2, `06-prototype-decision.md`; focus selection `opportunities/focus-selection.md`; two ideas `04-ideas.md`; test plan `05-experiments.md`. The decision chose A for week 3 and explicitly left test thresholds to the user.

## What we want to check

**User:** an employer recruiter, represented in the prototype by Karolina Wiśniewska (BrightLabs), working on one role: AI Product Manager.

**Problem for this user:** when she opens the candidates list, she cannot tell which applications have been waiting without contact, who still wants the job, and which ones are closest to the point where candidates start refusing. The list shows stage and Match Score, but not the age of the application or the declared availability.

**Task the user must complete:** open the queue, identify an application that is already past the 14-day threshold, invite that person, and see confirmation that the invitation was recorded.

**What the user should see:** a queue scoped to one role, with counts for overdue and before-threshold applications, each row showing the profile search status, days without contact, distance to/over the threshold, and one invitation action. After confirming, the row moves to "Zaproszone w tym scenariuszu" and the counts update.

**How we will know the prototype works:**

1. **Task completion:** the recruiter completes queue → overdue candidate → confirmation → visible invited state in one pass, without going back to the general candidate list.
2. **Comprehension:** she can say, without help, who is overdue and why that person is first; labels distinguish "szuka pracy" (profile declaration) from "zaproszono" (process action).
3. **Behaviour observed in the planned test (not in this prototype run):** the share of applications reaching 14 days without contact falls; the 75th percentile of time from submission to first contact gets shorter; the share of invitations sent to applications already 14+ days old falls. Refusals within 7 days of invitation are a secondary signal.
4. **Prototype-run acceptance:** invitation persists across reload in the same browser, duplicate invitations are impossible, and no application content or score is changed by the queue.

The planned concierge test still has six recruiters from three companies and a two-week window. This prototype is the thin product version used to run that test; it is not evidence that refusals fall.

## Existing material and chosen placement

**Existing screens**

- `/#/app` employer home: counts jobs/applications, links to the workspace.
- `/#/app/oferty` and `/#/app/oferty/:id`: one employer's jobs and job editor.
- `/#/app/kandydaci` and `/#/app/kandydaci/:id`: company-scoped application list and the recruiting process sheet (review → invite → conversation → continue → hire).
- `/#/app/organizacja`, `/#/app/settings`: company and scenario settings.

**Existing data**

- `src/features/prototype/data/marketplace.json`: companies and published jobs, including BrightLabs' AI Product Manager.
- `src/features/prototype/data/people.json`: prepared personas, including Karolina (BrightLabs) and Tomasz (Northstar).
- `src/features/prototype/model.ts`: versioned local scenario with jobs, people, applications, stages, events, scores and saved/draft records.
- `public/case/baseline.csv`: historical case data used by discovery, not live prototype state.

**Reusable components and recipes**

- `Button`/`buttonVariants`, `Input`, `Checkbox`, `Dialog` and the Base UI primitives.
- `PageTitle`, `Notice`, `Empty`, `Field` from the host workspace recipes.
- `MatchScore` for the fixed scenario score.
- Poster People host tokens in `tokens.css`, workspace recipes in `workspace.css`, and the existing `prototype-panel` surface.

**Placement decision**

Add a new employer route `/#/app/kolejka` with a sidebar entry "Kolejka" rather than changing `/#/app/kandydaci`. The existing list is company-wide and ordered by local storage; changing its order or adding a role-specific section would alter an established behaviour and its checks. The new screen is scoped to one role, can be evaluated on its own, and keeps the general candidate list as the fallback.

The queue reads a prepared one-role fixture (`data/risk-queue.json`, 50 applications) and persists only invited IDs in the scenario state. This keeps the prototype focused on the employer decision, does not add 50 fake people to the persona picker, and preserves Import/Export. Inviting from the queue is a recorded scenario action, not a real message.

## Plan

- [x] Review discovery decision, ideas and experiment plan
- [x] Review existing screens, data, components and design-system rules
- [x] Add the one-role queue fixture and pure selection/sorting helpers
- [x] Add the employer queue screen, invitation dialog and navigation entry
- [x] Persist invitations in the scenario state and cover them with unit tests
- [x] Add page-level styles using Poster People tokens and responsive rules
- [x] Update FEATURES.md for the new behaviour
- [x] Run lint, types, unit tests, build and the browser scenario; format changed files with Prettier

## Acceptance Criteria

- [x] An employer sees "Kolejka" in the workspace navigation and opens `/#/app/kolejka`.
- [x] The queue is scoped to AI Product Manager at BrightLabs and states the reference date and 14-day threshold.
- [x] Rows show name, profile search status, days without contact, overdue/before-threshold distance and one "Zaproś teraz" action.
- [x] Overdue applications appear first in their own section; the remaining rows are ordered by proximity to the threshold.
- [x] The search-status filter can include applications without a declaration; counts follow the filter.
- [x] Confirming an invitation records it, moves the row to the invited section, updates counts and survives reload.
- [x] Duplicate invitations are impossible and non-employers cannot record one through the transition.
- [x] Keyboard focus is contained in the dialog and moves to the invited section after confirmation.
- [x] Desktop and mobile layouts remain readable; no horizontal scrolling at 390 px.
- [x] `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass.
- [ ] Full `npm run format:check` passes. The Windows checkout has CRLF working-tree files, so the repository-wide check fails on 143 untouched files; changed files pass Prettier.

## Files / Areas

- `src/features/prototype/data/risk-queue.json`
- `src/features/prototype/queue.ts`, `queue.test.ts`
- `src/features/prototype/employer-queue.tsx`
- `src/features/prototype/model.ts`
- `src/features/prototype/app.tsx`, `shell.tsx`
- `src/app/queue.css`, `src/app/globals.css`
- `FEATURES.md`, this task record

## Risks

- The fixture is synthetic and fixed; it demonstrates the decision surface, not live application data.
- The 14-day threshold is a design choice, not a validated criterion. Refusals start rising in the 8–14 day bucket.
- Declared search status can be stale; the queue labels it as coming from the profile.
- The prototype cannot show that earlier contact reduces refusals, hiring or repeat purchase. Only the planned test can.
- A role-scoped queue may hide good profiles if the recruiter never returns to the full candidate list; the existing list remains one click away.

## Handoff Notes

The scenario uses Karolina Wiśniewska (BrightLabs), role AI Product Manager. Steps and expected observations are recorded in the final quest answer and in `FEATURES.md`. All data is synthetic; the invitation is local to one browser and is not sent.

## Scenario run — 2026-12-14

1. Opened `/#/auth/sign-in` and entered as **Karolina Wiśniewska** (BrightLabs).
2. Opened **Kolejka** from the employer sidebar.
3. Observed: role AI Product Manager, 45 applications after the default search-status filter (9 overdue, 36 before the threshold), 5 applications without a declaration hidden; the first row was Anna Kowalska, 27 days without contact, 13 days past the threshold, Match Score 84%.
4. Turned the filter off: 50 visible applications (9 overdue, 41 before the threshold).
5. Chose Anna Kowalska → **Zaproś teraz**. The dialog showed the role, profile status, days, threshold distance, score and an example invitation.
6. Confirmed with **Wyślij zaproszenie**. The row moved to **Zaproszone w tym scenariuszu**, the announcement named Anna, overdue count changed from 9 to 8, and focus moved to the invited-section heading.
7. Reloaded: 1 invited row and 8 overdue rows remained. At 390 px the page had no horizontal scrolling and the dialog stayed within the viewport.

**Prepared AI content:** none used in this run. The queue fixture and invitation text are fixed synthetic data; the invitation is saved only in this browser scenario and is not sent.

## Regression check and submission artifacts

- `npm test`: 36 tests passed, including queue selection, Polish plurals, employer-only invitation, duplicate prevention and legacy saves without `queueInviteIds`.
- Full Playwright suite: 35 tests passed with the installed Microsoft Edge channel (the Playwright Chromium binary is not provisioned in this checkout).
- `tests/e2e/case-forge-queue.spec.ts` covers: queue counts and overdue ordering, escape/focus return, invitation persistence, status announcement, invitation count, fallback to the full candidate list, opening the existing application record, changing its stage and reloading, mobile overflow at 390 px, and no page errors.
- The queue links back to `/#/app/kandydaci`; the existing candidate list and application process remain unchanged.
- Submission image: `artifacts/case-forge/case-forge-collage.png` (one image with queue, confirmation and result). Additional captures: `01-kolejka.png`, `02-zaproszenie.png`, `03-wynik.png`, `04-podsumowanie-po.png`, `05-kolejka-mobile.png`. These files are gitignored and stay local.
- Circle post copy: `docs/tasks/case-forge-circle-post.md`.
- Recording was not produced because Playwright video needs the optional ffmpeg binary; the quest accepts screenshots.
