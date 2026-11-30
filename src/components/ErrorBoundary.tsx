import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('ErrorBoundary caught unexpected UI error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[var(--app-canvas)] text-[var(--app-text)] flex items-center justify-center p-6">
          <div
            role="alert"
            className="w-full max-w-md p-6 rounded-[var(--panel-radius)] bg-[var(--app-surface-elevated)] border border-[var(--app-border-strong)] shadow-2xl text-center space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-[var(--card-radius)] bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-lg font-bold text-[var(--app-text)]">
                Ocurrió un problema inesperado
              </h1>
              <p className="text-xs text-[var(--app-text-muted)] leading-relaxed">
                Tus proyectos y tareas permanecen protegidos. Recarga la página
                para recuperar tu espacio de trabajo.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--card-radius)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-on-primary)] font-semibold text-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Recargar aplicación</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
