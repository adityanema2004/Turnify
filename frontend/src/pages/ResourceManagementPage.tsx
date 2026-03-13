import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import {
  getResources,
  createResource,
  deleteResource,
  makeResourceAvailable,
  toggleResource
} from "../api/resource.api";

interface Resource {
  resourceId: string;
  name: string;
  status: string;
}

export default function ResourceManagementPage() {

  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();

  const [resources, setResources] = useState<Resource[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const loadResources = async () => {
    if (!businessId) return;
    const data = await getResources(businessId);
    setResources(data);
  };

  useEffect(() => {
    loadResources();
  }, [businessId]);

  const handleCreate = async () => {
    if (!businessId || !name.trim()) return;

    setLoading(true);

    try {
      await createResource(businessId, name);
      setName("");
      await loadResources();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteResource(id);
    await loadResources();
  };

  const handleMakeAvailable = async (id: string) => {
    await makeResourceAvailable(id);
    await loadResources();
  };

  const handleToggle = async (id: string) => {
    await toggleResource(id);
    await loadResources();
  };

  if (!businessId) return null;

  return (
    <AppLayout title="Resource Management">
      <div className="font-['Outfit'] pb-12 w-full max-w-4xl mx-auto">
        <button
          onClick={() => navigate(`/business/${businessId}/dashboard`)}
          className="group flex items-center gap-2 text-[14px] font-medium text-slate-500 hover:text-indigo-500 transition-colors mb-8"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          Back to Dashboard
        </button>

        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Resource Management
          </h1>
          <p className="text-slate-500 font-medium text-[15px]">
            Manage your staff, rooms, or stations. Toggle availability when a resource is unavailable for the day.
          </p>
        </div>

        {/* Create Resource Card */}
        <div className="relative group rounded-2xl bg-white border border-slate-200/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 mb-10 overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-indigo-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          
          <h2 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2 relative z-10">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-100/50 text-indigo-500 border border-indigo-200/50 shadow-sm">
              👨‍💻
            </span>
            Add New Resource
          </h2>
          
          <div className="flex flex-col md:flex-row gap-4 relative z-10">
            <div className="flex-1">
              <label className="block text-[13px] font-bold text-slate-600 mb-1.5 ml-1">Resource Name</label>
              <input
                type="text"
                placeholder="e.g. Dr. Smith, Chair 3, Room B"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-[15px] font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition-all shadow-sm"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleCreate}
                disabled={loading || !name.trim()}
                className="w-full md:w-auto h-[48px] bg-gradient-to-br from-indigo-500 to-indigo-700 text-white font-bold text-[15px] px-8 rounded-xl hover:shadow-[0_4px_20px_rgba(99,102,241,0.35)] hover:-translate-y-[1px] active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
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
                    Add Resource
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Resources List Grid */}
        <h3 className="text-[14px] font-bold text-slate-400 uppercase tracking-wider mb-4 px-1">All Resources ({resources.length})</h3>
        
        {resources.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 bg-slate-50/50 rounded-2xl border border-slate-200 border-dashed animate-pulse">
            <div className="w-16 h-16 mb-4 bg-indigo-100 text-indigo-500 rounded-full flex items-center justify-center text-2xl">
              🏢
            </div>
            <p className="text-slate-600 font-bold mb-1">No resources yet</p>
            <p className="text-slate-500 text-sm">Add a resource above to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources.map((resource, idx) => {
              const isAvailable = resource.status === "AVAILABLE";
              const isBusy = resource.status === "BUSY";
              const isInactive = resource.status === "INACTIVE";
              return (
                <div
                  key={resource.resourceId}
                  className={`group relative bg-white p-5 rounded-2xl border shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:-translate-y-1 transition-all duration-300 ${
                    isInactive
                      ? 'border-slate-200/50 opacity-75'
                      : 'border-slate-200/80 hover:border-indigo-500/30 hover:shadow-[0_8px_24px_rgb(99,102,241,0.08)]'
                  }`}
                  style={{ animation: `fadeUp 0.4s ease-out ${idx * 0.05}s both` }}
                >
                  <button
                    onClick={() => handleDelete(resource.resourceId)}
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-500 opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all transform hover:scale-105 active:scale-95"
                    title="Remove Resource"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>

                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-xl border flex items-center justify-center text-xl shadow-inner ${
                      isInactive
                        ? 'bg-slate-100/50 border-slate-200/30'
                        : 'bg-slate-100/80 border-slate-200/50'
                    }`}>
                      🧑‍⚕️
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold text-[16px] leading-tight line-clamp-1 pr-4 ${
                        isInactive ? 'text-slate-400' : 'text-slate-800'
                      }`}>
                        {resource.name}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          isAvailable
                            ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse'
                            : isBusy
                              ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                              : 'bg-slate-400'
                        }`} />
                        <span className={`text-[12px] font-bold tracking-wide ${
                          isAvailable
                            ? 'text-emerald-600'
                            : isBusy
                              ? 'text-amber-600'
                              : 'text-slate-400'
                        }`}>
                          {isAvailable ? 'AVAILABLE' : isBusy ? 'BUSY' : 'UNAVAILABLE'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Toggle Switch */}
                  <div className="flex items-center justify-between mt-2 pt-3 border-t border-slate-100">
                    <span className={`text-[13px] font-semibold ${
                      isInactive ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      {isInactive ? 'Unavailable today' : 'Available'}
                    </span>
                    <button
                      onClick={() => isBusy ? undefined : handleToggle(resource.resourceId)}
                      disabled={isBusy}
                      title={isBusy ? "Cannot disable while busy" : (isInactive ? "Mark as available" : "Mark as unavailable")}
                      className={`relative w-11 h-6 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        isBusy
                          ? 'bg-amber-200 cursor-not-allowed focus:ring-amber-300'
                          : isInactive
                            ? 'bg-slate-300 hover:bg-slate-400 cursor-pointer focus:ring-slate-400'
                            : 'bg-emerald-500 hover:bg-emerald-600 cursor-pointer focus:ring-emerald-500'
                      }`}
                    >
                      <span className={`absolute top-[2px] left-[2px] w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                        isInactive ? 'translate-x-0' : 'translate-x-5'
                      }`} />
                    </button>
                  </div>
                  
                  {resource.status === "BUSY" && (
                    <button
                      onClick={() => handleMakeAvailable(resource.resourceId)}
                      className="w-full mt-3 py-2 px-4 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 font-bold text-[13px] transition-colors border border-emerald-200/50"
                    >
                      Make Available
                    </button>
                  )}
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