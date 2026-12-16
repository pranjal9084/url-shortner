import { useEffect, useId, useRef, useState } from 'react';
import { Link2, X } from 'lucide-react';
import api, { extractApiError } from '../api/api';
import { useToast } from '../context/ToastContext';

function validateUrlValue(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter a destination URL.';
  }
  const candidate = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Only http:// and https:// URLs are supported.';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return 'Please enter a valid domain name (for example, https://example.com).';
    }
    return '';
  } catch {
    return 'Please enter a valid URL (for example, https://example.com).';
  }
}

export default function CreateShortUrlDialog({ open, onClose, onCreated }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const titleId = useId();
  const inputId = useId();
  const errorId = useId();
  const { showToast } = useToast();

  const [originalUrl, setOriginalUrl] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setOriginalUrl('');
      setFieldError('');
      setServerError('');
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationMsg = validateUrlValue(originalUrl);
    if (validationMsg) {
      setFieldError(validationMsg);
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setServerError('');
    try {
      const { data } = await api.post('/api/urls/shorten', {
        originalUrl: originalUrl.trim(),
      });
      showToast('Short URL created successfully!');
      onCreated(data);
      handleClose();
    } catch (err) {
      setServerError(extractApiError(err, 'Could not shorten that URL. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Link2 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 id={titleId} className="text-lg font-bold text-slate-900">
                Create new short link
              </h1>
              <p className="text-sm text-slate-500">Paste a long URL to generate a trackable short link.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {serverError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor={inputId} className="block text-sm font-semibold text-slate-700">
              Destination URL <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              ref={inputRef}
              id={inputId}
              name="originalUrl"
              type="url"
              required
              autoFocus
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="none"
              enterKeyHint="done"
              placeholder="https://example.com/very/long/path"
              value={originalUrl}
              aria-invalid={fieldError ? 'true' : 'false'}
              aria-describedby={fieldError ? errorId : undefined}
              onChange={(e) => {
                setOriginalUrl(e.target.value);
                if (fieldError) setFieldError('');
                if (serverError) setServerError('');
              }}
              onBlur={() => {
                if (originalUrl.trim()) {
                  setFieldError(validateUrlValue(originalUrl));
                }
              }}
              className={`mt-1.5 block w-full min-h-12 rounded-lg border px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 ${
                fieldError ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
              }`}
            />
            {fieldError && (
              <p id={errorId} className="mt-1.5 text-sm font-medium text-red-700">
                {fieldError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Creating…' : 'Create short URL'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
