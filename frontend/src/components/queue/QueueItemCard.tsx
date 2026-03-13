import { useState } from "react";
import type { QueueItem } from "../../types/queue";
import { completeQueueItem } from "../../api/queue.api";
import QRCodeModal from "../QRCodeModal";

interface Props {
  item: QueueItem;
  onRefresh: () => void;
}

const statusConfig: Record<string, { bg: string; border: string; color: string; label: string }> = {
  WAITING: {
    bg: "rgba(251,191,36,0.08)",
    border: "rgba(251,191,36,0.25)",
    color: "#b45309",
    label: "Waiting",
  },
  SERVING: {
    bg: "rgba(34,197,94,0.08)",
    border: "rgba(34,197,94,0.25)",
    color: "#16a34a",
    label: "Serving",
  },
  COMPLETED: {
    bg: "rgba(59,130,246,0.08)",
    border: "rgba(59,130,246,0.25)",
    color: "#2563eb",
    label: "Completed",
  },
  NO_SHOW: {
    bg: "rgba(0,0,0,0.04)",
    border: "rgba(0,0,0,0.12)",
    color: "rgba(30,30,30,0.45)",
    label: "No Show",
  },
};

export default function QueueItemCard({ item, onRefresh }: Props) {

  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [hovered, setHovered] = useState(false);

  const customerUrl = `${window.location.origin}/c/queue/${item.queueItemId}`;
  const status = statusConfig[item.status] || statusConfig.WAITING;

  const handleComplete = async (
    finalStatus: "COMPLETED" | "NO_SHOW"
  ) => {
    try {
      setLoading(true);
      await completeQueueItem(item.queueItemId, finalStatus);
      onRefresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          padding: "18px 22px",
          borderRadius: "14px",
          border: item.status === "SERVING"
            ? "1.5px solid rgba(34,197,94,0.25)"
            : "1.5px solid rgba(0,0,0,0.08)",
          background: item.status === "SERVING"
            ? "rgba(34,197,94,0.03)"
            : "#ffffff",
          transition: "all 0.2s ease",
          transform: hovered ? "translateY(-1px)" : "none",
          boxShadow: hovered
            ? "0 6px 20px rgba(0,0,0,0.07)"
            : "0 2px 6px rgba(0,0,0,0.03)",
          fontFamily: "'Outfit', sans-serif",
          flexWrap: "wrap" as const,
        }}
      >
        {/* LEFT SECTION */}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: "180px" }}>

          {/* Position + Status */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {/* Position badge */}
            <div style={{
              width: 32,
              height: 32,
              borderRadius: "9px",
              background: "rgba(0,0,0,0.05)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "13px",
              fontWeight: 700,
              color: "rgba(30,30,30,0.5)",
              flexShrink: 0,
            }}>
              #{item.queuePosition}
            </div>

            {/* Customer name */}
            <span style={{
              fontSize: "16px",
              fontWeight: 650,
              color: "#111",
              letterSpacing: "-0.01em",
            }}>
              {item.customerName}
            </span>

            {/* Status pill */}
            <span style={{
              padding: "3px 10px",
              borderRadius: "99px",
              fontSize: "12px",
              fontWeight: 600,
              background: status.bg,
              border: `1px solid ${status.border}`,
              color: status.color,
              letterSpacing: "0.01em",
              whiteSpace: "nowrap",
            }}>
              {status.label}
            </span>
          </div>

          {/* Phone */}
          {item.customerPhone && (
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              marginLeft: "42px",
            }}>
              <PhoneIcon />
              <span style={{
                fontSize: "13px",
                fontWeight: 500,
                color: "rgba(30,30,30,0.4)",
              }}>
                {item.customerPhone}
              </span>
            </div>
          )}

          {/* Services */}
          {item.services.length > 0 && (
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginLeft: "42px",
              flexWrap: "wrap",
            }}>
              {item.services.map((s, i) => (
                <span key={i} style={{
                  padding: "3px 10px",
                  borderRadius: "7px",
                  fontSize: "12.5px",
                  fontWeight: 500,
                  background: "rgba(0,0,0,0.04)",
                  color: "rgba(30,30,30,0.55)",
                }}>
                  {s.serviceName}
                </span>
              ))}
              <span style={{
                fontSize: "12.5px",
                fontWeight: 600,
                color: "rgba(30,30,30,0.35)",
                display: "flex",
                alignItems: "center",
                gap: "3px",
              }}>
                <ClockIcon />
                {item.totalServiceDuration} mins
              </span>
            </div>
          )}
        </div>

        {/* RIGHT SECTION — Action Buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>

          {/* QR Button */}
          <button
            onClick={() => setShowQR(true)}
            style={{
              padding: "7px 12px",
              borderRadius: "9px",
              border: "1px solid rgba(0,0,0,0.1)",
              background: "rgba(0,0,0,0.03)",
              color: "rgba(30,30,30,0.5)",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "'Outfit', sans-serif",
              transition: "all 0.18s",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "rgba(0,0,0,0.06)";
              e.currentTarget.style.color = "#111";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "rgba(0,0,0,0.03)";
              e.currentTarget.style.color = "rgba(30,30,30,0.5)";
            }}
          >
            <QRSmallIcon />
            QR
          </button>

          {/* Serving Actions */}
          {item.status === "SERVING" && (
            <>
              <button
                disabled={loading}
                onClick={() => handleComplete("COMPLETED")}
                style={{
                  padding: "7px 14px",
                  borderRadius: "9px",
                  border: "none",
                  background: "linear-gradient(135deg, #22c55e, #16a34a)",
                  color: "#fff",
                  fontSize: "13px",
                  fontWeight: 650,
                  cursor: loading ? "not-allowed" : "pointer",
                  fontFamily: "'Outfit', sans-serif",
                  transition: "all 0.18s",
                  opacity: loading ? 0.5 : 1,
                  boxShadow: "0 2px 8px rgba(34,197,94,0.3)",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                }}
                onMouseEnter={e => {
                  if (!loading) e.currentTarget.style.boxShadow = "0 4px 14px rgba(34,197,94,0.4)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(34,197,94,0.3)";
                }}
              >
                <CheckCircleIcon />
                Complete
              </button>

              <button
                disabled={loading}
                onClick={() => handleComplete("NO_SHOW")}
                style={{
                  padding: "7px 14px",
                  borderRadius: "9px",
                  border: "1px solid rgba(0,0,0,0.12)",
                  background: "rgba(0,0,0,0.04)",
                  color: "rgba(30,30,30,0.5)",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer",
                  fontFamily: "'Outfit', sans-serif",
                  transition: "all 0.18s",
                  opacity: loading ? 0.5 : 1,
                }}
                onMouseEnter={e => {
                  if (!loading) {
                    e.currentTarget.style.background = "rgba(239,68,68,0.06)";
                    e.currentTarget.style.borderColor = "rgba(239,68,68,0.2)";
                    e.currentTarget.style.color = "#dc2626";
                  }
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "rgba(0,0,0,0.04)";
                  e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)";
                  e.currentTarget.style.color = "rgba(30,30,30,0.5)";
                }}
              >
                No Show
              </button>
            </>
          )}
        </div>
      </div>

      {/* QR Modal */}
      {showQR && (
        <QRCodeModal
          url={customerUrl}
          onClose={() => setShowQR(false)}
        />
      )}
    </>
  );
}

