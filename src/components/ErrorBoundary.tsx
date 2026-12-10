import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-canvas flex min-h-screen items-center justify-center px-4 py-10">
          <div className="surface-card w-full max-w-md rounded-xl border p-6 shadow-sm">
            <h1 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Sync or Render Interrupted
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Your local problem progress remains safely stored in your browser. Reload to resume.
            </p>
            <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-600 break-all dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
