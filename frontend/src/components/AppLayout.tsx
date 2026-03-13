import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { getOrCreateTodayQueue } from "../api/queue.api";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export default function AppLayout({ children, title }: AppLayoutProps) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [queueId, setQueueId] = useState<string | null>(null);

  // Extract businessId from path for nav links
  const match = location.pathname.match(/\/business\/([^/]+)/);
  const businessId = match?.[1];

  // Fetch today's queueId for nav link
  useEffect(() => {
    if (!businessId) return;
    getOrCreateTodayQueue(businessId)
      .then((queue) => setQueueId(queue.queueId))
      .catch((err) => console.error("Failed to fetch queue", err));
  }, [businessId]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinks = businessId
    ? [
        { label: "Dashboard", href: `/business/${businessId}/dashboard`, icon: GridIcon },
        ...(queueId ? [{ label: "Queue", href: `/business/${businessId}/queue/${queueId}`, icon: QueueIcon }] : []),
        { label: "Services",  href: `/business/${businessId}/services`,  icon: TagIcon },
        { label: "Resources", href: `/business/${businessId}/resources`, icon: UsersIcon },
      ]
    : [];

  const isActive = (href: string) => location.pathname.startsWith(href);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f5f5f7", fontFamily: "'Outfit', sans-serif" }}>

      {/* ── Top Header ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 24px", height: "60px",
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(0,0,0,0.08)",
        gap: "16px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      }}>

        {/* Logo */}
        <Link to="/landing" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "9px", flexShrink: 0 }}>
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

        {/* Desktop Nav Links */}
        {navLinks.length > 0 && (
          <nav style={{ display: "flex", alignItems: "center", gap: "4px", flex: 1, justifyContent: "center" }}
            className="hide-on-mobile">
            {navLinks.map(({ label, href, icon: Icon }) => (
              <Link key={label} to={href} style={{
                display: "flex", alignItems: "center", gap: "7px",
                padding: "7px 14px", borderRadius: "9px",
                fontSize: "13.5px", fontWeight: 600,
                textDecoration: "none",
                transition: "background 0.18s, color 0.18s",
                background: isActive(href) ? "rgba(251,146,60,0.1)" : "transparent",
                color: isActive(href) ? "#ea6c00" : "rgba(30,30,30,0.5)",
                border: isActive(href) ? "1px solid rgba(251,146,60,0.28)" : "1px solid transparent",
              }}
                onMouseEnter={e => {
                  if (!isActive(href)) {
                    e.currentTarget.style.background = "rgba(0,0,0,0.05)";
                    e.currentTarget.style.color = "#1a1a1a";
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive(href)) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "rgba(30,30,30,0.5)";
                  }
                }}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </nav>
        )}

        {/* Right: user + logout */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
          {user?.name && (
            <div style={{
              display: "flex", alignItems: "center", gap: "9px",
              padding: "5px 12px 5px 6px",
              borderRadius: "99px",
              background: "rgba(0,0,0,0.04)",
              border: "1px solid rgba(0,0,0,0.08)",
            }} className="hide-on-mobile">
              {/* Avatar */}
              <div style={{
                width: 26, height: 26, borderRadius: "50%",
                background: "linear-gradient(135deg, rgba(251,146,60,0.2), rgba(99,102,241,0.2))",
                border: "1.5px solid rgba(251,146,60,0.5)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "11px", fontWeight: 700, color: "#ea6c00",
              }}>
                {user.name[0].toUpperCase()}
              </div>
              <span style={{ fontSize: "13px", fontWeight: 500, color: "rgba(30,30,30,0.65)" }}>
                {user.name}
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "8px 16px", borderRadius: "9px",
              background: "rgba(0,0,0,0.04)",
              border: "1px solid rgba(0,0,0,0.08)",
              color: "rgba(30,30,30,0.5)",
              fontSize: "13px", fontWeight: 600,
              cursor: "pointer", transition: "all 0.18s",
              fontFamily: "'Outfit', sans-serif",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "rgba(239,68,68,0.08)";
              e.currentTarget.style.borderColor = "rgba(239,68,68,0.25)";
              e.currentTarget.style.color = "#dc2626";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "rgba(0,0,0,0.04)";
              e.currentTarget.style.borderColor = "rgba(0,0,0,0.08)";
              e.currentTarget.style.color = "rgba(30,30,30,0.5)";
            }}
          >
            <LogoutIcon size={14} />
            <span className="hide-on-mobile">Logout</span>
          </button>

          {/* Mobile hamburger */}
          {navLinks.length > 0 && (
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="show-on-mobile"
              style={{
                display: "none",
                padding: "7px", borderRadius: "9px",
                background: "rgba(0,0,0,0.04)",
                border: "1px solid rgba(0,0,0,0.08)",
                color: "rgba(30,30,30,0.6)",
                cursor: "pointer",
              }}>
              {menuOpen ? <CloseIcon size={18} /> : <HamburgerIcon size={18} />}
            </button>
          )}
        </div>
      </header>

      {/* ── Mobile Nav Drawer ── */}
      {menuOpen && navLinks.length > 0 && (
        <div style={{
          position: "fixed", top: "60px", left: 0, right: 0, zIndex: 40,
          background: "#ffffff",
          borderBottom: "1px solid rgba(0,0,0,0.08)",
          padding: "12px 16px 16px",
          display: "flex", flexDirection: "column", gap: "4px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
        }}>
          {navLinks.map(({ label, href, icon: Icon }) => (
            <Link key={label} to={href}
              onClick={() => setMenuOpen(false)}
              style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "11px 14px", borderRadius: "10px",
                fontSize: "14px", fontWeight: 600,
                textDecoration: "none",
                background: isActive(href) ? "rgba(251,146,60,0.08)" : "transparent",
                color: isActive(href) ? "#ea6c00" : "rgba(30,30,30,0.6)",
                border: isActive(href) ? "1px solid rgba(251,146,60,0.22)" : "1px solid transparent",
              }}>
              <Icon size={16} />
              {label}
            </Link>
          ))}
          {user?.name && (
            <div style={{ padding: "10px 14px", marginTop: "4px", fontSize: "13px", color: "rgba(30,30,30,0.4)" }}>
              Signed in as <strong style={{ color: "rgba(30,30,30,0.7)" }}>{user.name}</strong>
            </div>
          )}
        </div>
      )}

      {/* ── Page Title Bar ── */}
      {title && (
        <div style={{
          padding: "16px 24px",
          borderBottom: "1px solid rgba(0,0,0,0.07)",
          background: "#ffffff",
        }}>
          <h1 style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "18px", fontWeight: 700,
            letterSpacing: "-0.03em", color: "#111",
          }}>{title}</h1>
        </div>
      )}

      {/* ── Main Content ── */}
      <main style={{ flex: 1, padding: "28px 24px", maxWidth: "1200px", width: "100%", margin: "0 auto", alignSelf: "stretch" }}>
        {children}
      </main>

      {/* ── Responsive CSS ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');

        .hide-on-mobile { display: flex !important; }
        .show-on-mobile { display: none !important; }

        @media (max-width: 640px) {
          .hide-on-mobile { display: none !important; }
          .show-on-mobile { display: flex !important; }
        }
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

function GridIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="8.5" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="2" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  );
}

function QueueIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <rect x="2" y="4" width="12" height="1.8" rx="0.9" fill="currentColor"/>
      <rect x="2" y="7.1" width="9" height="1.8" rx="0.9" fill="currentColor" opacity="0.6"/>
      <rect x="2" y="10.2" width="6" height="1.8" rx="0.9" fill="currentColor" opacity="0.35"/>
    </svg>
  );
}

function TagIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M2 2h5.5l6.5 6.5-5.5 5.5L2 7.5V2z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
      <circle cx="5" cy="5" r="1" fill="currentColor"/>
    </svg>
  );
}

function UsersIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <circle cx="6" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M1 13.5c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="12" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.3" opacity="0.6"/>
      <path d="M14.5 13.5c0-2-1.3-3.7-3-4.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.6"/>
    </svg>
  );
}

function LogoutIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M10.5 11L14 8l-3.5-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function HamburgerIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

function CloseIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}


// import { useState } from "react";
// import { useAuth } from "../context/AuthContext";
// import { useNavigate, useLocation, Link } from "react-router-dom";

// interface AppLayoutProps {
//   children: React.ReactNode;
//   title?: string;
// }

// export default function AppLayout({ children, title }: AppLayoutProps) {
//   const { logout, user } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [menuOpen, setMenuOpen] = useState(false);

//   const handleLogout = () => {
//     logout();
//     navigate("/login");
//   };

//   // Extract businessId from path for nav links
//   const match = location.pathname.match(/\/business\/([^/]+)/);
//   const businessId = match?.[1];

//   const navLinks = businessId
//     ? [
//         { label: "Dashboard", href: `/business/${businessId}/dashboard`, icon: GridIcon },
//         { label: "Queue",     href: `/business/${businessId}/queue`,     icon: QueueIcon },
//         { label: "Services",  href: `/business/${businessId}/services`,  icon: TagIcon },
//         { label: "Resources", href: `/business/${businessId}/resources`, icon: UsersIcon },
//       ]
//     : [];

//   const isActive = (href: string) => location.pathname.startsWith(href);

//   return (
//     <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#0f0f12", fontFamily: "'Outfit', sans-serif" }}>

//       {/* ── Top Header ── */}
//       <header style={{
//         position: "sticky", top: 0, zIndex: 50,
//         display: "flex", alignItems: "center", justifyContent: "space-between",
//         padding: "0 24px", height: "60px",
//         background: "rgba(15,15,18,0.95)",
//         backdropFilter: "blur(16px)",
//         borderBottom: "1px solid rgba(255,255,255,0.07)",
//         gap: "16px",
//       }}>

