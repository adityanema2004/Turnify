import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import { deleteResourceBookingResource,
  getOwnerResourceBookingResources,
  getResourceAvailabilityConfigs,
  getResourceBookings,
  getResourceDashboard,
  getResourcePricingConfig,
  saveResourceAvailability,
  saveResourcePricing,
  updateResourceBookingResource,
  blockResourceSlots,
  checkInResourceBooking,
  createResourceBookingResource,
  deleteResourceAvailability,
} from "../api/resource-booking.api";
import type { ResourceBooking, ResourceBookingResource, ResourceDashboard } from "../types/resource-booking";

const getLocalDateString = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
const today = getLocalDateString();
const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;
type DayKey = typeof DAYS[number];
type DayConfig = { id?: string; isOpen: boolean; openTime: string; closeTime: string; slotDurationMinutes: number; bufferMinutes: number; };

const presetMap = {
  turf:    { name: "Court A",      description: "1-hour play slots",   capacity: 10,  advanceBookingDays: 7,  sameDayCutoffMinutes: 60,  openTime: "06:00", closeTime: "23:00", slotDurationMinutes: 60,  bufferMinutes: 0, pricingType: "PEAK_OFFPEAK", pricePerSlot: 1000, peakPrice: 1400, peakStartTime: "17:00", peakEndTime: "22:00", weekdayPrice: 1000, weekendPrice: 1500 },
  hall:    { name: "Hall 1",       description: "Event slots",          capacity: 120, advanceBookingDays: 30, sameDayCutoffMinutes: 180, openTime: "09:00", closeTime: "22:00", slotDurationMinutes: 120, bufferMinutes: 0, pricingType: "DAY_BASED",    pricePerSlot: 5000, peakPrice: 5000, peakStartTime: "17:00", peakEndTime: "22:00", weekdayPrice: 5000, weekendPrice: 6500 },
  parking: { name: "Parking P-01", description: "Hourly parking",       capacity: 1,   advanceBookingDays: 14, sameDayCutoffMinutes: 0,   openTime: "00:00", closeTime: "23:59", slotDurationMinutes: 60,  bufferMinutes: 0, pricingType: "FLAT",         pricePerSlot: 80,   peakPrice: 100,  peakStartTime: "08:00", peakEndTime: "20:00", weekdayPrice: 80,   weekendPrice: 100  },
} as const;

type PresetKey = keyof typeof presetMap;
type TabKey = "resources" | "availability" | "pricing" | "block" | "bookings" | "checkin" | "dashboard";

const statusColors: Record<string, { bg: string; color: string }> = {
  AVAILABLE:  { bg: "#dcfce7", color: "#15803d" }, CONFIRMED:  { bg: "#dcfce7", color: "#15803d" },
  BOOKED:     { bg: "#fef2f2", color: "#b91c1c" }, LOCKED:     { bg: "#fef9c3", color: "#b45309" },
  CANCELLED:  { bg: "#fef2f2", color: "#b91c1c" }, COMPLETED:  { bg: "#e0f2fe", color: "#0369a1" },
  BLOCKED:    { bg: "#f3f4f6", color: "#6b7280" }, NO_SHOW:    { bg: "#f3f4f6", color: "#374151" },
};

const defaultDay = (): DayConfig => ({ isOpen: true, openTime: "09:00", closeTime: "17:00", slotDurationMinutes: 60, bufferMinutes: 0 });
const defaultPricing = () => ({ pricingType: "FLAT", pricePerSlot: 1000, peakPrice: 1500, peakStartTime: "17:00", peakEndTime: "22:00", weekendPrice: 1200, weekdayPrice: 1000, currency: "INR", discountTwoSlotPercentage: 0, discountFourSlotPercentage: 0 });

const formatTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
};

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function ResourceBookingManagementPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const { user } = useAuth();
  const isOwner = user?.role === "BUSINESS_OWNER";

  const [activeTab, setActiveTab] = useState<TabKey>(isOwner ? "resources" : "dashboard");
  const [resources, setResources] = useState<ResourceBookingResource[]>([]);
  const [selectedResourceId, setSelectedResourceId] = useState("");
  const [dashboardDate, setDashboardDate] = useState(today);
  const [dashboard, setDashboard] = useState<ResourceDashboard | null>(null);
  const [bookings, setBookings] = useState<ResourceBooking[]>([]);

  const [resourceForm, setResourceForm] = useState({ name: "", description: "", advanceBookingDays: 7, sameDayCutoffMinutes: 60 });
  const [pricingForm, setPricingForm] = useState(defaultPricing());
  const [blockForm, setBlockForm] = useState({ blockedDate: today, startTime: "12:00", endTime: "14:00", reason: "Maintenance" });
  const [showBlockForm, setShowBlockForm] = useState(false);

  const [weeklySchedule, setWeeklySchedule] = useState<Record<DayKey, DayConfig[]>>({ MONDAY: [defaultDay()], TUESDAY: [defaultDay()], WEDNESDAY: [defaultDay()], THURSDAY: [defaultDay()], FRIDAY: [defaultDay()], SATURDAY: [defaultDay()], SUNDAY: [defaultDay()] });
  const [bulkConfig, setBulkConfig] = useState(defaultDay());
  const [overrideDate, setOverrideDate] = useState("");
  const [overrideConfig, setOverrideConfig] = useState(defaultDay());
  const [overrides, setOverrides] = useState<any[]>([]);
  const [blockWholeWeek, setBlockWholeWeek] = useState(false);

  const [checkinToken, setCheckinToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const selectedResource = useMemo(() => resources.find((r) => r.id === selectedResourceId) ?? null, [resources, selectedResourceId]);

  useEffect(() => { if (!successMessage) return; const t = setTimeout(() => setSuccessMessage(""), 5000); return () => clearTimeout(t); }, [successMessage]);
  useEffect(() => { if (!pageError) return; const t = setTimeout(() => setPageError(""), 8000); return () => clearTimeout(t); }, [pageError]);
  useEffect(() => { if (businessId) void loadResources(); }, [businessId]);
  useEffect(() => { if (businessId) void loadDashboard(); }, [businessId, dashboardDate]);
  useEffect(() => { if (selectedResourceId) loadResourceSettings(selectedResourceId); }, [selectedResourceId]);
  useEffect(() => { if (activeTab === "bookings" && selectedResourceId) void loadBookings(); }, [activeTab, selectedResourceId, dashboardDate]);
  useEffect(() => {
    if (!selectedResource) return;
    setDeleteConfirm(false);
    setResourceForm({ name: selectedResource.name, description: selectedResource.description || "", advanceBookingDays: selectedResource.advanceBookingDays, sameDayCutoffMinutes: selectedResource.sameDayCutoffMinutes });
  }, [selectedResource]);

  const loadResources = async () => {
    if (!businessId) return;
    try {
      const data = await getOwnerResourceBookingResources(businessId);
      setResources(data);
      if (!selectedResourceId && data[0]) setSelectedResourceId(data[0].id);
      setPageError("");
    } catch (e: any) { setPageError(e?.response?.data?.message ?? "Unable to load resources."); }
  };

  const loadResourceSettings = async (id: string) => {
    try {
      setLoading(true);
      const [avails, price] = await Promise.all([
        getResourceAvailabilityConfigs(id),
        getResourcePricingConfig(id).catch(() => null)
      ]);
      const newWeek: Record<string, DayConfig[]> = {};
      const newOverrides: any[] = [];
      DAYS.forEach(d => newWeek[d] = []);

      avails.forEach((a: any) => {
        if (a.specificDate) newOverrides.push(a);
        else if (a.dayOfWeek) {
          newWeek[a.dayOfWeek].push({
            id: a.id, isOpen: !a.closed, openTime: a.openTime || "09:00", closeTime: a.closeTime || "17:00",
            slotDurationMinutes: a.slotDurationMinutes || 60, bufferMinutes: a.bufferMinutes || 0
          });
        }
      });
      DAYS.forEach(d => { if (newWeek[d].length === 0) newWeek[d] = [{ ...defaultDay(), isOpen: false }]; });
      setWeeklySchedule(newWeek as Record<DayKey, DayConfig[]>);
      setOverrides(newOverrides);
      if (price) setPricingForm({ ...defaultPricing(), ...price });
      else setPricingForm(defaultPricing());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const loadDashboard = async () => {
    if (!businessId) return;
    try { setDashboard(await getResourceDashboard(businessId, dashboardDate)); }
    catch (e: any) { setPageError(e?.response?.data?.message ?? "Unable to load dashboard."); }
  };

  const loadBookings = async () => {
    if (!selectedResourceId) return;
    try { setBookings(await getResourceBookings(selectedResourceId, dashboardDate)); }
    catch { setBookings([]); }
  };

  const applyPreset = (key: PresetKey) => {
    const p = presetMap[key];
    setResourceForm({ name: p.name, description: p.description, advanceBookingDays: p.advanceBookingDays, sameDayCutoffMinutes: p.sameDayCutoffMinutes });
    const bc = { isOpen: true, openTime: p.openTime, closeTime: p.closeTime, slotDurationMinutes: p.slotDurationMinutes, bufferMinutes: p.bufferMinutes };
    setBulkConfig(bc);
    applyBulkToWeek(bc);
    setPricingForm((prev) => ({ ...prev, pricingType: p.pricingType, pricePerSlot: p.pricePerSlot, peakPrice: p.peakPrice, peakStartTime: p.peakStartTime, peakEndTime: p.peakEndTime, weekdayPrice: p.weekdayPrice, weekendPrice: p.weekendPrice }));
    setSuccessMessage(`Applied "${p.name}" preset. Review and save.`);
  };

  const applyBulkToWeek = (cfg: DayConfig) => {
    const next = { ...weeklySchedule };
    DAYS.forEach(d => { next[d] = [{ ...cfg, isOpen: true }]; });
    setWeeklySchedule(next);
  };

  const createResource = async () => {
    if (!businessId || !resourceForm.name.trim()) return setPageError("Resource name is required.");
    setLoading(true);
    try {
      const created = await createResourceBookingResource({ businessId, ...resourceForm, capacity: 1, name: resourceForm.name.trim(), description: resourceForm.description.trim() });
      setSelectedResourceId(created.id);
      setSuccessMessage("Resource created! Now save availability and pricing.");
      await loadResources(); await loadDashboard();
    } catch (e: any) { setPageError(e?.response?.data?.message ?? "Unable to create resource."); }
    finally { setLoading(false); }
  };

  const saveResourceSettings = async () => {
    if (!selectedResourceId) return;
    setLoading(true);
    try {
      await updateResourceBookingResource(selectedResourceId, { ...resourceForm, capacity: selectedResource?.capacity ?? 1, name: resourceForm.name.trim(), description: resourceForm.description.trim() });
      setSuccessMessage("Settings saved.");
      await loadResources();
    } catch (e: any) { setPageError(e?.response?.data?.message ?? "Unable to save settings."); }
    finally { setLoading(false); }
  };

  const saveWeeklyAvailability = async () => {
    if (!selectedResourceId) return;
    setLoading(true);
    try {
      const promises: Promise<any>[] = [];
      for (const d of DAYS) {
        const shifts = weeklySchedule[d];
        const activeShifts = shifts.filter(s => s.isOpen);
        if (activeShifts.length === 0) {
          promises.push(saveResourceAvailability(selectedResourceId, { dayOfWeek: d, openTime: "09:00", closeTime: "17:00", slotDurationMinutes: 60, bufferMinutes: 0, isClosed: true }, shifts[0]?.id));
          for (let i = 1; i < shifts.length; i++) {
             if (shifts[i].id) promises.push(deleteResourceAvailability(selectedResourceId, shifts[i].id!));
          }
        } else {
          activeShifts.forEach(c => promises.push(saveResourceAvailability(selectedResourceId, { dayOfWeek: d, openTime: c.openTime, closeTime: c.closeTime, slotDurationMinutes: c.slotDurationMinutes, bufferMinutes: c.bufferMinutes, isClosed: false }, c.id)));
          shifts.filter(s => !s.isOpen && s.id).forEach(c => promises.push(deleteResourceAvailability(selectedResourceId, c.id!)));
        }
      }
      await Promise.all(promises);
      setSuccessMessage("Weekly schedule saved.");
      await loadResourceSettings(selectedResourceId);
      await loadDashboard();
    } catch (e: any) { setPageError(e?.response?.data?.message ?? "Unable to save availability."); }
    finally { setLoading(false); }
  };

  const saveDateOverride = async () => {
    if (!selectedResourceId || !overrideDate) return setPageError("Select a date");
    setLoading(true);
    try {
      await saveResourceAvailability(selectedResourceId, { specificDate: overrideDate, openTime: overrideConfig.openTime, closeTime: overrideConfig.closeTime, slotDurationMinutes: overrideConfig.slotDurationMinutes, bufferMinutes: overrideConfig.bufferMinutes, isClosed: !overrideConfig.isOpen });
      setSuccessMessage("Date override saved.");
      await loadResourceSettings(selectedResourceId);
    } catch (e: any) { setPageError(e?.message ?? "Error saving override"); }
    finally { setLoading(false); }
  };

  const savePricing = async () => {
    if (!selectedResourceId) return;
    setLoading(true);
    try {
      await saveResourcePricing(selectedResourceId, pricingForm);
      setSuccessMessage("Pricing saved.");
      await loadResources();
    } catch (e: any) { setPageError(e?.response?.data?.message ?? "Unable to save pricing."); }
    finally { setLoading(false); }
  };

  const createBlock = async () => {
    if (!selectedResourceId) return;
    setLoading(true);
    try {
      if (blockWholeWeek) {
        const promises = [];
        for (let i = 0; i < 7; i++) {
          const d = new Date(blockForm.blockedDate);
          d.setDate(d.getDate() + i);
          const dateStr = d.toISOString().slice(0, 10);
          promises.push(blockResourceSlots(selectedResourceId, { ...blockForm, blockedDate: dateStr }));
        }
        await Promise.all(promises);
      } else {
        await blockResourceSlots(selectedResourceId, blockForm);
      }
      setSuccessMessage(blockWholeWeek ? "Time blocked for 7 days." : "Time block added.");
      setShowBlockForm(false);
      setBlockWholeWeek(false);
      await loadDashboard(); await loadBookings();
    } catch (e: any) { setPageError(e?.response?.data?.message ?? "Unable to add block."); }
    finally { setLoading(false); }
  };

  const deactivateResource = async () => {
    if (!selectedResourceId) return;
    setLoading(true);
    try {
      await deleteResourceBookingResource(selectedResourceId);
      setSelectedResourceId("");
      setSuccessMessage("Resource removed.");
      await loadResources(); await loadDashboard();
    } catch (e: any) { setPageError(e?.response?.data?.message ?? "Unable to remove resource."); }
    finally { setLoading(false); }
  };

  const performCheckIn = async () => {
    if (!checkinToken.trim()) return setPageError("Enter a booking token first.");
    setLoading(true);
    try {
      const result = await checkInResourceBooking({ bookingToken: checkinToken.trim() });
      setSuccessMessage(`✓ Checked in: ${result.bookingToken}`);
      setCheckinToken("");
      await loadBookings();
    } catch (e: any) { setPageError(e?.response?.data?.message ?? "Check-in failed. Verify the token."); }
    finally { setLoading(false); }
  };

  if (!businessId) return null;

  const tabs: Array<{ key: TabKey; label: string; icon: string; ownerOnly?: boolean }> = ([
    { key: "resources" as TabKey,    label: "Resources",    icon: "🏢", ownerOnly: true },
    { key: "availability" as TabKey, label: "Schedule",     icon: "📅", ownerOnly: true },
    { key: "pricing" as TabKey,      label: "Pricing",      icon: "💰", ownerOnly: true },
    { key: "block" as TabKey,        label: "Block Time",   icon: "🚫", ownerOnly: true },
    { key: "dashboard" as TabKey,    label: "Dashboard",    icon: "📊" },
    { key: "checkin" as TabKey,      label: "Check-In",     icon: "✅" },
    { key: "bookings" as TabKey,     label: "Bookings",     icon: "📋" },
  ] as Array<{ key: TabKey; label: string; icon: string; ownerOnly?: boolean }>).filter((t) => !t.ownerOnly || isOwner);

  return (
    <AppLayout title="Slot Booking Management">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        .rbmp { font-family: 'Inter', sans-serif; color: #0f172a; background: #f8fafc; min-height: 100vh; padding-bottom: 40px; }

        /* ── Toast ── */
        .rbmp-toast { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; padding:14px 18px; border-radius:14px; border:1px solid; font-size:14px; font-weight:500; margin-bottom:20px; box-shadow:0 10px 25px -5px rgba(0,0,0,0.05); animation: slideDown 0.3s ease-out; }
        @keyframes slideDown { from { transform: translateY(-10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .rbmp-toast.error   { background:#fef2f2; border-color:#fecaca; color:#991b1b; }
        .rbmp-toast.success { background:#f0fdfa; border-color:#99f6e4; color:#0f766e; }
        .rbmp-toast-close { background:none; border:none; cursor:pointer; font-size:20px; color:inherit; padding:0; line-height:1; opacity:0.5; transition:opacity 0.2s; }
        .rbmp-toast-close:hover { opacity:1; }

        /* ── Hero Banner ── */
        .rbmp-hero {
          background: linear-gradient(135deg, #0f766e 0%, #115e59 100%);
          border-radius: 24px; padding: 32px 36px;
          color: #fff; margin-bottom: 28px;
          display: flex; flex-direction: column; gap: 20px;
          box-shadow: 0 20px 40px -10px rgba(15,118,110,0.3);
          position: relative; overflow: hidden;
        }
        .rbmp-hero::before {
          content: ''; position: absolute; top: -100px; right: -50px;
          width: 300px; height: 300px; border-radius: 50%;
          background: radial-gradient(circle, rgba(20,184,166,0.15) 0%, rgba(20,184,166,0) 70%); pointer-events: none;
        }
        .rbmp-hero::after {
          content: ''; position: absolute; bottom: -120px; left: -80px;
          width: 350px; height: 350px; border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 70%); pointer-events: none;
        }
        @media (min-width: 768px) { .rbmp-hero { flex-direction: row; align-items: center; justify-content: space-between; } }
        .rbmp-hero h1 { font-family: 'Outfit', sans-serif; font-size: clamp(22px,4vw,28px); font-weight: 800; margin: 0 0 8px; letter-spacing: -0.02em; position:relative; z-index:1; text-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .rbmp-hero p { font-size: 14px; opacity: 0.85; margin: 0; position:relative; z-index:1; max-width: 500px; line-height: 1.5; }
        .rbmp-hero-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; position:relative; z-index:1; }
        .rbmp-hero-btn { padding: 10px 18px; border-radius: 12px; font-size: 13px; font-weight: 600; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); color: #fff; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); backdrop-filter: blur(8px); }
        .rbmp-hero-btn:hover { background: rgba(255,255,255,0.2); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        
        .rbmp-preset-grid { display: flex; gap: 10px; flex-wrap: wrap; position:relative; z-index:1; }
        .rbmp-preset-btn { padding:10px 16px; border-radius:12px; background:rgba(0,0,0,0.15); border:1px solid rgba(255,255,255,0.05); color:#fff; font-size:13px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:8px; transition:all 0.2s; box-shadow: inset 0 1px 0 rgba(255,255,255,0.05); }
        .rbmp-preset-btn:hover { background:rgba(255,255,255,0.15); transform: translateY(-2px); }

        /* ── Tabs ── */
        .rbmp-tab-bar { display:flex; gap:8px; overflow-x:auto; margin-bottom:28px; padding: 4px; background: #e2e8f0; border-radius: 16px; scrollbar-width:none; width: fit-content; max-width: 100%; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02); }
        .rbmp-tab-bar::-webkit-scrollbar { display:none; }
        .rbmp-tab { display:flex; align-items:center; gap:8px; padding:10px 18px; border-radius:12px; border:none; background:transparent; color:#64748b; font-weight:600; font-size:14px; cursor:pointer; white-space:nowrap; flex-shrink:0; transition:all 0.3s cubic-bezier(0.4, 0, 0.2, 1); font-family:'Inter',sans-serif; }
        .rbmp-tab:hover { color:#0f766e; }
        .rbmp-tab.active { color:#0f766e; background:#fff; box-shadow:0 4px 12px rgba(0,0,0,0.06); }

        /* ── Cards ── */
        .rbmp-card { background:#fff; border:1px solid #e2e8f0; border-radius:24px; padding:28px 32px; margin-bottom:20px; box-shadow:0 10px 30px -10px rgba(0,0,0,0.03); transition: box-shadow 0.3s; }
        .rbmp-card:hover { box-shadow:0 15px 35px -10px rgba(0,0,0,0.05); }
        .rbmp-card-title { font-family: 'Outfit', sans-serif; font-size:20px; font-weight:700; color:#0f172a; margin:0 0 6px; letter-spacing:-0.01em; }
        .rbmp-card-sub { font-size:14px; color:#64748b; margin:0 0 24px; line-height:1.5; }
        .rbmp-two-col { display:grid; gap:20px; } @media (min-width:850px) { .rbmp-two-col { grid-template-columns:1fr 1fr; } }

        /* ── Resource List ── */
        .rbmp-resource-list { display:grid; gap:12px; }
        .rbmp-resource-item { display:flex; align-items:center; justify-content:space-between; padding:16px 20px; border-radius:16px; border:2px solid transparent; background:#f8fafc; cursor:pointer; transition:all 0.2s cubic-bezier(0.4, 0, 0.2, 1); gap:12px; }
        .rbmp-resource-item:hover { transform: translateY(-2px); box-shadow: 0 8px 20px -5px rgba(0,0,0,0.05); }
        .rbmp-resource-item.active { border-color:#0f766e; background:#f0fdfa; box-shadow: 0 8px 20px -5px rgba(15,118,110,0.1); }
        .rbmp-resource-dot { width:12px; height:12px; border-radius:50%; flex-shrink:0; background:#cbd5e1; transition:all 0.3s; box-shadow: inset 0 1px 2px rgba(0,0,0,0.1); }
        .rbmp-resource-item.active .rbmp-resource-dot { background:#0f766e; box-shadow: 0 0 0 4px rgba(15,118,110,0.15); }
        .rbmp-resource-name { font-family: 'Outfit', sans-serif; font-size:15px; font-weight:700; color:#0f172a; }
        .rbmp-resource-desc { font-size:13px; color:#64748b; margin-top:4px; }
        .rbmp-resource-price { font-size:13px; font-weight:700; color:#0f766e; white-space:nowrap; flex-shrink:0; background:#fff; padding:6px 12px; border-radius:8px; box-shadow:0 2px 5px rgba(0,0,0,0.02); }

        /* ── Forms ── */
        .rbmp-form-grid { display:grid; gap:18px; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); }
        .rbmp-form-group { display:grid; gap:8px; }
        .rbmp-label { font-size:12px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.05em; display:block; }
        .rbmp-hint { font-size:12px; color:#94a3b8; margin-top:2px; }
        .rbmp-input { padding:12px 16px; border:2px solid #e2e8f0; border-radius:12px; font-size:14px; width:100%; outline:none; background:#fff; font-family:'Inter',sans-serif; transition:all 0.2s; color:#0f172a; }
        .rbmp-input:focus { border-color:#0f766e; box-shadow: 0 0 0 4px rgba(15,118,110,0.1); }
        .rbmp-input:disabled { background:#f1f5f9; color:#94a3b8; border-color:#e2e8f0; }

        /* ── Buttons ── */
        .rbmp-btn-primary { padding:12px 24px; border-radius:12px; border:none; background:linear-gradient(135deg,#0d9488,#0f766e); color:#fff; font-weight:700; font-size:14px; cursor:pointer; transition:all 0.2s cubic-bezier(0.4, 0, 0.2, 1); box-shadow:0 4px 12px rgba(15,118,110,0.25); font-family:'Outfit',sans-serif; letter-spacing:0.02em; }
        .rbmp-btn-primary:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 20px rgba(15,118,110,0.35); }
        .rbmp-btn-primary:active:not(:disabled) { transform:translateY(0); }
        .rbmp-btn-primary:disabled { opacity:0.6; cursor:not-allowed; box-shadow:none; }
        
        .rbmp-btn-secondary { padding:12px 20px; border-radius:12px; border:2px solid #e2e8f0; background:#fff; color:#475569; font-weight:600; font-size:14px; cursor:pointer; transition:all 0.2s; font-family:'Inter',sans-serif; }
        .rbmp-btn-secondary:hover:not(:disabled) { border-color:#cbd5e1; background:#f8fafc; color:#0f172a; }
        
        .rbmp-btn-danger { padding:12px 20px; border-radius:12px; border:2px solid #fecaca; background:#fef2f2; color:#b91c1c; font-weight:600; font-size:14px; cursor:pointer; transition:all 0.2s; font-family:'Inter',sans-serif; }
        .rbmp-btn-danger:hover { background:#fee2e2; }
        
        .rbmp-btn-row { display:flex; gap:12px; flex-wrap:wrap; margin-top:28px; }
        .rbmp-divider { border:none; border-top:1px solid #e2e8f0; margin:28px 0; }
        
        .rbmp-warning { padding:16px 20px; border-radius:12px; background:#fffbeb; border:1px solid #fde68a; color:#b45309; font-size:14px; font-weight:500; margin-bottom:20px; display:flex; align-items:center; gap:10px; }
        .rbmp-delete-panel { margin-top:20px; padding:20px; border-radius:16px; border:1px dashed #fca5a5; background:#fef2f2; display:grid; gap:12px; font-size:14px; color:#991b1b; }
        
        .rbmp-empty { padding:60px 20px; text-align:center; color:#64748b; font-size:15px; font-weight:500; background:#f8fafc; border-radius:20px; border:2px dashed #e2e8f0; }
        .rbmp-empty-icon { font-size:42px; margin-bottom:16px; opacity:0.8; }

        /* ── Week Schedule ── */
        .rbmp-week-row { display:grid; grid-template-columns:40px 60px 1fr 1fr 1fr 90px; align-items:center; gap:12px; padding:14px; border-bottom:1px solid #f1f5f9; transition:background 0.2s; }
        .rbmp-week-row:hover { background: #f8fafc; }
        .rbmp-week-row:last-child { border-bottom:none; }
        @media (max-width:768px) { .rbmp-week-row { grid-template-columns:1fr; gap:8px; padding:16px; background:#f8fafc; border-radius:12px; margin-bottom:8px; border:1px solid #e2e8f0; } .rbmp-week-row:hover { background:#f8fafc; } }
        .rbmp-day-label { font-family: 'Outfit', sans-serif; font-size:14px; font-weight:700; color:#334155; }
        
        .rbmp-toggle { position:relative; width:44px; height:24px; background:#cbd5e1; border-radius:12px; cursor:pointer; transition:all 0.3s cubic-bezier(0.4, 0, 0.2, 1); flex-shrink:0; box-shadow: inset 0 2px 4px rgba(0,0,0,0.05); }
        .rbmp-toggle.on { background:#0f766e; }
        .rbmp-toggle::after { content:''; position:absolute; top:2px; left:2px; width:20px; height:20px; background:#fff; border-radius:50%; transition:transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); box-shadow:0 2px 5px rgba(0,0,0,0.2); }
        .rbmp-toggle.on::after { transform:translateX(20px); }
        
        .rbmp-compact-input { padding:8px 12px; border:2px solid #e2e8f0; border-radius:10px; font-size:13px; outline:none; width:100%; font-family:'Inter',sans-serif; transition:all 0.2s; color:#0f172a; }
        .rbmp-compact-input:disabled { background:#f1f5f9; color:#94a3b8; border-color:transparent; }
        .rbmp-compact-input:focus { border-color:#0f766e; box-shadow: 0 0 0 3px rgba(15,118,110,0.1); }
        
        .rbmp-bulk-apply { padding:20px; background:linear-gradient(to right, #f0fdfa, #fff); border:1px solid #ccfbf1; border-radius:16px; margin-bottom:24px; box-shadow: 0 4px 12px rgba(20,184,166,0.05); }

        /* ── Dashboard ── */
        .rbmp-stat-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:16px; margin-bottom:28px; }
        .rbmp-stat { padding:24px; border-radius:20px; border:1px solid #e2e8f0; background:linear-gradient(180deg, #fff, #f8fafc); display:flex; flex-direction:column; gap:8px; box-shadow:0 4px 15px rgba(0,0,0,0.02); }
        .rbmp-stat-label { font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#64748b; }
        .rbmp-stat-value { font-family: 'Outfit', sans-serif; font-size:32px; font-weight:800; color:#0f766e; letter-spacing:-0.02em; }
        
        .rbmp-dashboard-resource { border:1px solid #e2e8f0; border-radius:20px; padding:20px 24px; margin-bottom:16px; background:#fff; transition:box-shadow 0.2s; }
        .rbmp-dashboard-resource:hover { box-shadow:0 8px 24px rgba(0,0,0,0.04); }
        .rbmp-dashboard-header { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-bottom:16px; }
        .rbmp-slot-status-grid { display:flex; flex-wrap:wrap; gap:8px; }
        .rbmp-slot-chip { padding:8px 14px; border-radius:10px; font-size:12px; font-weight:700; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }

        /* ── Bookings Table ── */
        .rbmp-table-wrap { overflow-x:auto; border-radius:16px; border:1px solid #e2e8f0; background:#fff; box-shadow:0 4px 15px rgba(0,0,0,0.02); }
        .rbmp-table { width:100%; border-collapse:collapse; font-size:14px; }
        .rbmp-table th { text-align:left; padding:16px 20px; font-size:12px; font-weight:700; text-transform:uppercase; color:#64748b; background:#f8fafc; border-bottom:1px solid #e2e8f0; white-space:nowrap; letter-spacing:0.05em; }
        .rbmp-table td { padding:16px 20px; border-bottom:1px solid #f1f5f9; color:#334155; }
        .rbmp-table tr:last-child td { border-bottom:none; }
        .rbmp-table tr:hover td { background:#f8fafc; }
        .rbmp-status-pill { display:inline-flex; align-items:center; padding:6px 14px; border-radius:999px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; }

        /* ── Checkin ── */
        .rbmp-checkin-box { max-width:500px; padding: 24px; background: #f8fafc; border-radius: 20px; border: 1px dashed #cbd5e1; }
        .rbmp-checkin-input { padding:16px 20px; border:2px solid #cbd5e1; border-radius:14px; font-size:18px; width:100%; outline:none; font-family:'Outfit',sans-serif; letter-spacing:0.1em; font-weight:700; text-transform:uppercase; transition:all 0.2s; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02); }
        .rbmp-checkin-input:focus { border-color:#0f766e; background:#fff; box-shadow: 0 0 0 4px rgba(15,118,110,0.1); }
        .rbmp-checkin-input::placeholder { text-transform:none; font-weight:500; letter-spacing:0; color:#94a3b8; }
      `}</style>

      <div className="rbmp">
        {/* Hero (owner only) */}
        {isOwner && (
          <div className="rbmp-hero">
            <div style={{ flex: 1 }}>
              <h1>Slot Booking Management</h1>
              <p>Configure resources, set schedules, pricing, and manage all bookings from one place.</p>
              <div className="rbmp-hero-actions">
                <Link to={`/rb/business/${businessId}`} target="_blank" className="rbmp-hero-btn">🌐 View Booking Page</Link>
                <Link to={`/business/${businessId}/print-qr?type=resource`} className="rbmp-hero-btn">🖨️ Print QR Poster</Link>
              </div>
            </div>
            <div style={{ marginTop: 4 }}>
              <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, marginBottom: 10, position: "relative", zIndex: 1 }}>Quick-start presets:</p>
              <div className="rbmp-preset-grid">
                {(Object.entries(presetMap) as [PresetKey, typeof presetMap[PresetKey]][]).map(([key, cfg]) => (
                  <button key={key} className="rbmp-preset-btn" onClick={() => applyPreset(key)}>
                    <span>{key === "turf" ? "🏟" : key === "hall" ? "🎪" : "🅿"}</span>{cfg.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Toasts */}
        {pageError && <div className="rbmp-toast error"><span>⚠ {pageError}</span><button className="rbmp-toast-close" onClick={() => setPageError("")}>×</button></div>}
        {successMessage && <div className="rbmp-toast success"><span>✓ {successMessage}</span><button className="rbmp-toast-close" onClick={() => setSuccessMessage("")}>×</button></div>}

        {/* Tab Bar */}
        <div className="rbmp-tab-bar">
          {tabs.map((tab) => (
            <button key={tab.key} className={`rbmp-tab ${activeTab === tab.key ? "active" : ""}`} onClick={() => setActiveTab(tab.key)}>
              <span>{tab.icon}</span>{tab.label}
              {tab.key === "bookings" && bookings.length > 0 && <span style={{ background: "#0f766e", color: "#fff", fontSize: 10, padding: "0 6px", borderRadius: 10, marginLeft: 4 }}>{bookings.length}</span>}
            </button>
          ))}
        </div>

        {/* ═══════════════════════════════════════════════════════════
            TAB: RESOURCES
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "resources" && (
          <div className="rbmp-two-col">
            {/* Resource list */}
            <div className="rbmp-card">
              <h2 className="rbmp-card-title">Your Resources</h2>
              <p className="rbmp-card-sub">Select a resource to edit its settings.</p>
              {resources.length === 0 ? (
                <div className="rbmp-empty"><div className="rbmp-empty-icon">🏢</div>No resources yet. Create one →</div>
              ) : (
                <div className="rbmp-resource-list">
                  {resources.map((r) => (
                    <button key={r.id} className={`rbmp-resource-item ${r.id === selectedResourceId ? "active" : ""}`} onClick={() => setSelectedResourceId(r.id)}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="rbmp-resource-dot" />
                        <div style={{ textAlign: "left" }}>
                          <div className="rbmp-resource-name">{r.name}</div>
                          <div className="rbmp-resource-desc">{r.description || "No description"}</div>
                        </div>
                      </div>
                      <div className="rbmp-resource-price">{r.pricingSummary}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Create / Edit form */}
            <div className="rbmp-card">
              <h2 className="rbmp-card-title">{selectedResource ? `Edit: ${selectedResource.name}` : "Create New Resource"}</h2>
              <p className="rbmp-card-sub">{selectedResource ? "Update resource details below." : "Add a bookable resource (room, court, equipment, etc.)"}</p>
              <div className="rbmp-form-grid">
                <div className="rbmp-form-group" style={{ gridColumn: "1/-1" }}>
                  <label className="rbmp-label">Name *</label>
                  <input className="rbmp-input" placeholder="e.g. Court A, Room 101, Parking P-1" value={resourceForm.name} onChange={(e) => setResourceForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="rbmp-form-group" style={{ gridColumn: "1/-1" }}>
                  <label className="rbmp-label">Description</label>
                  <input className="rbmp-input" placeholder="Optional — shown to customers" value={resourceForm.description} onChange={(e) => setResourceForm(p => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="rbmp-form-group">
                  <label className="rbmp-label">Advance Booking (days)</label>
                  <input className="rbmp-input" type="number" min={0} value={resourceForm.advanceBookingDays} onChange={(e) => setResourceForm(p => ({ ...p, advanceBookingDays: Number(e.target.value) || 0 }))} />
                  <span className="rbmp-hint">Customers can book up to this many days ahead</span>
                </div>
                <div className="rbmp-form-group">
                  <label className="rbmp-label">Same-day Cutoff (min)</label>
                  <input className="rbmp-input" type="number" min={0} value={resourceForm.sameDayCutoffMinutes} onChange={(e) => setResourceForm(p => ({ ...p, sameDayCutoffMinutes: Number(e.target.value) || 0 }))} />
                  <span className="rbmp-hint">Slots starting within this window from now will be grayed out (e.g. 60 = 1 hour lead time)</span>
                </div>
              </div>

              <div className="rbmp-btn-row">
                <button className="rbmp-btn-primary" onClick={createResource} disabled={loading}>{loading ? "Creating…" : "+ Create Resource"}</button>
                <button className="rbmp-btn-secondary" onClick={saveResourceSettings} disabled={loading || !selectedResourceId}>Save Changes</button>
                {selectedResourceId && <button className="rbmp-btn-danger" onClick={() => setDeleteConfirm(p => !p)}>{deleteConfirm ? "Cancel" : "Delete"}</button>}
              </div>

              {selectedResourceId && deleteConfirm && (
                <div className="rbmp-delete-panel">
                  <strong>Delete this resource?</strong>
                  <span>It will be hidden from customers. Past bookings are preserved.</span>
                  <button className="rbmp-btn-danger" onClick={deactivateResource} disabled={loading} style={{ width: "fit-content" }}>Yes, Delete Resource</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════
            TAB: AVAILABILITY / SCHEDULE
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "availability" && (
          <div className="rbmp-card">
            <h2 className="rbmp-card-title">Weekly Schedule</h2>
            <p className="rbmp-card-sub">Define open hours and slot durations for each day. This repeats every week.</p>
            {!selectedResourceId && <div className="rbmp-warning">⚠ Select a resource from the Resources tab first.</div>}

            {/* Bulk Apply */}
            <div className="rbmp-bulk-apply">
              <span className="rbmp-label" style={{ marginBottom: 8 }}>Apply to All Open Days at Once</span>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 8 }}>
                <input className="rbmp-compact-input" type="time" value={bulkConfig.openTime} onChange={e => setBulkConfig(p => ({ ...p, openTime: e.target.value }))} style={{ width: 110 }} />
                <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>to</span>
                <input className="rbmp-compact-input" type="time" value={bulkConfig.closeTime} onChange={e => setBulkConfig(p => ({ ...p, closeTime: e.target.value }))} style={{ width: 110 }} />
                <select className="rbmp-compact-input" value={bulkConfig.slotDurationMinutes} onChange={e => setBulkConfig(p => ({ ...p, slotDurationMinutes: Number(e.target.value) }))} style={{ width: 120 }}>
                  {[15, 30, 45, 60, 90, 120].map(m => <option key={m} value={m}>{m} min slots</option>)}
                </select>
                <select className="rbmp-compact-input" value={bulkConfig.bufferMinutes} onChange={e => setBulkConfig(p => ({ ...p, bufferMinutes: Number(e.target.value) }))} style={{ width: 120 }}>
                  {[0, 5, 10, 15, 30].map(m => <option key={m} value={m}>{m} min buffer</option>)}
                </select>
                <button className="rbmp-btn-secondary" onClick={() => applyBulkToWeek(bulkConfig)} style={{ padding: "7px 16px" }}>Apply to All</button>
              </div>
            </div>

            {/* Week Grid */}
            <div style={{ border: "1px solid #e5e7eb", borderRadius: 14, overflow: "hidden", marginBottom: 20 }}>
              <div className="rbmp-week-row" style={{ background: "#f9fafb", borderBottom: "2px solid #e5e7eb" }}>
                <span /><span className="rbmp-label">Day</span><span className="rbmp-label">Hours</span><span className="rbmp-label">Slot</span><span className="rbmp-label">Buffer</span><span />
              </div>
              {DAYS.map(d => (
                <div key={d} style={{ borderBottom: "1px solid #f3f4f6" }}>
                  {weeklySchedule[d].map((c, idx) => (
                    <div key={idx} className="rbmp-week-row" style={{ opacity: c.isOpen ? 1 : 0.5, borderBottom: idx < weeklySchedule[d].length - 1 ? "1px dashed #e5e7eb" : "none" }}>
                      <div className={`rbmp-toggle ${c.isOpen ? "on" : ""}`} onClick={() => setWeeklySchedule(p => { const n = [...p[d]]; n[idx].isOpen = !n[idx].isOpen; return { ...p, [d]: n }; })} />
                      <span className="rbmp-day-label">{idx === 0 ? d.substring(0, 3) : ""}</span>
                      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                        <input className="rbmp-compact-input" type="time" value={c.openTime} disabled={!c.isOpen} onChange={e => setWeeklySchedule(p => { const n = [...p[d]]; n[idx].openTime = e.target.value; return { ...p, [d]: n }; })} />
                        <span style={{ color: "#9ca3af", fontSize: 11 }}>–</span>
                        <input className="rbmp-compact-input" type="time" value={c.closeTime} disabled={!c.isOpen} onChange={e => setWeeklySchedule(p => { const n = [...p[d]]; n[idx].closeTime = e.target.value; return { ...p, [d]: n }; })} />
                      </div>
                      <select className="rbmp-compact-input" value={c.slotDurationMinutes} disabled={!c.isOpen} onChange={e => setWeeklySchedule(p => { const n = [...p[d]]; n[idx].slotDurationMinutes = Number(e.target.value); return { ...p, [d]: n }; })}>
                        {[15, 30, 45, 60, 90, 120].map(m => <option key={m} value={m}>{m} min</option>)}
                      </select>
                      <select className="rbmp-compact-input" value={c.bufferMinutes} disabled={!c.isOpen} onChange={e => setWeeklySchedule(p => { const n = [...p[d]]; n[idx].bufferMinutes = Number(e.target.value); return { ...p, [d]: n }; })}>
                        {[0, 5, 10, 15, 30].map(m => <option key={m} value={m}>{m} min</option>)}
                      </select>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        {idx === weeklySchedule[d].length - 1 && c.isOpen && (
                          <button className="rbmp-btn-secondary" style={{ padding: "4px 8px", fontSize: 11, background: "#f0fdf4", borderColor: "#bbf7d0", color: "#15803d" }} onClick={() => setWeeklySchedule(p => ({ ...p, [d]: [...p[d], { ...defaultDay(), isOpen: true }] }))}>+ Shift</button>
                        )}
                        {weeklySchedule[d].length > 1 && (
                          <button className="rbmp-btn-danger" style={{ padding: "4px 8px", fontSize: 13, border: "none", background: "none", opacity: 0.6 }} onClick={() => {
                            if (c.id) {
                              setLoading(true);
                              deleteResourceAvailability(selectedResourceId, c.id).then(() => {
                                setWeeklySchedule(p => { const n = [...p[d]]; n.splice(idx, 1); return { ...p, [d]: n }; });
                              }).catch(() => setPageError("Failed to delete shift")).finally(() => setLoading(false));
                            } else {
                              setWeeklySchedule(p => { const n = [...p[d]]; n.splice(idx, 1); return { ...p, [d]: n }; });
                            }
                          }} title="Delete shift">🗑️</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <button className="rbmp-btn-primary" onClick={saveWeeklyAvailability} disabled={loading || !selectedResourceId}>{loading ? "Saving…" : "💾 Save Weekly Schedule"}</button>

            <hr className="rbmp-divider" />
            <h2 className="rbmp-card-title" style={{ fontSize: 16 }}>Date Overrides</h2>
            <p className="rbmp-card-sub" style={{ marginBottom: 14 }}>Override the schedule for specific dates (holidays, events).</p>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
              <input type="date" className="rbmp-compact-input" style={{ width: 150 }} value={overrideDate} onChange={e => setOverrideDate(e.target.value)} />
              <div className={`rbmp-toggle ${overrideConfig.isOpen ? "on" : ""}`} onClick={() => setOverrideConfig(p => ({ ...p, isOpen: !p.isOpen }))} />
              <span style={{ fontSize: 13, fontWeight: 600, color: overrideConfig.isOpen ? "#0f766e" : "#b91c1c" }}>{overrideConfig.isOpen ? "Open" : "Closed"}</span>
              {overrideConfig.isOpen && (
                <>
                  <input type="time" className="rbmp-compact-input" style={{ width: 110 }} value={overrideConfig.openTime} onChange={e => setOverrideConfig(p => ({ ...p, openTime: e.target.value }))} />
                  <input type="time" className="rbmp-compact-input" style={{ width: 110 }} value={overrideConfig.closeTime} onChange={e => setOverrideConfig(p => ({ ...p, closeTime: e.target.value }))} />
                </>
              )}
              <button className="rbmp-btn-secondary" style={{ padding: "7px 14px" }} onClick={saveDateOverride} disabled={loading || !selectedResourceId || !overrideDate}>Add Override</button>
            </div>
            {overrides.length > 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {overrides.map(o => (
                  <span key={o.id} style={{ background: o.closed ? "#fef2f2" : "#dcfce7", color: o.closed ? "#b91c1c" : "#15803d", padding: "6px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600 }}>
                    {o.specificDate}: {o.closed ? "Closed" : `${formatTime(o.openTime)} – ${formatTime(o.closeTime)}`}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════
            TAB: PRICING
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "pricing" && (
          <div className="rbmp-card">
            <h2 className="rbmp-card-title">Pricing Configuration</h2>
            <p className="rbmp-card-sub">Set how customers are charged per slot. Changes apply to new bookings.</p>
            {!selectedResourceId && <div className="rbmp-warning">⚠ Select a resource first.</div>}
            <div className="rbmp-form-grid">
              <div className="rbmp-form-group">
                <label className="rbmp-label">Pricing Model</label>
                <select className="rbmp-input" value={pricingForm.pricingType} onChange={(e) => setPricingForm(p => ({ ...p, pricingType: e.target.value }))}>
                  <option value="FLAT">Flat Rate (per slot)</option>
                  <option value="PEAK_OFFPEAK">Peak / Off-Peak</option>
                  <option value="DAY_BASED">Weekday / Weekend</option>
                </select>
                <span className="rbmp-hint">
                  {pricingForm.pricingType === "FLAT" ? "Same price for every slot" :
                   pricingForm.pricingType === "PEAK_OFFPEAK" ? "Higher price during peak hours" :
                   "Different price on weekdays vs weekends"}
                </span>
              </div>
              <div className="rbmp-form-group">
                <label className="rbmp-label">Base Rate per Slot (₹)</label>
                <input className="rbmp-input" type="number" value={pricingForm.pricePerSlot} onChange={(e) => setPricingForm(p => ({ ...p, pricePerSlot: Number(e.target.value) || 0 }))} />
              </div>
              {pricingForm.pricingType === "PEAK_OFFPEAK" && (
                <>
                  <div className="rbmp-form-group">
                    <label className="rbmp-label">Peak Price (₹)</label>
                    <input className="rbmp-input" type="number" value={pricingForm.peakPrice} onChange={(e) => setPricingForm(p => ({ ...p, peakPrice: Number(e.target.value) || 0 }))} />
                  </div>
                  <div className="rbmp-form-group">
                    <label className="rbmp-label">Peak Window</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input className="rbmp-input" type="time" value={pricingForm.peakStartTime} onChange={(e) => setPricingForm(p => ({ ...p, peakStartTime: e.target.value }))} />
                      <input className="rbmp-input" type="time" value={pricingForm.peakEndTime} onChange={(e) => setPricingForm(p => ({ ...p, peakEndTime: e.target.value }))} />
                    </div>
                  </div>
                </>
              )}
              {pricingForm.pricingType === "DAY_BASED" && (
                <>
                  <div className="rbmp-form-group">
                    <label className="rbmp-label">Weekday Rate (₹)</label>
                    <input className="rbmp-input" type="number" value={pricingForm.weekdayPrice} onChange={(e) => setPricingForm(p => ({ ...p, weekdayPrice: Number(e.target.value) || 0 }))} />
                  </div>
                  <div className="rbmp-form-group">
                    <label className="rbmp-label">Weekend Rate (₹)</label>
                    <input className="rbmp-input" type="number" value={pricingForm.weekendPrice} onChange={(e) => setPricingForm(p => ({ ...p, weekendPrice: Number(e.target.value) || 0 }))} />
                  </div>
                </>
              )}
            </div>
            <div className="rbmp-btn-row">
              <button className="rbmp-btn-primary" onClick={savePricing} disabled={loading || !selectedResourceId}>{loading ? "Saving…" : "💾 Save Pricing"}</button>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════
            TAB: BLOCK TIME
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "block" && (
          <div className="rbmp-card">
            <h2 className="rbmp-card-title">Block Time Slots</h2>
            <p className="rbmp-card-sub">Temporarily disable specific slots — for maintenance, events, or breaks.</p>
            {!showBlockForm ? (
              <button className="rbmp-btn-primary" onClick={() => setShowBlockForm(true)}>+ Add Time Block</button>
            ) : (
              <>
                <div className="rbmp-form-grid">
                  <div className="rbmp-form-group">
                    <label className="rbmp-label">Date</label>
                    <input className="rbmp-input" type="date" value={blockForm.blockedDate} onChange={(e) => setBlockForm(p => ({ ...p, blockedDate: e.target.value }))} />
                  </div>
                  <div className="rbmp-form-group">
                    <label className="rbmp-label">Start Time</label>
                    <input className="rbmp-input" type="time" value={blockForm.startTime} onChange={(e) => setBlockForm(p => ({ ...p, startTime: e.target.value }))} />
                  </div>
                  <div className="rbmp-form-group">
                    <label className="rbmp-label">End Time</label>
                    <input className="rbmp-input" type="time" value={blockForm.endTime} onChange={(e) => setBlockForm(p => ({ ...p, endTime: e.target.value }))} />
                  </div>
                  <div className="rbmp-form-group">
                    <label className="rbmp-label">Reason</label>
                    <input className="rbmp-input" value={blockForm.reason} onChange={(e) => setBlockForm(p => ({ ...p, reason: e.target.value }))} placeholder="e.g. Maintenance, Staff meeting" />
                  </div>
                  <div className="rbmp-form-group" style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                    <input type="checkbox" id="blockWholeWeek" checked={blockWholeWeek} onChange={(e) => setBlockWholeWeek(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#0f766e" }} />
                    <label htmlFor="blockWholeWeek" style={{ fontSize: 13, fontWeight: 600, color: "#374151", cursor: "pointer" }}>Apply for 7 consecutive days starting from selected Date</label>
                  </div>
                </div>
                <div className="rbmp-btn-row">
                  <button className="rbmp-btn-primary" onClick={createBlock} disabled={loading || !selectedResourceId}>{loading ? "Blocking…" : "Block Slots"}</button>
                  <button className="rbmp-btn-secondary" onClick={() => setShowBlockForm(false)}>Cancel</button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════
            TAB: DASHBOARD
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "dashboard" && (
          <div className="rbmp-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
              <h2 className="rbmp-card-title" style={{ margin: 0 }}>Live Dashboard</h2>
              <input className="rbmp-input" type="date" value={dashboardDate} onChange={(e) => setDashboardDate(e.target.value)} style={{ width: 170 }} />
            </div>
            {dashboard ? (
              <>
                <div className="rbmp-stat-grid">
                  <div className="rbmp-stat"><span className="rbmp-stat-label">Total Bookings</span><span className="rbmp-stat-value">{dashboard.totalBookings}</span></div>
                  <div className="rbmp-stat"><span className="rbmp-stat-label">Revenue</span><span className="rbmp-stat-value" style={{ fontSize: 22 }}>{formatCurrency(Number(dashboard.revenueToday || 0))}</span></div>
                  <div className="rbmp-stat"><span className="rbmp-stat-label">Upcoming</span><span className="rbmp-stat-value">{dashboard.upcomingBookings}</span></div>
                </div>
                {dashboard.resources?.map((item) => (
                  <div key={item.resource.id} className="rbmp-dashboard-resource">
                    <div className="rbmp-dashboard-header">
                      <span style={{ fontWeight: 700, color: "#111827" }}>{item.resource.name}</span>
                      <span style={{ fontSize: 12, color: "#0f766e", fontWeight: 600, background: "#f0fdf4", padding: "4px 12px", borderRadius: 8 }}>{item.resource.pricingSummary}</span>
                    </div>
                    <div className="rbmp-slot-status-grid">
                      {item.slots.map((slot) => {
                        const sc = statusColors[String(slot.status)] ?? { bg: "#f3f4f6", color: "#6b7280" };
                        return <span key={slot.startTime} className="rbmp-slot-chip" style={{ background: sc.bg, color: sc.color }}>{formatTime(slot.startTime)}</span>;
                      })}
                      {item.slots.length === 0 && <span style={{ fontSize: 13, color: "#9ca3af" }}>No slots configured for this date</span>}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="rbmp-empty"><div className="rbmp-empty-icon">📊</div>Loading dashboard…</div>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════
            TAB: CHECK-IN
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "checkin" && (
          <div className="rbmp-card">
            <h2 className="rbmp-card-title">Token Check-In</h2>
            <p className="rbmp-card-sub">Enter the customer's booking token or scan their QR code to confirm their arrival.</p>
            <div className="rbmp-checkin-box">
              <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                <input
                  className="rbmp-checkin-input"
                  value={checkinToken}
                  onChange={(e) => setCheckinToken(e.target.value.toUpperCase())}
                  placeholder="Booking token (e.g. A1B2C3D4)"
                  onKeyDown={(e) => { if (e.key === "Enter") void performCheckIn(); }}
                />
                <button className="rbmp-btn-primary" onClick={performCheckIn} disabled={loading || !checkinToken} style={{ flexShrink: 0, padding: "14px 24px" }}>
                  {loading ? "…" : "✓ Check In"}
                </button>
              </div>
              <p style={{ fontSize: 13, color: "#9ca3af", marginTop: 10 }}>Press Enter or click Check In after entering the token.</p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════
            TAB: BOOKINGS
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "bookings" && (
          <div className="rbmp-card">
            <h2 className="rbmp-card-title" style={{ marginBottom: 16 }}>Bookings</h2>
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
              <select className="rbmp-input" style={{ width: "auto" }} value={selectedResourceId} onChange={(e) => setSelectedResourceId(e.target.value)}>
                {resources.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <input className="rbmp-input" type="date" style={{ width: 170 }} value={dashboardDate} onChange={(e) => setDashboardDate(e.target.value)} />
            </div>
            {bookings.length === 0 ? (
              <div className="rbmp-empty"><div className="rbmp-empty-icon">📋</div>No bookings for this date.</div>
            ) : (
              <div className="rbmp-table-wrap">
                <table className="rbmp-table">
                  <thead><tr><th>Customer</th><th>Token</th><th>Time</th><th>Status</th><th>Amount</th></tr></thead>
                  <tbody>{bookings.map((b) => {
                    const sc = statusColors[String(b.status)] ?? { bg: "#f3f4f6", color: "#6b7280" };
                    return (
                      <tr key={b.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: "#111827" }}>{b.customerName}</div>
                          <div style={{ fontSize: 12, color: "#6b7280" }}>{b.customerPhone}</div>
                        </td>
                        <td style={{ fontFamily: "monospace", fontWeight: 700, color: "#374151" }}>{b.bookingToken || "—"}</td>
                        <td style={{ fontWeight: 500, color: "#374151" }}>{formatTime(b.startTime)} – {formatTime(b.endTime)}</td>
                        <td><span className="rbmp-status-pill" style={{ background: sc.bg, color: sc.color }}>{b.status}</span></td>
                        <td style={{ fontWeight: 700, color: "#0f766e" }}>₹{b.totalAmount}</td>
                      </tr>
                    );
                  })}</tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
