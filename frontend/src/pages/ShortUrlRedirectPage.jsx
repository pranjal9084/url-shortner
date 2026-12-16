import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { BACKEND_URL } from '../api/api';

export default function ShortUrlRedirectPage() {
  const { shortUrl } = useParams();

  useEffect(() => {
    document.title = 'Redirecting… | Linklytics';
    if (shortUrl) {
      window.location.replace(`${BACKEND_URL}/${encodeURIComponent(shortUrl)}`);
    }
  }, [shortUrl]);

  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="text-xl font-bold text-slate-900">Redirecting…</h1>
      <p className="mt-2 text-sm text-slate-600">
        Taking you to your destination URL. If nothing happens,{' '}
        <a
          href={`${BACKEND_URL}/${encodeURIComponent(shortUrl || '')}`}
          className="font-semibold text-blue-600 hover:underline"
        >
          click here
        </a>
        .
      </p>
    </div>
  );
}
