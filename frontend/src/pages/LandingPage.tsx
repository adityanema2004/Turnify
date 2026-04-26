import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// ─── DATA ─────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Features",     href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Use Cases",    href: "#use-cases" },
];

const TICKER_ITEMS = [
  "Salons", "Clinics", "Barbershops", "Service Counters", "Banks",
  "Restaurants", "Government Offices", "Pharmacies", "Turf Courts",
  "Parking Lots", "Event Halls", "Hotel Rooms", "Spas", "Dental Offices",
];

const QUEUE_FEATURES = [
  { icon: "⏱", title: "Live Queue View",    desc: "Real-time visibility — see exactly who's waiting, who's being served, and the estimated wait time." },
  { icon: "📱", title: "QR Code Joining",    desc: "Customers scan a QR code to join instantly from their phone browser. Zero app downloads." },
  { icon: "👥", title: "Multi-Staff Serving", desc: "Assign customers to any staff member and run parallel queues without confusion." },
  { icon: "📊", title: "Business Analytics", desc: "Track daily volume, peak hours, average wait time, and staff performance." },
];

const SLOT_FEATURES = [
  { icon: "📅", title: "Advance Booking",   desc: "Customers book slots days ahead. You control how far in advance and cutoff windows." },
  { icon: "💰", title: "Flexible Pricing",  desc: "Flat, Peak/Off-Peak, or Weekday/Weekend pricing — perfectly suited for turfs, rooms, and courts." },
  { icon: "🔒", title: "5-Min Slot Lock",   desc: "Slots are reserverd for 5 minutes while customers enter details, preventing double-bookings." },
  { icon: "✅", title: "QR Check-In",       desc: "Customers receive a unique token and QR code. Staff scan to check them in instantly." },
];

const STEPS_QUEUE = [
  { n: "01", color: "#fb923c", title: "Open Today's Queue",  detail: "Under 30 seconds",   desc: "Log in and create a queue for the day with one click. Set up your services and staff." },
  { n: "02", color: "#6366f1", title: "Share QR Code",       detail: "Works on any phone",  desc: "Display the auto-generated QR code at your entrance. Customers scan to join instantly." },
  { n: "03", color: "#22d3ee", title: "Serve in Real-Time",  detail: "Fully live updates",  desc: "Call the next customer with one tap. Everyone tracks their position in real time." },
];

const STEPS_SLOT = [
  { n: "01", color: "#0f766e", title: "Set Up Resources",   detail: "5 minutes setup",     desc: "Create your bookable resources (rooms, courts, parking). Set availability and pricing." },
  { n: "02", color: "#7c3aed", title: "Share Booking Link", detail: "No app needed",        desc: "Customers visit your booking link, pick a date and slot, and confirm in seconds." },
  { n: "03", color: "#0891b2", title: "Show Up & Check In", detail: "Token-based check-in", desc: "Customers arrive with a token or QR code. Staff scans to mark them checked in." },
];

const CASES = [
  { name: "Salons & Barbershops", icon: "✂️", color: "#fb923c" },
  { name: "Clinics & Doctors",    icon: "🏥", color: "#34d399" },
  { name: "Service Counters",     icon: "🏢", color: "#6366f1" },
  { name: "Pharmacies",           icon: "💊", color: "#22d3ee" },
  { name: "Restaurants",          icon: "🍽️", color: "#f59e0b" },
  { name: "Government Offices",   icon: "🏛️", color: "#a78bfa" },
  { name: "Turf Courts",          icon: "🏟️", color: "#0f766e" },
  { name: "Event Halls",          icon: "🎪", color: "#ec4899" },
  { name: "Parking Lots",         icon: "🅿️", color: "#0891b2" },
  { name: "Spas & Wellness",      icon: "💆", color: "#a78bfa" },
  { name: "Dental Offices",       icon: "🦷", color: "#22d3ee" },
  { name: "Hotel Rooms",          icon: "🏨", color: "#7c3aed" },
];

