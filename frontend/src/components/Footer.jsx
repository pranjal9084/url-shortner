import { Link } from 'react-router-dom';
import { Link2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <Link2 className="size-4 text-blue-600" aria-hidden="true" />
          <span>Linklytics</span>
          <span className="font-normal text-slate-500">— URL Shortener &amp; Analytics</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-slate-900">
            Home
          </Link>
          <Link to="/about" className="hover:text-slate-900">
            About
          </Link>
          <Link to="/dashboard" className="hover:text-slate-900">
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
