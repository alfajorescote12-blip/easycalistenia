import type { ToastMessage } from '../types';

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const isError = toast.tone === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 lg:bottom-6 inset-x-4 sm:inset-x-auto sm:right-6 sm:max-w-md z-50 pointer-events-auto"
    >
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl shadow-xl border transition-all duration-200 ${
          isError
            ? 'bg-error-container text-on-error-container border-error/30'
            : 'bg-primary text-on-primary border-secondary/30'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`material-symbols-outlined text-[20px] shrink-0 ${
              isError ? 'text-error' : 'text-secondary-fixed-dim'
            }`}
          >
            {isError ? 'error' : 'check_circle'}
          </span>
          <span className="text-sm font-semibold leading-snug">{toast.text}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar notificación"
          className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center opacity-75 hover:opacity-100 transition-opacity shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </div>
  );
}