// ─── NAVBAR ────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <>
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        height: "64px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 clamp(16px, 4vw, 40px)",
        background: scrolled ? "rgba(255,255,255,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(0,0,0,0.08)" : "1px solid transparent",
        boxShadow: scrolled ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
        transition: "background 0.35s, border-color 0.35s, box-shadow 0.35s",
      }}>
        <Link to="/landing" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: 34, height: 34, borderRadius: "9px", background: "linear-gradient(135deg, #fb923c, #f97316)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 16px rgba(251,146,60,0.3)", flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="3.5" width="12" height="2" rx="1" fill="white"/>
              <rect x="2" y="6.8" width="9"  height="2" rx="1" fill="rgba(255,255,255,0.6)"/>
              <rect x="2" y="10"  width="6"  height="2" rx="1" fill="rgba(255,255,255,0.3)"/>
            </svg>
          </div>
          <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: "19px", letterSpacing: "-0.04em", color: "#111" }}>Turnify</span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "4px", position: "absolute", left: "50%", transform: "translateX(-50%)" }} className="nav-desktop-links">
          {NAV_LINKS.map(({ label, href }) => (
            <a key={label} href={href} style={{ fontSize: "14px", fontWeight: 500, color: "rgba(30,30,30,0.5)", textDecoration: "none", padding: "7px 15px", borderRadius: "9px", transition: "color 0.2s, background 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.color = "#111"; e.currentTarget.style.background = "rgba(0,0,0,0.05)"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "rgba(30,30,30,0.5)"; e.currentTarget.style.background = "transparent"; }}>
              {label}
            </a>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }} className="nav-desktop-cta">
          <Link to="/login" style={{ fontSize: "14px", fontWeight: 600, color: "rgba(30,30,30,0.55)", textDecoration: "none", padding: "8px 16px", borderRadius: "9px", transition: "color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color = "#111"}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(30,30,30,0.55)"}>
            Login
          </Link>
          <Link to="/register" style={{ fontSize: "14px", fontWeight: 700, color: "#fff", textDecoration: "none", padding: "9px 22px", borderRadius: "10px", background: "linear-gradient(135deg, #fb923c, #f97316)", boxShadow: "0 2px 14px rgba(251,146,60,0.3)", transition: "transform 0.15s, box-shadow 0.2s", fontFamily: "'Outfit',sans-serif" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 22px rgba(251,146,60,0.45)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 14px rgba(251,146,60,0.3)"; }}>
            Get Started
          </Link>
        </div>

        <button onClick={() => setMobileOpen(o => !o)} className="nav-hamburger"
          style={{ display: "none", padding: "8px", borderRadius: "9px", background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.08)", color: "#333", cursor: "pointer" }}
          aria-label="Toggle menu">
          {mobileOpen
            ? <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            : <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          }
        </button>
      </nav>

      <div style={{ position: "fixed", top: "64px", left: 0, right: 0, bottom: 0, zIndex: 90, background: "rgba(255,255,255,0.98)", backdropFilter: "blur(20px)", padding: "24px 20px", display: "flex", flexDirection: "column", gap: "6px", transform: mobileOpen ? "translateX(0)" : "translateX(100%)", transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)", borderTop: "1px solid rgba(0,0,0,0.08)" }}>
        {NAV_LINKS.map(({ label, href }) => (
          <a key={label} href={href} onClick={() => setMobileOpen(false)} style={{ fontSize: "18px", fontWeight: 600, color: "rgba(30,30,30,0.65)", textDecoration: "none", padding: "14px 16px", borderRadius: "12px", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>{label}</a>
        ))}
        <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link to="/login"    onClick={() => setMobileOpen(false)} style={{ display: "block", textAlign: "center", padding: "14px", borderRadius: "12px", background: "rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.09)", color: "#333", textDecoration: "none", fontSize: "16px", fontWeight: 600 }}>Login</Link>
          <Link to="/register" onClick={() => setMobileOpen(false)} style={{ display: "block", textAlign: "center", padding: "14px", borderRadius: "12px", background: "linear-gradient(135deg, #fb923c, #f97316)", color: "#fff", textDecoration: "none", fontSize: "16px", fontWeight: 700, boxShadow: "0 4px 18px rgba(251,146,60,0.3)" }}>Get Started — Free</Link>
        </div>
      </div>
    </>
  );
}

// ─── HERO CARD (Queue) ─────────────────────────────────────────
function QueueCard() {
  const people = [
    { name: "Rahul M.", service: "Haircut",    wait: "Now",     status: "serving", color: "#fb923c" },
    { name: "Priya S.", service: "Manicure",   wait: "~8 min",  status: "waiting", color: "#6366f1" },
    { name: "Arjun K.", service: "Beard Trim", wait: "~16 min", status: "waiting", color: "#22d3ee" },
    { name: "Sneha R.", service: "Hair Color", wait: "~28 min", status: "waiting", color: "#a78bfa" },
  ];
  return (
    <div style={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.09)", borderRadius: "22px", padding: "22px", width: "100%", maxWidth: "340px", boxShadow: "0 24px 60px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
        <span style={{ fontWeight: 700, fontSize: "14px", color: "#111", letterSpacing: "-0.02em" }}>Live Queue</span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", animation: "pulse-dot 2s infinite" }} />
          <span style={{ fontSize: "11.5px", color: "#16a34a", fontWeight: 600 }}>4 in queue</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
        {people.map((p, i) => (
          <div key={p.name} style={{ display: "flex", alignItems: "center", gap: "11px", padding: "11px 13px", borderRadius: "12px", background: p.status === "serving" ? "rgba(251,146,60,0.07)" : "rgba(0,0,0,0.02)", border: p.status === "serving" ? "1px solid rgba(251,146,60,0.2)" : "1px solid rgba(0,0,0,0.06)", animation: `fadeUp 0.5s ease ${0.05 + i * 0.08}s both` }}>
            <div style={{ width: 33, height: 33, borderRadius: "50%", flexShrink: 0, background: p.color + "18", border: `1.5px solid ${p.color}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: p.color }}>{p.name[0]}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#111", marginBottom: "2px" }}>{p.name}</div>
              <div style={{ fontSize: "11px", color: "rgba(30,30,30,0.4)" }}>{p.service}</div>
            </div>
            <div style={{ fontSize: "11px", fontWeight: 600, padding: "3px 9px", borderRadius: "6px", background: p.status === "serving" ? "rgba(251,146,60,0.12)" : "rgba(0,0,0,0.05)", color: p.status === "serving" ? "#ea6c00" : "rgba(30,30,30,0.4)", whiteSpace: "nowrap" }}>{p.wait}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "16px", padding: "11px 13px", borderRadius: "11px", background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "12px", color: "rgba(30,30,30,0.45)" }}>Avg wait today</span>
        <span style={{ fontSize: "14px", fontWeight: 700, color: "#6366f1" }}>12 min</span>
      </div>
    </div>
  );
}

// ─── HERO CARD (Slot) ──────────────────────────────────────────
function SlotCard() {
  const slots = [
    { time: "9:00 AM",   status: "booked",   label: "Booked" },
    { time: "10:00 AM",  status: "booked",   label: "Booked" },
    { time: "11:00 AM",  status: "available",label: "Available" },
    { time: "12:00 PM",  status: "available",label: "Available" },
    { time: "1:00 PM",   status: "locked",   label: "1 min left" },
    { time: "2:00 PM",   status: "available",label: "Available" },
    { time: "5:00 PM",   status: "peak",     label: "Peak — ₹1400" },
    { time: "6:00 PM",   status: "peak",     label: "Peak — ₹1400" },
  ];
  const colors: Record<string, [string, string]> = {
    available: ["#dcfce7","#15803d"],
    booked:    ["#fee2e2","#b91c1c"],
    locked:    ["#fef9c3","#b45309"],
    peak:      ["#fff7ed","#ea6c00"],
  };
  return (
    <div style={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.09)", borderRadius: "22px", padding: "22px", width: "100%", maxWidth: "340px", boxShadow: "0 24px 60px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <span style={{ fontWeight: 700, fontSize: "14px", color: "#111", letterSpacing: "-0.02em" }}>Court A · Today</span>
        <span style={{ fontSize: "11.5px", color: "#0f766e", fontWeight: 600, background: "#f0fdf4", padding: "3px 10px", borderRadius: 8 }}>₹1000/slot</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px" }}>
        {slots.map((s) => {
          const [bg, color] = colors[s.status] ?? ["#f3f4f6", "#6b7280"];
          return (
            <div key={s.time} style={{ padding: "9px 12px", borderRadius: "10px", background: bg }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color, marginBottom: 2 }}>{s.time}</div>
              <div style={{ fontSize: "10px", fontWeight: 600, color, opacity: 0.7 }}>{s.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: "14px", padding: "11px 13px", borderRadius: "11px", background: "rgba(15,118,110,0.06)", border: "1px solid rgba(15,118,110,0.15)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "12px", color: "rgba(30,30,30,0.45)" }}>  Advance booking</span>
        <span style={{ fontSize: "14px", fontWeight: 700, color: "#0f766e" }}>7 days</span>
      </div>
    </div>
  );
}

// ─── HERO ──────────────────────────────────────────────────────
function Hero() {
  const [activeCard, setActiveCard] = useState<"queue"|"slot">("queue");
  return (
    <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none", background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(251,146,60,0.06) 0%, transparent 65%)" }} />
      <div style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)", backgroundSize: "28px 28px", maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)" }} />

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "clamp(100px,15vw,140px) clamp(20px,4vw,40px) clamp(60px,8vw,80px)", width: "100%", position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: "clamp(32px,5vw,64px)", flexWrap: "wrap" }}>

        <div style={{ flex: "1 1 320px", minWidth: 0 }}>
          <div className="fade-up" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "5px 14px 5px 7px", borderRadius: "99px", marginBottom: "28px", background: "rgba(251,146,60,0.08)", border: "1px solid rgba(251,146,60,0.22)" }}>
            <span style={{ fontSize: "10px", fontWeight: 800, letterSpacing: "0.07em", textTransform: "uppercase", padding: "2px 9px", borderRadius: "99px", background: "linear-gradient(135deg, #fb923c, #f97316)", color: "#fff" }}>Queue + Slot Booking</span>
            <span style={{ fontSize: "13px", color: "rgba(30,30,30,0.55)", fontWeight: 500 }}>one platform, both modes</span>
          </div>

          <h1 className="fade-up-1" style={{ fontFamily: "'Outfit',sans-serif", fontSize: "clamp(36px,6vw,70px)", fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.03, color: "#111", marginBottom: "24px" }}>
            End the chaos<br />
            <span style={{ background: "linear-gradient(120deg, #fb923c 0%, #f59e0b 40%, #f97316 100%)", backgroundSize: "200% auto", backgroundClip: "text", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "gradient-shift 4s ease infinite" }}>
              of waiting.
            </span>
          </h1>

          <p className="fade-up-2" style={{ fontSize: "clamp(15px,2vw,18px)", lineHeight: 1.7, fontWeight: 400, color: "rgba(30,30,30,0.55)", maxWidth: "500px", marginBottom: "40px" }}>
            Turnify gives any business a powerful digital queue — or an advance slot booking system. 
            Customers join from their phone. No apps. No paper tokens. Just calm.
          </p>

          <div className="fade-up-3" style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "48px" }}>
            <Link to="/register" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "clamp(11px,1.5vw,14px) clamp(20px,2.5vw,28px)", borderRadius: "12px", background: "linear-gradient(135deg, #fb923c, #f97316)", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "clamp(14px,1.5vw,15px)", boxShadow: "0 4px 20px rgba(251,146,60,0.35)", transition: "transform 0.15s, box-shadow 0.2s", fontFamily: "'Outfit',sans-serif" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(251,146,60,0.45)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(251,146,60,0.35)"; }}>
              Start for Free
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 7.5h9M8 3.5l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
            <Link to="/login" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "clamp(11px,1.5vw,14px) clamp(20px,2.5vw,28px)", borderRadius: "12px", background: "#fff", border: "1px solid rgba(0,0,0,0.1)", color: "rgba(30,30,30,0.7)", textDecoration: "none", fontWeight: 600, fontSize: "clamp(14px,1.5vw,15px)", transition: "background 0.2s, transform 0.15s, box-shadow 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", fontFamily: "'Outfit',sans-serif" }}
              onMouseEnter={e => { e.currentTarget.style.background = "#f8f8f8"; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)"; }}>
              Sign In
            </Link>
          </div>

          <div className="fade-up-4" style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <div style={{ display: "flex" }}>
              {["#fb923c","#6366f1","#22d3ee","#a78bfa","#34d399"].map((c, i) => (
                <div key={i} style={{ width: 30, height: 30, borderRadius: "50%", background: c + "20", border: `2px solid ${c}50`, marginLeft: i === 0 ? 0 : "-9px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, color: c, zIndex: 5 - i, position: "relative" }}>
                  {["R","P","A","S","K"][i]}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div style={{ display: "flex", gap: "2px" }}>
                {[1,2,3,4,5].map(i => <svg key={i} width="13" height="13" viewBox="0 0 13 13" fill="#f59e0b"><path d="M6.5 1l1.4 3.8H12L8.8 7l1.4 3.8L6.5 8.6 3.3 10.8l1.4-3.8L1.5 4.8H5.1z"/></svg>)}
              </div>
              <span style={{ fontSize: "12px", color: "rgba(30,30,30,0.4)", fontWeight: 500 }}>
                Loved by <strong style={{ color: "rgba(30,30,30,0.65)" }}>500+</strong> businesses
              </span>
            </div>
          </div>
        </div>

        {/* Hero visual with toggle */}
        <div className="hero-visual" style={{ flex: "0 1 360px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", background: "rgba(0,0,0,0.06)", borderRadius: "12px", padding: "4px", gap: "4px" }}>
            {([["queue","📋 Queue Mode"],["slot","📅 Slot Booking"]] as const).map(([key, label]) => (
              <button key={key} onClick={() => setActiveCard(key)} style={{ padding: "8px 16px", borderRadius: "9px", border: "none", background: activeCard === key ? "#fff" : "transparent", color: activeCard === key ? "#111" : "rgba(30,30,30,0.45)", fontWeight: 700, fontSize: "13px", cursor: "pointer", boxShadow: activeCard === key ? "0 2px 8px rgba(0,0,0,0.1)" : "none", transition: "all 0.2s", fontFamily: "'Outfit',sans-serif" }}>
                {label}
              </button>
            ))}
          </div>
          <div style={{ animation: "float 5s ease-in-out infinite" }}>
            {activeCard === "queue" ? <QueueCard /> : <SlotCard />}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── TICKER ─────────────────────────────────────────────────────
function Ticker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div style={{ borderTop: "1px solid rgba(0,0,0,0.07)", borderBottom: "1px solid rgba(0,0,0,0.07)", padding: "15px 0", overflow: "hidden", background: "rgba(0,0,0,0.02)", position: "relative" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "80px", zIndex: 1, background: "linear-gradient(90deg, #f5f5f7, transparent)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "80px", zIndex: 1, background: "linear-gradient(-90deg, #f5f5f7, transparent)", pointerEvents: "none" }} />
      <div style={{ display: "flex", gap: "40px", whiteSpace: "nowrap", animation: "ticker 28s linear infinite", willChange: "transform" }}>
        {doubled.map((item, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: "10px", fontSize: "12px", fontWeight: 600, color: "rgba(30,30,30,0.3)", letterSpacing: "0.07em", textTransform: "uppercase" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#fb923c", opacity: 0.6, display: "inline-block", flexShrink: 0 }} />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── DUAL ENGINE SECTION ────────────────────────────────────────
function DualEngine() {
  return (
    <section style={{ padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)", background: "#f5f5f7" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "clamp(40px,5vw,64px)" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#ea6c00", display: "block", marginBottom: "14px" }}>Two Modes, One Platform</span>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: "clamp(26px,4vw,46px)", fontWeight: 800, letterSpacing: "-0.035em", color: "#111", lineHeight: 1.08, marginBottom: "16px" }}>Queue or Slot Booking?<br />Turnify handles both.</h2>
          <p style={{ fontSize: "clamp(15px,2vw,17px)", color: "rgba(30,30,30,0.5)", lineHeight: 1.65, maxWidth: "520px", margin: "0 auto" }}>Choose the mode that fits your business when you sign up. You can always switch.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
          {/* Queue Engine card */}
          <div style={{ padding: "32px", borderRadius: "20px", background: "#fff", border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 4px 24px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 16px", borderRadius: "99px", background: "linear-gradient(135deg, rgba(251,146,60,0.1), rgba(249,115,22,0.06))", border: "1px solid rgba(251,146,60,0.2)", marginBottom: 22 }}>
              <span style={{ fontSize: 18 }}>📋</span>
              <span style={{ fontWeight: 800, fontSize: 14, color: "#ea6c00" }}>Queue Mode</span>
            </div>
            <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 22, color: "#111", letterSpacing: "-0.02em", marginBottom: 10 }}>For walk-in businesses</h3>
            <p style={{ fontSize: 14, color: "rgba(30,30,30,0.5)", lineHeight: 1.7, marginBottom: 22 }}>Customers join a live digital queue from anywhere. Staff serve one-by-one with real-time position tracking. Perfect for salons, clinics, and service counters.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {QUEUE_FEATURES.map((f) => (
                <div key={f.title} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 18, lineHeight: 1, marginTop: 1 }}>{f.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "#111", marginBottom: 2 }}>{f.title}</div>
                    <div style={{ fontSize: 13, color: "rgba(30,30,30,0.5)", lineHeight: 1.5 }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Slot Engine card */}
          <div style={{ padding: "32px", borderRadius: "20px", background: "#fff", border: "2px solid rgba(15,118,110,0.2)", boxShadow: "0 4px 24px rgba(15,118,110,0.08)" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 16px", borderRadius: "99px", background: "linear-gradient(135deg, rgba(15,118,110,0.1), rgba(19,78,72,0.06))", border: "1px solid rgba(15,118,110,0.2)", marginBottom: 22 }}>
              <span style={{ fontSize: 18 }}>📅</span>
              <span style={{ fontWeight: 800, fontSize: 14, color: "#0f766e" }}>Slot Booking Mode</span>
            </div>
            <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: 22, color: "#111", letterSpacing: "-0.02em", marginBottom: 10 }}>For appointment-based businesses</h3>
            <p style={{ fontSize: 14, color: "rgba(30,30,30,0.5)", lineHeight: 1.7, marginBottom: 22 }}>Customers book specific time slots in advance. Configure rooms, courts, or equipment with pricing, availability windows, and cutoff times.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {SLOT_FEATURES.map((f) => (
                <div key={f.title} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 18, lineHeight: 1, marginTop: 1 }}>{f.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "#111", marginBottom: 2 }}>{f.title}</div>
                    <div style={{ fontSize: 13, color: "rgba(30,30,30,0.5)", lineHeight: 1.5 }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── HOW IT WORKS ────────────────────────────────────────────────
function HowItWorks() {
  const [mode, setMode] = useState<"queue"|"slot">("queue");
  const steps = mode === "queue" ? STEPS_QUEUE : STEPS_SLOT;
  return (
    <section id="how-it-works" style={{ padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)", background: "#ffffff", borderTop: "1px solid rgba(0,0,0,0.06)", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "clamp(40px,5vw,56px)" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#ea6c00", display: "block", marginBottom: "14px" }}>How it works</span>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: "clamp(26px,4vw,46px)", fontWeight: 800, letterSpacing: "-0.035em", color: "#111", lineHeight: 1.08, marginBottom: "20px" }}>Up and running in minutes.</h2>
          <div style={{ display: "inline-flex", gap: 4, background: "rgba(0,0,0,0.06)", borderRadius: 12, padding: 4 }}>
            {(["queue", "slot"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} style={{ padding: "8px 20px", borderRadius: 9, border: "none", background: mode === m ? "#fff" : "transparent", color: mode === m ? "#111" : "rgba(30,30,30,0.45)", fontWeight: 700, fontSize: 14, cursor: "pointer", boxShadow: mode === m ? "0 2px 8px rgba(0,0,0,0.1)" : "none", transition: "all 0.2s", fontFamily: "'Outfit',sans-serif" }}>
                {m === "queue" ? "📋 Queue Mode" : "📅 Slot Booking"}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "clamp(16px,3vw,24px)", position: "relative" }}>
          {steps.map((s, i) => (
            <div key={i} style={{ padding: "clamp(22px,3vw,32px)", borderRadius: "18px", background: "#f9f9fb", border: "1px solid rgba(0,0,0,0.07)", cursor: "default", transition: "border-color 0.25s, transform 0.2s, box-shadow 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = s.color + "40"; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.08)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(0,0,0,0.07)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "11px", fontWeight: 500, color: s.color, letterSpacing: "0.06em", marginBottom: "16px" }}>{s.n}</div>
              <div style={{ width: 2, height: "28px", background: `linear-gradient(180deg,${s.color},transparent)`, borderRadius: "1px", marginBottom: "18px" }} />
              <h3 style={{ fontFamily: "'Outfit',sans-serif", fontSize: "clamp(16px,2vw,19px)", fontWeight: 700, color: "#111", letterSpacing: "-0.025em", marginBottom: "12px" }}>{s.title}</h3>
              <p style={{ fontSize: "clamp(13px,1.5vw,14.5px)", color: "rgba(30,30,30,0.5)", lineHeight: 1.7, marginBottom: "20px" }}>{s.desc}</p>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", borderRadius: "99px", background: s.color + "10", border: `1px solid ${s.color}22` }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: s.color }} />
                <span style={{ fontSize: "12px", fontWeight: 600, color: s.color }}>{s.detail}</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: "clamp(40px,5vw,56px)" }}>
          <Link to="/register" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "13px 28px", borderRadius: "12px", background: "linear-gradient(135deg, #fb923c, #f97316)", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "15px", boxShadow: "0 4px 20px rgba(251,146,60,0.3)", transition: "transform 0.15s, box-shadow 0.2s", fontFamily: "'Outfit',sans-serif" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(251,146,60,0.45)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(251,146,60,0.3)"; }}>
            Try it for your business
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 7.5h9M8 3.5l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── FEATURES ─────────────────────────────────────────────────────
function Features() {
  const ALL_FEATURES = [
    { accent: "#fb923c", title: "Live Queue View",      desc: "See every customer in real time — who's waiting, who's being served, and their estimated wait.", tag: "Queue" },
    { accent: "#6366f1", title: "QR Code Joining",      desc: "Customers scan your QR code and join the queue instantly from their phone browser — no app needed.", tag: "Queue" },
    { accent: "#22d3ee", title: "Multi-Staff Serving",  desc: "Assign customers to any staff member. Run parallel queues without losing track of anyone.", tag: "Queue" },
    { accent: "#0f766e", title: "Advance Slot Booking", desc: "Customers book specific time slots days ahead. You control the booking window and cutoff time.", tag: "Slots" },
    { accent: "#7c3aed", title: "Flexible Pricing",     desc: "Flat, Peak/Off-Peak, or Weekday/Weekend pricing models with automatic calculation.", tag: "Slots" },
    { accent: "#0891b2", title: "Token Check-In",       desc: "Each confirmed booking gets a unique token and QR code for instant staff check-in.", tag: "Slots" },
    { accent: "#34d399", title: "Service-Based ETAs",   desc: "Define durations per service. Turnify auto-calculates and shows accurate wait times to everyone.", tag: "Both" },
    { accent: "#f59e0b", title: "Business Analytics",   desc: "Track daily volume, peak hours, average wait times, revenue, and staff performance.", tag: "Both" },
    { accent: "#a78bfa", title: "No App Downloads",     desc: "Everything works in any mobile browser. Your customers don't install anything — just scan and go.", tag: "Both" },
  ];

  return (
    <section id="features" style={{ padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)", background: "#f5f5f7" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "clamp(40px,5vw,64px)" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#ea6c00", display: "block", marginBottom: "14px" }}>Features</span>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: "clamp(26px,4vw,46px)", fontWeight: 800, letterSpacing: "-0.035em", color: "#111", lineHeight: 1.08, marginBottom: "16px" }}>Everything your business needs.</h2>
          <p style={{ fontSize: "clamp(15px,2vw,17px)", color: "rgba(30,30,30,0.5)", lineHeight: 1.65, maxWidth: "440px", margin: "0 auto" }}>Built for busy operations that need reliability, simplicity, and speed.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "14px" }}>
          {ALL_FEATURES.map((f, i) => (
            <div key={i} style={{ padding: "clamp(20px,3vw,28px)", borderRadius: "16px", background: "#ffffff", border: "1px solid rgba(0,0,0,0.07)", cursor: "default", transition: "border-color 0.25s, transform 0.2s, box-shadow 0.25s", position: "relative" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = f.accent + "45"; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.08)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(0,0,0,0.07)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ position: "absolute", top: 16, right: 16, fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: f.accent + "15", color: f.accent, letterSpacing: "0.05em" }}>{f.tag}</div>
              <div style={{ width: 42, height: 42, borderRadius: "10px", marginBottom: "18px", background: f.accent + "12", border: `1px solid ${f.accent}28`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                {["⏱","📱","👥","📅","💰","✅","📊","📈","📲","🌐"][i] || "⭐"}
              </div>
              <h3 style={{ fontFamily: "'Outfit',sans-serif", fontSize: "15.5px", fontWeight: 700, color: "#111", letterSpacing: "-0.02em", marginBottom: "9px" }}>{f.title}</h3>
              <p style={{ fontSize: "13.5px", color: "rgba(30,30,30,0.5)", lineHeight: 1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── USE CASES ────────────────────────────────────────────────────
function UseCases() {
  return (
    <section id="use-cases" style={{ padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)", background: "#ffffff", borderTop: "1px solid rgba(0,0,0,0.06)", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "clamp(36px,5vw,56px)" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#ea6c00", display: "block", marginBottom: "14px" }}>Use Cases</span>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: "clamp(26px,4vw,46px)", fontWeight: 800, letterSpacing: "-0.035em", color: "#111", lineHeight: 1.08, marginBottom: "16px" }}>Built for every business.</h2>
          <p style={{ fontSize: "clamp(15px,2vw,17px)", color: "rgba(30,30,30,0.5)", lineHeight: 1.65, maxWidth: "420px", margin: "0 auto" }}>If your business has a waiting area or bookable resources, Turnify fits right in.</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
          {CASES.map((c, i) => (
            <div key={i} style={{ display: "inline-flex", alignItems: "center", gap: "9px", padding: "11px 18px", borderRadius: "12px", background: "rgba(0,0,0,0.03)", border: "1px solid rgba(0,0,0,0.08)", fontSize: "clamp(13px,1.5vw,14px)", fontWeight: 600, color: "rgba(30,30,30,0.6)", cursor: "default", transition: "background 0.2s, border-color 0.2s, color 0.2s, transform 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.background = c.color + "10"; e.currentTarget.style.borderColor = c.color + "35"; e.currentTarget.style.color = "#111"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,0.03)"; e.currentTarget.style.borderColor = "rgba(0,0,0,0.08)"; e.currentTarget.style.color = "rgba(30,30,30,0.6)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              <span style={{ fontSize: "17px", lineHeight: 1 }}>{c.icon}</span>{c.name}
            </div>
          ))}
        </div>
        <p style={{ textAlign: "center", marginTop: "clamp(28px,4vw,40px)", fontSize: "14px", color: "rgba(30,30,30,0.3)", fontWeight: 500 }}>… and many more. If you have queues or bookable slots, Turnify handles it.</p>
      </div>
    </section>
  );
}

// ─── CTA BANNER ──────────────────────────────────────────────────
function CTABanner() {
  return (
    <section style={{ padding: "clamp(40px,6vw,60px) clamp(20px,4vw,40px)", background: "#f5f5f7" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ padding: "clamp(40px,6vw,72px) clamp(24px,4vw,56px)", borderRadius: "24px", background: "linear-gradient(135deg, #fff8f3 0%, #fdf5ff 50%, #f0f4ff 100%)", border: "1px solid rgba(251,146,60,0.18)", textAlign: "center", position: "relative", overflow: "hidden", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "700px", height: "350px", background: "radial-gradient(ellipse, rgba(251,146,60,0.05) 0%, transparent 65%)", pointerEvents: "none" }} />
          <div style={{ position: "relative" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#ea6c00", display: "block", marginBottom: "20px" }}>Ready to start?</span>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: "clamp(26px,5vw,52px)", fontWeight: 900, letterSpacing: "-0.04em", color: "#111", lineHeight: 1.05, marginBottom: "18px" }}>Your business, under control.</h2>
            <p style={{ fontSize: "clamp(15px,2vw,17px)", color: "rgba(30,30,30,0.5)", lineHeight: 1.65, maxWidth: "480px", margin: "0 auto 40px" }}>Join thousands of businesses using Turnify to manage queues and slot bookings without the stress.</p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/register" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "clamp(12px,2vw,15px) clamp(22px,3vw,32px)", borderRadius: "12px", background: "linear-gradient(135deg, #fb923c, #f97316)", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "clamp(14px,1.8vw,16px)", boxShadow: "0 4px 20px rgba(251,146,60,0.35)", transition: "transform 0.15s, box-shadow 0.2s", fontFamily: "'Outfit',sans-serif" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(251,146,60,0.45)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(251,146,60,0.35)"; }}>
                Create Free Account
              </Link>
              <Link to="/login" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "clamp(12px,2vw,15px) clamp(22px,3vw,28px)", borderRadius: "12px", background: "#fff", border: "1px solid rgba(0,0,0,0.1)", color: "rgba(30,30,30,0.65)", textDecoration: "none", fontWeight: 600, fontSize: "clamp(14px,1.8vw,15px)", transition: "border-color 0.2s, color 0.2s, box-shadow 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", fontFamily: "'Outfit',sans-serif" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(0,0,0,0.2)"; e.currentTarget.style.color = "#111"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(0,0,0,0.1)"; e.currentTarget.style.color = "rgba(30,30,30,0.65)"; e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)"; }}>
                Sign In
              </Link>
            </div>
            <p style={{ marginTop: "28px", fontSize: "13px", color: "rgba(30,30,30,0.3)", fontWeight: 500 }}>Free to start · No credit card required · Setup in 2 minutes</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────
function Footer() {
  const year = new Date().getFullYear();
  const links = {
    Product: [
      { label: "Features",     href: "#features",     isAnchor: true },
      { label: "How it Works", href: "#how-it-works", isAnchor: true },
      { label: "Use Cases",    href: "#use-cases",    isAnchor: true },
    ],
    Account: [
      { label: "Login",    href: "/login",    isAnchor: false },
      { label: "Register", href: "/register", isAnchor: false },
    ],
  };
  const linkStyle: React.CSSProperties = { fontSize: "13.5px", fontWeight: 500, color: "rgba(30,30,30,0.45)", textDecoration: "none", transition: "color 0.2s" };
  return (
    <footer style={{ borderTop: "1px solid rgba(0,0,0,0.08)", padding: "clamp(40px,6vw,64px) clamp(20px,4vw,40px) 32px", background: "#ffffff" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "clamp(32px,4vw,48px)", marginBottom: "clamp(36px,5vw,56px)" }}>
          <div>
            <Link to="/landing" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "9px", marginBottom: "16px" }}>
              <div style={{ width: 30, height: 30, borderRadius: "8px", background: "linear-gradient(135deg, #fb923c, #f97316)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 12px rgba(251,146,60,0.25)" }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="2" y="3"  width="10"  height="1.8" rx="0.9" fill="white"/>
                  <rect x="2" y="6"  width="7.5" height="1.8" rx="0.9" fill="rgba(255,255,255,0.6)"/>
                  <rect x="2" y="9"  width="5"   height="1.8" rx="0.9" fill="rgba(255,255,255,0.3)"/>
                </svg>
              </div>
              <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 800, fontSize: "17px", letterSpacing: "-0.04em", color: "#111" }}>Turnify</span>
            </Link>
            <p style={{ fontSize: "13.5px", color: "rgba(30,30,30,0.4)", lineHeight: 1.7, maxWidth: "200px" }}>Queue management and slot booking for modern businesses.</p>
          </div>
          {Object.entries(links).map(([heading, items]) => (
            <div key={heading}>
              <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(30,30,30,0.3)", marginBottom: "16px", fontFamily: "'Outfit',sans-serif" }}>{heading}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {items.map(({ label, href, isAnchor }) =>
                  isAnchor
                    ? <a key={label} href={href} style={linkStyle} onMouseEnter={e => e.currentTarget.style.color = "#111"} onMouseLeave={e => e.currentTarget.style.color = "rgba(30,30,30,0.45)"}>{label}</a>
                    : <Link key={label} to={href} style={linkStyle} onMouseEnter={e => e.currentTarget.style.color = "#111"} onMouseLeave={e => e.currentTarget.style.color = "rgba(30,30,30,0.45)"}>{label}</Link>
                )}
              </div>
            </div>
          ))}
        </div>
        <div style={{ height: "1px", background: "rgba(0,0,0,0.07)", marginBottom: "24px" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <p style={{ fontSize: "12.5px", color: "rgba(30,30,30,0.3)", fontWeight: 500 }}>© {year} Turnify. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── PAGE ROOT ────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { font-family: 'Outfit', sans-serif; background: #f5f5f7; color: #111; overflow-x: hidden; -webkit-font-smoothing: antialiased; }
        ::selection { background: rgba(251,146,60,0.18); color: #111; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #f5f5f7; }
        ::-webkit-scrollbar-thumb { background: #d1d1d6; border-radius: 99px; }

        @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes gradient-shift { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        @keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes pulse-dot { 0%,100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.45); } 50% { box-shadow: 0 0 0 7px rgba(34,197,94,0); } }

        .fade-up   { animation: fadeUp 0.65s ease both; }
        .fade-up-1 { animation: fadeUp 0.65s ease 0.1s both; }
        .fade-up-2 { animation: fadeUp 0.65s ease 0.2s both; }
        .fade-up-3 { animation: fadeUp 0.65s ease 0.3s both; }
        .fade-up-4 { animation: fadeUp 0.65s ease 0.4s both; }

        @media (max-width: 768px) {
          .nav-desktop-links { display: none !important; }
          .nav-desktop-cta   { display: none !important; }
          .nav-hamburger     { display: flex !important; }
        }
        @media (max-width: 640px) {
          .hero-visual { width: 100% !important; flex: 1 1 100% !important; }
        }
      `}</style>

      <div style={{ background: "#f5f5f7", minHeight: "100vh" }}>
        <Navbar />
        <Hero />
        <Ticker />
        <DualEngine />
        <Features />
        <HowItWorks />
        <UseCases />
        <CTABanner />
        <Footer />
      </div>
    </>
  );
}
