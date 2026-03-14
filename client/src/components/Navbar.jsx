import { NavLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const FONT = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');`;

const NAV_LINKS = [
  { to: "/home",         label: "Home",      icon: "🏚️" },
  { to: "/map",         label: "Map",      icon: "🗺️" },
  { to: "/my-trips", label: "My Trips", icon: "📍" },
  { to: "/profile",  label: "Profile",  icon: "👤" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  // Close mobile menu on route change
  useEffect(() => setMobileOpen(false), [location]);

  return (
    <>
      <style>{`
        ${FONT}
        @keyframes glow-pulse {
          0%,100% { box-shadow: 0 0 12px rgba(34,197,94,0.35); }
          50%      { box-shadow: 0 0 28px rgba(34,197,94,0.7); }
        }
      `}</style>

      <motion.nav
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 2000,
          height: 64,
          background: scrolled
            ? "rgba(5,13,18,0.93)"
            : "rgba(5,13,18,0.7)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(34,197,94,0.12)",
          boxShadow: scrolled ? "0 4px 30px rgba(0,0,0,0.4)" : "none",
          transition: "background 0.3s, box-shadow 0.3s",
          display: "flex", alignItems: "center",
          padding: "0 32px",
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {/* ── Logo ── */}
        <NavLink to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg,#166534,#22c55e)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 17, flexShrink: 0,
            animation: "glow-pulse 3s ease-in-out infinite",
          }}>⚡</div>
          <span style={{
            fontFamily: "'Syne', sans-serif", fontWeight: 800,
            fontSize: 18, letterSpacing: "-0.02em", color: "#f2f5f8",
            lineHeight: 1,
          }}>
            EV<span style={{ color: "#22c55e" }}>Route</span>
          </span>
        </NavLink>

        {/* ── Spacer ── */}
        <div style={{ flex: 1 }} />

        {/* ── Desktop nav links ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {NAV_LINKS.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} style={{ textDecoration: "none" }}>
              {({ isActive }) => (
                <div style={{ position: "relative" }}>
                  <div style={{
                    padding: "7px 16px",
                    borderRadius: 10,
                    display: "flex", alignItems: "center", gap: 6,
                    fontSize: 13, fontWeight: isActive ? 700 : 500,
                    color: isActive ? "#fff" : "rgba(148,163,184,0.75)",
                    background: isActive
                      ? "linear-gradient(135deg,rgba(22,101,52,0.7),rgba(34,197,94,0.25))"
                      : "transparent",
                    border: isActive
                      ? "1px solid rgba(34,197,94,0.4)"
                      : "1px solid transparent",
                    transition: "all 0.2s",
                    cursor: "pointer",
                  }}
                  onMouseEnter={e => {
                    if (!isActive) e.currentTarget.style.color = "#22c55e";
                  }}
                  onMouseLeave={e => {
                    if (!isActive) e.currentTarget.style.color = "rgba(148,163,184,0.75)";
                  }}
                  >
                    <span style={{ fontSize: 15 }}>{icon}</span>
                    {label}
                    {/* Active dot indicator */}
                    {isActive && (
                      <div style={{
                        width: 5, height: 5, borderRadius: "50%",
                        background: "#22c55e",
                        boxShadow: "0 0 6px #22c55e",
                      }} />
                    )}
                  </div>
                </div>
              )}
            </NavLink>
          ))}
        </div>

        {/* ── Divider ── */}
        <div style={{
          width: 1, height: 28, background: "rgba(34,197,94,0.15)",
          margin: "0 16px",
        }} />

        {/* ── Sign Up CTA ── */}
        <NavLink to="/login" style={{ textDecoration: "none" }}>
          {({ isActive }) => (
            <div style={{
              padding: "8px 20px",
              background: isActive
                ? "linear-gradient(135deg,#166534,#22c55e)"
                : "rgba(34,197,94,0.1)",
              border: "1px solid rgba(34,197,94,0.35)",
              borderRadius: 10, fontSize: 13,
              fontWeight: 700, color: isActive ? "#fff" : "#22c55e",
              cursor: "pointer", transition: "all 0.2s",
              boxShadow: isActive ? "0 0 16px rgba(34,197,94,0.3)" : "none",
            }}>
              Sign In
            </div>
          )}
        </NavLink>
      </motion.nav>

      {/* Spacer so content doesn't hide under fixed nav */}
      <div style={{ height: 0.1 }} />
    </>
  );
}