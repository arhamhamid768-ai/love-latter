import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Something went wrong.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF8F7] text-[#23141A] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-[rgba(138,43,72,0.16)] p-8 text-center space-y-4 shadow-sm">
            <h1 className="font-editorial text-3xl font-semibold text-[#23141A]">
              Something went off-script
            </h1>
            <p className="text-sm text-[#68525A] leading-relaxed">
              A temporary issue occurred while syncing this keepsake. Please
              refresh and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#B8254E] hover:bg-[#981B3E] text-white text-sm font-medium transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
