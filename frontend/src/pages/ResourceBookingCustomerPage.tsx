import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "react-qr-code";
import { Link, useParams } from "react-router-dom";
import { createCustomer } from "../api/customer.api";
import {
  cancelResourceBooking,
  confirmResourceBooking,
  getCustomerResourceBookings,
  getPublicResourceBookingResources,
  getResourceSlots,
  lockResourceBooking,
} from "../api/resource-booking.api";
import type {
  BookingLockResponse,
  ResourceBooking,
  ResourceBookingResource,
  ResourceSlot,
  ResourceSlotStatus,
} from "../types/resource-booking";

const getLocalDateString = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
const today = getLocalDateString();

const addDays = (date: string, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};

const formatTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
};

// ── Stepper ───────────────────────────────────────────────────────────────────
type Step = 1 | 2 | 3;

const steps: { n: Step; label: string; desc: string }[] = [
  { n: 1, label: "Choose Resource", desc: "Pick what you want to book" },
  { n: 2, label: "Pick Time Slots", desc: "Select a date & time" },
  { n: 3, label: "Confirm Booking", desc: "Enter details & confirm" },
];

export default function ResourceBookingCustomerPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const [activeStep, setActiveStep] = useState<Step>(1);
  const [resources, setResources] = useState<ResourceBookingResource[]>([]);
  const [selectedResourceId, setSelectedResourceId] = useState("");
  const [selectedDate, setSelectedDate] = useState(today);
  const [slots, setSlots] = useState<ResourceSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedStart, setSelectedStart] = useState<string | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [nameError, setNameError] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [lockedBooking, setLockedBooking] = useState<BookingLockResponse | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<ResourceBooking | null>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [bookingHistory, setBookingHistory] = useState<ResourceBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const timerExpiredRef = useRef(false);
  const confirmSectionRef = useRef<HTMLDivElement>(null);

  // Helper: is this slot within the same-day cutoff window?
  const isCutoffSlot = (slot: ResourceSlot) => {
    if (!selectedResource || selectedDate !== today) return false;
    const cutoffMins = selectedResource.sameDayCutoffMinutes ?? 0;
    if (cutoffMins <= 0) return false;
    const [h, m] = slot.startTime.split(":").map(Number);
    const slotStartMs = new Date().setHours(h, m, 0, 0);
    const cutoffMs = Date.now() + cutoffMins * 60 * 1000;
    return slotStartMs < cutoffMs;
  };

  // Load resources
  useEffect(() => {
    if (!businessId) return;
    getPublicResourceBookingResources(businessId)
      .then((data) => {
        setResources(data);
        if (data[0]) setSelectedResourceId(data[0].id);
      })
      .catch(() => setError("Unable to load resources right now."));
  }, [businessId]);

  // Load slots when resource or date changes
  useEffect(() => {
    if (!selectedResourceId) return;
    setSlotsLoading(true);
    setSlots([]);
    setError(null);
    setLockedBooking(null);
    setSelectedStart(null);
    setSelectedEnd(null);
    timerExpiredRef.current = false;

    getResourceSlots(selectedResourceId, selectedDate)
      .then((data) => setSlots(data))
      .catch(() => setError("Unable to load slots."))
      .finally(() => setSlotsLoading(false));
  }, [selectedResourceId, selectedDate]);

  // Live timer tick
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-expire lock
  useEffect(() => {
    if (!lockedBooking) { timerExpiredRef.current = false; return; }
    if (secondsRemaining === 0 && !timerExpiredRef.current) {
      timerExpiredRef.current = true;
      setLockedBooking(null);
      setSelectedStart(null);
      setSelectedEnd(null);
      setError("Your reservation has expired. Please select slots again.");
      getResourceSlots(selectedResourceId, selectedDate).then(setSlots).catch(() => undefined);
    }
  });

  // Load booking history
  useEffect(() => {
    if (!customerId) return;
    getCustomerResourceBookings(customerId, undefined, true)
      .then(setBookingHistory)
      .catch(() => undefined);
  }, [customerId, confirmedBooking]);

  const selectedResource = resources.find((r) => r.id === selectedResourceId) ?? null;
  const maxBookingDate = selectedResource ? addDays(today, selectedResource.advanceBookingDays) : addDays(today, 7);

  const selectedRange = useMemo(() => {
    if (!selectedStart || !selectedEnd) return [];
    const startIndex = slots.findIndex((s) => s.startTime === selectedStart);
    const endIndex = slots.findIndex((s) => s.endTime === selectedEnd);
    if (startIndex < 0 || endIndex < startIndex) return [];
    const range = slots.slice(startIndex, endIndex + 1);
    return range.every((s) => s.status === "AVAILABLE") ? range : [];
  }, [slots, selectedStart, selectedEnd]);

  const isAfterMidnight = selectedRange.some((s) => {
    const h = Number(s.startTime.split(":")[0]);
    return h >= 0 && h <= 5;
  });

  const secondsRemaining = lockedBooking
    ? Math.max(0, Math.floor((new Date(lockedBooking.lockExpiresAt).getTime() - now) / 1000))
    : 0;

  const timerUrgent = secondsRemaining <= 60;

  const handleSlotClick = (slot: ResourceSlot) => {
    if (slot.status !== "AVAILABLE") return;
    setError(null);

    if (!selectedStart || !selectedEnd) {
      setSelectedStart(slot.startTime);
      setSelectedEnd(slot.endTime);
      return;
    }

    const startIndex = slots.findIndex((item) => item.startTime === selectedStart);
    const oldEndIndex = slots.findIndex((item) => item.endTime === selectedEnd);
    const clickedIndex = slots.findIndex((item) => item.startTime === slot.startTime);

    if (clickedIndex === startIndex && oldEndIndex === startIndex) {
      setSelectedStart(null);
      setSelectedEnd(null);
      return;
    }

    if (clickedIndex < startIndex) {
      setSelectedStart(slot.startTime);
      setSelectedEnd(slot.endTime);
      return;
    }

    const range = slots.slice(startIndex, clickedIndex + 1);
    if (!range.every((s) => s.status === "AVAILABLE")) {
      setError("Cannot select this range — some slots in between are unavailable.");
      setSelectedStart(slot.startTime);
      setSelectedEnd(slot.endTime);
      return;
    }

    setSelectedEnd(slot.endTime);
  };

  const lockSlot = async () => {
    let hasError = false;
    if (!name.trim()) { setNameError(true); hasError = true; }
    else setNameError(false);
    if (!phoneNumber.trim()) { setPhoneError(true); hasError = true; }
    else setPhoneError(false);

    if (hasError || !selectedResourceId || !selectedStart || !selectedEnd || selectedRange.length === 0) {
      setError("Please fill in your name, phone number, and choose at least one slot.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const customer = await createCustomer({ name: name.trim(), phoneNumber: phoneNumber.trim() });
      setCustomerId(customer.customerId);
      const result = await lockResourceBooking({
        resourceId: selectedResourceId,
        customerId: customer.customerId,
        bookingDate: selectedDate,
        startTime: selectedStart,
        endTime: selectedEnd,
      });
      setLockedBooking(result);
      timerExpiredRef.current = false;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to reserve the selected slot.");
    } finally {
      setLoading(false);
    }
  };

  const confirmBooking = async () => {
    if (!lockedBooking) return;
    setLoading(true);
    setError(null);
    try {
      const booking = await confirmResourceBooking(lockedBooking.bookingId, `PAY-${Date.now()}`);
      setConfirmedBooking(booking);
      setLockedBooking(null);
      setSelectedStart(null);
      setSelectedEnd(null);
      setActiveStep(1);
      getResourceSlots(selectedResourceId, selectedDate).then(setSlots).catch(() => undefined);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to confirm booking.");
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      await cancelResourceBooking(bookingId, "Customer cancelled");
      if (customerId) {
        const updated = await getCustomerResourceBookings(customerId, undefined, true);
        setBookingHistory(updated);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const goToStep = (step: Step) => {
    setError(null);
    setActiveStep(step);
  };

  // Navigate back from Step 3 to Step 2, releasing any active lock
  const goBackToSlotSelection = async () => {
    if (lockedBooking) {
      try {
        await cancelResourceBooking(lockedBooking.bookingId, "Cancelled by customer before confirming");
      } catch {
        // Ignore — lock auto-expires anyway after 5 minutes
      }
      setLockedBooking(null);
      timerExpiredRef.current = false;
    }
    setSelectedStart(null);
    setSelectedEnd(null);
    setError(null);
    setActiveStep(2);
    // Refresh slots so newly-released slot shows as available
    if (selectedResourceId) {
      getResourceSlots(selectedResourceId, selectedDate).then(setSlots).catch(() => undefined);
    }
  };

  if (!businessId) return null;

  return (
    <div className="rbcp-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        .rbcp-root {
          min-height: 100vh;
          background: #f8fafb;
          font-family: 'Inter', sans-serif;
          color: #111827;
        }

        /* ── Header ── */
        .rbcp-header {
          background: #fff;
          border-bottom: 1px solid #e5e7eb;
          padding: 14px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .rbcp-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #0f766e;
          font-weight: 600;
          font-size: 14px;
          text-decoration: none;
          flex-shrink: 0;
        }
        .rbcp-back:hover { opacity: 0.8; }
        .rbcp-header-title { font-size: 16px; font-weight: 700; color: #111827; }

        /* ── Stepper ── */
        .rbcp-stepper {
          background: #fff;
          border-bottom: 1px solid #e5e7eb;
          padding: 0 20px;
          display: flex;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .rbcp-stepper::-webkit-scrollbar { display: none; }
        .rbcp-step-tab {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 20px;
          border-bottom: 3px solid transparent;
          cursor: pointer;
          white-space: nowrap;
          background: none;
          border-left: none;
          border-right: none;
          border-top: none;
          font-family: 'Inter', sans-serif;
          transition: all 0.15s;
          flex-shrink: 0;
        }
        .rbcp-step-tab.active { border-bottom-color: #0f766e; }
        .rbcp-step-tab.done .rbcp-step-num { background: #0f766e; color: #fff; }
        .rbcp-step-num {
          width: 26px; height: 26px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 700;
          background: #f3f4f6; color: #6b7280;
          flex-shrink: 0; transition: all 0.15s;
        }
        .rbcp-step-tab.active .rbcp-step-num { background: #0f766e; color: #fff; }
        .rbcp-step-label { font-size: 13px; font-weight: 600; color: #6b7280; }
        .rbcp-step-tab.active .rbcp-step-label { color: #0f766e; }
        .rbcp-step-tab.done .rbcp-step-label { color: #111827; }
        .rbcp-step-sep { width: 28px; height: 1px; background: #e5e7eb; flex-shrink: 0; align-self: center; }

        /* ── Body ── */
        .rbcp-body {
          max-width: 900px;
          margin: 0 auto;
          padding: 24px 16px 48px;
        }

        /* ── Error / Alert ── */
        .rbcp-alert {
          padding: 12px 16px;
          border-radius: 10px;
          border: 1px solid;
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 16px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }
        .rbcp-alert.error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
        .rbcp-alert.info  { background: #f0fdf4; border-color: #bbf7d0; color: #15803d; }

        /* ── Cards ── */
        .rbcp-card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 16px;
        }
        .rbcp-card-title { font-size: 16px; font-weight: 700; color: #111827; margin: 0 0 4px; }
        .rbcp-card-sub   { font-size: 13px; color: #6b7280; margin: 0 0 16px; }

        /* ── Resource Cards ── */
        .rbcp-resource-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 12px;
        }
        .rbcp-resource-btn {
          display: block;
          width: 100%;
          text-align: left;
          background: #fff;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          padding: 14px 16px;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          transition: all 0.15s;
        }
        .rbcp-resource-btn:hover { border-color: #0f766e; background: #f0fdf4; }
        .rbcp-resource-btn.active { border-color: #0f766e; background: #f0fdf4; }
        .rbcp-resource-name { font-size: 15px; font-weight: 700; color: #111827; display: block; }
        .rbcp-resource-desc { font-size: 12px; color: #6b7280; display: block; margin-top: 3px; }
        .rbcp-resource-price { font-size: 12px; color: #0f766e; font-weight: 600; display: block; margin-top: 8px; }
        .rbcp-resource-check {
          float: right;
          width: 20px; height: 20px; border-radius: 50%;
          background: #0f766e; color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; margin-top: 2px;
        }

        /* ── Date Picker Row ── */
        .rbcp-date-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        .rbcp-date-label { font-size: 13px; font-weight: 600; color: #374151; white-space: nowrap; }
        .rbcp-date-input {
          padding: 9px 12px;
          border: 1.5px solid #d1d5db;
          border-radius: 8px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          color: #111827;
          outline: none;
          background: #fff;
          transition: border-color 0.15s;
        }
        .rbcp-date-input:focus { border-color: #0f766e; }

        /* ── Legend ── */
        .rbcp-legend {
          display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 12px;
        }
        .rbcp-legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #6b7280; font-weight: 500; }
        .rbcp-legend-dot {
          width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
        }
        .rbcp-legend-dot.AVAILABLE { background: #22c55e; }
        .rbcp-legend-dot.LOCKED    { background: #f59e0b; }
        .rbcp-legend-dot.BOOKED    { background: #ef4444; }
        .rbcp-legend-dot.BLOCKED   { background: #d1d5db; }

        /* ── Slot Grid ── */
        .rbcp-slot-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 8px;
        }
        .rbcp-slot-btn {
          padding: 10px 6px;
          border-radius: 10px;
          border: 1.5px solid transparent;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          text-align: center;
          transition: all 0.1s;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }
        .rbcp-slot-btn.available {
          background: #f0fdf4; border-color: #86efac; color: #15803d;
        }
        .rbcp-slot-btn.available:hover {
          background: #dcfce7; border-color: #22c55e; transform: translateY(-1px);
        }
        .rbcp-slot-btn.selected {
          background: #0f766e; border-color: #0f766e; color: #fff;
          transform: scale(1.04);
          box-shadow: 0 4px 12px rgba(15,118,110,0.3);
        }
        .rbcp-slot-btn.locked   { background: #fffbeb; border-color: #fde68a; color: #b45309; cursor: not-allowed; }
        .rbcp-slot-btn.booked   { background: #fef2f2; border-color: #fecaca; color: #b91c1c; cursor: not-allowed; }
        .rbcp-slot-btn.blocked  { background: #f9fafb; border-color: #e5e7eb; color: #9ca3af; cursor: not-allowed; }
        .rbcp-slot-time { font-size: 13px; font-weight: 700; }
        .rbcp-slot-end  { font-size: 11px; opacity: 0.75; }

        /* ── Skeleton ── */
        .rbcp-skeleton-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 8px;
        }
        .rbcp-skeleton {
          height: 62px; border-radius: 10px;
          background: linear-gradient(90deg, #f3f4f6 25%, #e9eaeb 50%, #f3f4f6 75%);
          background-size: 200% 100%;
          animation: rbcp-shimmer 1.4s infinite;
        }
        @keyframes rbcp-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* ── Selection Summary Bar ── */
        .rbcp-selection-bar {
          background: #0f766e;
          border-radius: 12px;
          padding: 14px 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 12px;
          flex-wrap: wrap;
        }
        .rbcp-selection-info { color: #fff; font-size: 14px; font-weight: 600; }
        .rbcp-selection-desc { color: rgba(255,255,255,0.75); font-size: 12px; margin-top: 2px; }
        .rbcp-btn-clear {
          padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600;
          background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3);
          color: #fff; cursor: pointer; font-family: 'Inter', sans-serif;
          transition: background 0.15s;
        }
        .rbcp-btn-clear:hover { background: rgba(255,255,255,0.25); }
        .rbcp-btn-proceed {
          padding: 8px 18px; border-radius: 8px; font-size: 13px; font-weight: 700;
          background: #fff; border: none; color: #0f766e;
          cursor: pointer; font-family: 'Inter', sans-serif;
          transition: transform 0.1s;
        }
        .rbcp-btn-proceed:hover { transform: translateY(-1px); }

        /* ── Step 3: Confirm ── */
        .rbcp-confirm-grid {
          display: grid;
          gap: 20px;
        }
        @media (min-width: 640px) {
          .rbcp-confirm-grid { grid-template-columns: 1fr 1fr; }
        }
        .rbcp-form-group { display: grid; gap: 6px; }
        .rbcp-form-label { font-size: 12px; font-weight: 600; color: #374151; text-transform: uppercase; letter-spacing: 0.04em; }
        .rbcp-form-input {
          padding: 11px 14px;
          border: 1.5px solid #d1d5db;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          color: #111827;
          outline: none;
          width: 100%;
          transition: border-color 0.15s;
        }
        .rbcp-form-input:focus { border-color: #0f766e; }
        .rbcp-form-input.error { border-color: #ef4444; }
        .rbcp-field-error { font-size: 12px; color: #ef4444; font-weight: 500; }

        /* ── Booking Summary Box ── */
        .rbcp-summary-box {
          background: #f8fafb;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
        }
        .rbcp-summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid #f0f0f0;
          gap: 8px;
        }
        .rbcp-summary-row:last-child { border-bottom: none; }
        .rbcp-summary-lbl { font-size: 13px; color: #6b7280; }
        .rbcp-summary-val { font-size: 13px; font-weight: 600; color: #111827; text-align: right; }

        /* ── Timer Bar ── */
        .rbcp-timer {
          border-radius: 10px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 700;
          font-size: 16px;
          transition: all 0.3s;
        }
        .rbcp-timer.safe    { background: #f0fdf4; color: #15803d; }
        .rbcp-timer.warn    { background: #fffbeb; color: #b45309; }
        .rbcp-timer.danger  { background: #fef2f2; color: #b91c1c; }

        /* ── Primary + Secondary Buttons ── */
        .rbcp-btn-primary {
          display: block; width: 100%;
          padding: 14px; border-radius: 12px; border: none;
          background: linear-gradient(135deg, #0f766e 0%, #134e48 100%);
          color: #fff; font-size: 15px; font-weight: 700;
          cursor: pointer; font-family: 'Inter', sans-serif;
          transition: all 0.15s;
          box-shadow: 0 4px 14px rgba(15,118,110,0.25);
          margin-top: 8px;
        }
        .rbcp-btn-primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(15,118,110,0.3); }
        .rbcp-btn-primary:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }
        .rbcp-btn-secondary {
          display: block; width: 100%;
          padding: 12px; border-radius: 12px;
          border: 1.5px solid #d1d5db;
          background: #fff; color: #374151; font-size: 14px; font-weight: 600;
          cursor: pointer; font-family: 'Inter', sans-serif;
          transition: all 0.15s;
          margin-top: 8px;
        }
        .rbcp-btn-secondary:hover { background: #f9fafb; }
        .rbcp-btn-danger {
          display: block; width: 100%;
          padding: 12px; border-radius: 12px;
          border: 1.5px solid #fecaca;
          background: #fef2f2; color: #b91c1c; font-size: 14px; font-weight: 600;
          cursor: pointer; font-family: 'Inter', sans-serif;
          transition: all 0.15s;
          margin-top: 8px;
        }
        .rbcp-btn-danger:hover { background: #fee2e2; }

        /* ── Confirmed State ── */
        .rbcp-confirmed-banner {
          background: linear-gradient(135deg, #0f766e, #134e48);
          border-radius: 16px;
          padding: 24px;
          color: #fff;
          text-align: center;
          margin-bottom: 16px;
        }
        .rbcp-confirmed-icon { font-size: 40px; margin-bottom: 8px; }
        .rbcp-confirmed-title { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
        .rbcp-confirmed-sub { font-size: 14px; opacity: 0.8; }
        .rbcp-token-box {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 16px;
          text-align: center;
          margin-bottom: 16px;
        }
        .rbcp-token-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7280; }
        .rbcp-token-value { font-size: 26px; font-weight: 800; color: #0f766e; letter-spacing: 0.1em; margin-top: 4px; font-variant-numeric: tabular-nums; }
        .rbcp-qr-box {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          justify-content: center;
          margin-bottom: 16px;
        }

        /* ── History ── */
        .rbcp-history-list { display: grid; gap: 10px; }
        .rbcp-history-card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 14px 16px;
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .rbcp-history-left { flex: 1; min-width: 140px; }
        .rbcp-history-resource { font-size: 14px; font-weight: 700; color: #111827; }
        .rbcp-history-token   { font-size: 12px; color: #6b7280; margin-top: 2px; font-family: monospace; }
        .rbcp-history-meta { font-size: 13px; color: #374151; font-weight: 500; min-width: 120px; }
        .rbcp-history-meta span { display: block; color: #6b7280; font-size: 12px; font-weight: 400; margin-top: 2px; }
        .rbcp-history-amount { font-size: 14px; font-weight: 700; color: #111827; white-space: nowrap; }
        .rbcp-cancel-btn {
          padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600;
          background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c;
          cursor: pointer; font-family: 'Inter', sans-serif;
          white-space: nowrap;
        }
        .rbcp-cancel-btn:hover { background: #fee2e2; }

        /* ── Status Badge ── */
        .rbcp-badge {
          display: inline-flex; align-items: center;
          padding: 3px 10px; border-radius: 999px;
          font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
          white-space: nowrap;
        }
        .rbcp-badge.CONFIRMED { background: #dcfce7; color: #15803d; }
        .rbcp-badge.LOCKED    { background: #fef9c3; color: #b45309; }
        .rbcp-badge.CANCELLED { background: #fef2f2; color: #b91c1c; }
        .rbcp-badge.COMPLETED { background: #e0f2fe; color: #0369a1; }
        .rbcp-badge.NO_SHOW   { background: #f3f4f6; color: #374151; }

        /* ── Empty State ── */
        .rbcp-empty {
          text-align: center; padding: 32px 20px;
          color: #9ca3af; font-size: 14px;
        }
        .rbcp-empty-icon { font-size: 36px; margin-bottom: 8px; }

        /* ── Price Breakdown ── */
        .rbcp-price-breakdown {
          background: #f8fafb; border: 1px solid #e5e7eb;
          border-radius: 12px; overflow: hidden; margin-top: 8px;
        }
        .rbcp-price-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 10px 14px; border-bottom: 1px solid #f0f0f0;
          font-size: 13px; gap: 8px;
        }
        .rbcp-price-row:last-child { border-bottom: none; font-weight: 700; font-size: 14px; }
        .rbcp-price-lbl { color: #6b7280; }
        .rbcp-price-val { font-weight: 600; color: #111827; }

        @media (max-width: 480px) {
          .rbcp-body { padding: 16px 12px 48px; }
          .rbcp-step-tab { padding: 12px 14px; }
          .rbcp-slot-grid { grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); }
        }
      `}</style>

      {/* ── Header ── */}
      <header className="rbcp-header">
        <Link to={`/b/${businessId}`} className="rbcp-back">
          ← Back
        </Link>
        <span className="rbcp-header-title">Slot Booking</span>
        <span /> {/* spacer */}
      </header>

      {/* ── Step Tabs ── */}
      <nav className="rbcp-stepper" role="tablist">
        {steps.map((step, idx) => (
          <div key={step.n} style={{ display: "contents" }}>
            <button
              className={`rbcp-step-tab ${activeStep === step.n ? "active" : ""} ${activeStep > step.n ? "done" : ""}`}
              onClick={() => goToStep(step.n)}
              role="tab"
              aria-selected={activeStep === step.n}
            >
              <span className="rbcp-step-num">
                {activeStep > step.n ? "✓" : step.n}
              </span>
              <span className="rbcp-step-label">{step.label}</span>
            </button>
            {idx < steps.length - 1 && <div className="rbcp-step-sep" />}
          </div>
        ))}
      </nav>

      <div className="rbcp-body">
        {/* ── Global Alert ── */}
        {error && (
          <div className="rbcp-alert error" role="alert">
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}

        {/* ================================================================
            STEP 1 — Choose Resource
        ================================================================ */}
        {activeStep === 1 && (
          <div>
            <div className="rbcp-card">
              <h2 className="rbcp-card-title">Choose a Resource</h2>
              <p className="rbcp-card-sub">Select what you'd like to book.</p>

              {resources.length === 0 ? (
                <div className="rbcp-empty">
                  <div className="rbcp-empty-icon">🏢</div>
                  No resources available for booking right now.
                </div>
              ) : (
                <div className="rbcp-resource-grid">
                  {resources.map((resource) => {
                    const active = resource.id === selectedResourceId;
                    return (
                      <button
                        key={resource.id}
                        className={`rbcp-resource-btn ${active ? "active" : ""}`}
                        onClick={() => {
                          setSelectedResourceId(resource.id);
                          setSelectedStart(null);
                          setSelectedEnd(null);
                          setLockedBooking(null);
                          setConfirmedBooking(null);
                        }}
                        aria-pressed={active}
                      >
                        {active && <span className="rbcp-resource-check">✓</span>}
                        <span className="rbcp-resource-name">{resource.name}</span>
                        <span className="rbcp-resource-desc">{resource.description || "Ready to book"}</span>
                        <span className="rbcp-resource-price">{resource.pricingSummary}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {selectedResourceId && (
              <button
                className="rbcp-btn-primary"
                onClick={() => goToStep(2)}
              >
                Continue to Pick Time →
              </button>
            )}
          </div>
        )}

        {/* ================================================================
            STEP 2 — Pick Time Slots
        ================================================================ */}
        {activeStep === 2 && (
          <div>
            {/* Date picker */}
            <div className="rbcp-card">
              <div className="rbcp-date-row">
                <span className="rbcp-date-label">📅 Date:</span>
                <input
                  type="date"
                  className="rbcp-date-input"
                  min={today}
                  max={maxBookingDate}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  aria-label="Select booking date"
                />
                {selectedResource && (
                  <span style={{ fontSize: 12, color: "#6b7280" }}>
                    Up to {selectedResource.advanceBookingDays} days ahead
                  </span>
                )}
              </div>

              <div style={{ marginBottom: 12, padding: "10px 14px", background: "#f0fdf4", borderRadius: 8, fontSize: 13, color: "#15803d", fontWeight: 500 }}>
                💡 Tap a green slot to select. Tap another to extend your range. Tap the same slot to deselect.
              </div>

              <div className="rbcp-legend">
                {(["AVAILABLE", "LOCKED", "BOOKED", "BLOCKED"] as ResourceSlotStatus[]).map((s) => (
                  <div key={s} className="rbcp-legend-item">
                    <span className={`rbcp-legend-dot ${s}`} />
                    {s === "AVAILABLE" ? "Available" : s === "LOCKED" ? "Reserved" : s === "BOOKED" ? "Booked" : "Blocked"}
                  </div>
                ))}
              </div>

              {slotsLoading ? (
                <div className="rbcp-skeleton-grid">
                  {[...Array(12)].map((_, i) => <div key={i} className="rbcp-skeleton" />)}
                </div>
              ) : slots.length === 0 ? (
                <div className="rbcp-empty">
                  <div className="rbcp-empty-icon">📋</div>
                  No slots available for this date. Try another date.
                </div>
              ) : (
                <div className="rbcp-slot-grid">
                  {slots.map((slot) => {
                    const selected = selectedRange.some((item) => item.startTime === slot.startTime);
                    const pastCutoff = isCutoffSlot(slot);
                    const effectivelyUnavailable = slot.status !== "AVAILABLE" || pastCutoff;
                    const cls = selected ? "selected" : pastCutoff ? "blocked" : slot.status.toLowerCase();
                    return (
                      <button
                        key={`${slot.startTime}-${slot.endTime}`}
                        className={`rbcp-slot-btn ${cls}`}
                        disabled={effectivelyUnavailable}
                        onClick={() => !pastCutoff && handleSlotClick(slot)}
                        aria-label={`${formatTime(slot.startTime)} to ${formatTime(slot.endTime)}, ${pastCutoff ? "past cutoff" : slot.status}`}
                        aria-pressed={selected}
                        title={pastCutoff ? "Too late to book — same-day cutoff has passed" : undefined}
                      >
                        <span className="rbcp-slot-time">{formatTime(slot.startTime)}</span>
                        <span className="rbcp-slot-end">{pastCutoff ? "Too late" : formatTime(slot.endTime)}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Selection summary bar */}
              {selectedRange.length > 0 && (
                <div className="rbcp-selection-bar">
                  <div>
                    <div className="rbcp-selection-info">
                      {selectedRange.length} slot{selectedRange.length > 1 ? "s" : ""} selected
                    </div>
                    <div className="rbcp-selection-desc">
                      {formatTime(selectedStart!)} – {formatTime(selectedEnd!)} • {selectedResource?.name}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="rbcp-btn-clear" onClick={() => { setSelectedStart(null); setSelectedEnd(null); }}>
                      Clear
                    </button>
                    <button className="rbcp-btn-proceed" onClick={() => goToStep(3)}>
                      Continue →
                    </button>
                  </div>
                </div>
              )}

              {isAfterMidnight && (
                <div className="rbcp-alert info" style={{ marginTop: "12px", background: "#fffbeb", borderColor: "#fde68a", color: "#b45309" }}>
                  <span>⚠ You are selecting slot for specific date after midnight. If you want to select the continous slot, please change the date to book.</span>
                </div>
              )}
            </div>

            <button className="rbcp-btn-secondary" onClick={() => goToStep(1)}>
              ← Back to Resources
            </button>
          </div>
        )}

        {/* ================================================================
            STEP 3 — Confirm Booking
        ================================================================ */}
        {activeStep === 3 && !confirmedBooking && (
          <div ref={confirmSectionRef}>
            {lockedBooking ? (
              /* ── Locked: waiting for confirm ── */
              <div className="rbcp-card">
                <div className={`rbcp-timer ${secondsRemaining > 60 ? "safe" : timerUrgent ? "danger" : "warn"}`}>
                  <span>⏱</span>
                  <span>
                    Slot reserved — confirm within{" "}
                    <strong>
                      {Math.floor(secondsRemaining / 60)}:{String(secondsRemaining % 60).padStart(2, "0")}
                    </strong>
                  </span>
                </div>

                <div style={{ marginTop: 16 }}>
                  <p className="rbcp-card-sub">Price Breakdown</p>
                  <div className="rbcp-price-breakdown">
                    {lockedBooking.pricing.breakdown.map((item) => (
                      <div key={item.label} className="rbcp-price-row">
                        <span className="rbcp-price-lbl">{item.label}</span>
                        <span className="rbcp-price-val">₹{item.amount}</span>
                      </div>
                    ))}
                    <div className="rbcp-price-row">
                      <span className="rbcp-price-lbl">Total</span>
                      <span className="rbcp-price-val">₹{lockedBooking.pricing.totalAmount}</span>
                    </div>
                  </div>
                </div>

                <p style={{ color: "#6b7280", fontSize: 13, marginTop: 12, lineHeight: 1.5 }}>
                  Payment is collected on-site. Confirming your booking reserves the slot.
                </p>

                <button
                  className="rbcp-btn-primary"
                  onClick={confirmBooking}
                  disabled={loading || secondsRemaining === 0}
                >
                  {loading ? "Confirming…" : "✓ Confirm Booking"}
                </button>
                <button
                  className="rbcp-btn-danger"
                  onClick={goBackToSlotSelection}
                >
                  Cancel Reservation
                </button>
              </div>
            ) : (
              /* ── Default: enter details & review ── */
              <div>
                <div className="rbcp-card">
                  <h2 className="rbcp-card-title">Booking Summary</h2>
                  <div className="rbcp-summary-box" style={{ marginBottom: 16 }}>
                    <div className="rbcp-summary-row">
                      <span className="rbcp-summary-lbl">Resource</span>
                      <span className="rbcp-summary-val">{selectedResource?.name}</span>
                    </div>
                    <div className="rbcp-summary-row">
                      <span className="rbcp-summary-lbl">Date</span>
                      <span className="rbcp-summary-val">{formatDate(selectedDate)}</span>
                    </div>
                    <div className="rbcp-summary-row">
                      <span className="rbcp-summary-lbl">Time</span>
                      <span className="rbcp-summary-val">
                        {selectedStart && selectedEnd ? `${formatTime(selectedStart)} – ${formatTime(selectedEnd)}` : "—"}
                      </span>
                    </div>
                    <div className="rbcp-summary-row">
                      <span className="rbcp-summary-lbl">Slots</span>
                      <span className="rbcp-summary-val">{selectedRange.length} slot{selectedRange.length !== 1 ? "s" : ""}</span>
                    </div>
                  </div>

                  <h2 className="rbcp-card-title">Your Details</h2>
                  <p className="rbcp-card-sub">We'll use these to identify your booking.</p>

                  <div className="rbcp-confirm-grid">
                    <div className="rbcp-form-group">
                      <label className="rbcp-form-label">Full Name *</label>
                      <input
                        className={`rbcp-form-input ${nameError ? "error" : ""}`}
                        placeholder="e.g. Rahul Sharma"
                        value={name}
                        onChange={(e) => { setName(e.target.value); if (nameError) setNameError(false); }}
                        aria-invalid={nameError}
                      />
                      {nameError && <span className="rbcp-field-error">Name is required</span>}
                    </div>
                    <div className="rbcp-form-group">
                      <label className="rbcp-form-label">Phone Number *</label>
                      <input
                        className={`rbcp-form-input ${phoneError ? "error" : ""}`}
                        placeholder="e.g. 9876543210"
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => { setPhoneNumber(e.target.value); if (phoneError) setPhoneError(false); }}
                        aria-invalid={phoneError}
                      />
                      {phoneError && <span className="rbcp-field-error">Phone number is required</span>}
                    </div>
                  </div>
                </div>

                {selectedRange.length === 0 ? (
                  <div className="rbcp-alert info">
                    <span>ℹ</span>
                    <span>No slots selected. Please go back and choose your slots.</span>
                  </div>
                ) : null}

                <button
                  className="rbcp-btn-primary"
                  onClick={lockSlot}
                  disabled={loading || selectedRange.length === 0}
                >
                  {loading ? "Reserving…" : "Reserve Slot for 5 Minutes"}
                </button>
                <button className="rbcp-btn-secondary" onClick={goBackToSlotSelection}>
                  ← Back to Slot Selection
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================================================================
            CONFIRMED STATE
        ================================================================ */}
        {confirmedBooking && (
          <div>
            <div className="rbcp-confirmed-banner">
              <div className="rbcp-confirmed-icon">✅</div>
              <div className="rbcp-confirmed-title">Booking Confirmed!</div>
              <div className="rbcp-confirmed-sub">Show the token or QR code at the venue.</div>
            </div>

            <div className="rbcp-token-box">
              <div className="rbcp-token-label">Booking Token</div>
              <div className="rbcp-token-value">{confirmedBooking.bookingToken}</div>
            </div>

            <div className="rbcp-qr-box">
              <QRCode
                value={confirmedBooking.qrCodeUrl || confirmedBooking.bookingToken || confirmedBooking.id}
                size={180}
              />
            </div>

            <div className="rbcp-summary-box" style={{ marginBottom: 16 }}>
              <div className="rbcp-summary-row">
                <span className="rbcp-summary-lbl">Resource</span>
                <span className="rbcp-summary-val">{confirmedBooking.resourceName}</span>
              </div>
              <div className="rbcp-summary-row">
                <span className="rbcp-summary-lbl">Date</span>
                <span className="rbcp-summary-val">{formatDate(confirmedBooking.bookingDate)}</span>
              </div>
              <div className="rbcp-summary-row">
                <span className="rbcp-summary-lbl">Time</span>
                <span className="rbcp-summary-val">{formatTime(confirmedBooking.startTime)} – {formatTime(confirmedBooking.endTime)}</span>
              </div>
              <div className="rbcp-summary-row">
                <span className="rbcp-summary-lbl">Total Amount</span>
                <span className="rbcp-summary-val" style={{ color: "#0f766e" }}>₹{confirmedBooking.totalAmount}</span>
              </div>
            </div>

            <button className="rbcp-btn-secondary" onClick={() => {
              setConfirmedBooking(null);
              setSelectedStart(null);
              setSelectedEnd(null);
              setActiveStep(1);
            }}>
              + Book Another Slot
            </button>
          </div>
        )}

        {/* ================================================================
            MY BOOKINGS — shown after first booking
        ================================================================ */}
        {bookingHistory.length > 0 && (
          <div style={{ marginTop: 32 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: 12 }}>
              My Bookings
            </h3>
            <div className="rbcp-history-list">
              {bookingHistory.map((booking) => (
                <div key={booking.id} className="rbcp-history-card">
                  <div className="rbcp-history-left">
                    <div className="rbcp-history-resource">{booking.resourceName}</div>
                    <div className="rbcp-history-token">{booking.bookingToken}</div>
                  </div>
                  <div className="rbcp-history-meta">
                    {formatDate(booking.bookingDate)}
                    <span>{formatTime(booking.startTime)} – {formatTime(booking.endTime)}</span>
                  </div>
                  <span className={`rbcp-badge ${booking.status}`}>{booking.status}</span>
                  <span className="rbcp-history-amount">₹{booking.totalAmount}</span>
                  {(booking.status === "CONFIRMED" || booking.status === "LOCKED") ? (
                    <button
                      className="rbcp-cancel-btn"
                      onClick={() => cancelBooking(booking.id)}
                      disabled={cancellingId === booking.id}
                    >
                      {cancellingId === booking.id ? "…" : "Cancel"}
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
