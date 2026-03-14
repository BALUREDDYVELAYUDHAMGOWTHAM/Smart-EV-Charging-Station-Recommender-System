import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import RouteBackground from "../components/RouteBackground";
import GlassCard from "../components/GlassCard";

const INPUT_STYLE = {
  width: "100%",
  padding: "13px 16px 13px 44px",
  background: "rgba(255, 255, 255, 0.03)",
  border: "1px solid rgba(17, 208, 87, 0.2)",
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
          borderColor: focused ? "rgba(34,197,94,0.6)" : "rgba(75, 186, 116, 0.2)",
          background: focused ? "rgba(81, 210, 129, 0.06)" : "rgba(255,255,255,0.05)",
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
}

const STAGGER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const ITEM = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export default function Signup() {
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", phone: "", password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSignup = async () => {
    setLoading(true);
    try {
      await axios.post("http://localhost:5000/signup", form);
      toast.success("Account created successfully");
    } catch (err) {
      if (err.response?.status === 409) {
        toast.error("Email already registered");
      } else {
        toast.error("Signup failed");
      }
    } finally {
      setLoading(false);
    }
  };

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
      `}</style>

      <div style={{
        minHeight: "100vh", position: "relative",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'DM Sans', sans-serif", padding: "20px",
      }}>
        <RouteBackground />

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ position: "relative", zIndex: 10, width: "100%", display: "flex", justifyContent: "center" }}
        >
          <GlassCard>
            {/* Logo mark */}
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}
            >
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: "linear-gradient(135deg, #166534, #22c55e)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 26, boxShadow: "0 0 24px rgba(63, 181, 106, 0.4)",
              }}>⚡</div>
            </motion.div>

            <motion.div variants={STAGGER} initial="hidden" animate="show">
              <motion.div variants={ITEM}>
                <h2 style={{
                  margin: "0 0 4px",
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 28, fontWeight: 800,
                  color: "#f1f5f9", textAlign: "center", letterSpacing: "-0.02em",
                }}>Create Account</h2>
                <p style={{
                  margin: "0 0 28px", textAlign: "center",
                  fontSize: 13, color: "rgba(220, 225, 232, 0.7)",
                }}>Join the future of EV charging</p>
              </motion.div>

              {/* Name row */}
              <motion.div variants={ITEM} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                <Field icon="👤" name="first_name" placeholder="First Name" onChange={handleChange} />
                <Field icon="👤" name="last_name" placeholder="Last Name" onChange={handleChange} />
              </motion.div>

              <motion.div variants={ITEM} style={{ marginBottom: 12 }}>
                <Field icon="✉️" name="email" placeholder="Email address" type="email" onChange={handleChange} />
              </motion.div>

              <motion.div variants={ITEM} style={{ marginBottom: 12 }}>
                <Field icon="📱" name="phone" placeholder="Phone number" onChange={handleChange} />
              </motion.div>

              <motion.div variants={ITEM} style={{ marginBottom: 24 }}>
                <Field icon="🔒" name="password" placeholder="Password" type="password" onChange={handleChange} />
              </motion.div>

              <motion.div variants={ITEM}>
                <button
                  onClick={handleSignup}
                  disabled={loading}
                  style={{
                    width: "100%", padding: "14px",
                    background: loading
                      ? "rgba(45, 175, 93, 0.4)"
                      : "linear-gradient(135deg, #166534 0%, #22c55e 100%)",
                    color: "#fff", border: "none", borderRadius: 12,
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 700, fontSize: 15, cursor: loading ? "not-allowed" : "pointer",
                    boxShadow: "0 0 24px rgba(34,197,94,0.3)",
                    transition: "all 0.2s",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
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
                      Creating account…
                    </>
                  ) : "Create Account →"}
                </button>
              </motion.div>

              <motion.p variants={ITEM} style={{
                textAlign: "center", marginTop: 20,
                fontSize: 13, color: "rgba(148,163,184,0.6)",
              }}>
                Already have an account?{" "}
                <Link to="/login" style={{ color: "#22c55e", fontWeight: 600, textDecoration: "none" }}>
                  Sign in
                </Link>
              </motion.p>
            </motion.div>
          </GlassCard>
        </motion.div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}