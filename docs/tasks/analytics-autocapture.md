# Click autocapture and masked session replay

## Intent and acceptance

Record clicks on links and buttons without writing an explicit event for each control, and allow watching anonymised session replays, while keeping typed and displayed personal data out of PostHog.

Acceptance:

- Autocapture sends `click` events for `a` and `button` elements only.
- Typed values, `change` and `submit` events, selects, textareas, forms and labels are never captured.
- Clicks inside a region marked private are dropped, and descriptive attributes that can carry names (`aria-label`, `title`) are excluded.
- The CV block, application answers, summaries, recruiting notes and profile preview are marked for masking.
- Session replay is on with every input masked, `ph-mask` text masked, `aria-label`/`title` attributes replaced and `ph-no-capture` regions blocked.
- The privacy page and `docs/RELEASE.md` describe the new scope.
- Lint, types, unit tests and the static build pass.

## Design/reuse

Autocapture configuration is a plain constant in `src/lib/analytics-privacy.ts` so it can be unit tested without loading the SDK, and `src/lib/analytics.ts` passes it to `posthog.init`. Narrow allowlists replace the SDK defaults; the ignore list still contains PostHog's own `.ph-no-capture` and `ph-no-autocapture` markers plus a local `[data-private]` hook. Components only gain class names: `ph-no-capture` on the CV attachment and employer candidate links, `ph-mask` on user-authored text.

## Validation

Unit tests assert the allowlists, the absence of input/form events, the private selectors and attributes, and the replay masking options. `npm run lint`, `npm run typecheck`, `npm test` (44 tests) and `npm run build` passed. A local production build with the real project key intercepted the ingestion requests, inflated the gzip batches and confirmed: a normal button produced `$autocapture`, `ph-no-capture` and `[data-private]` buttons produced nothing, an `aria-label` never reached `$elements`, a typed bio sentinel never appeared in any payload, and the recorder produced snapshot batches from `us-assets.i.posthog.com` with `posthog-recorder.js`.

After deploy (`dpl_JrHuD25S43PpUJD5EAYkBs49Uod6`, commit `5423e9c`) a production visit produced `$autocapture` at 12:20:57 UTC with `$el_text` = `Jak wybieramy role`, and `session_replay_events` lists sessions at 12:20:56 and 12:21:48 UTC from `https://doroboty-ai-delta-three.vercel.app/` with one click each and ~67 kB of snapshots.

## Implementation and executed checks

Replaced `autocapture: false` with a click-only configuration. `dom_event_allowlist: ["click"]` and `element_allowlist: ["a", "button"]` mean typing, selects and form submissions cannot be captured; `element_attribute_ignorelist: ["aria-label", "title"]` removes the queue button label that contained a candidate name; `css_selector_ignorelist` keeps `.ph-no-capture`, `.ph-no-autocapture`, `[data-ph-no-capture]`, `[data-ph-no-autocapture]` and `[data-private]`.

Marked private surfaces: `CvAttachment` (both layouts, including the PDF preview) is `ph-no-capture`; employer candidate-name links in the applications list are `ph-no-capture`; application answer, application summary, employer summary, recruiting-note field, process timeline and profile preview are `ph-mask`. Updated the privacy page copy, `FEATURES.md` PUB-09/PUB-14/SYS-03 and `docs/RELEASE.md`.

Session replay is enabled through `SESSION_RECORDING_OPTIONS`: `maskAllInputs`, `maskTextSelector: ".ph-mask"`, `blockClass: "ph-no-capture"` and a `maskAttributeFn` that replaces `aria-label` and `title` with `***`. The SDK fetches remote configuration from the PostHog assets host and then loads `posthog-recorder.js`, so external dependency loading is re-enabled; web vitals, conversations and experiments are explicitly off and no feature flag is used. The e2e allowance now also covers `eu-assets.i.posthog.com` and `us-assets.i.posthog.com`.

## Separate review

Autocapture still sends element text for clicked links and buttons, so a clickable label is the only text that can reach PostHog; the only such label with a name (the queue invite button) now relies on the attribute ignore list and the candidate-name links are excluded. Pageviews and the explicit `cta_clicked` event are unchanged, and no server code, storage or UI layout changed.
