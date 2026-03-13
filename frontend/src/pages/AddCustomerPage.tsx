import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { createCustomer } from "../api/customer.api";
import { joinQueue, getOrCreateTodayQueue, getTodayQueuePublic } from "../api/queue.api";
import { getServices } from "../api/service.api";
import AppLayout from "../components/AppLayout";

interface Service {
  serviceId: string;
  serviceName: string;
  averageDuration: number;
}

export default function AddCustomerPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const isPublicFlow = location.pathname.startsWith("/join");

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [services, setServices] = useState<Service[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  /* =============================
     LOAD SERVICES
  ============================= */
  useEffect(() => {
    if (!businessId) return;

    const loadServices = async () => {
      try {
        const data = await getServices(businessId);
        setServices(data.filter((s: any) => s.active !== false));
      } catch (err: any) {
        console.error("Failed to load services", err);
      }
    };

    loadServices();
  }, [businessId]);

  if (!businessId) return null;

  /* =============================
     HANDLE SUBMIT
  ============================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (selectedServices.length === 0) {
        setError("Please select at least one service");
        setLoading(false);
        return;
      }

      // 1️⃣ Create customer
      const customer = await createCustomer({
        name,
        phoneNumber
      });

      // 2️⃣ Get today's queue (public endpoint for customers, owner endpoint for owner)
      const queue = isPublicFlow
        ? await getTodayQueuePublic(businessId)
        : await getOrCreateTodayQueue(businessId);

      // 3️⃣ Join queue
      const queueItem = await joinQueue(
        queue.queueId,
        customer.customerId,
        selectedServices
      );

      // 4️⃣ Redirect
      navigate(`/c/queue/${queueItem.queueItemId}`);

    } catch (err: any) {
      console.error("Join error:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  /* =============================
     SHARED STYLES
  ============================= */
  const inputStyle = (fieldName: string): React.CSSProperties => ({
    width: "100%",
    padding: "12px 14px",
    borderRadius: "10px",
    border: focusedField === fieldName
      ? "1.5px solid rgba(251,146,60,0.5)"
      : "1.5px solid rgba(0,0,0,0.1)",
    background: "rgba(0,0,0,0.02)",
    fontSize: "14px",
    fontWeight: 500,
    fontFamily: "'Outfit', sans-serif",
    color: "#111",
    outline: "none",
    transition: "border 0.2s, box-shadow 0.2s",
    boxShadow: focusedField === fieldName
      ? "0 0 0 3px rgba(251,146,60,0.1)"
      : "none",
  });

  const labelStyle: React.CSSProperties = {
    fontSize: "13px",
    fontWeight: 600,
    color: "rgba(30,30,30,0.55)",
    letterSpacing: "-0.01em",
  };

  /* =============================
     THEMED FORM CONTENT
  ============================= */
  const content = (
    <div style={{
      width: "100%",
      maxWidth: "440px",
      background: "#ffffff",
      borderRadius: "16px",
      border: "1px solid rgba(0,0,0,0.08)",
      padding: "36px 32px 32px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
      display: "flex",
      flexDirection: "column" as const,
      gap: "20px",
      fontFamily: "'Outfit', sans-serif",
    }}>

      {/* Icon + Title */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
        <div style={{
          width: 48, height: 48, borderRadius: "14px",
          background: "linear-gradient(135deg, rgba(251,146,60,0.12), rgba(249,115,22,0.08))",
          border: "1px solid rgba(251,146,60,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <QueueJoinIcon />
        </div>
        <div style={{ textAlign: "center" }}>
          <h2 style={{
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            color: "#111",
            margin: 0,
          }}>
            Join the Queue
          </h2>
          <p style={{
            fontSize: "13.5px",
            fontWeight: 500,
            color: "rgba(30,30,30,0.45)",
            margin: "6px 0 0",
          }}>
            Fill in your details and select a service to get started
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{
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
        }}>
          <ErrorIcon />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* Name */}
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

        {/* Phone */}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={labelStyle}>Phone Number</label>
          <input
            type="text"
            name="phoneNumber"
            placeholder="e.g. +1 234 567 890"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            onFocus={() => setFocusedField("phoneNumber")}
            onBlur={() => setFocusedField(null)}
            required
            style={inputStyle("phoneNumber")}
          />
        </div>

        {/* Services */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label style={labelStyle}>Select Service</label>

          {services.length === 0 && (
            <p style={{
              fontSize: "13px",
              color: "rgba(30,30,30,0.4)",
              fontWeight: 500,
              margin: 0,
            }}>
              No services available.
            </p>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {services.map(service => {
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
                    background: isChecked
                      ? "rgba(251,146,60,0.05)"
                      : "rgba(0,0,0,0.01)",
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
                        setSelectedServices(prev => [...prev, id]);
                      } else {
                        setSelectedServices(prev =>
                          prev.filter(s => s !== id)
                        );
                      }
                    }}
                    style={{ display: "none" }}
                  />
                  {/* Custom checkbox */}
                  <div style={{
                    width: 20, height: 20,
                    borderRadius: "6px",
                    border: isChecked
                      ? "none"
                      : "1.5px solid rgba(0,0,0,0.18)",
                    background: isChecked
                      ? "linear-gradient(135deg, #fb923c, #f97316)"
                      : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transition: "all 0.18s",
                    boxShadow: isChecked
                      ? "0 2px 8px rgba(251,146,60,0.3)"
                      : "none",
                  }}>
                    {isChecked && <CheckIcon />}
                  </div>
                  <span style={{ flex: 1 }}>{service.serviceName}</span>
                  <span style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "rgba(30,30,30,0.35)",
                    background: "rgba(0,0,0,0.04)",
                    padding: "3px 8px",
                    borderRadius: "6px",
                  }}>
                    {service.averageDuration} mins
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <button
          disabled={loading}
          type="submit"
          style={{
            width: "100%",
            padding: "13px",
            borderRadius: "11px",
            border: "none",
            background: loading
              ? "rgba(251,146,60,0.5)"
              : "linear-gradient(135deg, #fb923c, #f97316)",
            color: "#fff",
            fontSize: "14.5px",
            fontWeight: 700,
            fontFamily: "'Outfit', sans-serif",
            cursor: loading ? "not-allowed" : "pointer",
            transition: "all 0.2s",
            boxShadow: loading
              ? "none"
              : "0 2px 12px rgba(251,146,60,0.35)",
            letterSpacing: "-0.01em",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            marginTop: "4px",
          }}
          onMouseEnter={e => {
            if (!loading) {
              e.currentTarget.style.boxShadow = "0 4px 20px rgba(251,146,60,0.45)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }
          }}
          onMouseLeave={e => {
            if (!loading) {
              e.currentTarget.style.boxShadow = "0 2px 12px rgba(251,146,60,0.35)";
              e.currentTarget.style.transform = "translateY(0)";
            }
          }}
        >
          {loading && <SpinnerIcon />}
          {loading ? "Joining..." : "Join Queue"}
        </button>
      </form>
    </div>
  );

  /* =============================
     PUBLIC FLOW (QR)
     Standalone page with header
  ============================= */
  if (isPublicFlow) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#f5f5f7",
        fontFamily: "'Outfit', sans-serif",
      }}>
        {/* Header */}
        <header style={{
          position: "sticky", top: 0, zIndex: 50,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 24px", height: "60px",
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(0,0,0,0.08)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        }}>
          <Link to="/landing" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "9px" }}>
            <div style={{
              width: 30, height: 30, borderRadius: "8px",
              background: "linear-gradient(135deg, #fb923c, #f97316)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 16px rgba(251,146,60,0.3)",
            }}>
              <QueueLogoIcon />
            </div>
            <span style={{ fontWeight: 800, fontSize: "17px", letterSpacing: "-0.04em", color: "#111" }}>Turnify</span>
          </Link>
        </header>

        {/* Centered content */}
        <main style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 20px",
        }}>
          {content}
        </main>

        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
        `}</style>
      </div>
    );
  }

  /* =============================
     OWNER FLOW
  ============================= */
  return (
    <AppLayout>
      <div style={{
        display: "flex",
        justifyContent: "center",
        padding: "20px 0",
      }}>
        {content}
      </div>
    </AppLayout>
  );
}

/* ── Inline SVG Icons ── */
function QueueLogoIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <rect x="2" y="3.5" width="11" height="2" rx="1" fill="white"/>
      <rect x="2" y="6.5" width="8" height="2" rx="1" fill="rgba(255,255,255,0.65)"/>
      <rect x="2" y="9.5" width="5" height="2" rx="1" fill="rgba(255,255,255,0.35)"/>
    </svg>
  );
}

function QueueJoinIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="3" y="5" width="16" height="2.5" rx="1.25" fill="#ea6c00"/>
      <rect x="3" y="9.5" width="11" height="2.5" rx="1.25" fill="#ea6c00" opacity="0.55"/>
      <rect x="3" y="14" width="7" height="2.5" rx="1.25" fill="#ea6c00" opacity="0.3"/>
      <circle cx="17" cy="16" r="3.5" stroke="#ea6c00" strokeWidth="1.3"/>
      <path d="M17 14v4M15 16h4" stroke="#ea6c00" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2.5 6.5L5 9L9.5 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="6" stroke="#dc2626" strokeWidth="1.3"/>
      <path d="M7 4v3.5" stroke="#dc2626" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="7" cy="9.5" r="0.7" fill="#dc2626"/>
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
      <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
      <path d="M8 2a6 6 0 014.9 2.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </svg>
  );
}
