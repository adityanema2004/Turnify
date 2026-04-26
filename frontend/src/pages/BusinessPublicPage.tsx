import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getBusinessPublic } from "../api/business.api";
import { getServices } from "../api/service.api";
import type { Service } from "../types/service";

interface Business {
  businessId: string;
  businessName: string;
  businessType: string;
  engineType?: "QUEUE" | "APPOINTMENT" | "RESOURCE";
  address?: string;
  contactNumber?: string;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

export default function BusinessPublicPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();

  const [business, setBusiness] = useState<Business | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!businessId) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const busData = await getBusinessPublic(businessId);
        setBusiness(busData);
        if (busData.engineType !== "RESOURCE") {
          const srvData = await getServices(businessId);
          setServices(srvData);
        } else {
          setServices([]);
        }
      } catch (err) {
        console.error("Failed to load business info", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [businessId]);

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        background: "#f5f5f7", fontFamily: "'Outfit', sans-serif"
      }}>
        <SpinnerIcon />
      </div>
    );
  }

  if (!business) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f5f7", fontFamily: "'Outfit', sans-serif" }}>
        <p style={{ color: "rgba(30,30,30,0.5)" }}>Business not found.</p>
      </div>
    );
  }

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
        flexDirection: "column",
        alignItems: "center",
        padding: "40px 20px",
        maxWidth: "600px",
        margin: "0 auto",
        width: "100%"
      }}>
        
        {/* Banner / Business Card */}
        <div style={{
          width: "100%",
          background: "#ffffff",
          borderRadius: "20px",
          overflow: "hidden",
          border: "1px solid rgba(0,0,0,0.06)",
          boxShadow: "0 6px 24px rgba(0,0,0,0.04)",
          marginBottom: "30px",
        }}>
          {/* Top subtle strip */}
          <div style={{
            height: "70px",
            background: "linear-gradient(135deg, rgba(251,146,60,0.1), rgba(249,115,22,0.15))",
            width: "100%",
          }} />
          
          <div style={{ padding: "0 30px 30px", marginTop: "-34px", position: "relative" }}>
            {/* Logo Badge */}
            <div style={{
              width: 68, height: 68,
              borderRadius: "16px",
              background: "#fff",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
              border: "1px solid rgba(0,0,0,0.04)",
              marginBottom: "16px",
            }}>
              <div style={{
                width: "100%", height: "100%",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #fb923c, #f97316)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff",
                fontSize: "28px",
                fontWeight: 800,
              }}>
                {business.businessName.charAt(0).toUpperCase()}
              </div>
            </div>

            <h1 style={{
              fontSize: "26px", fontWeight: 800,
              letterSpacing: "-0.03em", color: "#111", margin: "0 0 6px"
            }}>
              {business.businessName}
            </h1>
            
            <p style={{
              fontSize: "15px", fontWeight: 500, color: "rgba(30,30,30,0.5)",
              margin: "0 0 16px", display: "flex", alignItems: "center", gap: "6px"
            }}>
              <BadgeIcon /> {business.businessType}
            </p>

            {(business.address || business.contactNumber) && (
              <div style={{
                display: "flex", flexDirection: "column", gap: "10px",
                padding: "16px", borderRadius: "14px",
                background: "rgba(0,0,0,0.02)",
                border: "1px solid rgba(0,0,0,0.05)",
              }}>
                {business.address && (
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "rgba(30,30,30,0.6)", fontSize: "14px", fontWeight: 500 }}>
                    <MapPinIcon /> {business.address}
                  </div>
                )}
                {business.contactNumber && (
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "rgba(30,30,30,0.6)", fontSize: "14px", fontWeight: 500 }}>
                    <PhoneIcon /> {business.contactNumber}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => navigate(business.engineType === "RESOURCE" ? `/rb/business/${businessId}` : `/join/${businessId}`)}
          style={{
            width: "100%",
            padding: "18px",
            borderRadius: "16px",
            border: "none",
            background: "linear-gradient(135deg, #111, #222)",
            color: "#fff",
            fontSize: "17px",
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "'Outfit', sans-serif",
            transition: "all 0.2s",
            boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
            marginBottom: "36px",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.15)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.12)";
          }}
        >
          <JoinQueueIcon />
          {business.engineType === "RESOURCE" ? "Book a Resource Slot" : "Join the Queue Now"}
        </button>

        {business.engineType !== "RESOURCE" && (
          <>
            <button
              onClick={() => {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                navigate(`/join/${businessId}?date=${tomorrow.toISOString().slice(0, 10)}`);
              }}
              style={{
                width: "100%",
                padding: "17px",
                borderRadius: "16px",
                border: "1px solid rgba(249,115,22,0.18)",
                background: "linear-gradient(135deg, rgba(251,146,60,0.09), rgba(249,115,22,0.14))",
                color: "#9a3412",
                fontSize: "16px",
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "'Outfit', sans-serif",
                transition: "all 0.2s",
                boxShadow: "0 6px 20px rgba(249,115,22,0.08)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                marginBottom: "16px",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <CalendarIcon />
              Book an Appointment in Advance
            </button>

            <p style={{
              width: "100%",
              margin: "0 0 36px",
              textAlign: "center",
              color: "rgba(30,30,30,0.48)",
              fontSize: "13.5px",
              fontWeight: 500,
              lineHeight: 1.5,
            }}>
              Prefer a later visit? Choose your appointment date during booking and reserve your place ahead of time.
            </p>
          </>
        )}

        {business.engineType === "RESOURCE" && (
          <p style={{
            width: "100%",
            margin: "0 0 36px",
            textAlign: "center",
            color: "rgba(30,30,30,0.48)",
            fontSize: "13.5px",
            fontWeight: 500,
            lineHeight: 1.5,
          }}>
            Pick a resource, choose your date and consecutive slots, then lock and confirm your booking.
          </p>
        )}

        {/* Services Overview */}
        {business.engineType !== "RESOURCE" && (
        <div style={{ width: "100%" }}>
          <h2 style={{
            fontSize: "18px", fontWeight: 700, letterSpacing: "-0.02em", color: "#111", margin: "0 0 16px"
          }}>
            Available Services
          </h2>
          
          {services.length === 0 ? (
            <div style={{ padding: "20px", textAlign: "center", color: "rgba(30,30,30,0.4)", fontSize: "14px", background: "#fff", borderRadius: "14px", border: "1px dashed rgba(0,0,0,0.1)" }}>
              No services listed yet.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "12px" }}>
              {services.map(s => (
                <div key={s.serviceId} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  background: "#fff", padding: "16px 20px",
                  borderRadius: "14px", border: "1px solid rgba(0,0,0,0.06)",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
                }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <span style={{ fontSize: "15px", fontWeight: 650, color: "#111" }}>{s.serviceName}</span>
                    <span style={{ fontSize: "13px", fontWeight: 700, color: "#c2410c" }}>
                      {formatCurrency(s.price)}
                    </span>
                  </div>
                  <span style={{
                    fontSize: "13px", fontWeight: 600, color: "rgba(30,30,30,0.5)",
                    background: "rgba(0,0,0,0.04)", padding: "4px 10px", borderRadius: "8px",
                  }}>
                    {s.averageDuration} mins
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        )}

        {/* Powered By Turnify Footer */}
        <div style={{ marginTop: "50px", marginBottom: "20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", fontSize: "14px", fontWeight: 500, color: "rgba(30,30,30,0.4)" }}>
          Powered by 
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <div style={{ width: 18, height: 18, borderRadius: "5px", background: "linear-gradient(135deg, #fb923c, #f97316)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="3.5" width="12" height="2" rx="1" fill="white"/>
                <rect x="2" y="6.8" width="9" height="2" rx="1" fill="rgba(255,255,255,0.7)"/>
                <rect x="2" y="10" width="6" height="2" rx="1" fill="rgba(255,255,255,0.4)"/>
              </svg>
            </div>
            <span style={{ color: "rgba(30,30,30,0.6)", fontWeight: 700 }}>Turnify</span>
          </div>
        </div>

      </main>
      
      {/* ── Font Import ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
      `}</style>
    </div>
  );
}

/* ── Inline Icons ── */

function QueueLogoIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <rect x="2" y="3.5" width="11" height="2" rx="1" fill="white"/>
      <rect x="2" y="6.5" width="8" height="2" rx="1" fill="rgba(255,255,255,0.65)"/>
      <rect x="2" y="9.5" width="5" height="2" rx="1" fill="rgba(255,255,255,0.35)"/>
    </svg>
  );
}

function BadgeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <circle cx="7.5" cy="7.5" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M7.5 3v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <path d="M7.5 13.5c3-3.6 5-6.1 5-8a5 5 0 00-10 0c0 1.9 2 4.4 5 8z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
      <circle cx="7.5" cy="5.5" r="1.5" stroke="currentColor" strokeWidth="1.3"/>
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M3 2.5h2l.5 2-1 1A6 6 0 008.5 9.5l1-1 2 .5v2a1 1 0 01-1 1A8.5 8.5 0 012 3.5a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
    </svg>
  );
}

function JoinQueueIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="4.5" width="10" height="2" rx="1" fill="currentColor"/>
      <rect x="2" y="8.5" width="7" height="2" rx="1" fill="currentColor" opacity="0.6"/>
      <rect x="2" y="12.5" width="5" height="2" rx="1" fill="currentColor" opacity="0.35"/>
      <circle cx="13.5" cy="11.5" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M13.5 10v3M12 11.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2.25" y="3.75" width="13.5" height="12" rx="2.25" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M5.5 2.5v2.5M12.5 2.5v2.5M2.5 7h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M6.75 10h.01M9 10h.01M11.25 10h.01M6.75 12.5h.01M9 12.5h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
      <circle cx="12" cy="12" r="10" stroke="rgba(0,0,0,0.1)" strokeWidth="3"/>
      <path d="M12 2a10 10 0 018 4" stroke="#fb923c" strokeWidth="3" strokeLinecap="round"/>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </svg>
  );
}
