import { describe, expect, it } from "vitest";
import { resolveAnalyticsConfig } from "@/lib/analytics-config";

describe("analytics configuration", () => {
  it("accepts a public project key with an https PostHog host", () => {
    expect(
      resolveAnalyticsConfig({
        VITE_POSTHOG_KEY: " phc_test123 ",
        VITE_POSTHOG_HOST: "https://eu.i.posthog.com/ ",
      }),
    ).toEqual({ key: "phc_test123", host: "https://eu.i.posthog.com" });
    expect(
      resolveAnalyticsConfig({
        VITE_POSTHOG_KEY: "phc_test123",
        VITE_POSTHOG_HOST: "https://us.i.posthog.com",
      }),
    ).toEqual({ key: "phc_test123", host: "https://us.i.posthog.com" });
  });

  it("stays disabled without both values", () => {
    expect(resolveAnalyticsConfig({})).toBeNull();
    expect(resolveAnalyticsConfig({ VITE_POSTHOG_KEY: "phc_test123" })).toBeNull();
    expect(resolveAnalyticsConfig({ VITE_POSTHOG_HOST: "https://eu.i.posthog.com" })).toBeNull();
    expect(resolveAnalyticsConfig({ VITE_POSTHOG_KEY: " ", VITE_POSTHOG_HOST: " " })).toBeNull();
  });

  it("rejects secret-looking keys and insecure or malformed hosts", () => {
    expect(
      resolveAnalyticsConfig({
        VITE_POSTHOG_KEY: "phx_private",
        VITE_POSTHOG_HOST: "https://eu.i.posthog.com",
      }),
    ).toBeNull();
    expect(
      resolveAnalyticsConfig({
        VITE_POSTHOG_KEY: "phc_test123",
        VITE_POSTHOG_HOST: "http://eu.i.posthog.com",
      }),
    ).toBeNull();
    expect(
      resolveAnalyticsConfig({
        VITE_POSTHOG_KEY: "phc_test123",
        VITE_POSTHOG_HOST: "not a url",
      }),
    ).toBeNull();
  });
});