/* ── Inline SVG Icons ── */

function PhoneIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <path d="M2.5 1.5h2.5l1 2.5-1.5 1A7 7 0 008 8.5l1-1.5 2.5 1v2.5a1 1 0 01-1 1A10 10 0 011.5 2.5a1 1 0 011-1z"
        stroke="rgba(30,30,30,0.35)" strokeWidth="1.1" strokeLinejoin="round"/>
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <circle cx="6" cy="6" r="4.5" stroke="rgba(30,30,30,0.3)" strokeWidth="1.1"/>
      <path d="M6 3.5V6l2 1" stroke="rgba(30,30,30,0.3)" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function QRSmallIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <rect x="1" y="1" width="4" height="4" rx="0.8" stroke="currentColor" strokeWidth="1.1"/>
      <rect x="8" y="1" width="4" height="4" rx="0.8" stroke="currentColor" strokeWidth="1.1"/>
      <rect x="1" y="8" width="4" height="4" rx="0.8" stroke="currentColor" strokeWidth="1.1"/>
      <rect x="8.5" y="8.5" width="1.5" height="1.5" rx="0.3" fill="currentColor"/>
      <rect x="10.5" y="10.5" width="1.5" height="1.5" rx="0.3" fill="currentColor" opacity="0.5"/>
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <circle cx="6.5" cy="6.5" r="5" stroke="white" strokeWidth="1.2"/>
      <path d="M4 6.8L5.8 8.5L9 4.5" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
