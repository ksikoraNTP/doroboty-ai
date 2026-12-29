import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./features/prototype/app";
import { ErrorBoundary } from "./components/error-boundary";
import { initAnalytics } from "./lib/analytics";
import "./app/globals.css";
initAnalytics();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
