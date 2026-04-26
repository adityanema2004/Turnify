import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import QRCode from "react-qr-code";
import { getBusinessPublic } from "../api/business.api";

interface Business {
  businessId: string;
  businessName: string;
  engineType?: "QUEUE" | "APPOINTMENT" | "RESOURCE";
}

export default function BusinessPrintQRPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const [business, setBusiness] = useState<Business | null>(null);

  useEffect(() => {
    if (!businessId) return;
    getBusinessPublic(businessId)
      .then((data) => setBusiness(data))
      .catch((err) => console.error("Could not fetch business", err));
  }, [businessId]);

  useEffect(() => {
    if (business) {
        // give it a tiny bit of time to render the QR code before triggering print
        setTimeout(() => {
            window.print();
        }, 500);
    }
  }, [business]);

  if (!business) return null;

  const isResource = business.engineType === "RESOURCE";
  const joinUrl = isResource 
    ? `${window.location.origin}/rb/business/${businessId}`
    : `${window.location.origin}/b/${businessId}`;

  return (
    <div style={{
      fontFamily: "'Outfit', sans-serif",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      minHeight: "100vh", background: "#f8f9fa", padding: "40px 20px"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
        @media print {
          @page { size: portrait; margin: 0; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fff !important; }
          .no-print { display: none !important; }
        }
      `}</style>
      
      <div style={{
        position: "relative", zIndex: 10,
        background: "#fff", width: "100%", maxWidth: "560px",
        borderRadius: "24px", padding: "50px 40px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.06)",
        display: "flex", flexDirection: "column", alignItems: "center",
        textAlign: "center",
        border: "1px solid rgba(0,0,0,0.04)"
      }}>
        <div style={{
            width: 72, height: 72,
            borderRadius: "18px",
            background: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
            border: "1px solid rgba(0,0,0,0.06)",
            marginBottom: "24px",
        }}>
            <div style={{
                width: "100%", height: "100%",
                borderRadius: "16px",
                background: "linear-gradient(135deg, rgba(251,146,60,0.1), rgba(249,115,22,0.12))",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#ea6c00", fontSize: "32px", fontWeight: 800,
            }}>
                {business.businessName.charAt(0).toUpperCase()}
            </div>
        </div>

        <h1 style={{ fontSize: "32px", fontWeight: 800, color: "#111", letterSpacing: "-0.02em", margin: "0 0 8px" }}>
          {business.businessName}
        </h1>
        
        <p style={{ fontSize: "18px", fontWeight: 500, color: "rgba(30,30,30,0.5)", margin: "0 0 36px" }}>
          {isResource ? "Scan the QR Code to book a slot" : "Scan the QR Code to join our queue"}
        </p>

        <div style={{
          padding: "24px", background: "#f8fafc", borderRadius: "20px",
          border: "1px solid rgba(0,0,0,0.06)", marginBottom: "16px",
          display: "flex", justifyContent: "center", alignItems: "center"
        }}>
          <QRCode value={joinUrl} size={260} />
        </div>
        
        <div style={{ marginBottom: "36px", fontSize: "16px", fontWeight: 600, color: "#ea6c00", wordBreak: "break-all" }}>
          {joinUrl}
        </div>

        <p style={{ fontSize: "22px", fontWeight: 700, color: "#111", margin: "0 0 8px" }}>
          {isResource ? "Book online easily" : "Skip the line"}
        </p>
        <p style={{ fontSize: "15px", fontWeight: 500, color: "rgba(30,30,30,0.5)", margin: "0 0 30px" }}>
          {isResource ? "Reserve your spot instantly right from your phone." : "Join from your phone. We'll text you when it's your turn."}
        </p>

        <div style={{ borderTop: "1px solid rgba(0,0,0,0.06)", width: "100%", paddingTop: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", fontSize: "14px", fontWeight: 500, color: "rgba(30,30,30,0.4)" }}>
            Powered by 
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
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
        </div>
      </div>

      <div className="no-print" style={{ marginTop: "40px", textAlign: "center" }}>
          <button 
            onClick={() => window.print()}
            style={{
              padding: "16px 32px", borderRadius: "16px", border: "none",
              background: "#111", color: "#fff", fontSize: "16px", fontWeight: 700,
              cursor: "pointer", fontFamily: "'Outfit', sans-serif",
              boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
              display: "flex", alignItems: "center", gap: "10px"
            }}
          >
            <PrintIcon />
            Print Now
          </button>
      </div>
    </div>
  );
}

function PrintIcon() {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
        <path d="M6 14h12v8H6z"/>
      </svg>
    )
}
