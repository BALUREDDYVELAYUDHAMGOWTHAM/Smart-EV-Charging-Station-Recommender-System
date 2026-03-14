import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import ConfirmModal from "../components/ConfirmModal";

const FONT = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@300;400;500;600&display=swap');`;

const CSS = `
  ${FONT}
  @keyframes glow-pulse {
    0%,100% { box-shadow: 0 0 16px rgba(34,197,94,0.25); }
    50%      { box-shadow: 0 0 36px rgba(34,197,94,0.55); }
  }
  @keyframes dashMove {
    to { stroke-dashoffset: -80; }
  }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }

  /* Search input */
  .trips-search-input {
    width: 100%;
    background: transparent;
    border: none;
    outline: none;
    color: #f1f5f9;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 500;
  }
  .trips-search-input::placeholder { color: rgba(148,163,184,0.35); }

  /* Sort select */
  .trips-sort-select {
    background: transparent;
    border: none;
    outline: none;
    color: #94a3b8;
    font-family: 'DM Sans', sans-serif;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    appearance: none;
    padding-right: 16px;
  }
  .trips-sort-select option { background: #071a14; color: #f1f5f9; }

  /* Responsive 3-col grid → 2 → 1 */
  .trips-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
  }
  @media (max-width: 1100px) {
    .trips-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 640px) {
    .trips-grid { grid-template-columns: 1fr; }
  }
`;

// ── Page background ───────────────────────────────────────────────────────────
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
          <filter id="g1"><feGaussianBlur stdDeviation="3" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <path d="M -100 900 C 300 650 700 250 1100 480 S 1600 750 1700 550"
          stroke="rgba(34,197,94,0.05)" strokeWidth="100" fill="none" />
        <motion.path d="M -100 900 C 300 650 700 250 1100 480 S 1600 750 1700 550"
          stroke="rgba(34,197,94,0.3)" strokeWidth="1.5" fill="none" filter="url(#g1)"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 3, ease: "easeInOut" }} />
        <motion.path d="M -100 900 C 300 650 700 250 1100 480 S 1600 750 1700 550"
          stroke="rgba(34,197,94,0.18)" strokeWidth="1.5" fill="none"
          strokeDasharray="20 15"
          style={{ animation: "dashMove 4s linear infinite" }} />
        <radialGradient id="amb" cx="60%" cy="40%" r="40%">
          <stop offset="0%" stopColor="rgba(34,197,94,0.05)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <rect x="0" y="0" width="1440" height="900" fill="url(#amb)" />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at center, transparent 30%, rgba(5,13,18,0.75) 100%)",
      }} />
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ filtered }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      style={{
        textAlign: "center", padding: "80px 40px",
        border: "1px dashed rgba(34,197,94,0.2)",
        borderRadius: 24,
        background: "rgba(34,197,94,0.02)",
        gridColumn: "1 / -1",
      }}
    >
      <div style={{
        width: 64, height: 64, borderRadius: 18, margin: "0 auto 20px",
        background: "rgba(34,197,94,0.07)",
        border: "1px solid rgba(34,197,94,0.15)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
          stroke="rgba(34,197,94,0.5)" strokeWidth="1.8" strokeLinecap="round">
          {filtered
            ? <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>
            : <><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0"/><path d="M12 8v4l3 3"/></>
          }
        </svg>
      </div>
      <h3 style={{
        fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 800,
        color: "#f1f5f9", marginBottom: 10,
      }}>
        {filtered ? "No matching trips" : "No trips yet"}
      </h3>
      <p style={{ fontSize: 14, color: "rgba(148,163,184,0.5)", maxWidth: 300, margin: "0 auto" }}>
        {filtered
          ? "Try a different search term or clear the filter."
          : "Plan your first EV route and save it — it'll appear here."}
      </p>
    </motion.div>
  );
}

