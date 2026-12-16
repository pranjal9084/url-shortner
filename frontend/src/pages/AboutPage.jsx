import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Lock, Rocket, Share2 } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Share2,
    title: 'Clean Short Links',
    text: 'Every URL receives a unique 8-character identifier backed by MySQL persistence and instant HTTP 302 redirects.',
  },
  {
    icon: BarChart3,
    title: 'Actionable Analytics',
    text: 'Track aggregate daily clicks across your entire account or drill down into individual link performance.',
  },
  {
    icon: Lock,
    title: 'Private by Default',
    text: 'Stateless JWT authentication ensures only you can view, create, and inspect analytics for your shortened links.',
  },
  {
    icon: Rocket,
    title: 'Modern Full-Stack Architecture',
    text: 'Powered by Spring Boot, Spring Security, JPA/Hibernate on the backend and React + Vite + Chart.js on the frontend.',
  },
];

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About | Linklytics';
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="space-y-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          About Linklytics
        </h1>
        <p className="text-lg leading-relaxed text-slate-600">
          Linklytics is a full-stack URL shortener and click analytics platform designed to make link
          sharing simple, measurable, and secure.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <section
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.text}</p>
            </section>
          );
        })}
      </div>

      <div className="mt-10 rounded-2xl border border-blue-200 bg-blue-50/60 p-6 sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Ready to shorten your first link?</h2>
          <p className="mt-1 text-sm text-slate-600">
            Create an account or head straight to your dashboard.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 sm:mt-0"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