//         {/* Logo */}
//         <Link to="/landing" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "9px", flexShrink: 0 }}>
//           <div style={{
//             width: 30, height: 30, borderRadius: "8px",
//             background: "linear-gradient(135deg, #fb923c, #f97316)",
//             display: "flex", alignItems: "center", justifyContent: "center",
//             boxShadow: "0 0 16px rgba(251,146,60,0.35)",
//           }}>
//             <QueueLogoIcon />
//           </div>
//           <span style={{ fontWeight: 800, fontSize: "17px", letterSpacing: "-0.04em", color: "#fff" }}>Turnify</span>
//         </Link>

//         {/* Desktop Nav Links */}
//         {navLinks.length > 0 && (
//           <nav style={{ display: "flex", alignItems: "center", gap: "4px", flex: 1, justifyContent: "center" }}
//             className="hide-on-mobile">
//             {navLinks.map(({ label, href, icon: Icon }) => (
//               <Link key={label} to={href} style={{
//                 display: "flex", alignItems: "center", gap: "7px",
//                 padding: "7px 14px", borderRadius: "9px",
//                 fontSize: "13.5px", fontWeight: 600,
//                 textDecoration: "none",
//                 transition: "background 0.18s, color 0.18s",
//                 background: isActive(href) ? "rgba(251,146,60,0.12)" : "transparent",
//                 color: isActive(href) ? "#fb923c" : "rgba(232,230,225,0.5)",
//                 border: isActive(href) ? "1px solid rgba(251,146,60,0.22)" : "1px solid transparent",
//               }}
//                 onMouseEnter={e => {
//                   if (!isActive(href)) {
//                     e.currentTarget.style.background = "rgba(255,255,255,0.05)";
//                     e.currentTarget.style.color = "#e8e6e1";
//                   }
//                 }}
//                 onMouseLeave={e => {
//                   if (!isActive(href)) {
//                     e.currentTarget.style.background = "transparent";
//                     e.currentTarget.style.color = "rgba(232,230,225,0.5)";
//                   }
//                 }}
//               >
//                 <Icon size={15} />
//                 {label}
//               </Link>
//             ))}
//           </nav>
//         )}

