import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Link2, MousePointerClick, Plus, RefreshCw, Search } from 'lucide-react';
import api, { extractApiError } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDefaultDateRange } from '../utils/date';
import ClicksChart from '../components/ClicksChart';
import CreateShortUrlDialog from '../components/CreateShortUrlDialog';
import ShortUrlCard from '../components/ShortUrlCard';

export default function DashboardPage() {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const searchId = useId();
  const startId = useId();
  const endId = useId();

  const defaultRange = useMemo(() => getDefaultDateRange(30), []);
  const [startDate, setStartDate] = useState(defaultRange.startDate);
  const [endDate, setEndDate] = useState(defaultRange.endDate);

  const [urls, setUrls] = useState([]);
  const [totalClicksMap, setTotalClicksMap] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    document.title = 'Dashboard | Linklytics';
  }, []);

  const fetchDashboardData = useCallback(async () => {
    if (startDate > endDate) {
      setError('Start date cannot be after end date.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [urlsRes, clicksRes] = await Promise.all([
        api.get('/api/urls/myurls'),
        api.get('/api/urls/totalClicks', {
          params: { startDate, endDate },
        }),
      ]);
      setUrls(Array.isArray(urlsRes.data) ? urlsRes.data : []);
      setTotalClicksMap(clicksRes.data && typeof clicksRes.data === 'object' ? clicksRes.data : {});
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        showToast('Your session has expired. Please sign in again.', 'error');
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setError(extractApiError(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, logout, navigate, showToast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const totalClicksDataPoints = useMemo(() => {
    return Object.entries(totalClicksMap).map(([clickDate, count]) => ({
      clickDate,
      count: Number(count) || 0,
    }));
  }, [totalClicksMap]);

  const totalClicksInRange = useMemo(
    () => totalClicksDataPoints.reduce((sum, point) => sum + point.count, 0),
    [totalClicksDataPoints]
  );

  const allTimeClicks = useMemo(
    () => urls.reduce((sum, item) => sum + (Number(item.clickCount) || 0), 0),
    [urls]
  );

  const filteredUrls = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return urls;
    return urls.filter(
      (item) =>
        item.originalUrl?.toLowerCase().includes(q) ||
        item.shortUrl?.toLowerCase().includes(q)
    );
  }, [urls, searchQuery]);

  const handleCreated = (newMapping) => {
    setUrls((prev) => [newMapping, ...prev]);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            URL Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create short links, copy them in one click, and monitor daily engagement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setCreateDialogOpen(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700"
          >
            <Plus className="size-4" aria-hidden="true" />
            Create new short URL
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Summary Metrics */}
      <section aria-label="Summary metrics" className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Links</span>
            <Link2 className="size-5 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{urls.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Clicks (Selected Range)</span>
            <BarChart3 className="size-5 text-indigo-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{totalClicksInRange}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">All-Time Total Clicks</span>
            <MousePointerClick className="size-5 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{allTimeClicks}</p>
        </div>
      </section>

      {/* Aggregate Clicks Chart */}
      <section aria-labelledby="chart-heading" className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="chart-heading" className="text-lg font-bold text-slate-900">
              Total Clicks Overview
            </h2>
            <p className="text-sm text-slate-500">
              Daily aggregated clicks across all of your shortened links.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor={startId} className="block text-xs font-semibold text-slate-600">
                Start date
              </label>
              <input
                id={startId}
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 block min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800"
              />
            </div>
            <div>
              <label htmlFor={endId} className="block text-xs font-semibold text-slate-600">
                End date
              </label>
              <input
                id={endId}
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 block min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-500">
            <progress className="sr-only">Loading dashboard chart</progress>
            Loading click statistics…
          </div>
        ) : (
          <ClicksChart dataPoints={totalClicksDataPoints} title="Total clicks by day" />
        )}
      </section>

      {/* Links List */}
      <section aria-labelledby="links-heading" className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="links-heading" className="text-lg font-bold text-slate-900">
            Your Shortened URLs ({filteredUrls.length})
          </h2>

          <search className="w-full sm:max-w-xs">
            <label htmlFor={searchId} className="visually-hidden">
              Filter links by URL or short code
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute inset-bs-1/2 inset-is-3 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by URL or short code…"
                spellCheck={false}
                autoCorrect="off"
                autoCapitalize="none"
                className="block w-full min-h-10 rounded-xl border border-slate-300 bg-white py-2 pe-3 ps-9 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </search>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading your links…
          </div>
        ) : filteredUrls.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Link2 className="mx-auto size-10 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-slate-800">
              {urls.length === 0 ? 'You have not shortened any URLs yet' : 'No matching links found'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {urls.length === 0
                ? 'Create your first short link to start tracking clicks.'
                : 'Try adjusting your search filter.'}
            </p>
            {urls.length === 0 && (
              <button
                type="button"
                onClick={() => setCreateDialogOpen(true)}
                className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="size-4" aria-hidden="true" />
                Create your first short URL
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredUrls.map((item) => (
              <ShortUrlCard
                key={item.id ?? item.shortUrl}
                item={item}
                startDate={startDate}
                endDate={endDate}
              />
            ))}
          </div>
        )}
      </section>

      <CreateShortUrlDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
