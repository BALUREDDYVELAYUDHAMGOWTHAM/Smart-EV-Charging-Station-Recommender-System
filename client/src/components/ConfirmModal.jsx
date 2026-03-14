import { useEffect } from "react";

const MODAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  @keyframes ev-modal-in {
    from { opacity: 0; transform: scale(0.95) translateY(8px); }
    to   { opacity: 1; transform: scale(1)    translateY(0);   }
  }
  @keyframes ev-backdrop-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
`;

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText  = "Cancel",
  onConfirm,
  onCancel,
}) {
  // ── logic unchanged ────────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
  }, [isOpen]);

  if (!isOpen) return null;
  // ──────────────────────────────────────────────────────────────────────────

  return (
    <>
      <style>{MODAL_CSS}</style>

      {/* Backdrop */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 4000,
        background: "rgba(5,13,18,0.75)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
        animation: "ev-backdrop-in 0.2s ease",
      }}>

        {/* Modal card */}
        <div style={{
          width: "100%", maxWidth: 380,
          background: "rgba(7,20,14,0.98)",
          border: "1px solid rgba(34,197,94,0.22)",
          borderRadius: 20,
          boxShadow: "0 24px 60px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.04)",
          overflow: "hidden",
          animation: "ev-modal-in 0.25s cubic-bezier(0.25,0.46,0.45,0.94)",
          fontFamily: "'DM Sans', sans-serif",
        }}>

          {/* Top accent line */}
          <div style={{
            height: 2,
            background: "linear-gradient(90deg, transparent, #22c55e, transparent)",
          }} />

          {/* Content */}
          <div style={{ padding: "26px 28px 24px" }}>

            {/* Icon + title */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div style={{
                width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                background: "linear-gradient(135deg, #166534, #22c55e)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 16px rgba(34,197,94,0.35)",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <h3 style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: 17, fontWeight: 800,
                color: "#f1f5f9", letterSpacing: "-0.01em",
                margin: 0,
              }}>
                {title}
              </h3>
            </div>

            {/* Message */}
            <p style={{
              fontSize: 14, color: "rgba(148,163,184,0.7)",
              lineHeight: 1.6, margin: "0 0 22px",
              paddingLeft: 50,
            }}>
              {message}
            </p>

            {/* Divider */}
            <div style={{ height: 1, background: "rgba(34,197,94,0.1)", marginBottom: 18 }} />

            {/* Buttons */}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              {/* Cancel */}
              <button
                onClick={onCancel}
                style={{
                  padding: "9px 20px",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 10,
                  color: "rgba(148,163,184,0.75)",
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 600, fontSize: 13,
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.color = "#f1f5f9";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                  e.currentTarget.style.color = "rgba(148,163,184,0.75)";
                }}
              >
                {cancelText}
              </button>

              {/* Confirm */}
              <button
                onClick={onConfirm}
                style={{
                  padding: "9px 22px",
                  background: "linear-gradient(135deg, #166534, #22c55e)",
                  border: "none",
                  borderRadius: 10,
                  color: "#fff",
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 700, fontSize: 13,
                  cursor: "pointer",
                  boxShadow: "0 0 16px rgba(34,197,94,0.3)",
                  transition: "box-shadow 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 0 28px rgba(34,197,94,0.55)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = "0 0 16px rgba(34,197,94,0.3)"}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}