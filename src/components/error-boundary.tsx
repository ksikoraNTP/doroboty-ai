import { Component, type ErrorInfo, type ReactNode } from "react";
import posthog from "posthog-js";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Nieoczekiwany błąd interfejsu", error, info.componentStack);
    // React does not pass boundary-caught errors to window.onerror.
    if (posthog.__loaded) {
      posthog.captureException(error, { componentStack: info.componentStack });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 px-5 py-16">
        <p className="eyebrow">DoRoboty.ai</p>
        <h1 className="text-2xl font-semibold" role="alert">
          Coś poszło nie tak
        </h1>
        <p className="text-muted-foreground">
          Aplikacja napotkała nieoczekiwany błąd. Twoje zapisane dane w tej przeglądarce nie zostały
          usunięte. Odśwież stronę, a jeśli błąd wróci, wyeksportuj scenariusz w ustawieniach i
          zgłoś problem.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
          <Button variant="outline" render={<a href="#/app/settings" />}>
            Otwórz ustawienia
          </Button>
        </div>
      </main>
    );
  }
}
