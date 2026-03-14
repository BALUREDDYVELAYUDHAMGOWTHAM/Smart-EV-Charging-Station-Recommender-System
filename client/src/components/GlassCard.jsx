export default function GlassCard({ children }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)",
      backdropFilter: "blur(24px)",
      WebkitBackdropFilter: "blur(24px)",
      border: "1px solid rgba(34,197,94,0.2)",
      borderRadius: 24,
      padding: "40px 44px",
      width: "100%",
      maxWidth: 440,
      boxShadow: "0 0 0 1px rgba(34,197,94,0.05), 0 32px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Top-left corner accent */}
      <div style={{
        position: "absolute", top: 0, left: 0,
        width: 80, height: 80,
        background: "radial-gradient(circle at top left, rgba(34,197,94,0.15), transparent 70%)",
        pointerEvents: "none",
      }} />
      {/* Bottom-right corner accent */}
      <div style={{
        position: "absolute", bottom: 0, right: 0,
        width: 100, height: 100,
        background: "radial-gradient(circle at bottom right, rgba(34,197,94,0.08), transparent 70%)",
        pointerEvents: "none",
      }} />
      {children}
    </div>
  );
}