import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import posthog from "posthog-js";
import { PostHogProvider } from "@posthog/react";
import { App } from "./features/prototype/app";
import { ErrorBoundary } from "./components/error-boundary";
import "./app/globals.css";

const posthogToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

// The job search text travels in the hash, so keep it out of URL properties.
const redactQuery = (url: string) => url.replace(/([?&]query=)[^&#]*/g, "$1redacted");

if (posthogToken) {
  posthog.init(posthogToken, {
    api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
    defaults: "2026-08-30",
    capture_exceptions: true,
    // HashRouter keeps the route in the URL hash, which the defaults strip and do not watch.
    capture_pageview: { path: true, hash: true },
    disable_capture_url_hashes: false,
    logs: {
      serviceName: "doroboty-ai-web",
      environment: import.meta.env.MODE,
      // Log records get the page URL as url.full; override it with the redacted one.
      beforeSend: (record) => ({
        ...record,
        attributes: { ...record.attributes, "url.full": redactQuery(window.location.href) },
      }),
    },
    before_send: (event) => {
      for (const properties of [event?.properties, event?.$set, event?.$set_once]) {
        for (const [key, value] of Object.entries(properties ?? {})) {
          if (typeof value === "string") properties![key] = redactQuery(value);
        }
      }
      return event;
    },
  });
  posthog.logger.info("prototype app started");
} else if (import.meta.env.DEV) {
  console.error(
    "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}

const app = (
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {posthogToken ? <PostHogProvider client={posthog}>{app}</PostHogProvider> : app}
  </StrictMode>,
);
