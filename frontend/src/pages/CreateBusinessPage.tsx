import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axios";

export default function CreateBusinessPage() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    businessName: "",
    businessType: "",
    address: "",
    contactNumber: "",
    timezone: "Asia/Kolkata",
  });

  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/businesses", form);
      navigate(`/business/${res.data.businessId}/dashboard`);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (name: string): React.CSSProperties => ({
    width: "100%",
    padding: "12px 14px",
    borderRadius: "10px",
    border: focusedField === name
      ? "1.5px solid rgba(251,146,60,0.5)"
      : "1.5px solid rgba(0,0,0,0.1)",
    background: "rgba(0,0,0,0.02)",
    fontSize: "14px",
    fontWeight: 500,
    fontFamily: "'Outfit', sans-serif",
    color: "#111",
    outline: "none",
    transition: "border 0.2s, box-shadow 0.2s",
    boxShadow: focusedField === name
      ? "0 0 0 3px rgba(251,146,60,0.1)"
      : "none",
  });

  const labelStyle: React.CSSProperties = {
    fontSize: "13px",
    fontWeight: 600,
    color: "rgba(30,30,30,0.55)",
    letterSpacing: "-0.01em",
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      background: "#f5f5f7",
      fontFamily: "'Outfit', sans-serif",
    }}>

      {/* ── Header ── */}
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

      {/* ── Main Content ── */}
      <main style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}>
        <form
          onSubmit={handleSubmit}
          style={{
            width: "100%",
            maxWidth: "440px",
            background: "#ffffff",
            borderRadius: "16px",
            border: "1px solid rgba(0,0,0,0.08)",
            padding: "36px 32px 32px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          {/* Icon + Title */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
            <div style={{
              width: 48, height: 48, borderRadius: "14px",
              background: "linear-gradient(135deg, rgba(251,146,60,0.12), rgba(249,115,22,0.08))",
              border: "1px solid rgba(251,146,60,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <BusinessIcon />
            </div>
            <div style={{ textAlign: "center" }}>
              <h2 style={{
                fontSize: "20px",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                color: "#111",
                margin: 0,
              }}>
                Create Your Business
              </h2>
              <p style={{
                fontSize: "13.5px",
                fontWeight: 500,
                color: "rgba(30,30,30,0.45)",
                margin: "6px 0 0",
              }}>
                Tell us your business category and Turnify will set up the right booking flow automatically
              </p>
            </div>
          </div>

          {/* Fields */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={labelStyle}>Business Name</label>
            <input
              name="businessName"
              placeholder="e.g. Downtown Barbershop"
              onChange={handleChange}
              onFocus={() => setFocusedField("businessName")}
              onBlur={() => setFocusedField(null)}
              required
              style={inputStyle("businessName")}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={labelStyle}>Business Category</label>
            <select
              name="businessType"
              value={form.businessType}
              onChange={handleChange}
              onFocus={() => setFocusedField("businessType")}
              onBlur={() => setFocusedField(null)}
              required
              style={inputStyle("businessType")}
            >
              <option value="">Select your category</option>
              <option value="Retail">Retail / Counter Service</option>
              <option value="Bank">Bank / Government Office</option>
              <option value="Salon">Salon / Barber</option>
              <option value="Clinic">Clinic / Doctor</option>
              <option value="Spa">Spa / Wellness</option>
              <option value="Turf">Turf / Sports Court</option>
              <option value="Hall">Hall / Venue</option>
              <option value="Parking">Parking</option>
              <option value="Co-working">Co-working Space</option>
            </select>
            <p style={{ margin: 0, fontSize: "12.5px", color: "rgba(30,30,30,0.45)" }}>
              Queue businesses open a live line, appointment businesses schedule customers, and resource businesses book slots like turf, halls, or parking.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={labelStyle}>Timezone</label>
            <input
              name="timezone"
              value={form.timezone}
              onChange={handleChange}
              onFocus={() => setFocusedField("timezone")}
              onBlur={() => setFocusedField(null)}
              style={inputStyle("timezone")}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={labelStyle}>Address</label>
            <input
              name="address"
              placeholder="e.g. 123 Main Street"
              onChange={handleChange}
              onFocus={() => setFocusedField("address")}
              onBlur={() => setFocusedField(null)}
              style={inputStyle("address")}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={labelStyle}>Contact Number</label>
            <input
              name="contactNumber"
              placeholder="e.g. +1 234 567 890"
              onChange={handleChange}
              onFocus={() => setFocusedField("contactNumber")}
              onBlur={() => setFocusedField(null)}
              style={inputStyle("contactNumber")}
            />
          </div>

          {/* Submit Button */}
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
            {loading ? "Creating..." : "Create Business"}
          </button>
        </form>
      </main>

      {/* ── Font Import ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
      `}</style>
    </div>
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

function BusinessIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="3" y="8" width="16" height="11" rx="2" stroke="#ea6c00" strokeWidth="1.5"/>
      <path d="M7 8V6a4 4 0 018 0v2" stroke="#ea6c00" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="11" cy="13" r="1.5" fill="#ea6c00"/>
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
