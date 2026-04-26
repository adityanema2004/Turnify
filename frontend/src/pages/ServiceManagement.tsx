import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import {
  createService,
  deleteService,
  getServicesAll,
  toggleService,
} from "../api/service.api";
import type { Service } from "../types/service";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

export default function ServiceManagementPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();

  const [services, setServices] = useState<Service[]>([]);
  const [serviceName, setServiceName] = useState("");
  const [duration, setDuration] = useState<number | string>("");
  const [price, setPrice] = useState<number | string>("");
  const [loading, setLoading] = useState(false);

  const loadServices = async () => {
    if (!businessId) return;
    const data = await getServicesAll(businessId);
    setServices(data);
  };

  useEffect(() => {
    loadServices();
  }, [businessId]);

  const handleCreate = async () => {
    const durVal = Number(duration);
    const priceVal = Number(price);

    if (!businessId || !serviceName.trim() || durVal <= 0 || priceVal < 0) {
      return;
    }

    setLoading(true);

    try {
      await createService(businessId, serviceName.trim(), durVal, priceVal);
      setServiceName("");
      setDuration("");
      setPrice("");
      await loadServices();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteService(id);
    await loadServices();
  };

  const handleToggle = async (id: string) => {
    await toggleService(id);
    await loadServices();
  };

  if (!businessId) return null;

  return (
    <AppLayout title="Service Management">
      <div className="mx-auto w-full max-w-5xl pb-12 font-['Outfit']">
        <button
          onClick={() => navigate(`/business/${businessId}/dashboard`)}
          className="group mb-8 flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-orange-500"
        >
          <span className="transition-transform group-hover:-translate-x-1">←</span>
          Back to Dashboard
        </button>

        <div className="mb-10">
          <h1 className="mb-2 text-3xl font-bold tracking-tight text-slate-900">
            Service Menu
          </h1>
          <p className="text-[15px] font-medium text-slate-500">
            Define the services you offer, how long they take, and what they cost.
          </p>
        </div>

        <div className="relative mb-10 overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="pointer-events-none absolute right-0 top-0 -mr-16 -mt-16 rounded-full bg-orange-500/5 p-32 blur-3xl" />

          <h2 className="relative z-10 mb-5 flex items-center gap-2 text-lg font-bold text-slate-800">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-orange-200/50 bg-orange-100/50 text-orange-500 shadow-sm">
              +
            </span>
            Add New Service
          </h2>

          <div className="relative z-10 flex flex-col gap-4 md:flex-row">
            <div className="flex-1">
              <label className="ml-1 mb-1.5 block text-[13px] font-bold text-slate-600">
                Service Name
              </label>
              <input
                type="text"
                placeholder="e.g. Haircut, Consultation"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-[15px] font-medium placeholder-slate-400 shadow-sm transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <div className="w-full md:w-44">
              <label className="ml-1 mb-1.5 block text-[13px] font-bold text-slate-600">
                Duration (mins)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 15"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-4 pr-10 text-[15px] font-medium placeholder-slate-400 shadow-sm transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                  min
                </span>
              </div>
            </div>

            <div className="w-full md:w-44">
              <label className="ml-1 mb-1.5 block text-[13px] font-bold text-slate-600">
                Price
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                  Rs
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 299"
                  value={price}
                  onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-[15px] font-medium placeholder-slate-400 shadow-sm transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <div className="flex items-end">
              <button
                onClick={handleCreate}
                disabled={loading || !serviceName.trim() || !duration || price === ""}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 px-8 text-[15px] font-bold text-white transition-all hover:-translate-y-[1px] hover:shadow-[0_4px_20px_rgba(249,115,22,0.35)] active:translate-y-[1px] active:shadow-none disabled:pointer-events-none disabled:opacity-50 md:w-auto"
              >
                {loading ? "Creating..." : "Create"}
              </button>
            </div>
          </div>
        </div>

        <h3 className="mb-4 px-1 text-[14px] font-bold uppercase tracking-wider text-slate-400">
          All Services
        </h3>

        {services.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-16">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-2xl font-bold text-orange-500">
              S
            </div>
            <p className="mb-1 font-bold text-slate-600">No services yet</p>
            <p className="text-sm text-slate-500">Create your first service above to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, idx) => {
              const isActive = service.active;

              return (
                <div
                  key={service.serviceId}
                  className={`group relative rounded-2xl border bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] transition-all duration-300 hover:-translate-y-1 ${
                    isActive
                      ? "border-slate-200/80 hover:border-orange-500/30 hover:shadow-[0_8px_24px_rgb(249,115,22,0.06)]"
                      : "border-slate-200/50 opacity-70"
                  }`}
                  style={{ animation: `fadeUp 0.4s ease-out ${idx * 0.05}s both` }}
                >
                  <button
                    onClick={() => handleDelete(service.serviceId)}
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 opacity-0 transition-all hover:scale-105 hover:bg-red-500 hover:text-white active:scale-95 group-hover:opacity-100"
                    title="Remove Service"
                  >
                    ×
                  </button>

                  <div
                    className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-bold ${
                      isActive
                        ? "border-orange-100/50 bg-orange-50 text-orange-500"
                        : "border-slate-200/30 bg-slate-100 text-slate-400"
                    }`}
                  >
                    S
                  </div>

                  <h3
                    className={`mb-2 pr-6 text-[16px] font-bold leading-tight ${
                      isActive ? "text-slate-800" : "text-slate-400"
                    }`}
                  >
                    {service.serviceName}
                  </h3>

                  <div
                    className={`flex items-center gap-1.5 text-[13px] font-medium ${
                      isActive ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[11px]">
                      T
                    </span>
                    {service.averageDuration} mins est.
                  </div>

                  <div
                    className={`mt-2 flex items-center gap-1.5 text-[13px] font-semibold ${
                      isActive ? "text-orange-600" : "text-slate-400"
                    }`}
                  >
                    <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[11px] text-orange-500">
                      Rs
                    </span>
                    {formatCurrency(service.price)}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive
                            ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                            : "bg-slate-400"
                        }`}
                      />
                      <span
                        className={`text-[13px] font-semibold ${
                          isActive ? "text-emerald-600" : "text-slate-400"
                        }`}
                      >
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <button
                      onClick={() => handleToggle(service.serviceId)}
                      title={isActive ? "Mark as unavailable" : "Mark as available"}
                      className={`relative h-6 w-11 cursor-pointer rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        isActive
                          ? "bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500"
                          : "bg-slate-300 hover:bg-slate-400 focus:ring-slate-400"
                      }`}
                    >
                      <span
                        className={`absolute left-[2px] top-[2px] h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ${
                          isActive ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </AppLayout>
  );
}
