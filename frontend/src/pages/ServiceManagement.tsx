import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import {
  getServicesAll,
  createService,
  deleteService,
  toggleService
} from "../api/service.api";

interface Service {
  serviceId: string;
  serviceName: string;
  averageDuration: number;
  active: boolean;
}

export default function ServiceManagementPage() {

  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();

  const [services, setServices] = useState<Service[]>([]);
  const [serviceName, setServiceName] = useState("");
  const [duration, setDuration] = useState<number | string>("");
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
    if (!businessId || !serviceName.trim() || durVal <= 0) return;

    setLoading(true);

    await createService(
      businessId,
      serviceName,
      durVal
    );

    setServiceName("");
    setDuration("");
    await loadServices();
    setLoading(false);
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
      <div className="font-['Outfit'] pb-12 w-full max-w-4xl mx-auto">
        <button
          onClick={() => navigate(`/business/${businessId}/dashboard`)}
          className="group flex items-center gap-2 text-[14px] font-medium text-slate-500 hover:text-orange-500 transition-colors mb-8"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          Back to Dashboard
        </button>

        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Service Menu
          </h1>
          <p className="text-slate-500 font-medium text-[15px]">
            Define the services you offer and their estimated duration. Toggle services off when they're not available for the day.
          </p>
        </div>

        {/* Create Service Card */}
        <div className="relative group rounded-2xl bg-white border border-slate-200/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 mb-10 overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-orange-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          
          <h2 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2 relative z-10">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-100/50 text-orange-500 border border-orange-200/50 shadow-sm">
              ✨
            </span>
            Add New Service
          </h2>
          
          <div className="flex flex-col md:flex-row gap-4 relative z-10">
            <div className="flex-1">
              <label className="block text-[13px] font-bold text-slate-600 mb-1.5 ml-1">Service Name</label>
              <input
                type="text"
                placeholder="e.g. Haircut, Consultation"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-[15px] font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all shadow-sm"
              />
            </div>

            <div className="w-full md:w-48">
              <label className="block text-[13px] font-bold text-slate-600 mb-1.5 ml-1">Duration (mins)</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="e.g. 15"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-4 pr-10 py-3 text-[15px] font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all shadow-sm"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">min</span>
              </div>
            </div>

            <div className="flex items-end">
              <button
                onClick={handleCreate}
                disabled={loading || !serviceName.trim() || !duration}
                className="w-full md:w-auto h-[48px] bg-gradient-to-br from-orange-400 to-orange-600 text-white font-bold text-[15px] px-8 rounded-xl hover:shadow-[0_4px_20px_rgba(249,115,22,0.35)] hover:-translate-y-[1px] active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Create
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Services List Grid */}
        <h3 className="text-[14px] font-bold text-slate-400 uppercase tracking-wider mb-4 px-1">All Services</h3>
        
        {services.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 bg-slate-50/50 rounded-2xl border border-slate-200 border-dashed">
            <div className="w-16 h-16 mb-4 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center text-2xl">
              🧾
            </div>
            <p className="text-slate-600 font-bold mb-1">No services yet</p>
            <p className="text-slate-500 text-sm">Create your first service above to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service, idx) => {
              const isActive = service.active;
              return (
                <div
                  key={service.serviceId}
                  className={`group relative bg-white p-5 rounded-2xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:-translate-y-1 transition-all duration-300 ${
                    isActive
                      ? 'border-slate-200/80 hover:border-orange-500/30 hover:shadow-[0_8px_24px_rgb(249,115,22,0.06)]'
                      : 'border-slate-200/50 opacity-70'
                  }`}
                  style={{ animation: `fadeUp 0.4s ease-out ${idx * 0.05}s both` }}
                >
                  <button
                    onClick={() => handleDelete(service.serviceId)}
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-500 opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all transform hover:scale-105 active:scale-95"
                    title="Remove Service"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>

                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${
                    isActive
                      ? 'bg-orange-50 text-orange-500 border-orange-100/50'
                      : 'bg-slate-100 text-slate-400 border-slate-200/30'
                  }`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                      <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                  </div>
                  
                  <h3 className={`font-bold text-[16px] leading-tight mb-2 pr-6 line-clamp-2 ${
                    isActive ? 'text-slate-800' : 'text-slate-400'
                  }`}>
                    {service.serviceName}
                  </h3>
                  
                  <div className={`flex items-center gap-1.5 text-[13px] font-medium mt-auto ${
                    isActive ? 'text-slate-500' : 'text-slate-400'
                  }`}>
                    <span className="flex items-center justify-center w-5 h-5 rounded bg-slate-100">⏱</span>
                    {service.averageDuration} mins est.
                  </div>

                  {/* Toggle Switch */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${
                        isActive
                          ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse'
                          : 'bg-slate-400'
                      }`} />
                      <span className={`text-[13px] font-semibold ${
                        isActive ? 'text-emerald-600' : 'text-slate-400'
                      }`}>
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleToggle(service.serviceId)}
                      title={isActive ? "Mark as unavailable" : "Mark as available"}
                      className={`relative w-11 h-6 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer ${
                        isActive
                          ? 'bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500'
                          : 'bg-slate-300 hover:bg-slate-400 focus:ring-slate-400'
                      }`}
                    >
                      <span className={`absolute top-[2px] left-[2px] w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                        isActive ? 'translate-x-5' : 'translate-x-0'
                      }`} />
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