//         {/* Right: user + logout */}
//         <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
//           {user?.name && (
//             <div style={{
//               display: "flex", alignItems: "center", gap: "9px",
//               padding: "5px 12px 5px 6px",
//               borderRadius: "99px",
//               background: "rgba(255,255,255,0.05)",
//               border: "1px solid rgba(255,255,255,0.08)",
//             }} className="hide-on-mobile">
//               {/* Avatar */}
//               <div style={{
//                 width: 26, height: 26, borderRadius: "50%",
//                 background: "linear-gradient(135deg, #fb923c33, #6366f133)",
//                 border: "1.5px solid rgba(251,146,60,0.4)",
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 fontSize: "11px", fontWeight: 700, color: "#fb923c",
//               }}>
//                 {user.name[0].toUpperCase()}
//               </div>
//               <span style={{ fontSize: "13px", fontWeight: 500, color: "rgba(232,230,225,0.65)" }}>
//                 {user.name}
//               </span>
//             </div>
//           )}

//           <button
//             onClick={handleLogout}
//             style={{
//               display: "flex", alignItems: "center", gap: "6px",
//               padding: "8px 16px", borderRadius: "9px",
//               background: "rgba(255,255,255,0.05)",
//               border: "1px solid rgba(255,255,255,0.09)",
//               color: "rgba(232,230,225,0.55)",
//               fontSize: "13px", fontWeight: 600,
//               cursor: "pointer", transition: "all 0.18s",
//               fontFamily: "'Outfit', sans-serif",
//             }}
//             onMouseEnter={e => {
//               e.currentTarget.style.background = "rgba(239,68,68,0.12)";
//               e.currentTarget.style.borderColor = "rgba(239,68,68,0.3)";
//               e.currentTarget.style.color = "#f87171";
//             }}
//             onMouseLeave={e => {
//               e.currentTarget.style.background = "rgba(255,255,255,0.05)";
//               e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
//               e.currentTarget.style.color = "rgba(232,230,225,0.55)";
//             }}
//           >
//             <LogoutIcon size={14} />
//             <span className="hide-on-mobile">Logout</span>
//           </button>

