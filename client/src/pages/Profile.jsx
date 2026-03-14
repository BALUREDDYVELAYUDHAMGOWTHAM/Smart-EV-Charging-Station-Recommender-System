import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import ConfirmModal from "../components/ConfirmModal";
import toast from "react-hot-toast";

const FONT = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@300;400;500;600&display=swap');`;

const CSS = `
  ${FONT}
  @keyframes glow-pulse {
    0%,100% { box-shadow: 0 0 20px rgba(34,197,94,0.3); }
    50%      { box-shadow: 0 0 50px rgba(34,197,94,0.65); }
  }
  @keyframes dashMove {
    to { stroke-dashoffset: -80; }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes orbit {
    from { transform: rotate(0deg) translateX(28px) rotate(0deg); }
    to   { transform: rotate(360deg) translateX(28px) rotate(-360deg); }
  }
  @keyframes shimmer { 0%,100%{opacity:0.3} 50%{opacity:0.7} }

  /* Responsive grid */
  .profile-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    width: 100%;
    max-width: 1100px;
    align-items: start;
  }
  @media (max-width: 768px) {
    .profile-layout {
      grid-template-columns: 1fr;
      max-width: 560px;
    }
  }
`;

// ── Full page background ──────────────────────────────────────────────────────
function PageBackground() {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(160deg,#050d12 0%,#071a14 60%,#050d12 100%)",
      }} />
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="pg1"><feGaussianBlur stdDeviation="4" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <path d="M -100 800 C 200 600 600 300 1000 450 S 1500 700 1600 500"
          stroke="rgba(34,197,94,0.04)" strokeWidth="120" fill="none" />
        <motion.path d="M -100 800 C 200 600 600 300 1000 450 S 1500 700 1600 500"
          stroke="rgba(34,197,94,0.28)" strokeWidth="1.5" fill="none" filter="url(#pg1)"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 3, ease: "easeInOut" }} />
        <motion.path d="M -100 800 C 200 600 600 300 1000 450 S 1500 700 1600 500"
          stroke="rgba(34,197,94,0.15)" strokeWidth="1.5" fill="none"
          strokeDasharray="20 15"
          style={{ animation: "dashMove 4s linear infinite" }} />
        <radialGradient id="pamb" cx="50%" cy="40%" r="40%">
          <stop offset="0%" stopColor="rgba(34,197,94,0.04)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <rect x="0" y="0" width="1440" height="900" fill="url(#pamb)" />
        {[{cx:280,cy:720},{cx:640,cy:380},{cx:920,cy:440},{cx:1150,cy:560}].map(({cx,cy},i)=>(
          <g key={i}>
            <circle cx={cx} cy={cy} r="3" fill="#22c55e" opacity="0.5" />
            <motion.circle cx={cx} cy={cy} r="8" stroke="#22c55e" strokeWidth="1" fill="none" opacity="0.3"
              initial={{scale:1,opacity:0.4}} animate={{scale:2.5,opacity:0}}
              transition={{repeat:Infinity,duration:2.5,delay:i*0.5}} />
          </g>
        ))}
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at center, transparent 35%, rgba(5,13,18,0.75) 100%)",
      }} />
    </div>
  );
}

// ── Avatar with orbiting bolt ─────────────────────────────────────────────────
function Avatar({ name }) {
  const initials = name
    ? name.split(" ").map(w => w[0]).slice(0,2).join("").toUpperCase()
    : "EV";
  return (
    <div style={{ position: "relative", width: 90, height: 90, margin: "0 auto 24px" }}>
      <div style={{
        position: "absolute", inset: -10,
        border: "1.5px dashed rgba(34,197,94,0.25)",
        borderRadius: "50%",
        animation: "spin 12s linear infinite",
      }} />
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        width: 18, height: 18, marginTop: -9, marginLeft: -9,
        animation: "orbit 6s linear infinite",
        fontSize: 12,
      }}>⚡</div>
      <div style={{
        width: 90, height: 90, borderRadius: "50%",
        background: "linear-gradient(135deg,#166534,#22c55e)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 28,
        color: "#fff", letterSpacing: "-0.02em",
        boxShadow: "0 0 30px rgba(34,197,94,0.45)",
        animation: "glow-pulse 4s ease-in-out infinite",
        position: "relative", zIndex: 1,
      }}>
        {initials}
      </div>
    </div>
  );
}

