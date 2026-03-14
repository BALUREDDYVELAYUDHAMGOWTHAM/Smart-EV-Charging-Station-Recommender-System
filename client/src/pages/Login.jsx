import { useState, useContext } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { AuthContext } from "../context/AuthContext";
import RouteBackground from "../components/RouteBackground";
import GlassCard from "../components/GlassCard";
import { useNavigate, Link } from "react-router-dom";

const INPUT_STYLE = {
  width: "100%",
  padding: "13px 16px 13px 44px",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(34,197,94,0.2)",
  borderRadius: 12,
  color: "#f1f5f9",
  fontSize: 14,
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s, background 0.2s",
  fontFamily: "'DM Sans', sans-serif",
};

function Field({ icon, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <span style={{
        position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
        fontSize: 16, opacity: focused ? 1 : 0.45, transition: "opacity 0.2s",
      }}>{icon}</span>
      <input
        {...props}
        style={{
          ...INPUT_STYLE,
          borderColor: focused ? "rgba(34,197,94,0.6)" : "rgba(34,197,94,0.2)",
          background: focused ? "rgba(34,197,94,0.06)" : "rgba(255,255,255,0.05)",
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
}

const STAGGER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const ITEM = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/login", form);
      login(res.data.token);
      toast.success("Login successful");
      navigate("/");
    } catch {
      toast.error("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") handleLogin(); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        ::placeholder { color: rgba(148,163,184,0.5); }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 100px rgba(13,25,13,1) inset !important;
          -webkit-text-fill-color: #f1f5f9 !important;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>

      <div style={{
        minHeight: "100vh", position: "relative",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'DM Sans', sans-serif", padding: 20,
      }}>
        <RouteBackground />

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ position: "relative", zIndex: 10, width: "100%", display: "flex", justifyContent: "center" }}
        >
          <GlassCard>
            {/* Animated bolt logo */}
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 180 }}
              style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}
            >
              <motion.div
                animate={{ boxShadow: ["0 0 20px rgba(34,197,94,0.3)", "0 0 40px rgba(34,197,94,0.6)", "0 0 20px rgba(34,197,94,0.3)"] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                style={{
                  width: 64, height: 64, borderRadius: 18,
                  background: "linear-gradient(135deg, #14532d, #22c55e)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 30,
                }}
              >⚡</motion.div>
            </motion.div>

            <motion.div variants={STAGGER} initial="hidden" animate="show">
              <motion.div variants={ITEM}>
                <h2 style={{
                  margin: "0 0 4px",
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 30, fontWeight: 800,
                  color: "#f1f5f9", textAlign: "center", letterSpacing: "-0.02em",
                }}>Welcome Back</h2>
                <p style={{
                  margin: "0 0 32px", textAlign: "center",
                  fontSize: 13, color: "rgba(148,163,184,0.6)",
                }}>Sign in to your EV journey</p>
              </motion.div>

              <motion.div variants={ITEM} style={{ marginBottom: 14 }}>
                <Field
                  icon="✉️" name="email" placeholder="Email address"
                  type="email" onChange={handleChange} onKeyDown={handleKeyDown}
                />
              </motion.div>

              <motion.div variants={ITEM} style={{ marginBottom: 28 }}>
                <Field
                  icon="🔒" name="password" placeholder="Password"
                  type="password" onChange={handleChange} onKeyDown={handleKeyDown}
                />
              </motion.div>

              <motion.div variants={ITEM}>
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  style={{
                    width: "100%", padding: "14px",
                    background: loading
                      ? "rgba(34,197,94,0.35)"
                      : "linear-gradient(135deg, #166534, #22c55e)",
                    color: "#fff", border: "none", borderRadius: 12,
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 700, fontSize: 15,
                    cursor: loading ? "not-allowed" : "pointer",
                    boxShadow: "0 0 28px rgba(34,197,94,0.25)",
                    transition: "all 0.2s",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    letterSpacing: "0.01em",
                  }}
                >
                  {loading ? (
                    <>
                      <span style={{
                        width: 16, height: 16,
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTopColor: "#fff", borderRadius: "50%",
                        display: "inline-block",
                        animation: "spin 0.7s linear infinite",
                      }} />
                      Signing in…
                    </>
                  ) : "Sign In →"}
                </button>
              </motion.div>

              {/* Divider */}
              <motion.div variants={ITEM} style={{
                display: "flex", alignItems: "center", gap: 12, margin: "22px 0",
              }}>
                <div style={{ flex: 1, height: 1, background: "rgba(34,197,94,0.15)" }} />
                <span style={{ fontSize: 12, color: "rgba(148,163,184,0.4)" }}>or continue with</span>
                <div style={{ flex: 1, height: 1, background: "rgba(34,197,94,0.15)" }} />
              </motion.div>

              {/* Google button (UI only) */}
              <motion.div variants={ITEM}>
                <button style={{
                  width: "100%", padding: "12px",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 12, color: "#cbd5e1",
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 500, fontSize: 14, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  transition: "background 0.2s",
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>
              </motion.div>

              <motion.p variants={ITEM} style={{
                textAlign: "center", marginTop: 22,
                fontSize: 13, color: "rgba(148,163,184,0.5)",
              }}>
                New here?{" "}
                <Link to="/signup" style={{ color: "#22c55e", fontWeight: 600, textDecoration: "none" }}>
                  Create account
                </Link>
              </motion.p>
            </motion.div>
          </GlassCard>
        </motion.div>
      </div>
    </>
  );
}