//           {/* Mobile hamburger */}
//           {navLinks.length > 0 && (
//             <button
//               onClick={() => setMenuOpen(o => !o)}
//               className="show-on-mobile"
//               style={{
//                 display: "none",
//                 padding: "7px", borderRadius: "9px",
//                 background: "rgba(255,255,255,0.05)",
//                 border: "1px solid rgba(255,255,255,0.09)",
//                 color: "rgba(232,230,225,0.7)",
//                 cursor: "pointer",
//               }}>
//               {menuOpen ? <CloseIcon size={18} /> : <HamburgerIcon size={18} />}
//             </button>
//           )}
//         </div>
//       </header>

//       {/* ── Mobile Nav Drawer ── */}
//       {menuOpen && navLinks.length > 0 && (
//         <div style={{
//           position: "fixed", top: "60px", left: 0, right: 0, zIndex: 40,
//           background: "#111114",
//           borderBottom: "1px solid rgba(255,255,255,0.07)",
//           padding: "12px 16px 16px",
//           display: "flex", flexDirection: "column", gap: "4px",
//         }}>
//           {navLinks.map(({ label, href, icon: Icon }) => (
//             <Link key={label} to={href}
//               onClick={() => setMenuOpen(false)}
//               style={{
//                 display: "flex", alignItems: "center", gap: "10px",
//                 padding: "11px 14px", borderRadius: "10px",
//                 fontSize: "14px", fontWeight: 600,
//                 textDecoration: "none",
//                 background: isActive(href) ? "rgba(251,146,60,0.1)" : "transparent",
//                 color: isActive(href) ? "#fb923c" : "rgba(232,230,225,0.6)",
//                 border: isActive(href) ? "1px solid rgba(251,146,60,0.2)" : "1px solid transparent",
//               }}>
//               <Icon size={16} />
//               {label}
//             </Link>
//           ))}
//           {user?.name && (
//             <div style={{ padding: "10px 14px", marginTop: "4px", fontSize: "13px", color: "rgba(232,230,225,0.4)" }}>
//               Signed in as <strong style={{ color: "rgba(232,230,225,0.7)" }}>{user.name}</strong>
//             </div>
//           )}
//         </div>
//       )}

