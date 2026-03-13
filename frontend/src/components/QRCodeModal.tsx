import { QRCodeCanvas } from "qrcode.react";

interface Props{
    url:string;
    onClose:()=>void;
}
const QRCodeModal = ({url,onClose}:Props) => {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.4)",
      backdropFilter: "blur(6px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 50,
      fontFamily: "'Outfit', sans-serif",
    }}>
      <div style={{
        background: "#ffffff",
        borderRadius: "18px",
        padding: "32px 28px 28px",
        width: "340px",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.08)",
        border: "1px solid rgba(0,0,0,0.08)",
      }}>
        {/* Icon + Title */}
        <div style={{
          width: 42, height: 42, borderRadius: "12px",
          background: "linear-gradient(135deg, rgba(251,146,60,0.12), rgba(249,115,22,0.08))",
          border: "1px solid rgba(251,146,60,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 14px",
        }}>
          <QRBadgeIcon />
        </div>
        <h2 style={{
          fontSize: "18px",
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color: "#111",
          margin: "0 0 4px",
        }}>
          Scan to View Queue
        </h2>
        <p style={{
          fontSize: "13px",
          fontWeight: 500,
          color: "rgba(30,30,30,0.4)",
          margin: "0 0 20px",
        }}>
          Customer can track their position
        </p>

        {/* QR */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          padding: "20px",
          background: "rgba(0,0,0,0.02)",
          borderRadius: "12px",
          border: "1px solid rgba(0,0,0,0.06)",
          marginBottom: "16px",
        }}>
          <QRCodeCanvas value={url} size={200}/>
        </div>

        {/* URL */}
        <p style={{
          fontSize: "12px",
          fontWeight: 500,
          color: "rgba(30,30,30,0.35)",
          wordBreak: "break-all",
          margin: "0 0 20px",
          lineHeight: "1.5",
        }}>
          {url}
        </p>

        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: "11px",
            borderRadius: "10px",
            border: "none",
            background: "linear-gradient(135deg, #fb923c, #f97316)",
            color: "#fff",
            fontSize: "14px",
            fontWeight: 650,
            cursor: "pointer",
            fontFamily: "'Outfit', sans-serif",
            transition: "all 0.18s",
            boxShadow: "0 2px 10px rgba(251,146,60,0.3)",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.boxShadow = "0 4px 18px rgba(251,146,60,0.4)";
            e.currentTarget.style.transform = "translateY(-1px)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.boxShadow = "0 2px 10px rgba(251,146,60,0.3)";
            e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}

/* ── Icon ── */
function QRBadgeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="2" width="5.5" height="5.5" rx="1" stroke="#ea6c00" strokeWidth="1.3"/>
      <rect x="10.5" y="2" width="5.5" height="5.5" rx="1" stroke="#ea6c00" strokeWidth="1.3"/>
      <rect x="2" y="10.5" width="5.5" height="5.5" rx="1" stroke="#ea6c00" strokeWidth="1.3"/>
      <rect x="11" y="11" width="2" height="2" rx="0.4" fill="#ea6c00"/>
      <rect x="14" y="11" width="2" height="2" rx="0.4" fill="#ea6c00" opacity="0.5"/>
      <rect x="11" y="14" width="2" height="2" rx="0.4" fill="#ea6c00" opacity="0.5"/>
      <rect x="3.5" y="3.5" width="2.5" height="2.5" rx="0.4" fill="#ea6c00"/>
      <rect x="12" y="3.5" width="2.5" height="2.5" rx="0.4" fill="#ea6c00"/>
      <rect x="3.5" y="12" width="2.5" height="2.5" rx="0.4" fill="#ea6c00"/>
    </svg>
  );
}

export default QRCodeModal