import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";

// ─── Shared styles ─────────────────────────────────────────────────────────────
const FONT_IMPORT = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@300;400;500;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { background: #050d12; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #050d12; }
  ::-webkit-scrollbar-thumb { background: #22c55e; border-radius: 2px; }
  @keyframes pulse-ring {
    0% { transform: scale(1); opacity: 0.6; }
    100% { transform: scale(2.2); opacity: 0; }
  }
  @keyframes dashMove {
    to { stroke-dashoffset: -200; }
  }
  @keyframes float {
    0%,100% { transform: translateY(0px); }
    50% { transform: translateY(-12px); }
  }
  @keyframes glow-pulse {
    0%,100% { box-shadow: 0 0 20px rgba(34,197,94,0.3); }
    50% { box-shadow: 0 0 50px rgba(34,197,94,0.7), 0 0 100px rgba(34,197,94,0.2); }
  }
  @keyframes scan {
    0% { top: 0; opacity: 1; }
    90% { opacity: 1; }
    100% { top: 100%; opacity: 0; }
  }
  @keyframes blink {
    0%,100% { opacity: 1; } 50% { opacity: 0; }
  }
`;

// ─── Animated road SVG background ─────────────────────────────────────────────
function HeroBackground() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {/* Base gradient */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(160deg, #050d12 0%, #071a14 50%, #050d12 100%)",
      }} />

      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="glow1">
            <feGaussianBlur stdDeviation="4" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="glow2">
            <feGaussianBlur stdDeviation="8" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <radialGradient id="spotA" cx="65%" cy="40%" r="35%">
            <stop offset="0%" stopColor="rgba(34,197,94,0.07)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="spotB" cx="20%" cy="70%" r="30%">
            <stop offset="0%" stopColor="rgba(34,197,94,0.04)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        {/* Ambient glow spots */}
        <rect x="0" y="0" width="1440" height="900" fill="url(#spotA)" />
        <rect x="0" y="0" width="1440" height="900" fill="url(#spotB)" />

        {/* Main highway — wide, sweeping */}
        <path d="M -50 900 C 200 700, 500 300, 950 500 S 1500 750 1600 600"
          stroke="rgba(34,197,94,0.07)" strokeWidth="120" fill="none" />
        <motion.path d="M -50 900 C 200 700, 500 300, 950 500 S 1500 750 1600 600"
          stroke="rgba(34,197,94,0.5)" strokeWidth="2" fill="none" filter="url(#glow1)"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 3, ease: "easeInOut" }} />
        {/* Road center dashes */}
        <motion.path d="M -50 900 C 200 700, 500 300, 950 500 S 1500 750 1600 600"
          stroke="rgba(34,197,94,0.3)" strokeWidth="2" fill="none"
          strokeDasharray="20 15"
          style={{ animation: "dashMove 3s linear infinite" }} />

        {/* Secondary road — branching upper right */}
        <path d="M 600 0 C 700 200, 900 300, 950 500"
          stroke="rgba(34,197,94,0.05)" strokeWidth="80" fill="none" />
        <motion.path d="M 600 0 C 700 200, 900 300, 950 500"
          stroke="rgba(34,197,94,0.35)" strokeWidth="1.5" fill="none" filter="url(#glow1)"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut", delay: 1 }} />

        {/* Tertiary — bottom left spur */}
        <motion.path d="M -50 600 Q 200 550 350 650 T 600 700"
          stroke="rgba(34,197,94,0.2)" strokeWidth="1" fill="none" filter="url(#glow1)"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, delay: 1.5 }} />

        {/* Intersection node at ~950,500 */}
        <motion.circle cx="950" cy="500" r="16"
          fill="rgba(34,197,94,0.12)" filter="url(#glow2)"
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ delay: 2, type: "spring" }} />
        <circle cx="950" cy="500" r="5" fill="#22c55e" filter="url(#glow1)" />
        <motion.circle cx="950" cy="500" r="16"
          stroke="#22c55e" strokeWidth="1.5" fill="none"
          initial={{ scale: 1, opacity: 0.7 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ repeat: Infinity, duration: 2.5, delay: 2.5, ease: "easeOut" }} />

        {/* Station pings */}
        {[{cx:280,cy:750},{cx:600,cy:390},{cx:820,cy:430},{cx:1150,cy:620}].map(({cx,cy},i)=>(
          <motion.g key={i}
            initial={{ opacity:0, scale:0 }} animate={{ opacity:1, scale:1 }}
            transition={{ delay: 1.2 + i*0.3, type:"spring" }}>
            <circle cx={cx} cy={cy} r="8" fill="rgba(34,197,94,0.15)" filter="url(#glow2)" />
            <circle cx={cx} cy={cy} r="3" fill="#22c55e" />
            <motion.circle cx={cx} cy={cy} r="8" stroke="#22c55e" strokeWidth="1.2" fill="none"
              initial={{scale:1,opacity:0.6}} animate={{scale:2.8,opacity:0}}
              transition={{repeat:Infinity, duration:2.2, delay:1.5+i*0.4}} />
          </motion.g>
        ))}

        {/* Perspective grid at bottom */}
        {[0,1,2,3,4].map(i=>(
          <line key={i} x1={400+i*80} y1="900" x2={600+i*50} y2="500"
            stroke="rgba(34,197,94,0.04)" strokeWidth="1" />
        ))}
        {[0,1,2,3].map(i=>(
          <line key={i} x1="200" y1={700+i*50} x2="1200" y2={700+i*50}
            stroke="rgba(34,197,94,0.03)" strokeWidth="1" />
        ))}

        {/* Floating charge labels */}
        {[{x:150,y:300,d:0.5},{x:1100,y:200,d:0.8},{x:1300,y:700,d:1}].map(({x,y,d},i)=>(
          <motion.text key={i} x={x} y={y} fontSize="18"
            fill="rgba(34,197,94,0.35)" filter="url(#glow1)"
            initial={{opacity:0}} animate={{opacity:1}} transition={{delay:d+1.5}}>⚡</motion.text>
        ))}
      </svg>

      {/* Vignette */}
      <div style={{
        position:"absolute",inset:0,
        background:"radial-gradient(ellipse at center, transparent 40%, rgba(5,13,18,0.7) 100%)",
      }} />
    </div>
  );
}

// ─── Navbar ────────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "0 40px",
        background: scrolled ? "rgba(5,13,18,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(34,197,94,0.1)" : "none",
        transition: "all 0.3s",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 70,
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: "linear-gradient(135deg,#166534,#22c55e)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, boxShadow: "0 0 16px rgba(34,197,94,0.4)",
          animation: "glow-pulse 3s ease-in-out infinite",
        }}>⚡</div>
        <span style={{
          fontFamily: "'Syne', sans-serif", fontWeight: 800,
          fontSize: 18, color: "#f1f5f9", letterSpacing: "-0.02em",
        }}>EV<span style={{ color: "#22c55e" }}>Route</span></span>
      </div>

      {/* Nav links */}
      <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
        {["Features","Stations","About"].map(label => (
          <a key={label} href={`#${label.toLowerCase()}`} style={{
            color: "rgba(148,163,184,0.7)", textDecoration: "none",
            fontSize: 14, fontWeight: 500, fontFamily: "'DM Sans', sans-serif",
            transition: "color 0.2s",
          }}
          onMouseEnter={e => e.target.style.color="#22c55e"}
          onMouseLeave={e => e.target.style.color="rgba(148,163,184,0.7)"}
          >{label}</a>
        ))}
      </div>

      {/* Auth buttons */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Link to="/login" style={{
          padding: "8px 20px", borderRadius: 10,
          border: "1px solid rgba(34,197,94,0.3)",
          color: "#22c55e", textDecoration: "none",
          fontSize: 13, fontWeight: 600,
          fontFamily: "'DM Sans', sans-serif",
          transition: "all 0.2s",
        }}>Login</Link>
        <Link to="/signup" style={{
          padding: "8px 20px", borderRadius: 10,
          background: "linear-gradient(135deg,#166534,#22c55e)",
          color: "#fff", textDecoration: "none",
          fontSize: 13, fontWeight: 700,
          fontFamily: "'DM Sans', sans-serif",
          boxShadow: "0 0 16px rgba(34,197,94,0.3)",
        }}>Get Started</Link>
      </div>
    </motion.nav>
  );
}

