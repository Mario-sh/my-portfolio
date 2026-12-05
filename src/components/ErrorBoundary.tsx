import { Component, ErrorInfo, ReactNode } from "react";
import { useLanguage } from "../i18n/LanguageContext";

type Props = { children: ReactNode };
type State = { hasError: boolean };

// Composant fonctionnel séparé pour pouvoir utiliser useLanguage() :
// une classe (nécessaire pour getDerivedStateFromError) ne peut pas appeler de hooks.
const ErrorFallback = () => {
  const { t } = useLanguage();
  return (
    <div className="page min-h-screen flex flex-col justify-center gap-4 bg-background text-foreground">
      <h1 className="text-4xl sm:text-6xl font-black tracking-tighter">
        {t.errorBoundary.title}
      </h1>
      <p className="text-muted max-w-md text-lg">
        {t.errorBoundary.body}
      </p>
      <button
        onClick={() => window.location.assign("/")}
        className="btn btn-primary mt-4 self-start"
      >
        {t.errorBoundary.cta}
      </button>
    </div>
  );
};

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
