import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api/auth.api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Email and password are required");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await login(email.trim(), password);
      loginUser(data);
      navigate("/");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "11px 14px",
    borderRadius: "10px", fontSize: "14px",
    border: "1px solid rgba(0,0,0,0.12)",
    background: "#f9f9fb",
    color: "#111", outline: "none",
    fontFamily: "'Outfit', sans-serif",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxSizing: "border-box",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Outfit', sans-serif; background: #f5f5f7; }
        .auth-input:focus {
          border-color: rgba(251,146,60,0.5) !important;
          box-shadow: 0 0 0 3px rgba(251,146,60,0.1) !important;
          background: #fff !important;
        }
      `}</style>

      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "#f5f5f7", padding: "24px 16px",
        fontFamily: "'Outfit', sans-serif",
      }}>

        {/* Background dot grid */}
        <div style={{
          position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
          backgroundImage: "radial-gradient(rgba(0,0,0,0.055) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)",
        }} />

        <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: "400px" }}>

          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <Link to="/landing" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "10px" }}>
              <div style={{
                width: 36, height: 36, borderRadius: "10px",
                background: "linear-gradient(135deg, #fb923c, #f97316)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 18px rgba(251,146,60,0.3)",
              }}>
                <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
                  <rect x="2" y="3.5" width="12" height="2" rx="1" fill="white"/>
                  <rect x="2" y="6.8" width="9"  height="2" rx="1" fill="rgba(255,255,255,0.6)"/>
                  <rect x="2" y="10"  width="6"  height="2" rx="1" fill="rgba(255,255,255,0.3)"/>
                </svg>
              </div>
              <span style={{ fontWeight: 800, fontSize: "20px", letterSpacing: "-0.04em", color: "#111" }}>Turnify</span>
            </Link>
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
              fontSize: "22px", fontWeight: 800,
              letterSpacing: "-0.035em", color: "#111",
              textAlign: "center", marginBottom: "6px",
            }}>
              Welcome back
            </h2>
            <p style={{ textAlign: "center", fontSize: "14px", color: "rgba(30,30,30,0.45)", marginBottom: "28px", fontWeight: 500 }}>
              Sign in as a business owner or staff member
            </p>

            {/* Error */}
            {error && (
              <div style={{
                marginBottom: "18px", padding: "11px 14px", borderRadius: "10px",
                background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)",
                fontSize: "13.5px", color: "#dc2626", fontWeight: 500,
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

              <div>
                <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "rgba(30,30,30,0.55)", marginBottom: "6px", letterSpacing: "0.01em" }}>
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="auth-input"
                  style={inputStyle}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div style={{ marginBottom: "6px" }}>
                <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "rgba(30,30,30,0.55)", marginBottom: "6px", letterSpacing: "0.01em" }}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Your password"
                    className="auth-input"
                    style={{ ...inputStyle, paddingRight: "82px" }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      border: "none",
                      background: "transparent",
                      color: "rgba(30,30,30,0.45)",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                      fontFamily: "'Outfit', sans-serif",
                    }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%", padding: "12px",
                  borderRadius: "11px", border: "none",
                  background: loading ? "rgba(251,146,60,0.5)" : "linear-gradient(135deg, #fb923c, #f97316)",
                  color: "#fff", fontSize: "15px", fontWeight: 700,
                  cursor: loading ? "not-allowed" : "pointer",
                  boxShadow: loading ? "none" : "0 4px 18px rgba(251,146,60,0.35)",
                  transition: "transform 0.15s, box-shadow 0.2s, background 0.2s",
                  fontFamily: "'Outfit', sans-serif",
                  letterSpacing: "-0.01em",
                }}
                onMouseEnter={e => {
                  if (!loading) {
                    e.currentTarget.style.transform = "translateY(-1px)";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(251,146,60,0.45)";
                  }
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = loading ? "none" : "0 4px 18px rgba(251,146,60,0.35)";
                }}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "22px 0" }}>
              <div style={{ flex: 1, height: "1px", background: "rgba(0,0,0,0.08)" }} />
              <span style={{ fontSize: "12px", color: "rgba(30,30,30,0.35)", fontWeight: 500 }}>or</span>
              <div style={{ flex: 1, height: "1px", background: "rgba(0,0,0,0.08)" }} />
            </div>

            <p style={{ textAlign: "center", fontSize: "14px", color: "rgba(30,30,30,0.5)", fontWeight: 500 }}>
              Don't have an account?{" "}
              <Link to="/register" style={{
                color: "#ea6c00", fontWeight: 700, textDecoration: "none",
                transition: "color 0.2s",
              }}
                onMouseEnter={e => e.currentTarget.style.color = "#c05600"}
                onMouseLeave={e => e.currentTarget.style.color = "#ea6c00"}
              >
                Create one free
              </Link>
            </p>
          </div>

          {/* Back to landing */}
          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <Link to="/landing" style={{
              fontSize: "13px", color: "rgba(30,30,30,0.35)", fontWeight: 500,
              textDecoration: "none", transition: "color 0.2s",
              display: "inline-flex", alignItems: "center", gap: "5px",
            }}
              onMouseEnter={e => e.currentTarget.style.color = "rgba(30,30,30,0.65)"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(30,30,30,0.35)"}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M8 2.5L3.5 6.5 8 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
