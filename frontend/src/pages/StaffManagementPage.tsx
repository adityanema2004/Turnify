import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { createStaffUser, getStaffUsers } from "../api/auth.api";
import type { StaffUser } from "../types/auth";

export default function StaffManagementPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();

  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStaff = async () => {
    try {
      const data = await getStaffUsers();
      setStaff(data);
    } catch (err) {
      console.error("Failed to load staff", err);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleCreate = async () => {
    if (!name.trim() || !email.trim() || password.length < 8) {
      setError("Name, email, and an 8+ character password are required");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createStaffUser(name.trim(), email.trim(), password);
      setName("");
      setEmail("");
      setPassword("");
      await loadStaff();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create staff user");
    } finally {
      setLoading(false);
    }
  };

  if (!businessId) return null;

  return (
    <AppLayout title="Staff Management">
      <div className="font-['Outfit'] pb-12 w-full max-w-5xl mx-auto">
        <button
          onClick={() => navigate(`/business/${businessId}/dashboard`)}
          className="group flex items-center gap-2 text-[14px] font-medium text-slate-500 hover:text-orange-500 transition-colors mb-8"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          Back to Dashboard
        </button>

        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Staff Access
          </h1>
          <p className="text-slate-500 font-medium text-[15px]">
            Create team logins for queue operations without giving access to owner-only settings.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-10">
          <h2 className="text-lg font-bold text-slate-800 mb-5">Add Staff Member</h2>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Staff name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-[15px] font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
            <input
              type="email"
              placeholder="staff@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-[15px] font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Temporary password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 pr-20 text-[15px] font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-slate-700"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-slate-500">
              Staff can access the dashboard, live queue, and manual customer add flow.
            </p>
            <button
              onClick={handleCreate}
              disabled={loading}
              className="h-[48px] bg-gradient-to-br from-orange-400 to-orange-600 text-white font-bold text-[15px] px-8 rounded-xl hover:shadow-[0_4px_20px_rgba(249,115,22,0.35)] hover:-translate-y-[1px] active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? "Creating..." : "Create Staff Login"}
            </button>
          </div>
        </div>

        <div>
          <div className="mb-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Dashboard access</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Live queue actions</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Manual customer add</span>
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">No services/resources/staff admin</span>
          </div>
          <h3 className="text-[14px] font-bold text-slate-400 uppercase tracking-wider mb-4 px-1">
            Current Staff ({staff.length})
          </h3>

          {staff.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 bg-slate-50/50 rounded-2xl border border-slate-200 border-dashed">
              <div className="w-16 h-16 mb-4 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center text-2xl">
                👥
              </div>
              <p className="text-slate-600 font-bold mb-1">No staff accounts yet</p>
              <p className="text-slate-500 text-sm">Create the first staff login above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {staff.map((member) => (
                <div
                  key={member.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgb(0,0,0,0.02)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[16px] text-slate-800">{member.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{member.email}</p>
                    </div>
                    <span className="rounded-full bg-orange-50 text-orange-600 border border-orange-100 px-3 py-1 text-xs font-bold tracking-wide">
                      STAFF
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
