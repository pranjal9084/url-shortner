import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const dismiss = useCallback(() => {
    clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(timerRef.current);
    setToast({ id: Date.now(), message, type });
    timerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const value = useMemo(() => ({ showToast, dismiss }), [showToast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Single centralized polite live region */}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {toast ? toast.message : ''}
      </div>

      {toast && (
        <div
          className="fixed inset-be-4 inset-ie-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all"
          style={{
            backgroundColor: toast.type === 'error' ? '#fef2f2' : '#f0fdf4',
            borderColor: toast.type === 'error' ? '#fecaca' : '#bbf7d0',
            color: toast.type === 'error' ? '#991b1b' : '#166534',
          }}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          )}
          <p className="text-sm font-medium">{toast.message}</p>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss notification"
            className="ms-auto inline-flex min-h-7 min-w-7 items-center justify-center rounded-md hover:bg-black/5"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