// ─── Stat counter ──────────────────────────────────────────────────────────────
function StatCard({ number, label, icon, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      style={{
        flex: 1, minWidth: 160,
        padding: "28px 24px",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(34,197,94,0.15)",
        borderRadius: 20,
        textAlign: "center",
        position: "relative", overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: "linear-gradient(90deg, transparent, #22c55e, transparent)",
      }} />
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <div style={{
        fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 900,
        color: "#22c55e", letterSpacing: "-0.03em",
        textShadow: "0 0 30px rgba(34,197,94,0.5)",
      }}>{number}</div>
      <div style={{ fontSize: 13, color: "rgba(148,163,184,0.6)", marginTop: 4, fontWeight: 500 }}>
        {label}
      </div>
    </motion.div>
  );
}

// ─── Feature card ──────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc, delay, accent }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: "32px 28px",
        background: hovered ? "rgba(34,197,94,0.05)" : "rgba(255,255,255,0.02)",
        border: `1px solid ${hovered ? "rgba(34,197,94,0.4)" : "rgba(34,197,94,0.1)"}`,
        borderRadius: 20,
        cursor: "default",
        transition: "all 0.3s",
        position: "relative", overflow: "hidden",
      }}
    >
      {hovered && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
        }} />
      )}
      <div style={{
        width: 52, height: 52, borderRadius: 14,
        background: `rgba(34,197,94,0.1)`,
        border: `1px solid rgba(34,197,94,0.2)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 24, marginBottom: 18,
        boxShadow: hovered ? `0 0 20px rgba(34,197,94,0.3)` : "none",
        transition: "box-shadow 0.3s",
      }}>{icon}</div>
      <h3 style={{
        fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700,
        color: "#f1f5f9", marginBottom: 10, letterSpacing: "-0.01em",
      }}>{title}</h3>
      <p style={{
        fontSize: 14, color: "rgba(148,163,184,0.65)",
        lineHeight: 1.65, fontWeight: 400,
      }}>{desc}</p>
    </motion.div>
  );
}

// ─── How it works step ─────────────────────────────────────────────────────────
function Step({ num, title, desc, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      style={{ display: "flex", gap: 20, alignItems: "flex-start" }}
    >
      <div style={{
        width: 48, height: 48, borderRadius: "50%", flexShrink: 0,
        background: "linear-gradient(135deg,#166534,#22c55e)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 18,
        color: "#fff", boxShadow: "0 0 20px rgba(34,197,94,0.4)",
      }}>{num}</div>
      <div>
        <h4 style={{
          fontFamily: "'Syne', sans-serif", fontSize: 17, fontWeight: 700,
          color: "#f1f5f9", marginBottom: 6,
        }}>{title}</h4>
        <p style={{ fontSize: 14, color: "rgba(148,163,184,0.6)", lineHeight: 1.6 }}>{desc}</p>
      </div>
    </motion.div>
  );
}

// ─── Map preview mockup ────────────────────────────────────────────────────────
function MapMockup() {
  return (
    <div style={{
      position: "relative", borderRadius: 24,
      overflow: "hidden",
      border: "1px solid rgba(34,197,94,0.2)",
      boxShadow: "0 0 60px rgba(34,197,94,0.15), 0 40px 80px rgba(0,0,0,0.6)",
      animation: "float 6s ease-in-out infinite",
    }}>
      {/* Fake map surface */}
      <div style={{
        width: "100%", aspectRatio: "4/3",
        background: "linear-gradient(160deg,#071a14 0%,#0a2218 50%,#071410 100%)",
        position: "relative", overflow: "hidden",
      }}>
        {/* Grid roads */}
        <svg style={{ position:"absolute",inset:0,width:"100%",height:"100%" }} viewBox="0 0 500 375">
          {/* Horizontal roads */}
          {[80,160,240,310].map(y=>(
            <line key={y} x1="0" y1={y} x2="500" y2={y}
              stroke="rgba(34,197,94,0.08)" strokeWidth="8" />
          ))}
          {/* Vertical roads */}
          {[100,200,300,400].map(x=>(
            <line key={x} x1={x} y1="0" x2={x} y2="375"
              stroke="rgba(34,197,94,0.08)" strokeWidth="8" />
          ))}
          {/* Main highlighted route */}
          <motion.path d="M 40 330 Q 150 200 250 160 T 460 80"
            stroke="#22c55e" strokeWidth="3" fill="none"
            filter="url(#glow1)"
            initial={{ pathLength:0 }} animate={{ pathLength:1 }}
            transition={{ duration:2.5, delay:0.5, ease:"easeInOut" }} />
          {/* Dashes */}
          <motion.path d="M 40 330 Q 150 200 250 160 T 460 80"
            stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" fill="none"
            strokeDasharray="10 8"
            style={{ animation:"dashMove 2s linear infinite" }} />
          {/* Station markers */}
          {[{cx:150,cy:220},{cx:250,cy:160},{cx:360,cy:110}].map(({cx,cy},i)=>(
            <g key={i}>
              <circle cx={cx} cy={cy} r="10" fill="rgba(34,197,94,0.2)" />
              <circle cx={cx} cy={cy} r="4" fill="#22c55e" />
              <motion.circle cx={cx} cy={cy} r="10" stroke="#22c55e" strokeWidth="1" fill="none"
                initial={{scale:1,opacity:0.8}} animate={{scale:2.5,opacity:0}}
                transition={{repeat:Infinity, duration:2, delay:i*0.7}} />
            </g>
          ))}
          {/* Source pin */}
          <circle cx="40" cy="330" r="7" fill="#1a73e8" />
          <circle cx="40" cy="330" r="12" fill="rgba(26,115,232,0.2)" />
          {/* Dest pin */}
          <circle cx="460" cy="80" r="7" fill="#ea4335" />
          <circle cx="460" cy="80" r="12" fill="rgba(234,67,53,0.2)" />
          <defs>
            <filter id="glow1">
              <feGaussianBlur stdDeviation="2" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
        </svg>

        {/* Scan line effect */}
        <div style={{
          position:"absolute", left:0, right:0, height:2,
          background:"linear-gradient(90deg,transparent,rgba(34,197,94,0.4),transparent)",
          animation:"scan 4s linear infinite",
        }} />

        {/* Mini info card overlay */}
        <motion.div
          initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
          transition={{ delay:2, duration:0.5 }}
          style={{
            position:"absolute", bottom:16, left:16,
            background:"rgba(5,13,18,0.9)",
            backdropFilter:"blur(12px)",
            border:"1px solid rgba(34,197,94,0.25)",
            borderRadius:12, padding:"10px 16px",
            display:"flex", flexDirection:"column", gap:4,
          }}
        >
          <span style={{ fontSize:10, color:"rgba(148,163,184,0.5)", fontWeight:600, letterSpacing:"0.08em" }}>
            RECOMMENDED
          </span>
          <span style={{ fontSize:13, color:"#f1f5f9", fontWeight:700, fontFamily:"'Syne',sans-serif" }}>
            ⚡ Station Alpha
          </span>
          <span style={{ fontSize:11, color:"#22c55e" }}>150 kW · CCS2 · 3 slots free</span>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Main Home Page ────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <style>{FONT_IMPORT}</style>
      <div style={{
        background: "#050d12", color: "#f1f5f9",
        fontFamily: "'DM Sans', sans-serif", overflowX: "hidden",
      }}>
        <Navbar />

        {/* ── HERO ──────────────────────────────────────────────────────── */}
        <section style={{
          minHeight: "100vh", position: "relative",
          display: "flex", alignItems: "center",
          padding: "100px 80px 80px",
        }}>
          <HeroBackground />

          <div style={{
            position: "relative", zIndex: 10,
            display: "grid", gridTemplateColumns: "1fr 1fr",
            gap: 80, alignItems: "center", width: "100%", maxWidth: 1280, margin: "0 auto",
          }}>
            {/* Left: copy */}
            <div>
              {/* Badge */}
              <motion.div
                initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                transition={{ delay:0.3 }}
                style={{
                  display:"inline-flex", alignItems:"center", gap:8,
                  padding:"6px 14px 6px 8px",
                  background:"rgba(34,197,94,0.1)",
                  border:"1px solid rgba(34,197,94,0.25)",
                  borderRadius:999, marginBottom:28,
                }}
              >
                <span style={{
                  background:"linear-gradient(135deg,#166534,#22c55e)",
                  padding:"3px 8px", borderRadius:999,
                  fontSize:10, fontWeight:700, color:"#fff", letterSpacing:"0.1em",
                }}>NEW</span>
                <span style={{ fontSize:12, color:"rgba(148,163,184,0.8)", fontWeight:500 }}>
                  Smart EV route planning for India
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }}
                transition={{ delay:0.4, duration:0.7 }}
                style={{
                  fontFamily:"'Syne', sans-serif",
                  fontSize:"clamp(44px, 5vw, 72px)",
                  fontWeight:900, lineHeight:1.05,
                  letterSpacing:"-0.03em",
                  color:"#f1f5f9", marginBottom:24,
                }}
              >
                Drive Further.<br />
                <span style={{
                  background:"linear-gradient(90deg,#22c55e,#4ade80)",
                  WebkitBackgroundClip:"text",
                  WebkitTextFillColor:"transparent",
                }}>Charge Smarter.</span>
              </motion.h1>

              {/* Sub */}
              <motion.p
                initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                transition={{ delay:0.55, duration:0.6 }}
                style={{
                  fontSize:17, color:"rgba(148,163,184,0.7)",
                  lineHeight:1.7, maxWidth:480, marginBottom:40, fontWeight:400,
                }}
              >
                Find the best EV charging stations along your route in real time.
                Smart recommendations based on speed, availability, and your connector type.
              </motion.p>

              {/* CTA row */}
              <motion.div
                initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                transition={{ delay:0.7 }}
                style={{ display:"flex", gap:14, flexWrap:"wrap" }}
              >
                <Link to="/map" style={{
                  padding:"15px 32px",
                  background:"linear-gradient(135deg,#166534,#22c55e)",
                  color:"#fff", textDecoration:"none",
                  borderRadius:14, fontWeight:700, fontSize:15,
                  boxShadow:"0 0 30px rgba(34,197,94,0.4)",
                  display:"flex", alignItems:"center", gap:8,
                  animation:"glow-pulse 3s ease-in-out infinite",
                }}>
                  Plan Your Route <span style={{ fontSize:18 }}>→</span>
                </Link>
                <Link to="/signup" style={{
                  padding:"15px 32px",
                  background:"rgba(255,255,255,0.04)",
                  border:"1px solid rgba(34,197,94,0.25)",
                  color:"#f1f5f9", textDecoration:"none",
                  borderRadius:14, fontWeight:600, fontSize:15,
                }}>
                  Create Account
                </Link>
              </motion.div>

              {/* Trust badges */}
              <motion.div
                initial={{ opacity:0 }} animate={{ opacity:1 }}
                transition={{ delay:1 }}
                style={{ display:"flex", gap:24, marginTop:40, flexWrap:"wrap" }}
              >
                {["CCS2 Compatible","Real-Time Slots","Traffic-Aware Routes"].map(t => (
                  <div key={t} style={{
                    display:"flex", alignItems:"center", gap:6,
                    fontSize:12, color:"rgba(148,163,184,0.55)", fontWeight:500,
                  }}>
                    <span style={{ color:"#22c55e" }}>✓</span> {t}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right: map mockup */}
            <motion.div
              initial={{ opacity:0, x:40 }} animate={{ opacity:1, x:0 }}
              transition={{ delay:0.5, duration:0.8 }}
            >
              <MapMockup />
            </motion.div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity:0 }} animate={{ opacity:1 }}
            transition={{ delay:1.5 }}
            style={{
              position:"absolute", bottom:30, left:"50%", transform:"translateX(-50%)",
              display:"flex", flexDirection:"column", alignItems:"center", gap:6, zIndex:10,
            }}
          >
            <span style={{ fontSize:11, color:"rgba(148,163,184,0.35)", letterSpacing:"0.12em" }}>SCROLL</span>
            <motion.div
              animate={{ y:[0,8,0] }}
              transition={{ repeat:Infinity, duration:1.8 }}
              style={{ width:1, height:30, background:"linear-gradient(to bottom, rgba(34,197,94,0.6), transparent)" }}
            />
          </motion.div>
        </section>

        {/* ── STATS ─────────────────────────────────────────────────────── */}
        <section style={{ padding:"80px 80px", maxWidth:1280, margin:"0 auto" }}>
          <div style={{ display:"flex", gap:20, flexWrap:"wrap" }}>
            <StatCard number="2,400+" label="Charging Stations" icon="⚡" delay={0} />
            <StatCard number="18+" label="Cities Covered"     icon="🏙️" delay={0.1} />
            <StatCard number="3"    label="Route Alternatives" icon="🔀" delay={0.2} />
            <StatCard number="50km" label="Route Coverage"    icon="📍" delay={0.3} />
          </div>
        </section>

        {/* ── FEATURES ──────────────────────────────────────────────────── */}
        <section id="features" style={{ padding:"80px 80px", maxWidth:1280, margin:"0 auto" }}>
          <motion.div
            initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
            viewport={{ once:true }}
            style={{ textAlign:"center", marginBottom:60 }}
          >
            <p style={{
              fontSize:12, fontWeight:700, letterSpacing:"0.15em",
              color:"#22c55e", marginBottom:12, textTransform:"uppercase",
            }}>Why EVRoute</p>
            <h2 style={{
              fontFamily:"'Syne', sans-serif", fontSize:"clamp(32px,4vw,52px)",
              fontWeight:900, letterSpacing:"-0.02em", color:"#f1f5f9",
            }}>Built for the road ahead</h2>
          </motion.div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:20 }}>
            {[
              { icon:"🗺️", title:"Smart Route Planning",   accent:"#22c55e",
                desc:"Enter source and destination — we compute up to 3 route alternatives with traffic-aware coloring, distance, and ETA.", delay:0 },
              { icon:"⚡", title:"Real-Time Station Data",  accent:"#4ade80",
                desc:"Live slot availability, charging speed in kW, connector compatibility, and distance from your exact route.", delay:0.1 },
              { icon:"🚦", title:"Traffic-Aware Segments",  accent:"#86efac",
                desc:"Each route segment is colored green, amber, or red based on actual speed — so you know what to expect.", delay:0.2 },
              { icon:"🏆", title:"AI-Ranked Recommendations", accent:"#22c55e",
                desc:"Stations are scored on proximity to route, availability, charging speed, and connector match to surface the best option.", delay:0.3 },
              { icon:"📍", title:"50km Along-Route Filter", accent:"#4ade80",
                desc:"Only stations within 50 km of your actual route path are shown — not just near the start or end point.", delay:0.4 },
              { icon:"🔀", title:"Route Alternatives",      accent:"#86efac",
                desc:"Switch between fastest, alternative 1, and alternative 2. Stations and recommendations update instantly.", delay:0.5 },
            ].map(p => <FeatureCard key={p.title} {...p} />)}
          </div>
        </section>

        {/* ── HOW IT WORKS ──────────────────────────────────────────────── */}
        <section id="stations" style={{ padding:"80px 80px", maxWidth:1280, margin:"0 auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, alignItems:"center" }}>
            {/* Steps */}
            <div>
              <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}>
                <p style={{
                  fontSize:12, fontWeight:700, letterSpacing:"0.15em",
                  color:"#22c55e", marginBottom:12, textTransform:"uppercase",
                }}>How It Works</p>
                <h2 style={{
                  fontFamily:"'Syne', sans-serif", fontSize:"clamp(28px,3vw,44px)",
                  fontWeight:900, letterSpacing:"-0.02em", color:"#f1f5f9", marginBottom:48,
                }}>From A to B,<br />charged all the way</h2>
              </motion.div>

              <div style={{ display:"flex", flexDirection:"column", gap:36 }}>
                <Step num="1" delay={0.1}
                  title="Enter Your Route"
                  desc="Type your source and destination. Our geocoder locates you instantly with full Indian city support." />
                <Step num="2" delay={0.2}
                  title="Choose Your Route"
                  desc="Pick from up to 3 alternatives — each shown in a distinct color with live distance and duration." />
                <Step num="3" delay={0.3}
                  title="See Nearby Stations"
                  desc="EV stations within 50 km of your route appear on the map, ranked by proximity, speed, and availability." />
                <Step num="4" delay={0.4}
                  title="Go. Charge. Repeat."
                  desc="Tap any station for full details — slots, kW, connectors, and an availability bar. Zero range anxiety." />
              </div>
            </div>

            {/* Visual */}
            <motion.div
              initial={{ opacity:0, scale:0.95 }} whileInView={{ opacity:1, scale:1 }}
              viewport={{ once:true }} transition={{ duration:0.6 }}
              style={{
                background:"rgba(255,255,255,0.02)",
                border:"1px solid rgba(34,197,94,0.12)",
                borderRadius:24, padding:40,
                display:"flex", flexDirection:"column", gap:16,
              }}
            >
              {/* Connector badges */}
              <p style={{ fontSize:12, fontWeight:700, color:"rgba(148,163,184,0.4)", letterSpacing:"0.1em" }}>
                SUPPORTED CONNECTORS
              </p>
              <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
                {["CCS2","Type 2","GB/T","CHAdeMO"].map((c,i) => (
                  <motion.div key={c}
                    initial={{ opacity:0, scale:0.8 }} whileInView={{ opacity:1, scale:1 }}
                    viewport={{ once:true }} transition={{ delay:0.1*i }}
                    style={{
                      padding:"10px 18px",
                      background:"rgba(34,197,94,0.08)",
                      border:"1px solid rgba(34,197,94,0.25)",
                      borderRadius:10, fontSize:13, fontWeight:700,
                      color:"#22c55e",
                    }}
                  >⚡ {c}</motion.div>
                ))}
              </div>

              <div style={{ height:1, background:"rgba(34,197,94,0.1)", margin:"8px 0" }} />

              {/* Speed tiers */}
              <p style={{ fontSize:12, fontWeight:700, color:"rgba(148,163,184,0.4)", letterSpacing:"0.1em" }}>
                CHARGING SPEEDS
              </p>
              {[
                { label:"DC Fast Charge", kw:"150 kW", pct:100, color:"#22c55e" },
                { label:"AC Level 2",     kw:"22 kW",  pct:55,  color:"#4ade80" },
                { label:"AC Level 1",     kw:"7 kW",   pct:25,  color:"#86efac" },
              ].map(({ label, kw, pct, color }) => (
                <div key={label}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontSize:13 }}>
                    <span style={{ color:"rgba(203,213,225,0.8)" }}>{label}</span>
                    <span style={{ color, fontWeight:700 }}>{kw}</span>
                  </div>
                  <div style={{ height:6, background:"rgba(255,255,255,0.05)", borderRadius:3 }}>
                    <motion.div
                      initial={{ width:0 }} whileInView={{ width:`${pct}%` }}
                      viewport={{ once:true }} transition={{ duration:1, ease:"easeOut" }}
                      style={{ height:"100%", background:color, borderRadius:3 }}
                    />
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── CTA BANNER ────────────────────────────────────────────────── */}
        <section style={{ padding:"80px 80px", maxWidth:1280, margin:"0 auto" }}>
          <motion.div
            initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }}
            viewport={{ once:true }}
            style={{
              background:"linear-gradient(135deg, rgba(22,101,52,0.3), rgba(34,197,94,0.08))",
              border:"1px solid rgba(34,197,94,0.25)",
              borderRadius:28, padding:"64px 80px",
              display:"flex", justifyContent:"space-between", alignItems:"center",
              flexWrap:"wrap", gap:32, position:"relative", overflow:"hidden",
            }}
          >
            {/* BG glow */}
            <div style={{
              position:"absolute", right:-50, top:-50,
              width:300, height:300, borderRadius:"50%",
              background:"radial-gradient(circle, rgba(34,197,94,0.12), transparent 70%)",
              pointerEvents:"none",
            }} />

            <div>
              <h2 style={{
                fontFamily:"'Syne', sans-serif",
                fontSize:"clamp(28px,3.5vw,48px)",
                fontWeight:900, letterSpacing:"-0.02em",
                color:"#f1f5f9", marginBottom:12,
              }}>Ready to charge your journey?</h2>
              <p style={{ fontSize:16, color:"rgba(148,163,184,0.65)", maxWidth:480 }}>
                Sign up free and start planning smarter EV routes across India today.
              </p>
            </div>
            <div style={{ display:"flex", gap:14, flexShrink:0 }}>
              <Link to="/map" style={{
                padding:"15px 36px",
                background:"linear-gradient(135deg,#166534,#22c55e)",
                color:"#fff", textDecoration:"none",
                borderRadius:14, fontWeight:700, fontSize:15,
                boxShadow:"0 0 30px rgba(34,197,94,0.4)",
              }}>Open Map →</Link>
              <Link to="/signup" style={{
                padding:"15px 36px",
                background:"rgba(255,255,255,0.06)",
                border:"1px solid rgba(34,197,94,0.2)",
                color:"#f1f5f9", textDecoration:"none",
                borderRadius:14, fontWeight:600, fontSize:15,
              }}>Sign Up Free</Link>
            </div>
          </motion.div>
        </section>

        {/* ── FOOTER ────────────────────────────────────────────────────── */}
        <footer style={{
          borderTop:"1px solid rgba(34,197,94,0.1)",
          padding:"40px 80px",
          display:"flex", justifyContent:"space-between", alignItems:"center",
          flexWrap:"wrap", gap:16,
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{
              width:32, height:32, borderRadius:9,
              background:"linear-gradient(135deg,#166534,#22c55e)",
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:16,
            }}>⚡</div>
            <span style={{
              fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:16, color:"#f1f5f9",
            }}>EV<span style={{ color:"#22c55e" }}>Route</span></span>
          </div>
          <p style={{ fontSize:13, color:"rgba(148,163,184,0.4)" }}>
            © 2025 EVRoute. Built for a cleaner commute.
          </p>
          <div style={{ display:"flex", gap:20 }}>
            {["Privacy","Terms","Contact"].map(l => (
              <a key={l} href="#" style={{
                fontSize:13, color:"rgba(148,163,184,0.4)",
                textDecoration:"none", transition:"color 0.2s",
              }}
              onMouseEnter={e=>e.target.style.color="#22c55e"}
              onMouseLeave={e=>e.target.style.color="rgba(148,163,184,0.4)"}
              >{l}</a>
            ))}
          </div>
        </footer>
      </div>
    </>
  );
}