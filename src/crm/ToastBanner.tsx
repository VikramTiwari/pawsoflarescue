import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error';
  text: string;
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const isError = toast.kind === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`fixed bottom-5 right-5 z-[100] max-w-[420px] flex items-start gap-3 px-4 py-3 rounded-[10px] shadow-lg border text-[13px] font-display ${
        isError
          ? 'bg-red-50 border-red-200 text-red-900'
          : 'bg-[#5a2d54] border-[#5a2d54] text-white'
      }`}
    >
      {isError ? (
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
      ) : (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#bbe8eb]" />
      )}
      <p className="flex-1 leading-snug">{toast.text}</p>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className={`p-0.5 rounded cursor-pointer ${
          isError ? 'text-red-700 hover:bg-red-100' : 'text-white/80 hover:bg-white/10'
        }`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
