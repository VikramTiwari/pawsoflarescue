import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  resetKey?: string;
}

interface State {
  hasError: boolean;
  isChunkError: boolean;
  message: string;
}

const CHUNK_RELOAD_KEY = 'polar_chunk_reload_attempted';

function isChunkLoadFailure(error: Error): boolean {
  return /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
    error.message || error.name
  );
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, isChunkError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      isChunkError: isChunkLoadFailure(error),
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Auto-recover once when a new deploy invalidates a cached lazy JS chunk
    if (isChunkLoadFailure(error)) {
      try {
        if (!window.sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
          window.sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
          window.location.reload();
          return;
        }
      } catch {
        // ignore storage errors
      }
    }
    console.error('UI ErrorBoundary caught:', error, info.componentStack);
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, isChunkError: false, message: '' });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-[60vh] bg-[#f8f4ee] flex items-center justify-center px-6 py-16">
        <div
          role="alert"
          className="max-w-[520px] w-full bg-white border border-[#e5dfd7] rounded-[16px] p-8 sm:p-10 text-center shadow-sm space-y-4"
        >
          <p className="text-[12px] font-display font-bold uppercase tracking-[0.08em] text-[#5a2d54]">
            Paws of L.A. Rescue
          </p>
          <h1 className="font-display font-bold text-[26px] sm:text-[30px] text-[#1a1a1a] leading-tight">
            {this.state.isChunkError ? 'A new version is ready' : 'Something went sideways'}
          </h1>
          <p className="text-[15px] text-[#555555] leading-relaxed">
            {this.state.isChunkError
              ? 'Please reload this page to pick up the latest update.'
              : 'We hit an unexpected issue loading this view. Your saved form drafts are still safe on this device.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                try {
                  window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
                } catch {
                  // ignore
                }
                window.location.reload();
              }}
              className="btn-plum inline-flex items-center gap-2 text-[14px] px-6 py-2.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Page
            </button>
            <a
              href="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] font-display font-semibold text-[14px]"
            >
              <Home className="w-4 h-4" />
              Go Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