//       {/* ── Page Title Bar ── */}
//       {title && (
//         <div style={{
//           padding: "16px 24px",
//           borderBottom: "1px solid rgba(255,255,255,0.06)",
//           background: "rgba(255,255,255,0.02)",
//         }}>
//           <h1 style={{
//             fontFamily: "'Outfit', sans-serif",
//             fontSize: "18px", fontWeight: 700,
//             letterSpacing: "-0.03em", color: "#fff",
//           }}>{title}</h1>
//         </div>
//       )}

//       {/* ── Main Content ── */}
//       <main style={{ flex: 1, padding: "28px 24px", maxWidth: "1200px", width: "100%", margin: "0 auto", alignSelf: "stretch" }}>
//         {children}
//       </main>

//       {/* ── Responsive CSS ── */}
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');

//         .hide-on-mobile { display: flex !important; }
//         .show-on-mobile { display: none !important; }

//         @media (max-width: 640px) {
//           .hide-on-mobile { display: none !important; }
//           .show-on-mobile { display: flex !important; }
//         }
//       `}</style>
//     </div>
//   );
// }

// /* ── Inline SVG Icons ── */
// function QueueLogoIcon() {
//   return (
//     <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
//       <rect x="2" y="3.5" width="11" height="2" rx="1" fill="white"/>
//       <rect x="2" y="6.5" width="8" height="2" rx="1" fill="rgba(255,255,255,0.65)"/>
//       <rect x="2" y="9.5" width="5" height="2" rx="1" fill="rgba(255,255,255,0.35)"/>
//     </svg>
//   );
// }

// function GridIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <rect x="2" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
//       <rect x="8.5" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
//       <rect x="2" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
//       <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
//     </svg>
//   );
// }

// function QueueIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <rect x="2" y="4" width="12" height="1.8" rx="0.9" fill="currentColor"/>
//       <rect x="2" y="7.1" width="9" height="1.8" rx="0.9" fill="currentColor" opacity="0.6"/>
//       <rect x="2" y="10.2" width="6" height="1.8" rx="0.9" fill="currentColor" opacity="0.35"/>
//     </svg>
//   );
// }

// function TagIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <path d="M2 2h5.5l6.5 6.5-5.5 5.5L2 7.5V2z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
//       <circle cx="5" cy="5" r="1" fill="currentColor"/>
//     </svg>
//   );
// }

// function UsersIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <circle cx="6" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
//       <path d="M1 13.5c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
//       <circle cx="12" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.3" opacity="0.6"/>
//       <path d="M14.5 13.5c0-2-1.3-3.7-3-4.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.6"/>
//     </svg>
//   );
// }

// function LogoutIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
//       <path d="M10.5 11L14 8l-3.5-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
//       <path d="M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
//     </svg>
//   );
// }

// function HamburgerIcon({ size = 18 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
//       <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
//     </svg>
//   );
// }

// function CloseIcon({ size = 18 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
//       <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
//     </svg>
//   );
// }



// Original Code

// import { useAuth } from "../context/AuthContext";
// import { useNavigate } from "react-router-dom";

// interface AppLayoutProps {
//   children: React.ReactNode;
//   title?: string;   // optional
// }

// export default function AppLayout({ children, title }: AppLayoutProps) {

//   const { logout, user } = useAuth();
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     logout();
//     navigate("/login");
//   };

//   return (
//     <div className="min-h-screen flex flex-col">

//       {/* Header */}
//       <header className="flex justify-between items-center px-6 py-4 border-b bg-white">

