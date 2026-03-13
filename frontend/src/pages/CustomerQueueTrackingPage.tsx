import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQueueItem } from "../api/customer.api";

export default function CustomerQueueTrackingPage() {

  const { queueItemId } = useParams<{ queueItemId: string }>();
  const [item, setItem] = useState<any>(null);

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
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">

        <h1 className="text-2xl font-semibold mb-6">
          Your Queue Status
        </h1>

        <div className="mb-6">
          <p className="text-sm text-slate-500">Position</p>
          <p className="text-4xl font-bold text-slate-900">
            #{item.queuePosition}
          </p>
        </div>

        <div className="mb-4">
          <p className="text-sm text-slate-500">Status</p>
          <p className={`text-lg font-medium ${
            item.status === "SERVING"
              ? "text-emerald-600"
              : "text-slate-900"
          }`}>
            {item.status}
          </p>
        </div>

        {item.estimatedStartTime && (
          <p className="text-sm text-slate-500 mt-4">
            Estimated start: {new Date(item.estimatedStartTime).toLocaleTimeString()}
          </p>
        )}

      </div>

    </div>
  );
}
