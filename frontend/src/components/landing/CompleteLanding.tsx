import { useEffect, useState } from "react";

/* ─────────────────────────────────────────────
   DESIGN SYSTEM
   Dark premium SaaS  ·  Warm amber accent
   Fonts: Outfit (display) + Inter-tight (body)
───────────────────────────────────────────── */

// Inject Google Fonts + keyframe animations via a <style> tag
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');

      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

      html { scroll-behavior: smooth; }

      body {
        font-family: 'Outfit', sans-serif;
        background: #0c0c0e;
        color: #e8e6e1;
        overflow-x: hidden;
      }

      ::selection { background: rgba(251,146,60,0.3); color: #fff; }

      ::-webkit-scrollbar { width: 6px; }
      ::-webkit-scrollbar-track { background: #0c0c0e; }
      ::-webkit-scrollbar-thumb { background: #2a2a30; border-radius: 3px; }

      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(28px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes fadeIn {
        from { opacity: 0; } to { opacity: 1; }
      }
      @keyframes queueSlide {
        0%   { transform: translateX(-100%); opacity: 0; }
        10%  { opacity: 1; }
        80%  { opacity: 1; }
        100% { transform: translateX(0); opacity: 1; }
      }
      @keyframes pulse-glow {
        0%, 100% { box-shadow: 0 0 0 0 rgba(251,146,60,0.4); }
        50%       { box-shadow: 0 0 0 12px rgba(251,146,60,0); }
      }
      @keyframes shimmer {
        0%   { background-position: -200% center; }
        100% { background-position: 200% center; }
      }
      @keyframes ticker {
        0%   { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
      @keyframes dot-bounce {
        0%, 80%, 100% { transform: scale(0.8); opacity: 0.4; }
        40%            { transform: scale(1.2); opacity: 1; }
      }
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50%       { transform: translateY(-8px); }
      }
    `}</style>
  );
}

/* ─────────────────────────────────────────────
   NAVBAR
───────────────────────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        zIndex: 100,
        padding: "0 32px",
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: scrolled ? "rgba(12,12,14,0.9)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "1px solid transparent",
        transition: "all 0.3s ease",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{
          width: 32, height: 32,
          borderRadius: "8px",
          background: "linear-gradient(135deg, #fb923c, #f97316)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 20px rgba(251,146,60,0.4)",
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="4" width="12" height="2" rx="1" fill="white" />
            <rect x="2" y="7" width="9" height="2" rx="1" fill="rgba(255,255,255,0.6)" />
            <rect x="2" y="10" width="6" height="2" rx="1" fill="rgba(255,255,255,0.35)" />
          </svg>
        </div>
        <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: "18px", letterSpacing: "-0.03em", color: "#fff" }}>
          Turnify
        </span>
      </div>

      {/* Nav links + CTA */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <a href="#features" style={{ color: "rgba(232,230,225,0.6)", textDecoration: "none", fontSize: "14px", fontWeight: 500, padding: "8px 14px", borderRadius: "8px", transition: "color 0.2s" }}
          onMouseEnter={e => (e.currentTarget.style.color = "#e8e6e1")}
          onMouseLeave={e => (e.currentTarget.style.color = "rgba(232,230,225,0.6)")}>
          Features
        </a>
        <a href="#how-it-works" style={{ color: "rgba(232,230,225,0.6)", textDecoration: "none", fontSize: "14px", fontWeight: 500, padding: "8px 14px", borderRadius: "8px", transition: "color 0.2s" }}
          onMouseEnter={e => (e.currentTarget.style.color = "#e8e6e1")}
          onMouseLeave={e => (e.currentTarget.style.color = "rgba(232,230,225,0.6)")}>
          How it works
        </a>
        <a
          href="/login"
          style={{
            marginLeft: "8px",
            fontSize: "14px", fontWeight: 600,
            color: "#0c0c0e",
            textDecoration: "none",
            padding: "9px 22px",
            borderRadius: "10px",
            background: "linear-gradient(135deg, #fb923c, #f97316)",
            transition: "opacity 0.2s, transform 0.15s",
            boxShadow: "0 2px 16px rgba(251,146,60,0.3)",
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
        >
          Get Started
        </a>
      </div>
    </nav>
  );
}

/* ─────────────────────────────────────────────
   ANIMATED QUEUE VISUAL
───────────────────────────────────────────── */
function QueueVisual() {
  const people = [
    { name: "Rahul M.", service: "Haircut", wait: "Now", status: "serving", color: "#fb923c" },
    { name: "Priya S.", service: "Manicure", wait: "~8 min", status: "waiting", color: "#6366f1" },
    { name: "Arjun K.", service: "Beard Trim", wait: "~16 min", status: "waiting", color: "#22d3ee" },
    { name: "Sneha R.", service: "Hair Color", wait: "~28 min", status: "waiting", color: "#a78bfa" },
  ];

  return (
    <div style={{
      background: "linear-gradient(145deg, #161618, #1a1a1f)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "20px",
      padding: "24px",
      width: "340px",
      boxShadow: "0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)",
      animation: "float 5s ease-in-out infinite",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <span style={{ fontWeight: 700, fontSize: "14px", color: "#fff", letterSpacing: "-0.02em" }}>Live Queue</span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <div style={{
            width: 7, height: 7, borderRadius: "50%",
            background: "#22c55e",
            animation: "pulse-glow 2s infinite",
            boxShadow: "0 0 0 0 rgba(34,197,94,0.4)",
          }} />
          <span style={{ fontSize: "12px", color: "#22c55e", fontWeight: 500 }}>4 in queue</span>
        </div>
      </div>

      {/* Queue items */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {people.map((p, i) => (
          <div key={p.name} style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "12px 14px",
            borderRadius: "12px",
            background: p.status === "serving"
              ? "rgba(251,146,60,0.1)"
              : "rgba(255,255,255,0.03)",
            border: p.status === "serving"
              ? "1px solid rgba(251,146,60,0.25)"
              : "1px solid rgba(255,255,255,0.05)",
            animation: `fadeUp 0.5s ease ${i * 0.1}s both`,
          }}>
            {/* Avatar */}
            <div style={{
              width: 34, height: 34,
              borderRadius: "50%",
              background: p.color + "22",
              border: `1.5px solid ${p.color}55`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "13px", fontWeight: 700, color: p.color,
              flexShrink: 0,
            }}>
              {p.name[0]}
            </div>
            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#fff", marginBottom: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
              <div style={{ fontSize: "11px", color: "rgba(232,230,225,0.45)", fontWeight: 400 }}>{p.service}</div>
            </div>
            {/* Status badge */}
            <div style={{
              fontSize: "11px", fontWeight: 600,
              padding: "3px 9px",
              borderRadius: "6px",
              background: p.status === "serving" ? "rgba(251,146,60,0.2)" : "rgba(255,255,255,0.06)",
              color: p.status === "serving" ? "#fb923c" : "rgba(232,230,225,0.45)",
              whiteSpace: "nowrap",
            }}>
              {p.wait}
            </div>
          </div>
        ))}
      </div>

      {/* Footer stat */}
      <div style={{
        marginTop: "18px",
        padding: "12px",
        borderRadius: "10px",
        background: "rgba(99,102,241,0.08)",
        border: "1px solid rgba(99,102,241,0.2)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <span style={{ fontSize: "12px", color: "rgba(232,230,225,0.5)" }}>Avg wait today</span>
        <span style={{ fontSize: "14px", fontWeight: 700, color: "#a5b4fc" }}>12 min</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   HERO
───────────────────────────────────────────── */
function Hero() {
  return (
    <section style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      padding: "100px 32px 80px",
      position: "relative",
      overflow: "hidden",
      maxWidth: "1200px",
      margin: "0 auto",
    }}>
      {/* Background glow */}
      <div style={{
        position: "fixed",
        top: "-200px", left: "50%",
        transform: "translateX(-50%)",
        width: "800px", height: "600px",
        background: "radial-gradient(ellipse, rgba(251,146,60,0.07) 0%, transparent 65%)",
        pointerEvents: "none",
        zIndex: 0,
      }} />

      {/* Left content */}
      <div style={{ flex: 1, maxWidth: "580px", position: "relative", zIndex: 1 }}>
        {/* Pill badge */}
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "6px 14px 6px 8px",
          borderRadius: "100px",
          background: "rgba(251,146,60,0.1)",
          border: "1px solid rgba(251,146,60,0.25)",
          marginBottom: "32px",
          animation: "fadeIn 0.6s ease both",
        }}>
          <span style={{
            fontSize: "11px", fontWeight: 700,
            padding: "2px 8px",
            borderRadius: "100px",
            background: "linear-gradient(135deg, #fb923c, #f97316)",
            color: "#0c0c0e",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}>NEW</span>
          <span style={{ fontSize: "13px", color: "rgba(232,230,225,0.7)", fontWeight: 500 }}>Real-time queue management is here</span>
        </div>

        <h1 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: "clamp(40px, 5vw, 68px)",
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: "-0.04em",
          color: "#fff",
          animation: "fadeUp 0.7s ease 0.1s both",
          marginBottom: "24px",
        }}>
          End the chaos
          <br />
          <span style={{
            background: "linear-gradient(135deg, #fb923c 0%, #fbbf24 50%, #f97316 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            of waiting.
          </span>
        </h1>

        <p style={{
          fontSize: "18px",
          lineHeight: 1.65,
          color: "rgba(232,230,225,0.6)",
          fontWeight: 400,
          maxWidth: "480px",
          animation: "fadeUp 0.7s ease 0.2s both",
          marginBottom: "40px",
        }}>
          Turnify gives your business a live digital queue — customers join, track their turn, and show up on time. No app downloads. No chaos.
        </p>

        {/* CTAs */}
        <div style={{
          display: "flex",
          gap: "14px",
          flexWrap: "wrap",
          animation: "fadeUp 0.7s ease 0.3s both",
        }}>
          <a
            href="/register"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "14px 28px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #fb923c, #f97316)",
              color: "#0c0c0e",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: "15px",
              boxShadow: "0 4px 24px rgba(251,146,60,0.35)",
              transition: "transform 0.15s, box-shadow 0.2s",
              letterSpacing: "-0.01em",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(251,146,60,0.45)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 24px rgba(251,146,60,0.35)"; }}
          >
            Start for Free
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
          <a
            href="/business/demo/dashboard"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "14px 28px",
              borderRadius: "12px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#e8e6e1",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: "15px",
              transition: "background 0.2s, transform 0.15s",
              letterSpacing: "-0.01em",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.09)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M5.5 5l3 2-3 2V5z" fill="currentColor"/>
            </svg>
            View Demo
          </a>
        </div>

        {/* Social proof */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          marginTop: "48px",
          animation: "fadeUp 0.7s ease 0.4s both",
        }}>
          <div style={{ display: "flex" }}>
            {["#fb923c","#6366f1","#22d3ee","#a78bfa"].map((c, i) => (
              <div key={i} style={{
                width: 28, height: 28,
                borderRadius: "50%",
                background: c + "33",
                border: `2px solid ${c}66`,
                marginLeft: i === 0 ? 0 : "-8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "10px", fontWeight: 700, color: c,
              }}>
                {["R","P","A","S"][i]}
              </div>
            ))}
          </div>
          <span style={{ fontSize: "13px", color: "rgba(232,230,225,0.45)", fontWeight: 500 }}>
            Trusted by <strong style={{ color: "rgba(232,230,225,0.75)" }}>500+</strong> businesses
          </span>
        </div>
      </div>

      {/* Right — Queue Visual */}
      <div style={{
        position: "relative",
        zIndex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flex: "0 0 auto",
        marginLeft: "60px",
        animation: "fadeUp 0.8s ease 0.35s both",
      }}>
        <QueueVisual />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   TICKER
───────────────────────────────────────────── */
function Ticker() {
  const items = ["Salons", "Clinics", "Barbershops", "Service Counters", "Banks", "Restaurants", "Government Offices", "Pharmacies"];
  const doubled = [...items, ...items];
  return (
    <div style={{
      borderTop: "1px solid rgba(255,255,255,0.05)",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
      padding: "16px 0",
      overflow: "hidden",
      background: "rgba(255,255,255,0.02)",
    }}>
      <div style={{
        display: "flex",
        gap: "48px",
        whiteSpace: "nowrap",
        animation: "ticker 20s linear infinite",
        willChange: "transform",
      }}>
        {doubled.map((item, i) => (
          <span key={i} style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "13px",
            fontWeight: 600,
            color: "rgba(232,230,225,0.35)",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}>
            <span style={{ width: 4, height: 4, borderRadius: "50%", background: "#fb923c", opacity: 0.6, display: "inline-block" }} />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PROBLEM
───────────────────────────────────────────── */
function Problem() {
  const problems = [
    { icon: "😤", text: "Customers keep asking \"how long will it take?\"" },
    { icon: "🎫", text: "Paper tokens get lost and are impossible to track" },
    { icon: "👀", text: "Zero visibility into who's waiting or how many" },
    { icon: "🔥", text: "Staff burns out during rush hours managing the crowd" },
  ];

  return (
    <section style={{ padding: "100px 32px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: "64px" }}>
        <p style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#fb923c", marginBottom: "16px" }}>
          The Problem
        </p>
        <h2 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: "clamp(28px, 3.5vw, 46px)",
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: "#fff",
          lineHeight: 1.1,
        }}>
          Waiting rooms are broken.
        </h2>
        <p style={{ marginTop: "16px", fontSize: "17px", color: "rgba(232,230,225,0.5)", maxWidth: "480px", margin: "16px auto 0" }}>
          Every day, businesses lose customers and staff lose their minds to preventable chaos.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: "16px",
      }}>
        {problems.map((p, i) => (
          <div key={i} style={{
            padding: "28px 24px",
            borderRadius: "16px",
            background: "linear-gradient(145deg, #161618, #131315)",
            border: "1px solid rgba(255,255,255,0.06)",
            transition: "border-color 0.2s, transform 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(251,146,60,0.25)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div style={{ fontSize: "28px", marginBottom: "14px" }}>{p.icon}</div>
            <p style={{ fontSize: "15px", color: "rgba(232,230,225,0.65)", lineHeight: 1.6, fontWeight: 400 }}>{p.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   FEATURES
───────────────────────────────────────────── */
function Features() {
  const features = [
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <circle cx="11" cy="11" r="9" stroke="#fb923c" strokeWidth="1.5"/>
          <path d="M11 6v5l3 3" stroke="#fb923c" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
      title: "Live Queue View",
      desc: "See every customer — who's waiting, who's being served, estimated wait times — all updating in real time.",
      accent: "#fb923c",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <rect x="4" y="4" width="6" height="6" rx="1" stroke="#6366f1" strokeWidth="1.5"/>
          <rect x="12" y="4" width="6" height="6" rx="1" stroke="#6366f1" strokeWidth="1.5"/>
          <rect x="4" y="12" width="6" height="6" rx="1" stroke="#6366f1" strokeWidth="1.5"/>
          <rect x="14" y="14" width="2" height="2" fill="#6366f1"/>
        </svg>
      ),
      title: "Customer QR Tracking",
      desc: "Customers scan a QR code and track their position in queue live from their phone — no app needed.",
      accent: "#6366f1",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <circle cx="8" cy="8" r="4" stroke="#22d3ee" strokeWidth="1.5"/>
          <circle cx="15" cy="13" r="4" stroke="#22d3ee" strokeWidth="1.5"/>
          <path d="M4 18c0-2.2 1.8-4 4-4" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
      title: "Multi-Staff Serving",
      desc: "Assign customers to any available staff member. Serve multiple people in parallel with zero confusion.",
      accent: "#22d3ee",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M11 3C11 3 5 7 5 12a6 6 0 0012 0c0-5-6-9-6-9z" stroke="#a78bfa" strokeWidth="1.5" strokeLinejoin="round"/>
          <path d="M11 14v-4" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="11" cy="15.5" r="0.75" fill="#a78bfa"/>
        </svg>
      ),
      title: "No App Required",
      desc: "Customers join and track via a simple link. Works on any browser, any device, instantly.",
      accent: "#a78bfa",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M4 16l4-4 3 3 3-5 4 6" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <rect x="3" y="3" width="16" height="16" rx="3" stroke="#34d399" strokeWidth="1.5"/>
        </svg>
      ),
      title: "Service-Based ETA",
      desc: "Set durations per service type. Turnify auto-calculates and shows accurate wait times to every customer.",
      accent: "#34d399",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M3 12l5-5 4 4 5-7" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="18" cy="4" r="2" stroke="#fbbf24" strokeWidth="1.5"/>
        </svg>
      ),
      title: "Business Analytics",
      desc: "Track daily queue volume, average wait times, peak hours, and service performance at a glance.",
      accent: "#fbbf24",
    },
  ];

  return (
    <section id="features" style={{ padding: "100px 32px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: "64px" }}>
        <p style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#fb923c", marginBottom: "16px" }}>
          Features
        </p>
        <h2 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: "clamp(28px, 3.5vw, 46px)",
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: "#fff",
          lineHeight: 1.1,
        }}>
          Everything your queue needs.
        </h2>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "16px",
      }}>
        {features.map((f, i) => (
          <div key={i} style={{
            padding: "28px",
            borderRadius: "16px",
            background: "linear-gradient(145deg, #161618, #131315)",
            border: "1px solid rgba(255,255,255,0.06)",
            transition: "border-color 0.25s, transform 0.2s",
            cursor: "default",
          }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = f.accent + "40";
              e.currentTarget.style.transform = "translateY(-3px)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div style={{
              width: 44, height: 44,
              borderRadius: "10px",
              background: f.accent + "15",
              border: `1px solid ${f.accent}30`,
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: "18px",
            }}>
              {f.icon}
            </div>
            <h3 style={{ fontSize: "16px", fontWeight: 700, color: "#fff", letterSpacing: "-0.02em", marginBottom: "10px" }}>{f.title}</h3>
            <p style={{ fontSize: "14px", color: "rgba(232,230,225,0.5)", lineHeight: 1.65 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   HOW IT WORKS
───────────────────────────────────────────── */
function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Create Today's Queue",
      desc: "Log in to your Turnify dashboard and start a new queue for the day in one click.",
      color: "#fb923c",
    },
    {
      n: "02",
      title: "Display Your QR Code",
      desc: "Show the QR code at your entrance. Customers scan it to join the queue instantly from their phone.",
      color: "#6366f1",
    },
    {
      n: "03",
      title: "Serve & Track",
      desc: "Call the next customer with one click. Staff and customers both see live queue status at all times.",
      color: "#22d3ee",
    },
  ];

  return (
    <section id="how-it-works" style={{
      padding: "100px 32px",
      background: "linear-gradient(180deg, #0c0c0e 0%, #111114 50%, #0c0c0e 100%)",
      borderTop: "1px solid rgba(255,255,255,0.05)",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "72px" }}>
          <p style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#fb923c", marginBottom: "16px" }}>
            How it works
          </p>
          <h2 style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "clamp(28px, 3.5vw, 46px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: "#fff",
            lineHeight: 1.1,
          }}>
            Up and running in minutes.
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2px", position: "relative" }}>
          {steps.map((s, i) => (
            <div key={i} style={{ position: "relative", padding: "40px 32px" }}>
              {/* Connector line */}
              {i < steps.length - 1 && (
                <div style={{
                  position: "absolute",
                  top: "52px", right: 0,
                  width: "2px", height: "50px",
                  background: `linear-gradient(180deg, ${s.color}50, transparent)`,
                  display: "none",
                }} />
              )}
              <div style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: "11px",
                fontWeight: 500,
                color: s.color,
                letterSpacing: "0.08em",
                marginBottom: "20px",
              }}>
                {s.n}
              </div>
              <div style={{
                width: 2, height: "32px",
                background: `linear-gradient(180deg, ${s.color}, transparent)`,
                marginBottom: "20px",
                borderRadius: "1px",
              }} />
              <h3 style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#fff",
                letterSpacing: "-0.02em",
                marginBottom: "14px",
              }}>
                {s.title}
              </h3>
              <p style={{ fontSize: "15px", color: "rgba(232,230,225,0.5)", lineHeight: 1.65 }}>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   USE CASES
───────────────────────────────────────────── */
function UseCases() {
  const cases = [
    { name: "Salons & Barbershops", icon: "✂️" },
    { name: "Clinics & Doctors", icon: "🏥" },
    { name: "Service Counters", icon: "🏢" },
    { name: "Pharmacies", icon: "💊" },
    { name: "Restaurants", icon: "🍽️" },
    { name: "Government Offices", icon: "🏛️" },
    { name: "Banks", icon: "🏦" },
    { name: "Repair Shops", icon: "🔧" },
  ];

  return (
    <section style={{ padding: "100px 32px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: "56px" }}>
        <p style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#fb923c", marginBottom: "16px" }}>
          Use Cases
        </p>
        <h2 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: "clamp(28px, 3.5vw, 46px)",
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: "#fff",
          lineHeight: 1.1,
        }}>
          Built for every business.
        </h2>
      </div>

      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "12px",
        justifyContent: "center",
      }}>
        {cases.map((c, i) => (
          <div key={i} style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 20px",
            borderRadius: "12px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            fontSize: "14px",
            fontWeight: 500,
            color: "rgba(232,230,225,0.7)",
            transition: "background 0.2s, border-color 0.2s, color 0.2s, transform 0.15s",
            cursor: "default",
          }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "rgba(251,146,60,0.1)";
              e.currentTarget.style.borderColor = "rgba(251,146,60,0.3)";
              e.currentTarget.style.color = "#e8e6e1";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "rgba(255,255,255,0.04)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
              e.currentTarget.style.color = "rgba(232,230,225,0.7)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <span style={{ fontSize: "18px" }}>{c.icon}</span>
            {c.name}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   CTA BANNER
───────────────────────────────────────────── */
function CTABanner() {
  return (
    <section style={{ padding: "40px 32px 100px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{
        padding: "64px 48px",
        borderRadius: "24px",
        background: "linear-gradient(135deg, #1a1510 0%, #18141e 50%, #111318 100%)",
        border: "1px solid rgba(251,146,60,0.15)",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Glow */}
        <div style={{
          position: "absolute",
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: "600px", height: "300px",
          background: "radial-gradient(ellipse, rgba(251,146,60,0.08) 0%, transparent 65%)",
          pointerEvents: "none",
        }} />

        <h2 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: "clamp(28px, 3.5vw, 48px)",
          fontWeight: 800,
          letterSpacing: "-0.04em",
          color: "#fff",
          lineHeight: 1.1,
          marginBottom: "16px",
          position: "relative",
        }}>
          Your queue, under control.
        </h2>
        <p style={{
          fontSize: "17px",
          color: "rgba(232,230,225,0.5)",
          maxWidth: "440px",
          margin: "0 auto 36px",
          position: "relative",
        }}>
          Join thousands of businesses that trust Turnify to manage their daily queue effortlessly.
        </p>

        <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap", position: "relative" }}>
          <a
            href="/register"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "14px 32px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #fb923c, #f97316)",
              color: "#0c0c0e",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: "15px",
              boxShadow: "0 4px 24px rgba(251,146,60,0.35)",
              transition: "transform 0.15s, box-shadow 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 36px rgba(251,146,60,0.45)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 24px rgba(251,146,60,0.35)"; }}
          >
            Create Free Account
          </a>
          <a
            href="/login"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "14px 28px",
              borderRadius: "12px",
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(232,230,225,0.75)",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: "15px",
              transition: "border-color 0.2s, color 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)"; e.currentTarget.style.color = "#e8e6e1"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.color = "rgba(232,230,225,0.75)"; }}
          >
            Sign In
          </a>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   FOOTER
───────────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{
      borderTop: "1px solid rgba(255,255,255,0.05)",
      padding: "40px 32px",
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            width: 26, height: 26,
            borderRadius: "6px",
            background: "linear-gradient(135deg, #fb923c, #f97316)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <rect x="1" y="3" width="10" height="1.5" rx="0.75" fill="white"/>
              <rect x="1" y="5.25" width="7" height="1.5" rx="0.75" fill="rgba(255,255,255,0.6)"/>
              <rect x="1" y="7.5" width="4.5" height="1.5" rx="0.75" fill="rgba(255,255,255,0.3)"/>
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: "15px", color: "#fff", letterSpacing: "-0.02em" }}>Turnify</span>
        </div>

        <p style={{ fontSize: "13px", color: "rgba(232,230,225,0.3)", fontWeight: 400 }}>
          Smart queue management · Built with Spring Boot & React
        </p>

        <div style={{ display: "flex", gap: "24px" }}>
          {["Features", "How it works", "Demo"].map(link => (
            <a key={link} href={`#${link.toLowerCase().replace(/ /g, "-")}`}
              style={{ fontSize: "13px", color: "rgba(232,230,225,0.35)", textDecoration: "none", fontWeight: 500, transition: "color 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "rgba(232,230,225,0.75)")}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(232,230,225,0.35)")}
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────
   PAGE WRAPPER
───────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <>
      <GlobalStyles />
      <div style={{ background: "#0c0c0e", minHeight: "100vh" }}>
        <Navbar />
        <Hero />
        <Ticker />
        <Problem />
        <Features />
        <HowItWorks />
        <UseCases />
        <CTABanner />
        <Footer />
      </div>
    </>
  );
}