//         <div className="font-semibold text-lg">
//           Turnify
//         </div>

//         <div className="flex items-center gap-4">
//           <span className="text-sm text-slate-600">
//             {user?.name}
//           </span>

//           <button
//             onClick={handleLogout}
//             className="text-sm bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800"
//           >
//             Logout
//           </button>
//         </div>

//       </header>

//       {/* Page Title */}
//       {title && (
//         <div className="px-6 py-4 bg-slate-50 border-b">
//           <h1 className="text-xl font-semibold text-slate-900">
//             {title}
//           </h1>
//         </div>
//       )}

//       {/* Page Content */}
//       <main className="flex-1 bg-slate-50 p-6">
//         {children}
//       </main>

//     </div>
//   );
// }



// Complete Claude Generated


// import { useState } from "react";
// import { useAuth } from "../context/AuthContext";
// import { useNavigate, useLocation, Link } from "react-router-dom";

// interface AppLayoutProps {
//   children: React.ReactNode;
//   title?: string;
// }

// export default function AppLayout({ children, title }: AppLayoutProps) {
//   const { logout, user } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [menuOpen, setMenuOpen] = useState(false);

//   const handleLogout = () => {
//     logout();
//     navigate("/login");
//   };

//   // Extract businessId from path for nav links
//   const match = location.pathname.match(/\/business\/([^/]+)/);
//   const businessId = match?.[1];

//   const navLinks = businessId
//     ? [
//         { label: "Dashboard", href: `/business/${businessId}/dashboard`, icon: GridIcon },
//         { label: "Queue",     href: `/business/${businessId}/queue`,     icon: QueueIcon },
//         { label: "Services",  href: `/business/${businessId}/services`,  icon: TagIcon },
//         { label: "Resources", href: `/business/${businessId}/resources`, icon: UsersIcon },
//       ]
//     : [];

//   const isActive = (href: string) => location.pathname.startsWith(href);

//   return (
//     <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#0f0f12", fontFamily: "'Outfit', sans-serif" }}>

//       {/* ── Top Header ── */}
//       <header style={{
//         position: "sticky", top: 0, zIndex: 50,
//         display: "flex", alignItems: "center", justifyContent: "space-between",
//         padding: "0 24px", height: "60px",
//         background: "rgba(15,15,18,0.95)",
//         backdropFilter: "blur(16px)",
//         borderBottom: "1px solid rgba(255,255,255,0.07)",
//         gap: "16px",
//       }}>

//         {/* Logo */}
//         <Link to="/landing" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "9px", flexShrink: 0 }}>
//           <div style={{
//             width: 30, height: 30, borderRadius: "8px",
//             background: "linear-gradient(135deg, #fb923c, #f97316)",
//             display: "flex", alignItems: "center", justifyContent: "center",
//             boxShadow: "0 0 16px rgba(251,146,60,0.35)",
//           }}>
//             <QueueLogoIcon />
//           </div>
//           <span style={{ fontWeight: 800, fontSize: "17px", letterSpacing: "-0.04em", color: "#fff" }}>Turnify</span>
//         </Link>

//         {/* Desktop Nav Links */}
//         {navLinks.length > 0 && (
//           <nav style={{ display: "flex", alignItems: "center", gap: "4px", flex: 1, justifyContent: "center" }}
//             className="hide-on-mobile">
//             {navLinks.map(({ label, href, icon: Icon }) => (
//               <Link key={label} to={href} style={{
//                 display: "flex", alignItems: "center", gap: "7px",
//                 padding: "7px 14px", borderRadius: "9px",
//                 fontSize: "13.5px", fontWeight: 600,
//                 textDecoration: "none",
//                 transition: "background 0.18s, color 0.18s",
//                 background: isActive(href) ? "rgba(251,146,60,0.12)" : "transparent",
//                 color: isActive(href) ? "#fb923c" : "rgba(232,230,225,0.5)",
//                 border: isActive(href) ? "1px solid rgba(251,146,60,0.22)" : "1px solid transparent",
//               }}
//                 onMouseEnter={e => {
//                   if (!isActive(href)) {
//                     e.currentTarget.style.background = "rgba(255,255,255,0.05)";
//                     e.currentTarget.style.color = "#e8e6e1";
//                   }
//                 }}
//                 onMouseLeave={e => {
//                   if (!isActive(href)) {
//                     e.currentTarget.style.background = "transparent";
//                     e.currentTarget.style.color = "rgba(232,230,225,0.5)";
//                   }
//                 }}
//               >
//                 <Icon size={15} />
//                 {label}
//               </Link>
//             ))}
//           </nav>
//         )}

