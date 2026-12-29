import posthog from "posthog-js";
import { AUTOCAPTURE_OPTIONS, SESSION_RECORDING_OPTIONS } from "./analytics-privacy";
import { resolveAnalyticsConfig } from "./analytics-config";

let enabled = false;

export function initAnalytics(): boolean {
  if (enabled) return true;
  if (typeof window === "undefined") return false;
  const config = resolveAnalyticsConfig({
    VITE_POSTHOG_KEY: import.meta.env.VITE_POSTHOG_KEY,
    VITE_POSTHOG_HOST: import.meta.env.VITE_POSTHOG_HOST,
  });
  if (!config) return false;
  posthog.init(config.key, {
    api_host: config.host,
    capture_pageview: false,
    capture_pageleave: false,
    autocapture: AUTOCAPTURE_OPTIONS,
    person_profiles: "never",
    persistence: "memory",
    disable_session_recording: false,
    session_recording: SESSION_RECORDING_OPTIONS,
    capture_performance: false,
    disable_conversations: true,
    disable_surveys: true,
    disable_external_dependency_loading: false,
    advanced_disable_flags: false,
    disableDeviceModel: true,
    respect_dnt: true,
  });
  enabled = true;
  return true;
}

export function trackPageview(route: string): void {
  if (!enabled) return;
  posthog.capture("$pageview", { route });
}

export function trackCtaClick(cta: string, destination: string): void {
  if (!enabled) return;
  posthog.capture("cta_clicked", { cta, destination });
}
