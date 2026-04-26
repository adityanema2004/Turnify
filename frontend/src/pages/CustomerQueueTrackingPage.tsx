import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQueueItem } from "../api/customer.api";
import type { QueueItem } from "../types/queue";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

export default function CustomerQueueTrackingPage() {
  const { queueItemId } = useParams<{ queueItemId: string }>();
  const [item, setItem] = useState<QueueItem | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  const load = async () => {
    if (!queueItemId) return;
    const data = await getQueueItem(queueItemId);
    setItem(data);
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!item) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  const isFutureAppointment = Boolean(item.queueDate && item.queueDate > today);
  const formattedQueueDate = item.queueDate
    ? new Date(`${item.queueDate}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <h1 className="mb-6 text-2xl font-semibold">
          {isFutureAppointment ? "Your Appointment" : "Your Queue Status"}
        </h1>

        <div className="mb-6">
          <p className="text-sm text-slate-500">
            {isFutureAppointment ? "Reserved Position" : "Position"}
          </p>
          <p className="text-4xl font-bold text-slate-900">#{item.queuePosition}</p>
        </div>

        <div className="mb-4">
          <p className="text-sm text-slate-500">Status</p>
          <p
            className={`text-lg font-medium ${
              item.status === "SERVING" ? "text-emerald-600" : "text-slate-900"
            }`}
          >
            {item.status}
          </p>
        </div>

        {formattedQueueDate && (
          <p className="mt-4 text-sm text-slate-500">
            {isFutureAppointment ? "Appointment date" : "Queue date"}: {formattedQueueDate}
          </p>
        )}

        {item.estimatedStartTime && (
          <p className="mt-4 text-sm text-slate-500">
            Estimated start: {new Date(item.estimatedStartTime).toLocaleTimeString()}
          </p>
        )}

        {isFutureAppointment && !item.estimatedStartTime && (
          <p className="mt-4 text-sm text-slate-500">
            Your booking is confirmed. Live wait estimates will appear on your appointment day.
          </p>
        )}

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left">
          <p className="mb-3 text-sm font-medium text-slate-500">Services</p>
          <div className="space-y-2">
            {item.services.map((service) => (
              <div key={service.serviceId} className="flex items-center justify-between text-sm">
                <span className="text-slate-700">{service.serviceName}</span>
                <span className="font-medium text-slate-900">{formatCurrency(service.price)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="text-sm font-medium text-slate-500">
              {item.status === "COMPLETED" ? "Final total" : "Estimated total"}
            </span>
            <span className="text-lg font-semibold text-orange-600">
              {formatCurrency(item.totalCost)}
            </span>
          </div>

          {item.completedAt && (
            <p className="mt-3 text-xs text-slate-500">
              Completed on {new Date(item.completedAt).toLocaleString()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