//         {/* Right: user + logout */}
//         <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
//           {user?.name && (
//             <div style={{
//               display: "flex", alignItems: "center", gap: "9px",
//               padding: "5px 12px 5px 6px",
//               borderRadius: "99px",
//               background: "rgba(255,255,255,0.05)",
//               border: "1px solid rgba(255,255,255,0.08)",
//             }} className="hide-on-mobile">
//               {/* Avatar */}
//               <div style={{
//                 width: 26, height: 26, borderRadius: "50%",
//                 background: "linear-gradient(135deg, #fb923c33, #6366f133)",
//                 border: "1.5px solid rgba(251,146,60,0.4)",
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 fontSize: "11px", fontWeight: 700, color: "#fb923c",
//               }}>
//                 {user.name[0].toUpperCase()}
//               </div>
//               <span style={{ fontSize: "13px", fontWeight: 500, color: "rgba(232,230,225,0.65)" }}>
//                 {user.name}
//               </span>
//             </div>
//           )}

//           <button
//             onClick={handleLogout}
//             style={{
//               display: "flex", alignItems: "center", gap: "6px",
//               padding: "8px 16px", borderRadius: "9px",
//               background: "rgba(255,255,255,0.05)",
//               border: "1px solid rgba(255,255,255,0.09)",
//               color: "rgba(232,230,225,0.55)",
//               fontSize: "13px", fontWeight: 600,
//               cursor: "pointer", transition: "all 0.18s",
//               fontFamily: "'Outfit', sans-serif",
//             }}
//             onMouseEnter={e => {
//               e.currentTarget.style.background = "rgba(239,68,68,0.12)";
//               e.currentTarget.style.borderColor = "rgba(239,68,68,0.3)";
//               e.currentTarget.style.color = "#f87171";
//             }}
//             onMouseLeave={e => {
//               e.currentTarget.style.background = "rgba(255,255,255,0.05)";
//               e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
//               e.currentTarget.style.color = "rgba(232,230,225,0.55)";
//             }}
//           >
//             <LogoutIcon size={14} />
//             <span className="hide-on-mobile">Logout</span>
//           </button>

//           {/* Mobile hamburger */}
//           {navLinks.length > 0 && (
//             <button
//               onClick={() => setMenuOpen(o => !o)}
//               className="show-on-mobile"
//               style={{
//                 display: "none",
//                 padding: "7px", borderRadius: "9px",
//                 background: "rgba(255,255,255,0.05)",
//                 border: "1px solid rgba(255,255,255,0.09)",
//                 color: "rgba(232,230,225,0.7)",
//                 cursor: "pointer",
//               }}>
//               {menuOpen ? <CloseIcon size={18} /> : <HamburgerIcon size={18} />}
//             </button>
//           )}
//         </div>
//       </header>

