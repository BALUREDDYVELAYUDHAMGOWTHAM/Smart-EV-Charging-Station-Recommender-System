import { motion } from "framer-motion";

export default function RouteBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Deep gradient base */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(135deg, #050d1a 0%, #0a1628 40%, #081420 70%, #0d1f0d 100%)",
      }} />

      {/* Animated road/circuit SVG */}
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="softglow">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>

          {/* Dashed line pattern for road markings */}
          <pattern id="dash" x="0" y="0" width="40" height="4" patternUnits="userSpaceOnUse">
            <rect x="0" y="1" width="20" height="2" fill="rgba(34,197,94,0.3)" />
          </pattern>
        </defs>

        {/* Main highway arc - large sweeping road */}
        <motion.path
          d="M -100 750 C 200 600, 500 200, 900 400 S 1300 650 1400 500"
          stroke="rgba(34,197,94,0.15)"
          strokeWidth="80"
          fill="none"
          strokeLinecap="round"
        />
        {/* Road center line */}
        <motion.path
          d="M -100 750 C 200 600, 500 200, 900 400 S 1300 650 1400 500"
          stroke="url(#dash)"
          strokeWidth="3"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 3, ease: "easeInOut", delay: 0.3 }}
        />
        {/* Road glow edge */}
        <motion.path
          d="M -100 750 C 200 600, 500 200, 900 400 S 1300 650 1400 500"
          stroke="rgba(34,197,94,0.4)"
          strokeWidth="2"
          fill="none"
          filter="url(#glow)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
        />

        {/* Secondary road branching off */}
        <motion.path
          d="M 300 800 C 400 500, 700 300, 850 100"
          stroke="rgba(34,197,94,0.08)"
          strokeWidth="50"
          fill="none"
        />
        <motion.path
          d="M 300 800 C 400 500, 700 300, 850 100"
          stroke="rgba(34,197,94,0.25)"
          strokeWidth="1.5"
          fill="none"
          filter="url(#glow)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut", delay: 0.8 }}
        />

        {/* Circuit-like connector lines */}
        <motion.path
          d="M 900 400 L 950 400 L 950 300 L 1100 300"
          stroke="rgba(34,197,94,0.35)"
          strokeWidth="1.5"
          fill="none"
          filter="url(#glow)"
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, delay: 1.5 }}
        />
        <motion.path
          d="M 500 200 L 500 150 L 650 150 L 650 80"
          stroke="rgba(34,197,94,0.3)"
          strokeWidth="1.5"
          fill="none"
          filter="url(#glow)"
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, delay: 1.8 }}
        />

        {/* Location pin dots along route */}
        {[
          { cx: 200, cy: 670, delay: 1.0 },
          { cx: 500, cy: 380, delay: 1.5 },
          { cx: 750, cy: 340, delay: 2.0 },
          { cx: 950, cy: 410, delay: 2.4 },
        ].map(({ cx, cy, delay }, i) => (
          <motion.g key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ delay, duration: 0.4, type: "spring" }}>
            <circle cx={cx} cy={cy} r="10" fill="rgba(34,197,94,0.15)" filter="url(#softglow)" />
            <circle cx={cx} cy={cy} r="4" fill="#22c55e" filter="url(#glow)" />
            {/* Pulsing ring */}
            <motion.circle cx={cx} cy={cy} r="10" stroke="#22c55e" strokeWidth="1.5" fill="none"
              initial={{ scale: 1, opacity: 0.7 }}
              animate={{ scale: 2.5, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 2, delay: delay + 0.5, ease: "easeOut" }}
            />
          </motion.g>
        ))}

        {/* Floating EV charge bolt icons */}
        {[
          { x: 120, y: 200, delay: 2.2 },
          { x: 1050, y: 550, delay: 2.5 },
          { x: 680, y: 120, delay: 2.8 },
        ].map(({ x, y, delay }, i) => (
          <motion.text key={i} x={x} y={y} fontSize="22"
            fill="rgba(34,197,94,0.4)" filter="url(#glow)"
            initial={{ opacity: 0, y: y + 10 }}
            animate={{ opacity: 1, y }}
            transition={{ delay, duration: 0.6 }}
          >⚡</motion.text>
        ))}

        {/* Grid overlay — subtle perspective grid */}
        {[0,1,2,3,4,5].map(i => (
          <line key={`h${i}`}
            x1="0" y1={650 + i * 30} x2="1200" y2={650 + i * 30}
            stroke="rgba(34,197,94,0.04)" strokeWidth="1"
          />
        ))}
        {[0,1,2,3,4,5,6,7,8].map(i => (
          <line key={`v${i}`}
            x1={i * 150} y1="600" x2={600 + i * 50} y2="800"
            stroke="rgba(34,197,94,0.04)" strokeWidth="1"
          />
        ))}
      </svg>

      {/* Radial glow behind card */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(34,197,94,0.06) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
    </div>
  );
}