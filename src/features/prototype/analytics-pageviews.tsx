import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { trackPageview } from "@/lib/analytics";

export function AnalyticsPageviews() {
  const location = useLocation();
  const lastRoute = useRef<string | null>(null);

  useEffect(() => {
    const route = `${location.pathname}${location.search}`;
    if (lastRoute.current === route) return;
    lastRoute.current = route;
    trackPageview(route);
  }, [location.pathname, location.search]);

  return null;
}
