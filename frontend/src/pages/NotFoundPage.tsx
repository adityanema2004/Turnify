import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Outfit', sans-serif; background: #f5f5f7; }
      `}</style>

      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f5f7",
        padding: "24px 16px",
        fontFamily: "'Outfit', sans-serif",
      }}>
        {/* Background dot grid */}
        <div style={{
          position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
          backgroundImage: "radial-gradient(rgba(0,0,0,0.055) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)",
        }} />

        <div style={{
          position: "relative", zIndex: 1,
          textAlign: "center",
          maxWidth: "440px",
        }}>
          {/* 404 Number */}
          <div style={{
            fontSize: "100px",
            fontWeight: 800,
            letterSpacing: "-0.06em",
            background: "linear-gradient(135deg, #fb923c, #f97316)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            lineHeight: 1,
            marginBottom: "16px",
          }}>
            404
          </div>

          {/* Card */}
          <div style={{
            background: "#ffffff",
            border: "1px solid rgba(0,0,0,0.08)",
            borderRadius: "20px",
            padding: "clamp(28px, 5vw, 40px)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
          }}>
            <h2 style={{
              fontSize: "22px", fontWeight: 700,
              letterSpacing: "-0.035em", color: "#111",
              marginBottom: "8px",
            }}>
              Page not found
            </h2>
            <p style={{
              fontSize: "14px",
              color: "rgba(30,30,30,0.45)",
              fontWeight: 500,
              marginBottom: "28px",
              lineHeight: 1.6,
            }}>
              The page you're looking for doesn't exist or has been moved.
            </p>

            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 28px",
                borderRadius: "11px",
                border: "none",
                background: "linear-gradient(135deg, #fb923c, #f97316)",
                color: "#fff",
                fontSize: "14.5px",
                fontWeight: 700,
                textDecoration: "none",
                boxShadow: "0 4px 18px rgba(251,146,60,0.35)",
                transition: "transform 0.15s, box-shadow 0.2s",
                fontFamily: "'Outfit', sans-serif",
                letterSpacing: "-0.01em",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 8px 24px rgba(251,146,60,0.45)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 18px rgba(251,146,60,0.35)";
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 3L4.5 7 9 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Go Home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