// ── Trip card ─────────────────────────────────────────────────────────────────
function TripCard({ trip, onGo, onDelete, index }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      transition={{ delay: index * 0.06, duration: 0.42, ease: [0.25, 0.46, 0.45, 0.94] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(34,197,94,0.05)" : "rgba(255,255,255,0.025)",
        border: `1px solid ${hovered ? "rgba(34,197,94,0.35)" : "rgba(34,197,94,0.1)"}`,
        borderRadius: 20,
        padding: "24px 22px 20px",
        position: "relative", overflow: "hidden",
        transition: "all 0.22s",
        fontFamily: "'DM Sans', sans-serif",
        display: "flex", flexDirection: "column",
      }}
    >
      {/* Hover shimmer line */}
      {hovered && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 2,
          background: "linear-gradient(90deg,transparent,#22c55e,transparent)",
        }} />
      )}

      {/* Index badge */}
      <div style={{
        position: "absolute", top: 18, right: 18,
        width: 28, height: 28, borderRadius: "50%",
        background: "rgba(34,197,94,0.1)",
        border: "1px solid rgba(34,197,94,0.2)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, fontWeight: 700, color: "#22c55e",
      }}>
        {index + 1}
      </div>

      {/* Route: source → dest */}
      <div style={{ marginBottom: 14, paddingRight: 36 }}>
        {/* Source */}
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
            background: "#1a73e8", boxShadow: "0 0 7px rgba(26,115,232,0.7)",
          }} />
          <span style={{
            fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 700,
            color: "#f1f5f9",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{trip.source_name}</span>
        </div>

        {/* Dashed connector */}
        <div style={{ paddingLeft: 3, marginBottom: 6 }}>
          <div style={{ width: 1.5, height: 14, background: "repeating-linear-gradient(to bottom, rgba(34,197,94,0.5) 0px, rgba(34,197,94,0.5) 3px, transparent 3px, transparent 6px)", margin: "0 3px" }} />
        </div>

        {/* Destination */}
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
            background: "#ea4335", boxShadow: "0 0 7px rgba(234,67,53,0.7)",
          }} />
          <span style={{
            fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 700,
            color: "#f1f5f9",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{trip.destination_name}</span>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {[
          { label: "DISTANCE", value: `${trip.distance_km} km` },
          { label: "DURATION", value: `${trip.duration_minutes} min` },
        ].map(({ label, value }) => (
          <div key={label} style={{
            flex: 1, padding: "9px 12px",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(34,197,94,0.1)",
            borderRadius: 10,
          }}>
            <div style={{
              fontSize: 9, fontWeight: 700, color: "rgba(148,163,184,0.4)",
              letterSpacing: "0.1em", marginBottom: 3,
            }}>{label}</div>
            <div style={{
              fontSize: 15, fontWeight: 800, color: "#22c55e",
              fontFamily: "'Syne', sans-serif",
            }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
        <button
          onClick={() => onGo(trip)}
          style={{
            flex: 1, padding: "10px 14px",
            background: "linear-gradient(135deg,#166534,#22c55e)",
            border: "none", borderRadius: 11,
            color: "#fff", fontWeight: 700, fontSize: 12,
            cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            boxShadow: "0 0 14px rgba(34,197,94,0.22)",
            transition: "box-shadow 0.2s",
            letterSpacing: "0.01em",
          }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = "0 0 26px rgba(34,197,94,0.5)"}
          onMouseLeave={e => e.currentTarget.style.boxShadow = "0 0 14px rgba(34,197,94,0.22)"}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          Go Route
        </button>

        <button
          onClick={() => onDelete(trip.id)}
          style={{
            padding: "10px 14px",
            background: "rgba(239,68,68,0.07)",
            border: "1px solid rgba(239,68,68,0.22)",
            borderRadius: 11,
            color: "#f87171", fontWeight: 600, fontSize: 12,
            cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
            display: "flex", alignItems: "center", gap: 5,
            transition: "all 0.2s",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background   = "rgba(239,68,68,0.16)";
            e.currentTarget.style.borderColor  = "rgba(239,68,68,0.5)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background   = "rgba(239,68,68,0.07)";
            e.currentTarget.style.borderColor  = "rgba(239,68,68,0.22)";
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
          Delete
        </button>
      </div>
    </motion.div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function MyTrips() {
  const [trips, setTrips]                     = useState([]);
  const navigate                              = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTripId, setSelectedTripId]   = useState(null);
  const [loading, setLoading]                 = useState(true);

  // ── NEW: search + sort state ───────────────────────────────────────────────
  const [query, setQuery]   = useState("");
  const [sortBy, setSortBy] = useState("newest"); // newest | distance | duration

  // ── unchanged logic ────────────────────────────────────────────────────────
  const loadTrips = async () => {
    setLoading(true);
    const res = await axios.get("http://localhost:5000/trips");
    setTrips(res.data);
    setLoading(false);
  };

  useEffect(() => { loadTrips(); }, []);

  const deleteTrip = (id) => {
    setSelectedTripId(id);
    setShowDeleteModal(true);
  };

  const confirmDeleteTrip = async () => {
    try {
      await axios.delete(`http://localhost:5000/trips/${selectedTripId}`);
      toast.success("Trip deleted successfully");
      loadTrips();
    } catch {
      toast.error("Failed to delete trip");
    } finally {
      setShowDeleteModal(false);
      setSelectedTripId(null);
    }
  };

  const goToRoute = (trip) => navigate("/map", { state: trip });
  // ──────────────────────────────────────────────────────────────────────────

  // ── filtered + sorted trips (derived, no new state) ───────────────────────
  const displayedTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = q
      ? trips.filter(t =>
          t.source_name.toLowerCase().includes(q) ||
          t.destination_name.toLowerCase().includes(q)
        )
      : [...trips];

    if (sortBy === "distance")  result.sort((a, b) => b.distance_km - a.distance_km);
    if (sortBy === "duration")  result.sort((a, b) => b.duration_minutes - a.duration_minutes);
    // "newest" keeps server order (default)

    return result;
  }, [trips, query, sortBy]);

  const isFiltered = query.trim().length > 0;

  return (
    <>
      <style>{CSS}</style>

      <div style={{
        minHeight: "100vh", position: "relative",
        fontFamily: "'DM Sans', sans-serif",
        background: "#050d12",
      }}>
        <PageBackground />

        <div style={{
          position: "relative", zIndex: 1,
          maxWidth: 1280, margin: "0 auto",
          padding: "40px 32px 80px",
        }}>

          {/* ── Page header ── */}
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ marginBottom: 32 }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: "linear-gradient(135deg,#166534,#22c55e)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 20px rgba(34,197,94,0.4)",
                animation: "glow-pulse 3s ease-in-out infinite",
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                  stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div>
                <h1 style={{
                  fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 900,
                  color: "#f1f5f9", letterSpacing: "-0.02em", lineHeight: 1,
                }}>My Trips</h1>
                <p style={{ fontSize: 13, color: "rgba(148,163,184,0.5)", marginTop: 3 }}>
                  Your saved EV routes
                </p>
              </div>
            </div>

            {/* Count badge */}
            {!loading && trips.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                style={{ display: "inline-flex", marginTop: 10 }}
              >
                <div style={{
                  padding: "5px 14px",
                  background: "rgba(34,197,94,0.1)",
                  border: "1px solid rgba(34,197,94,0.25)",
                  borderRadius: 999, fontSize: 12, fontWeight: 700, color: "#22c55e",
                }}>
                  {trips.length} route{trips.length !== 1 ? "s" : ""} saved
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* ── Search + sort toolbar ── */}
          {!loading && trips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              style={{
                display: "flex", gap: 12, marginBottom: 28,
                flexWrap: "wrap", alignItems: "center",
              }}
            >
              {/* Search box */}
              <div style={{
                flex: "1 1 260px",
                display: "flex", alignItems: "center", gap: 10,
                padding: "11px 16px",
                background: "rgba(255,255,255,0.03)",
                border: `1px solid ${query ? "rgba(34,197,94,0.45)" : "rgba(34,197,94,0.15)"}`,
                borderRadius: 13,
                transition: "border-color 0.2s",
                boxShadow: query ? "0 0 18px rgba(34,197,94,0.1)" : "none",
              }}>
                {/* Search icon */}
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                  stroke="rgba(34,197,94,0.55)" strokeWidth="2.2" strokeLinecap="round" style={{ flexShrink: 0 }}>
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>

                <input
                  className="trips-search-input"
                  placeholder="Search by city or destination..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />

                {/* Clear button */}
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    style={{
                      width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                      background: "rgba(148,163,184,0.15)",
                      border: "none", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "rgba(148,163,184,0.7)",
                      fontSize: 13, lineHeight: 1, padding: 0,
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(148,163,184,0.3)"}
                    onMouseLeave={e => e.currentTarget.style.background = "rgba(148,163,184,0.15)"}
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Sort control */}
              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "11px 16px",
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(34,197,94,0.15)",
                borderRadius: 13,
                flexShrink: 0,
              }}>
                {/* Sort icon */}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="rgba(34,197,94,0.55)" strokeWidth="2.2" strokeLinecap="round" style={{ flexShrink: 0 }}>
                  <line x1="8" y1="6" x2="21" y2="6"/>
                  <line x1="8" y1="12" x2="21" y2="12"/>
                  <line x1="8" y1="18" x2="21" y2="18"/>
                  <line x1="3" y1="6"  x2="3.01" y2="6"/>
                  <line x1="3" y1="12" x2="3.01" y2="12"/>
                  <line x1="3" y1="18" x2="3.01" y2="18"/>
                </svg>
                <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(148,163,184,0.4)", letterSpacing: "0.08em" }}>
                  SORT
                </span>
                <div style={{ position: "relative" }}>
                  <select
                    className="trips-sort-select"
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                  >
                    <option value="newest">Newest</option>
                    <option value="distance">Longest Distance</option>
                    <option value="duration">Longest Duration</option>
                  </select>
                  {/* Dropdown chevron */}
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                    stroke="rgba(34,197,94,0.5)" strokeWidth="2.5"
                    style={{ position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              </div>

              {/* Results count when filtered */}
              {isFiltered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                  style={{
                    padding: "5px 13px",
                    background: "rgba(34,197,94,0.08)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    borderRadius: 999,
                    fontSize: 12, fontWeight: 700, color: "#22c55e",
                    flexShrink: 0,
                  }}
                >
                  {displayedTrips.length} result{displayedTrips.length !== 1 ? "s" : ""}
                </motion.div>
              )}
            </motion.div>
          )}

          {/* ── Loading skeleton ── */}
          {loading && (
            <div className="trips-grid">
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  height: 210, borderRadius: 20,
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(34,197,94,0.08)",
                  animation: "pulse 1.5s ease-in-out infinite",
                  animationDelay: `${i * 0.15}s`,
                }} />
              ))}
            </div>
          )}

          {/* ── Trips grid ── */}
          {!loading && (
            <div className="trips-grid">
              <AnimatePresence mode="popLayout">
                {displayedTrips.length === 0
                  ? <EmptyState filtered={isFiltered} />
                  : displayedTrips.map((trip, i) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        index={i}
                        onGo={goToRoute}
                        onDelete={deleteTrip}
                      />
                    ))
                }
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* ── Confirm delete modal ── */}
        <ConfirmModal
          isOpen={showDeleteModal}
          title="Delete Trip"
          message="Are you sure you want to delete this trip? This cannot be undone."
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={confirmDeleteTrip}
          onCancel={() => setShowDeleteModal(false)}
        />
      </div>
    </>
  );
}