import { BACKEND_URL } from '../api/api';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Globe, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant URL Shortening',
    description:
      'Turn unwieldy links into clean, memorable 8-character short URLs in a single click.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Click Analytics',
    description:
      'Monitor total clicks across all links and inspect per-link daily click trends over custom date ranges.',
  },
  {
    icon: ShieldCheck,
    title: 'JWT-Secured Accounts',
    description:
      'Your links and analytics are tied privately to your authenticated account with encrypted credentials.',
  },
  {
    icon: Globe,
    title: 'Fast 302 Redirection',
    description:
      'Direct Spring Boot redirection records every visit and sends visitors straight to your destination.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = 'Linklytics | Shorten URLs & Track Analytics';
  }, []);

  return (
    <div className="bg-gradient-to-b from-white via-slate-50 to-white">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold tracking-wide text-blue-700">
              Spring Boot + React Full-Stack URL Shortener
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Simplify URLs,{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                amplify every click.
              </span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-slate-600">
              Linklytics makes it effortless to create compact, shareable links and track how your
              audience engages with them day by day from one clean dashboard.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                to={isAuthenticated ? '/about' : '/login'}
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {isAuthenticated ? 'Learn More' : 'Sign In'}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Live Preview
                </p>
                <p className="mt-0.5 text-base font-bold text-slate-900">Link Performance</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                +248 clicks this week
              </span>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Original URL</p>
                <p className="mt-1 truncate text-sm text-slate-700">
                  https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement
                </p>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                <div>
                  <p className="text-xs font-medium text-blue-700">Shortened Link</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-blue-900">
                    {BACKEND_URL}/aB9xK2mP
                  </p>
                </div>
                <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-xs">
                  142 clicks
                </span>
              </div>
              <div className="grid grid-cols-7 items-end gap-2 pt-3" aria-hidden="true">
                {[35, 58, 44, 80, 68, 95, 76].map((height, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1.5">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-blue-600 to-indigo-500"
                      style={{ height: `${height}px` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="features-heading" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 id="features-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Everything you need to manage links at scale
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Built for speed, clarity, and reliable click tracking across every campaign.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
