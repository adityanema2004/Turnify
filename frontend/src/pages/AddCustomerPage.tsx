import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { createCustomer } from "../api/customer.api";
import { getServices } from "../api/service.api";
import { getOrCreateQueueByDate, getQueuePublicByDate, joinQueue } from "../api/queue.api";
import AppLayout from "../components/AppLayout";
import type { Service } from "../types/service";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

const getTodayDate = () => new Date().toISOString().slice(0, 10);

const normalizeAppointmentDate = (value: string | null) => {
  const today = getTodayDate();

  if (!value || Number.isNaN(Date.parse(`${value}T00:00:00`))) {
    return today;
  }

  return value < today ? today : value;
};

const formatAppointmentDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function AddCustomerPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isPublicFlow = location.pathname.startsWith("/join");
  const initialAppointmentDate = normalizeAppointmentDate(
    new URLSearchParams(location.search).get("date")
  );

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [services, setServices] = useState<Service[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [appointmentDate, setAppointmentDate] = useState(initialAppointmentDate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    if (!businessId) return;

    const loadServices = async () => {
      try {
        const data = await getServices(businessId);
        setServices(data.filter((service) => service.active !== false));
      } catch (err) {
        console.error("Failed to load services", err);
      }
    };

    loadServices();
  }, [businessId]);

  if (!businessId) return null;

  const today = getTodayDate();
  const isAdvanceAppointment = appointmentDate > today;

  const selectedServiceDetails = services.filter((service) =>
    selectedServices.includes(service.serviceId)
  );
  const totalCost = selectedServiceDetails.reduce(
    (sum, service) => sum + (service.price ?? 0),
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhoneNumber = phoneNumber.trim();

    setLoading(true);
    setError(null);

    try {
      if (!trimmedName) {
        setError("Please enter your name");
        setLoading(false);
        return;
      }

      if (!trimmedPhoneNumber) {
        setError("Please enter your phone number");
        setLoading(false);
        return;
      }

      if (selectedServices.length === 0) {
        setError("Please select at least one service");
        setLoading(false);
        return;
      }

      const queue = isPublicFlow
        ? await getQueuePublicByDate(businessId, appointmentDate)
        : await getOrCreateQueueByDate(businessId, appointmentDate);

      const customer = await createCustomer({
        name: trimmedName,
        phoneNumber: trimmedPhoneNumber,
      });

      const queueItem = await joinQueue(queue.queueId, customer.customerId, selectedServices);
      navigate(`/c/queue/${queueItem.queueItemId}`);
    } catch (err: any) {
      console.error("Join error:", err);
      setError(err?.response?.data?.message || err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (fieldName: string): React.CSSProperties => ({
    width: "100%",
    padding: "12px 14px",
    borderRadius: "10px",
    border:
      focusedField === fieldName
        ? "1.5px solid rgba(251,146,60,0.5)"
        : "1.5px solid rgba(0,0,0,0.1)",
    background: "rgba(0,0,0,0.02)",
    fontSize: "14px",
    fontWeight: 500,
    fontFamily: "'Outfit', sans-serif",
    color: "#111",
    outline: "none",
    transition: "border 0.2s, box-shadow 0.2s",
    boxShadow:
      focusedField === fieldName ? "0 0 0 3px rgba(251,146,60,0.1)" : "none",
  });

  const labelStyle: React.CSSProperties = {
    fontSize: "13px",
    fontWeight: 600,
    color: "rgba(30,30,30,0.55)",
    letterSpacing: "-0.01em",
  };

  const content = (
    <div
      style={{
        width: "100%",
        maxWidth: "460px",
        background: "#ffffff",
        borderRadius: "16px",
        border: "1px solid rgba(0,0,0,0.08)",
        padding: "36px 32px 32px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          marginBottom: "4px",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "14px",
            background: "linear-gradient(135deg, rgba(251,146,60,0.12), rgba(249,115,22,0.08))",
            border: "1px solid rgba(251,146,60,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <QueueJoinIcon />
        </div>
        <div style={{ textAlign: "center" }}>
          <h2
            style={{
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#111",
              margin: 0,
            }}
          >
            {isAdvanceAppointment ? "Book an Appointment" : "Join the Queue"}
          </h2>
          <p
            style={{
              fontSize: "13.5px",
              fontWeight: 500,
              color: "rgba(30,30,30,0.45)",
              margin: "6px 0 0",
            }}
          >
            {isAdvanceAppointment
              ? "Choose your date, enter your details, and reserve your place ahead of time"
              : "Fill in your details and select a service to get started"}
          </p>
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "10px",
            background: "rgba(239,68,68,0.06)",
            border: "1px solid rgba(239,68,68,0.15)",
            color: "#dc2626",
            fontSize: "13px",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <ErrorIcon />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={labelStyle}>Appointment Date</label>
          <input
            type="date"
            name="appointmentDate"
            value={appointmentDate}
            min={today}
            onChange={(e) => setAppointmentDate(normalizeAppointmentDate(e.target.value))}
            onFocus={() => setFocusedField("appointmentDate")}
            onBlur={() => setFocusedField(null)}
            required
            style={inputStyle("appointmentDate")}
          />
          <p style={{ fontSize: "12px", color: "rgba(30,30,30,0.45)", margin: 0 }}>
            {isAdvanceAppointment
              ? `Booking for ${formatAppointmentDate(appointmentDate)}`
              : "Booking for today"}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={labelStyle}>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="e.g. John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={() => setFocusedField("name")}
            onBlur={() => setFocusedField(null)}
            required
            style={inputStyle("name")}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={labelStyle}>Phone Number</label>
          <input
            type="text"
            name="phoneNumber"
            placeholder="e.g. +91 98765 43210"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            onFocus={() => setFocusedField("phoneNumber")}
            onBlur={() => setFocusedField(null)}
            required
            style={inputStyle("phoneNumber")}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label style={labelStyle}>Select Service</label>

          {services.length === 0 && (
            <p style={{ fontSize: "13px", color: "rgba(30,30,30,0.4)", fontWeight: 500, margin: 0 }}>
              No services available.
            </p>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {services.map((service) => {
              const isChecked = selectedServices.includes(service.serviceId);

              return (
                <label
                  key={service.serviceId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: isChecked
                      ? "1.5px solid rgba(251,146,60,0.35)"
                      : "1.5px solid rgba(0,0,0,0.08)",
                    background: isChecked ? "rgba(251,146,60,0.05)" : "rgba(0,0,0,0.01)",
                    cursor: "pointer",
                    transition: "all 0.18s",
                    fontSize: "14px",
                    fontWeight: 500,
                    color: isChecked ? "#111" : "rgba(30,30,30,0.65)",
                  }}
                >
                  <input
                    type="checkbox"
                    value={service.serviceId}
                    checked={isChecked}
                    onChange={(e) => {
                      const id = e.target.value;
                      if (e.target.checked) {
                        setSelectedServices((prev) => [...prev, id]);
                      } else {
                        setSelectedServices((prev) => prev.filter((serviceId) => serviceId !== id));
                      }
                    }}
                    style={{ display: "none" }}
                  />

                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: "6px",
                      border: isChecked ? "none" : "1.5px solid rgba(0,0,0,0.18)",
                      background: isChecked ? "linear-gradient(135deg, #fb923c, #f97316)" : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      transition: "all 0.18s",
                      boxShadow: isChecked ? "0 2px 8px rgba(251,146,60,0.3)" : "none",
                    }}
                  >
                    {isChecked && <CheckIcon />}
                  </div>

                  <span style={{ flex: 1 }}>{service.serviceName}</span>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: isChecked ? "#c2410c" : "rgba(30,30,30,0.5)" }}>
                    {formatCurrency(service.price)}
                  </span>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "rgba(30,30,30,0.35)",
                      background: "rgba(0,0,0,0.04)",
                      padding: "3px 8px",
                      borderRadius: "6px",
                    }}
                  >
                    {service.averageDuration} mins
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "12px",
            background: "rgba(251,146,60,0.06)",
            border: "1px solid rgba(251,146,60,0.16)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div>
            <div style={{ fontSize: "13px", fontWeight: 700, color: "#9a3412" }}>Estimated total</div>
            <div style={{ fontSize: "12.5px", fontWeight: 500, color: "rgba(30,30,30,0.45)", marginTop: "3px" }}>
              Calculated from the selected services
            </div>
          </div>
          <div style={{ fontSize: "20px", fontWeight: 800, color: "#c2410c", letterSpacing: "-0.03em" }}>
            {formatCurrency(totalCost)}
          </div>
        </div>

        <button
          disabled={loading || services.length === 0}
          type="submit"
          style={{
            width: "100%",
            padding: "13px",
            borderRadius: "11px",
            border: "none",
            background: loading || services.length === 0 ? "rgba(251,146,60,0.5)" : "linear-gradient(135deg, #fb923c, #f97316)",
            color: "#fff",
            fontSize: "14.5px",
            fontWeight: 700,
            fontFamily: "'Outfit', sans-serif",
            cursor: loading || services.length === 0 ? "not-allowed" : "pointer",
            transition: "all 0.2s",
            boxShadow: loading || services.length === 0 ? "none" : "0 2px 12px rgba(251,146,60,0.35)",
            letterSpacing: "-0.01em",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            marginTop: "4px",
          }}
        >
          {loading && <SpinnerIcon />}
          {loading
            ? isAdvanceAppointment
              ? "Booking..."
              : "Joining..."
            : isAdvanceAppointment
            ? "Book Appointment"
            : "Join Queue"}
        </button>
      </form>
    </div>
  );

  if (isPublicFlow) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          background: "#f5f5f7",
          fontFamily: "'Outfit', sans-serif",
        }}
      >
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 24px",
            height: "60px",
            background: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(16px)",
            borderBottom: "1px solid rgba(0,0,0,0.08)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <Link
            to="/landing"
            style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "9px" }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "8px",
                background: "linear-gradient(135deg, #fb923c, #f97316)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 16px rgba(251,146,60,0.3)",
              }}
            >
              <QueueLogoIcon />
            </div>
            <span style={{ fontWeight: 800, fontSize: "17px", letterSpacing: "-0.04em", color: "#111" }}>
              Turnify
            </span>
          </Link>
        </header>

        <main
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 20px",
          }}
        >
          {content}
        </main>
      </div>
    );
  }

  return (
    <AppLayout>
      <div style={{ display: "flex", justifyContent: "center", padding: "20px 0" }}>{content}</div>
    </AppLayout>
  );
}

function QueueLogoIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <rect x="2" y="3.5" width="11" height="2" rx="1" fill="white" />
      <rect x="2" y="6.5" width="8" height="2" rx="1" fill="rgba(255,255,255,0.65)" />
      <rect x="2" y="9.5" width="5" height="2" rx="1" fill="rgba(255,255,255,0.35)" />
    </svg>
  );
}

function QueueJoinIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="3" y="5" width="16" height="2.5" rx="1.25" fill="#ea6c00" />
      <rect x="3" y="9.5" width="11" height="2.5" rx="1.25" fill="#ea6c00" opacity="0.55" />
      <rect x="3" y="14" width="7" height="2.5" rx="1.25" fill="#ea6c00" opacity="0.3" />
      <circle cx="17" cy="16" r="3.5" stroke="#ea6c00" strokeWidth="1.3" />
      <path d="M17 14v4M15 16h4" stroke="#ea6c00" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2.5 6.5L5 9L9.5 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="6" stroke="#dc2626" strokeWidth="1.3" />
      <path d="M7 4v3.5" stroke="#dc2626" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="7" cy="9.5" r="0.7" fill="#dc2626" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
      <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
      <path d="M8 2a6 6 0 014.9 2.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </svg>
  );
}