// ── Info row ──────────────────────────────────────────────────────────────────
function InfoRow({ icon, label, value, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      style={{
        display: "flex", alignItems: "center", gap: 14,
        padding: "14px 18px",
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(34,197,94,0.1)",
        borderRadius: 14,
      }}
    >
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        background: "rgba(34,197,94,0.08)",
        border: "1px solid rgba(34,197,94,0.18)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 17,
      }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "rgba(148,163,184,0.45)", letterSpacing: "0.07em", marginBottom: 2 }}>
          {label.toUpperCase()}
        </div>
        <div style={{
          fontSize: 15, fontWeight: 600, color: "#f1f5f9",
          fontFamily: "'DM Sans', sans-serif",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{value}</div>
      </div>
    </motion.div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, unit, delay, color = "#22c55e" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45 }}
      style={{
        flex: 1, padding: "22px 18px",
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(34,197,94,0.12)",
        borderRadius: 18, textAlign: "center",
        position: "relative", overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg,transparent,${color},transparent)`,
      }} />
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{
        fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 900,
        color, letterSpacing: "-0.02em", lineHeight: 1,
        textShadow: `0 0 24px ${color}55`,
      }}>{value}</div>
      {unit && (
        <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(148,163,184,0.4)", marginTop: 2 }}>
          {unit}
        </div>
      )}
      <div style={{ fontSize: 12, color: "rgba(148,163,184,0.5)", marginTop: 6, fontWeight: 500 }}>
        {label}
      </div>
    </motion.div>
  );
}

// ── Skeleton loader ───────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="profile-layout">
      <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "40px 20px" }}>
        {[90, 24, 140, 140, 140].map((h, i) => (
          <div key={i} style={{
            width: i === 0 ? 90 : "100%",
            height: h,
            borderRadius: i === 0 ? "50%" : 14,
            background: "rgba(34,197,94,0.06)",
            animation: "shimmer 1.6s ease-in-out infinite",
            animationDelay: `${i * 0.1}s`,
            margin: i === 0 ? "0 auto" : undefined,
          }} />
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "40px 20px" }}>
        {[40, 120, 80, 40].map((h, i) => (
          <div key={i} style={{
            width: "100%", height: h,
            borderRadius: 14,
            background: "rgba(34,197,94,0.06)",
            animation: "shimmer 1.6s ease-in-out infinite",
            animationDelay: `${(i + 5) * 0.1}s`,
          }} />
        ))}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Profile() {
  const { token, logout } = useContext(AuthContext);   // ← added logout
  const navigate          = useNavigate();             // ← for redirect after logout
  const [data, setData]   = useState(null);
  const [showLogout, setShowLogout] = useState(false); // ← logout modal state

  // ── unchanged logic ──────────────────────────────────────────────────────
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch {
        toast.error("Sign in to view your Profile");
        navigate("/login");
      }
    };
    fetchProfile();
  }, [token]);
  // ─────────────────────────────────────────────────────────────────────────

  // ── logout confirm handler ────────────────────────────────────────────────
  const handleLogoutConfirm = () => {
    logout();
    setShowLogout(false);
    toast.success("Signed out successfully");
    navigate("/login");
  };

  return (
    <>
      <style>{CSS}</style>

      <div style={{
        minHeight: "100vh", position: "relative",
        background: "#050d12", fontFamily: "'DM Sans', sans-serif",
        display: "flex", alignItems: "flex-start", justifyContent: "center",
        padding: "40px 24px 80px",
      }}>
        <PageBackground />

        <div style={{ position: "relative", zIndex: 1, width: "100%" ,display: "flex", justifyContent: "center" }}>
          {!data ? (
            <Skeleton />
          ) : (() => {
            const { user, stats } = data;
            const fullName = `${user.first_name} ${user.last_name}`;

            return (
              <motion.div
                className="profile-layout"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                {/* ── LEFT: Profile card ────────────────────────────── */}
                <div style={{
                  background: "rgba(255,255,255,0.03)",
                  backdropFilter: "blur(24px)",
                  WebkitBackdropFilter: "blur(24px)",
                  border: "1px solid rgba(34,197,94,0.18)",
                  borderRadius: 28,
                  padding: "40px 36px 36px",
                  position: "relative", overflow: "hidden",
                  boxShadow: "0 0 0 1px rgba(34,197,94,0.05), 0 30px 60px rgba(0,0,0,0.5)",
                }}>
                  {/* Corner accents */}
                  <div style={{
                    position:"absolute", top:0, left:0, width:80, height:80,
                    background:"radial-gradient(circle at top left,rgba(34,197,94,0.12),transparent 70%)",
                    pointerEvents:"none",
                  }} />
                  <div style={{
                    position:"absolute", bottom:0, right:0, width:100, height:100,
                    background:"radial-gradient(circle at bottom right,rgba(34,197,94,0.07),transparent 70%)",
                    pointerEvents:"none",
                  }} />

                  {/* Avatar */}
                  <Avatar name={fullName} />

                  {/* Name + badge */}
                  <motion.div
                    initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
                    transition={{ delay:0.2 }}
                    style={{ textAlign:"center", marginBottom:32 }}
                  >
                    <h2 style={{
                      fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:900,
                      color:"#f1f5f9", letterSpacing:"-0.02em", marginBottom:6,
                    }}>{fullName}</h2>
                    <div style={{
                      display:"inline-flex", alignItems:"center", gap:6,
                      padding:"4px 12px",
                      background:"rgba(34,197,94,0.1)",
                      border:"1px solid rgba(34,197,94,0.25)",
                      borderRadius:999, fontSize:12, fontWeight:700, color:"#22c55e",
                    }}>
                      ⚡ EV Driver
                    </div>
                  </motion.div>

                  {/* Info rows */}
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    <InfoRow icon="✉️" label="Email"        value={user.email}                                                                                        delay={0.25} />
                    <InfoRow icon="📱" label="Phone"        value={user.phone || "Not provided"}                                                                      delay={0.3}  />
                    <InfoRow icon="📅" label="Member Since" value={new Date(user.created_at).toLocaleDateString("en-IN",{year:"numeric",month:"long",day:"numeric"})} delay={0.35} />
                  </div>

                  {/* ── Logout button ───────────────────────────────── */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    style={{ marginTop: 24 }}
                  >
                    {/* Red separator */}
                    <div style={{
                      height: 1,
                      background: "linear-gradient(90deg, transparent, rgba(239,68,68,0.2), transparent)",
                      marginBottom: 18,
                    }} />

                    <button
                      onClick={() => setShowLogout(true)}
                      style={{
                        width: "100%",
                        padding: "11px 16px",
                        background: "rgba(239,68,68,0.06)",
                        border: "1px solid rgba(239,68,68,0.22)",
                        borderRadius: 13,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        fontFamily: "'DM Sans', sans-serif",
                        fontWeight: 700,
                        fontSize: 13,
                        color: "#f87171",
                        letterSpacing: "0.01em",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background    = "rgba(239,68,68,0.13)";
                        e.currentTarget.style.borderColor   = "rgba(239,68,68,0.5)";
                        e.currentTarget.style.boxShadow     = "0 0 20px rgba(239,68,68,0.15)";
                        e.currentTarget.style.color         = "#fca5a5";
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background    = "rgba(239,68,68,0.06)";
                        e.currentTarget.style.borderColor   = "rgba(239,68,68,0.22)";
                        e.currentTarget.style.boxShadow     = "none";
                        e.currentTarget.style.color         = "#f87171";
                      }}
                    >
                      {/* Logout SVG icon */}
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2.3"
                        strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" y1="12" x2="9" y2="12"/>
                      </svg>
                      Sign Out
                    </button>
                  </motion.div>
                  {/* ─────────────────────────────────────────────────── */}

                </div>

                {/* ── RIGHT: Trip analytics card ────────────────────── */}
                <motion.div
                  initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                  transition={{ delay:0.15, duration:0.5 }}
                  style={{
                    background:"rgba(255,255,255,0.025)",
                    backdropFilter:"blur(16px)",
                    WebkitBackdropFilter:"blur(16px)",
                    border:"1px solid rgba(34,197,94,0.15)",
                    borderRadius:24, padding:"28px 28px 24px",
                    position:"relative", overflow:"hidden",
                    boxShadow:"0 20px 50px rgba(0,0,0,0.4)",
                  }}
                >
                  {/* Section header */}
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:24 }}>
                    <div style={{
                      width:36, height:36, borderRadius:10,
                      background:"linear-gradient(135deg,#166534,#22c55e)",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:16,
                    }}>📊</div>
                    <div>
                      <h3 style={{
                        fontFamily:"'Syne',sans-serif", fontSize:17, fontWeight:800,
                        color:"#f1f5f9", letterSpacing:"-0.01em",
                      }}>Trip Analytics</h3>
                      <p style={{ fontSize:12, color:"rgba(148,163,184,0.4)" }}>Your EV journey stats</p>
                    </div>
                  </div>

                  {/* Stat cards row */}
                  <div style={{ display:"flex", gap:12, marginBottom: 0 }}>
                    <StatCard icon="🛣️" label="Total Trips"     value={stats.total_trips}                          delay={0.5}  color="#22c55e" />
                    <StatCard icon="📍" label="Total Distance"  value={parseFloat(stats.total_distance).toFixed(1)} unit="km"  delay={0.55} color="#4ade80" />
                    <StatCard icon="⏱" label="Total Duration"  value={stats.total_duration}                        unit="min" delay={0.6}  color="#86efac" />
                  </div>

                  {/* Progress bar */}
                  <motion.div
                    initial={{ opacity:0 }} animate={{ opacity:1 }}
                    transition={{ delay:0.7 }}
                    style={{ marginTop:20 }}
                  >
                    <div style={{
                      display:"flex", justifyContent:"space-between",
                      fontSize:12, color:"rgba(148,163,184,0.5)", marginBottom:6, fontWeight:600,
                    }}>
                      <span>Journey Progress</span>
                      <span style={{ color:"#22c55e" }}>{parseFloat(stats.total_distance).toFixed(0)} km driven</span>
                    </div>
                    <div style={{ height:6, background:"rgba(255,255,255,0.05)", borderRadius:3, overflow:"hidden" }}>
                      <motion.div
                        initial={{ width:0 }}
                        animate={{ width:`${Math.min((stats.total_distance / 1000) * 100, 100)}%` }}
                        transition={{ delay:0.8, duration:1.2, ease:"easeOut" }}
                        style={{ height:"100%", borderRadius:3, background:"linear-gradient(90deg,#166534,#22c55e)" }}
                      />
                    </div>
                    <div style={{
                      fontSize:11, color:"rgba(148,163,184,0.3)", marginTop:4, textAlign:"right",
                    }}>Goal: 1,000 km</div>
                  </motion.div>

                  {/* Extra detail rows */}
                  <div style={{ marginTop: 24, display:"flex", flexDirection:"column", gap:10 }}>
                    <div style={{
                      padding:"12px 16px",
                      background:"rgba(255,255,255,0.02)",
                      border:"1px solid rgba(34,197,94,0.1)",
                      borderRadius:12,
                      display:"flex", justifyContent:"space-between", alignItems:"center",
                    }}>
                      <span style={{ fontSize:13, color:"rgba(148,163,184,0.55)", fontWeight:500 }}>Avg. distance / trip</span>
                      <span style={{ fontSize:14, fontWeight:800, color:"#22c55e", fontFamily:"'Syne',sans-serif" }}>
                        {stats.total_trips > 0
                          ? (parseFloat(stats.total_distance) / stats.total_trips).toFixed(1)
                          : "0"} km
                      </span>
                    </div>
                    <div style={{
                      padding:"12px 16px",
                      background:"rgba(255,255,255,0.02)",
                      border:"1px solid rgba(34,197,94,0.1)",
                      borderRadius:12,
                      display:"flex", justifyContent:"space-between", alignItems:"center",
                    }}>
                      <span style={{ fontSize:13, color:"rgba(148,163,184,0.55)", fontWeight:500 }}>Avg. duration / trip</span>
                      <span style={{ fontSize:14, fontWeight:800, color:"#4ade80", fontFamily:"'Syne',sans-serif" }}>
                        {stats.total_trips > 0
                          ? Math.round(stats.total_duration / stats.total_trips)
                          : "0"} min
                      </span>
                    </div>
                  </div>
                </motion.div>

              </motion.div>
            );
          })()}
        </div>
      </div>

      {/* ── Logout confirm modal (uses ConfirmModal.jsx) ─────────────── */}
      <ConfirmModal
        isOpen={showLogout}
        title="Sign Out"
        message="Are you sure you want to sign out? You'll need to log in again to access your trips and profile."
        confirmText="Sign Out"
        cancelText="Stay"
        onConfirm={handleLogoutConfirm}
        onCancel={() => setShowLogout(false)}
      />
    </>
  );
}