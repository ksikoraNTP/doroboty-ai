export type AnalyticsConfig = {
  key: string;
  host: string;
};

type AnalyticsEnv = {
  VITE_POSTHOG_KEY?: string;
  VITE_POSTHOG_HOST?: string;
};

export function resolveAnalyticsConfig(env: AnalyticsEnv): AnalyticsConfig | null {
  const key = env.VITE_POSTHOG_KEY?.trim() ?? "";
  if (!key.startsWith("phc_")) return null;
  const rawHost = env.VITE_POSTHOG_HOST?.trim() ?? "";
  if (!rawHost) return null;
  let url: URL;
  try {
    url = new URL(rawHost);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  return { key, host: url.origin };
}
