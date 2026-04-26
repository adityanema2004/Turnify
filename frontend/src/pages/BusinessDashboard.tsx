import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import QRCode from "react-qr-code";
import AppLayout from "../components/AppLayout";
import { getOrCreateTodayQueue } from "../api/queue.api";
import { useAuth } from "../context/AuthContext";
import { getMyBusiness } from "../api/onboarding.api";

export default function BusinessDashboard() {

  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [queueId, setQueueId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [urlCopied, setUrlCopied] = useState(false);
  const [engineType, setEngineType] = useState<string>("QUEUE");

  if (!businessId) return null;

  const isOwner = user?.role === "BUSINESS_OWNER";

  useEffect(() => {
    const loadQueue = async () => {
      try {
        const business = await getMyBusiness();
        const resolvedEngineType = business?.engineType ?? "QUEUE";
        setEngineType(resolvedEngineType);
        if (resolvedEngineType !== "RESOURCE") {
          const queue = await getOrCreateTodayQueue(businessId);
          setQueueId(queue.queueId);
        }
      } catch (err) {
        console.error("Error loading queue:", err);
      } finally {
        setLoading(false);
      }
    };

    loadQueue();
  }, [businessId]);

  const joinUrl = `${window.location.origin}/b/${businessId}`;

  const copyUrl = () => {
    navigator.clipboard.writeText(joinUrl);
    setUrlCopied(true);
    setTimeout(() => setUrlCopied(false), 2000);
  };

  const actionCards = [
    ...(engineType !== "RESOURCE" ? [{
      id: "queue",
      label: "Open Today's Queue",
      description: "View and manage the live queue",
      icon: <QueueIcon />,
      onClick: () => navigate(`/business/${businessId}/queue/${queueId}`),
      primary: true,
    },
    {
      id: "add-customer",
      label: "Add Customer",
      description: "Manually add a customer to the queue",
      icon: <AddUserIcon />,
      onClick: () => navigate(`/business/${businessId}/add-customer`),
      primary: false,
    }] : []),
      ...(engineType === "RESOURCE" ? [{
        id: "resource-booking",
        label: "Manage Resource Bookings",
        description: "Set slots, pricing, blocked times, and bookings in one place",
        icon: <CalendarGridIcon />,
        onClick: () => navigate(`/business/${businessId}/resource-booking`),
        primary: true,
      }] : []),
      ...(isOwner && engineType !== "RESOURCE" ? [
      {
        id: "resources",
        label: "Manage Resources",
        description: "Assign and track your service resources",
        icon: <ResourceIcon />,
        onClick: () => navigate(`/business/${businessId}/resources`),
        primary: false,
      },
      {
        id: "services",
        label: "Manage Services",
        description: "Configure your offered services",
        icon: <ServiceIcon />,
        onClick: () => navigate(`/business/${businessId}/services`),
        primary: false,
      },
      {
        id: "staff",
        label: "Manage Staff",
        description: "Create staff logins for your team",
        icon: <StaffIcon />,
        onClick: () => navigate(`/business/${businessId}/staff`),
        primary: false,
      },
      {
        id: "history",
        label: "View History",
        description: "Review completed customers and earnings",
        icon: <HistoryIcon />,
        onClick: () => navigate(`/business/${businessId}/history`),
        primary: false,
      },
    ] : []),
      ...(isOwner && engineType === "RESOURCE" ? [
      {
        id: "staff",
        label: "Manage Staff",
        description: "Create staff logins for your team",
        icon: <StaffIcon />,
        onClick: () => navigate(`/business/${businessId}/staff`),
        primary: false,
      },
      {
        id: "history",
        label: "View History",
        description: "Review completed bookings and earnings",
        icon: <HistoryIcon />,
        onClick: () => navigate(`/business/${businessId}/history`),
        primary: false,
      },
    ] : []),
  ];

  if (loading) {
    return (
      <AppLayout>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "300px",
          gap: "12px",
          fontFamily: "'Outfit', sans-serif",
        }}>
          <SpinnerIcon />
          <span style={{
            fontSize: "14px",
            fontWeight: 500,
            color: "rgba(30,30,30,0.45)",
          }}>
            Preparing your dashboard...
          </span>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div style={{ fontFamily: "'Outfit', sans-serif" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{
            fontSize: "28px",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            color: "#111",
            margin: 0,
          }}>
            {isOwner ? "Business Dashboard" : "Staff Dashboard"}
          </h1>
          <p style={{
            fontSize: "15px",
            fontWeight: 500,
            color: "rgba(30,30,30,0.45)",
            margin: "6px 0 0",
          }}>
            {engineType === "RESOURCE"
              ? "Manage resource slots and bookings from one simplified workspace"
              : isOwner
              ? "Manage your daily queue efficiently"
              : "Handle live queue operations for today's shift"}
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: "16px",
          marginBottom: "36px",
        }}>
          {actionCards.map((card) => {
            const isHovered = hoveredCard === card.id;
            return (
              <button
                key={card.id}
                onClick={card.onClick}
                onMouseEnter={() => setHoveredCard(card.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: "14px",
                  padding: "22px 20px",
                  borderRadius: "14px",
                  border: card.primary
                    ? "1.5px solid rgba(251,146,60,0.3)"
                    : "1.5px solid rgba(0,0,0,0.08)",
                  background: card.primary
                    ? (isHovered ? "rgba(251,146,60,0.08)" : "rgba(251,146,60,0.04)")
                    : (isHovered ? "rgba(0,0,0,0.02)" : "#ffffff"),
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  fontFamily: "'Outfit', sans-serif",
                  textAlign: "left",
                  transform: isHovered ? "translateY(-2px)" : "none",
                  boxShadow: isHovered
                    ? "0 8px 24px rgba(0,0,0,0.08)"
                    : "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: "11px",
                  background: card.primary
                    ? "linear-gradient(135deg, #fb923c, #f97316)"
                    : "rgba(0,0,0,0.05)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: card.primary ? "#fff" : "rgba(30,30,30,0.5)",
                  boxShadow: card.primary
                    ? "0 4px 12px rgba(251,146,60,0.3)"
                    : "none",
                  transition: "all 0.2s",
                }}>
                  {card.icon}
                </div>

                <div>
                  <div style={{
                    fontSize: "16px",
                    fontWeight: 650,
                    color: "#111",
                    letterSpacing: "-0.01em",
                    marginBottom: "4px",
                  }}>
                    {card.label}
                  </div>
                  <div style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "rgba(30,30,30,0.4)",
                    lineHeight: "1.4",
                  }}>
                    {card.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {isOwner && engineType !== "RESOURCE" && (
          <div style={{
            maxWidth: "420px",
            background: "#ffffff",
            borderRadius: "16px",
            border: "1px solid rgba(0,0,0,0.08)",
            padding: "32px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.05), 0 1px 4px rgba(0,0,0,0.03)",
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "20px",
            }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: "10px",
                background: "linear-gradient(135deg, rgba(251,146,60,0.12), rgba(249,115,22,0.08))",
                border: "1px solid rgba(251,146,60,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <QRBadgeIcon />
              </div>
              <div>
                <h2 style={{
                  fontSize: "18px",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: "#111",
                  margin: 0,
                }}>
                  Customer Join QR
                </h2>
                <p style={{
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "rgba(30,30,30,0.4)",
                  margin: "2px 0 0",
                }}>
                  Customers scan to join your queue
                </p>
              </div>
            </div>

            <div style={{
              display: "flex",
              justifyContent: "center",
              padding: "24px",
              background: "rgba(0,0,0,0.02)",
              borderRadius: "12px",
              border: "1px solid rgba(0,0,0,0.06)",
              marginBottom: "20px",
            }}>
              <QRCode
                value={joinUrl}
                size={180}
                style={{ width: "100%", maxWidth: "180px", height: "auto" }}
              />
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 12px",
              borderRadius: "10px",
              background: "rgba(0,0,0,0.03)",
              border: "1px solid rgba(0,0,0,0.06)",
              marginBottom: "16px",
            }}>
              <p style={{
                flex: 1,
                fontSize: "13.5px",
                fontWeight: 500,
                color: "rgba(30,30,30,0.4)",
                margin: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                {joinUrl}
              </p>
              <button
                onClick={copyUrl}
                title="Copy link"
                style={{
                  padding: "8px 14px",
                  borderRadius: "7px",
                  border: "1px solid rgba(0,0,0,0.1)",
                  background: urlCopied ? "rgba(34,197,94,0.08)" : "rgba(0,0,0,0.03)",
                  color: urlCopied ? "#16a34a" : "rgba(30,30,30,0.5)",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "'Outfit', sans-serif",
                  transition: "all 0.18s",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  flexShrink: 0,
                }}
              >
                {urlCopied ? <CheckSmallIcon /> : <CopyIcon />}
                {urlCopied ? "Copied" : "Copy"}
              </button>
            </div>

            <button
              onClick={() => window.open(`/business/${businessId}/print-qr`, "_blank")}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: "10px",
                border: "none",
                background: "linear-gradient(135deg, #111, #222)",
                color: "#fff",
                fontSize: "14px",
                fontWeight: 650,
                cursor: "pointer",
                fontFamily: "'Outfit', sans-serif",
                transition: "all 0.18s",
                boxShadow: "0 4px 14px rgba(0,0,0,0.1)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.15)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 14px rgba(0,0,0,0.1)";
              }}
            >
              <PrintIcon />
              Print QR Poster
            </button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function QueueIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="4" width="14" height="2.2" rx="1.1" fill="currentColor"/>
      <rect x="2" y="7.9" width="10" height="2.2" rx="1.1" fill="currentColor" opacity="0.6"/>
      <rect x="2" y="11.8" width="7" height="2.2" rx="1.1" fill="currentColor" opacity="0.35"/>
    </svg>
  );
}

function AddUserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="8" cy="6" r="3" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M2 16c0-3.31 2.69-6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M14 12v4M12 14h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function ResourceIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="7" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M1.5 15c0-3 2.46-5.5 5.5-5.5s5.5 2.5 5.5 5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="13.5" cy="6" r="2" stroke="currentColor" strokeWidth="1.3" opacity="0.55"/>
      <path d="M16 15c0-2.2-1.4-4-3.2-4.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.55"/>
    </svg>
  );
}

function ServiceIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M2.5 2.5h6l7 7-6 6-7-7V2.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
      <circle cx="6" cy="6" r="1.2" fill="currentColor"/>
    </svg>
  );
}

function StaffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="6.5" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M2 15c0-2.8 2.24-5 5-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="12.5" cy="6.5" r="2.2" stroke="currentColor" strokeWidth="1.3" opacity="0.7"/>
      <path d="M10 13.5h6M13 10.5v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M2.5 9a6.5 6.5 0 116.5 6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M2.5 4V9H7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 5.5V9l2.6 1.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function QRBadgeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="2" width="5.5" height="5.5" rx="1" stroke="#ea6c00" strokeWidth="1.3"/>
      <rect x="10.5" y="2" width="5.5" height="5.5" rx="1" stroke="#ea6c00" strokeWidth="1.3"/>
      <rect x="2" y="10.5" width="5.5" height="5.5" rx="1" stroke="#ea6c00" strokeWidth="1.3"/>
      <rect x="11" y="11" width="2" height="2" rx="0.4" fill="#ea6c00"/>
      <rect x="14" y="11" width="2" height="2" rx="0.4" fill="#ea6c00" opacity="0.5"/>
      <rect x="11" y="14" width="2" height="2" rx="0.4" fill="#ea6c00" opacity="0.5"/>
      <rect x="14" y="14" width="2" height="2" rx="0.4" fill="#ea6c00" opacity="0.3"/>
      <rect x="3.5" y="3.5" width="2.5" height="2.5" rx="0.4" fill="#ea6c00"/>
      <rect x="12" y="3.5" width="2.5" height="2.5" rx="0.4" fill="#ea6c00"/>
      <rect x="3.5" y="12" width="2.5" height="2.5" rx="0.4" fill="#ea6c00"/>
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.2"/>
      <path d="M8.5 3.5V2.2A1.2 1.2 0 007.3 1H2.2A1.2 1.2 0 001 2.2v5.1a1.2 1.2 0 001.2 1.2H3.5" stroke="currentColor" strokeWidth="1.2"/>
    </svg>
  );
}

function CheckSmallIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2.5 6.5L5 9L9.5 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
      <path d="M6 14h12v8H6z"/>
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
      <circle cx="9" cy="9" r="7" stroke="rgba(0,0,0,0.1)" strokeWidth="2"/>
      <path d="M9 2a7 7 0 015.7 2.9" stroke="#fb923c" strokeWidth="2" strokeLinecap="round"/>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </svg>
  );
}

function CalendarGridIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2.5" y="3.5" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.5 2.5v2.5M12.5 2.5v2.5M2.5 7h13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M6 10h.01M9 10h.01M12 10h.01M6 13h.01M9 13h.01M12 13h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