//       {/* ── Mobile Nav Drawer ── */}
//       {menuOpen && navLinks.length > 0 && (
//         <div style={{
//           position: "fixed", top: "60px", left: 0, right: 0, zIndex: 40,
//           background: "#111114",
//           borderBottom: "1px solid rgba(255,255,255,0.07)",
//           padding: "12px 16px 16px",
//           display: "flex", flexDirection: "column", gap: "4px",
//         }}>
//           {navLinks.map(({ label, href, icon: Icon }) => (
//             <Link key={label} to={href}
//               onClick={() => setMenuOpen(false)}
//               style={{
//                 display: "flex", alignItems: "center", gap: "10px",
//                 padding: "11px 14px", borderRadius: "10px",
//                 fontSize: "14px", fontWeight: 600,
//                 textDecoration: "none",
//                 background: isActive(href) ? "rgba(251,146,60,0.1)" : "transparent",
//                 color: isActive(href) ? "#fb923c" : "rgba(232,230,225,0.6)",
//                 border: isActive(href) ? "1px solid rgba(251,146,60,0.2)" : "1px solid transparent",
//               }}>
//               <Icon size={16} />
//               {label}
//             </Link>
//           ))}
//           {user?.name && (
//             <div style={{ padding: "10px 14px", marginTop: "4px", fontSize: "13px", color: "rgba(232,230,225,0.4)" }}>
//               Signed in as <strong style={{ color: "rgba(232,230,225,0.7)" }}>{user.name}</strong>
//             </div>
//           )}
//         </div>
//       )}

//       {/* ── Page Title Bar ── */}
//       {title && (
//         <div style={{
//           padding: "16px 24px",
//           borderBottom: "1px solid rgba(255,255,255,0.06)",
//           background: "rgba(255,255,255,0.02)",
//         }}>
//           <h1 style={{
//             fontFamily: "'Outfit', sans-serif",
//             fontSize: "18px", fontWeight: 700,
//             letterSpacing: "-0.03em", color: "#fff",
//           }}>{title}</h1>
//         </div>
//       )}

//       {/* ── Main Content ── */}
//       <main style={{ flex: 1, padding: "28px 24px", maxWidth: "1200px", width: "100%", margin: "0 auto", alignSelf: "stretch" }}>
//         {children}
//       </main>

//       {/* ── Responsive CSS ── */}
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');

//         .hide-on-mobile { display: flex !important; }
//         .show-on-mobile { display: none !important; }

//         @media (max-width: 640px) {
//           .hide-on-mobile { display: none !important; }
//           .show-on-mobile { display: flex !important; }
//         }
//       `}</style>
//     </div>
//   );
// }

// /* ── Inline SVG Icons ── */
// function QueueLogoIcon() {
//   return (
//     <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
//       <rect x="2" y="3.5" width="11" height="2" rx="1" fill="white"/>
//       <rect x="2" y="6.5" width="8" height="2" rx="1" fill="rgba(255,255,255,0.65)"/>
//       <rect x="2" y="9.5" width="5" height="2" rx="1" fill="rgba(255,255,255,0.35)"/>
//     </svg>
//   );
// }

// function GridIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <rect x="2" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
//       <rect x="8.5" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
//       <rect x="2" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
//       <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
//     </svg>
//   );
// }

// function QueueIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <rect x="2" y="4" width="12" height="1.8" rx="0.9" fill="currentColor"/>
//       <rect x="2" y="7.1" width="9" height="1.8" rx="0.9" fill="currentColor" opacity="0.6"/>
//       <rect x="2" y="10.2" width="6" height="1.8" rx="0.9" fill="currentColor" opacity="0.35"/>
//     </svg>
//   );
// }

// function TagIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <path d="M2 2h5.5l6.5 6.5-5.5 5.5L2 7.5V2z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
//       <circle cx="5" cy="5" r="1" fill="currentColor"/>
//     </svg>
//   );
// }

// function UsersIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <circle cx="6" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
//       <path d="M1 13.5c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
//       <circle cx="12" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.3" opacity="0.6"/>
//       <path d="M14.5 13.5c0-2-1.3-3.7-3-4.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.6"/>
//     </svg>
//   );
// }

// function LogoutIcon({ size = 16 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
//       <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
//       <path d="M10.5 11L14 8l-3.5-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
//       <path d="M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
//     </svg>
//   );
// }

// function HamburgerIcon({ size = 18 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
//       <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
//     </svg>
//   );
// }

// function CloseIcon({ size = 18 }: { size?: number }) {
//   return (
//     <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
//       <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
//     </svg>
//   );
// }







