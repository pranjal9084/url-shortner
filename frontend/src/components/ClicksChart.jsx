import { useMemo } from 'react';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { BarChart3 } from 'lucide-react';
import { formatShortDateLabel } from '../utils/date';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function ClicksChart({ dataPoints, title = 'Daily clicks', compact = false }) {
  const sorted = useMemo(() => {
    if (!Array.isArray(dataPoints)) return [];
    return [...dataPoints].sort((a, b) => a.clickDate.localeCompare(b.clickDate));
  }, [dataPoints]);

  if (sorted.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 text-center ${compact ? 'py-8' : 'py-14'}`}>
        <BarChart3 className="size-9 text-slate-400" aria-hidden="true" />
        <p className="mt-2.5 text-sm font-semibold text-slate-700">No clicks recorded in this date range</p>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Share your shortened links to start seeing daily click activity here.
        </p>
      </div>
    );
  }

  const chartData = {
    labels: sorted.map((item) => formatShortDateLabel(item.clickDate)),
    datasets: [
      {
        label: 'Clicks',
        data: sorted.map((item) => item.count),
        backgroundColor: 'rgba(37, 99, 235, 0.85)',
        hoverBackgroundColor: 'rgba(29, 78, 216, 0.95)',
        borderRadius: 6,
        barPercentage: 0.55,
        maxBarThickness: 44,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#475569',
          font: { size: 12 },
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          color: '#475569',
          font: { size: 12 },
        },
        grid: {
          color: 'rgba(226, 232, 240, 0.8)',
        },
      },
    },
  };

  return (
    <div className="space-y-3">
      <div className={compact ? 'h-52' : 'h-72'} role="img" aria-label={`${title} bar chart`}>
        <Bar data={chartData} options={options} />
      </div>

      <details className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
        <summary className="cursor-pointer font-medium text-slate-700 select-none">
          View data table ({sorted.length} {sorted.length === 1 ? 'day' : 'days'})
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="visually-hidden">{title}</caption>
            <thead>
              <tr className="border-b border-slate-200 text-slate-700">
                <th scope="col" className="py-1.5 pe-4 font-semibold">Date</th>
                <th scope="col" className="py-1.5 font-semibold">Clicks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {sorted.map((item) => (
                <tr key={item.clickDate}>
                  <td className="py-1.5 pe-4">{item.clickDate}</td>
                  <td className="py-1.5 font-medium text-slate-900">{item.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
