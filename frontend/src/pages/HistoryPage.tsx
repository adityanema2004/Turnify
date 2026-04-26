import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { getHistory } from "../api/history.api";
import type { HistoryResponse } from "../types/history";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

const toDateInputValue = (date: Date) => date.toISOString().split("T")[0];

const formatDateTime = (iso: string) => {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch { return iso; }
};

const formatDate = (dateStr: string) => {
  try {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
      weekday: "short", day: "numeric", month: "short", year: "numeric",
    });
  } catch { return dateStr; }
};

export default function HistoryPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();

  const today = new Date();
  const defaultFrom = new Date();
  defaultFrom.setDate(today.getDate() - 29);

  const [fromDate, setFromDate] = useState(toDateInputValue(defaultFrom));
  const [toDate, setToDate] = useState(toDateInputValue(today));
  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getHistory(fromDate, toDate);
        setHistory(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || "Failed to load history");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [fromDate, toDate]);

  if (!businessId) return null;

  const isResourceType = history?.entries?.some(e => e.bookingType === "RESOURCE") ?? false;

  return (
    <AppLayout title="Business History">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .hist-root { font-family: 'Inter', sans-serif; color: #111827; }
        .hist-entry-card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 20px 22px;
          transition: box-shadow 0.2s, transform 0.2s;
        }
        .hist-entry-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.07); transform: translateY(-1px); }
        .hist-badge {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 3px 10px; border-radius: 999px;
          font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
        }
        .hist-badge.queue { background: #fff7ed; color: #ea6c00; }
        .hist-badge.resource { background: #f0fdf4; color: #15803d; }
        .hist-service-tag {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 12px; border-radius: 10px;
          background: #f9fafb; border: 1px solid #e5e7eb;
          font-size: 13px; color: #374151; font-weight: 500;
        }
        .hist-metric-card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 20px 22px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
      `}</style>
      <div className="hist-root mx-auto w-full max-w-6xl pb-12">
        <button
          onClick={() => navigate(`/business/${businessId}/dashboard`)}
          className="group mb-8 flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-orange-500"
        >
          <span className="transition-transform group-hover:-translate-x-1">←</span>
          Back to Dashboard
        </button>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">History & Earnings</h1>
            <p className="mt-1 text-sm text-slate-500">
              {isResourceType
                ? "Review completed slot bookings and revenue for any date range."
                : "Review completed customers and earnings for any date range."}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-600">
              From
              <input
                type="date" value={fromDate} max={toDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-800 outline-none transition focus:border-orange-400 focus:bg-white"
              />
            </label>
            <label className="text-sm font-semibold text-slate-600">
              To
              <input
                type="date" value={toDate} min={fromDate}
                onChange={(e) => setToDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-800 outline-none transition focus:border-orange-400 focus:bg-white"
              />
            </label>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {/* Metrics */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="hist-metric-card">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Total Earnings</div>
            <div className="mt-3 text-2xl font-bold tracking-tight text-orange-600">
              {loading ? "—" : formatCurrency(history?.totalEarnings ?? 0)}
            </div>
          </div>
          <div className="hist-metric-card">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {isResourceType ? "Completed Bookings" : "Completed Customers"}
            </div>
            <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {loading ? "—" : String(history?.customerCount ?? 0)}
            </div>
          </div>
          <div className="hist-metric-card">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Date Range</div>
            <div className="mt-3 text-sm font-bold tracking-tight text-slate-700">
              {loading ? "—" : `${history?.fromDate ?? fromDate} → ${history?.toDate ?? toDate}`}
            </div>
          </div>
        </div>

        {/* Entries List */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              {isResourceType ? "Slot Bookings" : "Completed Customers"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isResourceType
                ? "All confirmed and completed resource bookings in this date range."
                : "Each completed visit includes services, cost, and completion time."}
            </p>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : !history || history.entries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">
              <div className="text-4xl mb-3">📋</div>
              <p className="text-sm font-semibold text-slate-600">No records in this date range.</p>
              <p className="mt-1 text-sm text-slate-400">Try expanding the dates.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.entries.map((entry) => (
                <div key={String(entry.queueItemId)} className="hist-entry-card">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="text-lg font-bold text-slate-900">{entry.customerName}</div>
                        {entry.bookingType && (
                          <span className={`hist-badge ${entry.bookingType === "RESOURCE" ? "resource" : "queue"}`}>
                            {entry.bookingType === "RESOURCE" ? "🏢 Slot Booking" : "📋 Queue"}
                          </span>
                        )}
                        {entry.bookingToken && (
                          <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">
                            {entry.bookingToken}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-sm font-medium text-slate-500">
                        {entry.customerPhone || "No phone number"}
                      </div>
                      {entry.bookingDate ? (
                        <div className="mt-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          📅 {formatDate(entry.bookingDate)}
                        </div>
                      ) : (
                        <div className="mt-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          Completed {formatDateTime(entry.completedAt)}
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl bg-orange-50 border border-orange-100 px-5 py-3 text-right min-w-[130px]">
                      <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Total</div>
                      <div className="mt-1 text-2xl font-bold text-orange-600">
                        {formatCurrency(entry.totalCost)}
                      </div>
                    </div>
                  </div>

                  {entry.services && entry.services.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {entry.services.map((service, idx) => (
                        <div
                          key={`${String(entry.queueItemId)}-${idx}`}
                          className="hist-service-tag"
                        >
                          <span className="font-semibold text-slate-700">{service.serviceName}</span>
                          {service.duration > 0 && (
                            <span className="text-slate-400">· {service.duration} min</span>
                          )}
                          <span className="font-bold text-orange-600">{formatCurrency(service.price)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
