import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQueueItem } from "../api/queue.api";
import type { QueueItem } from "../types/queue";

export default function CustomerQueueStatusPage() {
  const { queueItemId } = useParams<{ queueItemId: string }>();
  const [item, setItem] = useState<QueueItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!queueItemId) return;

    const load = async () => {
      const data = await getQueueItem(queueItemId);
      setItem(data);
      setLoading(false);
    };

    load();

    // 🔄 auto refresh
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [queueItemId]);

  if (loading || !item) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading your queue status…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 flex justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-6 text-center">
        <h1 className="text-xl font-semibold text-slate-900 mb-2">
          Turnify
        </h1>

        <p className="text-sm text-slate-500 mb-6">
          Hi {item.customerName} 👋
        </p>

        <StatusBadge status={item.status} />

        <div className="mt-6">
          <p className="text-sm text-slate-500">Your Position</p>
          <p className="text-4xl font-bold text-slate-900">
            #{item.queuePosition}
          </p>
        </div>

        <div className="mt-6 text-sm text-slate-600">
          {item.services.map(s => s.serviceName).join(" • ")}
        </div>

        <div className="mt-2 text-slate-500">
          ⏱ ~{item.totalServiceDuration} mins
        </div>

        <p className="mt-6 text-xs text-slate-400">
          Auto-updating every few seconds
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color =
    status === "WAITING"
      ? "bg-yellow-100 text-yellow-700"
      : status === "SERVING"
      ? "bg-blue-100 text-blue-700"
      : "bg-green-100 text-green-700";

  return (
    <span
      className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${color}`}
    >
      {status}
    </span>
  );
}
