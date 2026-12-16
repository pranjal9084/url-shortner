import { useId, useState } from 'react';
import { BarChart2, Calendar, Check, Copy, ExternalLink, MousePointerClick } from 'lucide-react';
import api, { BACKEND_URL, extractApiError } from '../api/api';
import { useToast } from '../context/ToastContext';
import { formatReadableDate } from '../utils/date';
import ClicksChart from './ClicksChart';

export default function ShortUrlCard({ item, startDate, endDate }) {
  const { showToast } = useToast();
  const analyticsPanelId = useId();

  const [copied, setCopied] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [analyticsError, setAnalyticsError] = useState('');
  const [analyticsData, setAnalyticsData] = useState([]);

  const fullShortUrl = `${BACKEND_URL}/${item.shortUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullShortUrl);
      setCopied(true);
      showToast(`Copied ${fullShortUrl} to clipboard`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Unable to copy automatically. Please copy the link manually.', 'error');
    }
  };

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    setAnalyticsError('');
    try {
      const { data } = await api.get(`/api/urls/analytics/${encodeURIComponent(item.shortUrl)}`, {
        params: {
          startDate: `${startDate}T00:00:00`,
          endDate: `${endDate}T23:59:59`,
        },
      });
      setAnalyticsData(Array.isArray(data) ? data : []);
    } catch (err) {
      setAnalyticsError(extractApiError(err, 'Failed to load link analytics.'));
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const toggleAnalytics = () => {
    const nextOpen = !analyticsOpen;
    setAnalyticsOpen(nextOpen);
    if (nextOpen) {
      fetchAnalytics();
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={fullShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 truncate font-mono text-base font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              <span className="truncate">{fullShortUrl}</span>
              <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
              <span className="visually-hidden">(opens in new tab)</span>
            </a>
          </div>

          <p className="truncate text-sm text-slate-600" title={item.originalUrl}>
            {item.originalUrl}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <MousePointerClick className="size-3.5" aria-hidden="true" />
              {item.clickCount} {item.clickCount === 1 ? 'click' : 'clicks'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" aria-hidden="true" />
              Created {formatReadableDate(item.createdDate)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
              copied
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <button
            type="button"
            onClick={toggleAnalytics}
            aria-expanded={analyticsOpen}
            aria-controls={analyticsPanelId}
            className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              analyticsOpen
                ? 'bg-slate-900 text-white'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            <BarChart2 className="size-4" aria-hidden="true" />
            {analyticsOpen ? 'Hide analytics' : 'Analytics'}
          </button>
        </div>
      </div>

      {analyticsOpen && (
        <div id={analyticsPanelId} className="mt-5 border-t border-slate-100 pt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-800">
              Click activity ({startDate} to {endDate})
            </h3>
            <button
              type="button"
              onClick={fetchAnalytics}
              disabled={loadingAnalytics}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
            >
              {loadingAnalytics ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {loadingAnalytics ? (
            <div className="flex items-center justify-center py-10 text-sm text-slate-500">
              <progress className="sr-only">Loading analytics</progress>
              Loading click analytics…
            </div>
          ) : analyticsError ? (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {analyticsError}
            </div>
          ) : (
            <ClicksChart
              dataPoints={analyticsData}
              title={`Clicks for ${item.shortUrl}`}
              compact
            />
          )}
        </div>
      )}
    </article>
  );
}
