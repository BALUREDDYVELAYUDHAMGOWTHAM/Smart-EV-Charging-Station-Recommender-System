import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  ZoomControl,
} from "react-leaflet";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import ConfirmModal from "./ConfirmModal";

// ─── Injected styles ──────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  .ev-map-sidebar, .ev-map-sidebar * { box-sizing: border-box; }
  .ev-map-sidebar { font-family: 'DM Sans', sans-serif; }

  @keyframes ev-spin    { to { transform: rotate(360deg); } }
  @keyframes ev-glow    { 0%,100%{box-shadow:0 0 14px rgba(34,197,94,0.3)} 50%{box-shadow:0 0 32px rgba(34,197,94,0.65)} }
  @keyframes ev-fadein  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }

  .ev-input {
    width: 100%;
    padding: 10px 13px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(34,197,94,0.18);
    border-radius: 10px;
    color: #f1f5f9;
    font-size: 13px;
    font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    transition: border-color 0.2s, background 0.2s;
    outline: none;
  }
  .ev-input::placeholder { color: rgba(148,163,184,0.4); }
  .ev-input:focus {
    border-color: rgba(34,197,94,0.6);
    background: rgba(34,197,94,0.06);
  }
  .ev-input:disabled { opacity: 0.4; cursor: not-allowed; }

  .ev-select {
    width: 100%;
    padding: 10px 13px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(34,197,94,0.18);
    border-radius: 10px;
    color: #f1f5f9;
    font-size: 13px;
    font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    outline: none;
    cursor: pointer;
    transition: border-color 0.2s;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='rgba(34,197,94,0.6)' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
  }
  .ev-select:focus { border-color: rgba(34,197,94,0.6); }
  .ev-select option { background: #0a1a14; color: #f1f5f9; }

  /* Leaflet popup dark theme */
  .leaflet-popup-content-wrapper {
    background: rgba(5,18,12,0.97) !important;
    border: 1px solid rgba(34,197,94,0.25) !important;
    border-radius: 16px !important;
    box-shadow: 0 12px 40px rgba(0,0,0,0.7) !important;
    padding: 0 !important;
    overflow: hidden !important;
  }
  .leaflet-popup-content {
    margin: 0 !important;
    width: auto !important;
    color: #f1f5f9;
    font-family: 'DM Sans', sans-serif;
  }
  .leaflet-popup-tip-container { display: none !important; }
  .leaflet-popup-close-button {
    color: rgba(148,163,184,0.5) !important;
    font-size: 20px !important;
    top: 8px !important;
    right: 10px !important;
    z-index: 10;
    transition: color 0.2s;
  }
  .leaflet-popup-close-button:hover { color: #22c55e !important; }
`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const makeIcon = (bg, letter, size = 32) =>
  L.divIcon({
    className: "",
    html: `<div style="
      width:${size}px;height:${size}px;
      border-radius:50% 50% 50% 0;transform:rotate(-45deg);
      background:${bg};border:2px solid rgba(255,255,255,0.9);
      box-shadow:0 3px 10px rgba(0,0,0,0.45);
      display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);font-size:${Math.round(size*0.36)}px;
        font-weight:800;color:#fff;font-family:'DM Sans',sans-serif;line-height:1">${letter}</span>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size - 4],
  });

const stationIcon = makeIcon("#22c55e", "E", 30);
const bestIcon    = makeIcon("#f59e0b", "B", 34);
const sourceIcon  = makeIcon("#1a73e8", "A", 30);
const destIcon    = makeIcon("#ea4335", "B", 30);

// ─── Helpers (unchanged) ──────────────────────────────────────────────────────
const formatDuration = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

const haversine = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const minDistanceToRoute = (station, route) => {
  let min = Infinity;
  for (let i = 0; i < route.length; i += 3) {
    const d = haversine(route[i][0], route[i][1], station.latitude, station.longitude);
    if (d < min) min = d;
  }
  return min;
};

// ─── RouteLabel (logic unchanged, styled) ────────────────────────────────────
function RouteLabel({ coords, distance, duration }) {
  const map = useMap();
  const ref = useRef(null);

  useEffect(() => {
    if (!coords?.length) return;
    const mid = coords[Math.floor(coords.length / 2)];
    const icon = L.divIcon({
      className: "",
      html: `<div style="
        background:rgba(5,13,18,0.93);color:#f1f5f9;
        padding:5px 14px;border-radius:20px;font-size:12px;font-weight:700;
        white-space:nowrap;font-family:'DM Sans',sans-serif;
        box-shadow:0 2px 14px rgba(0,0,0,0.55);
        border:1px solid rgba(34,197,94,0.4);
        display:inline-flex;align-items:center;gap:10px;">
        <span style="color:#22c55e;font-weight:800">${distance}</span>
        <span style="width:1px;height:11px;background:rgba(34,197,94,0.3);display:inline-block"></span>
        <span>${duration}</span>
      </div>`,
      iconAnchor: [65, 14],
    });
    const marker = L.marker(mid, { icon, interactive: false, zIndexOffset: 500 }).addTo(map);
    ref.current = marker;
    return () => { if (marker) map.removeLayer(marker); };
  }, [coords, distance, duration, map]);

  return null;
}

// ─── Station popup content ────────────────────────────────────────────────────
function StationPopup({ station, onMakeDestination }) {
  const availability = Math.round((station.available_slots / station.total_slots) * 100);
  const availColor   = availability > 60 ? "#22c55e" : availability > 30 ? "#f59e0b" : "#ef4444";

  return (
    <div style={{ width: 256, padding: "16px 18px 14px", fontFamily: "'DM Sans', sans-serif" }}>

      {/* Header */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: station.status === "Active" ? "#22c55e" : "#ef4444",
            boxShadow: `0 0 6px ${station.status === "Active" ? "#22c55e" : "#ef4444"}`,
          }} />
          <span style={{ fontSize: 10, fontWeight: 700, color: "rgba(148,163,184,0.5)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            {station.status || "Station"}
          </span>
        </div>
        <div style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 15, fontWeight: 800,
          color: "#f1f5f9", letterSpacing: "-0.01em", lineHeight: 1.3,
        }}>
          {station.name}
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: "rgba(34,197,94,0.1)", marginBottom: 12 }} />

      {/* Info grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 12px", marginBottom: 12 }}>

        <div style={infoCell}>
          <span style={infoLabel}>SPEED</span>
          <span style={{ ...infoValue, color: "#22c55e" }}>{station.charging_speed_kw} kW</span>
        </div>

        {station.price_per_kwh && (
          <div style={infoCell}>
            <span style={infoLabel}>PRICE</span>
            <span style={infoValue}>Rs.{station.price_per_kwh}/kWh</span>
          </div>
        )}

        <div style={infoCell}>
          <span style={infoLabel}>CONNECTORS</span>
          <span style={infoValue}>{station.connectors?.join(", ")}</span>
        </div>

        {station.opening_time && station.closing_time && (
          <div style={infoCell}>
            <span style={infoLabel}>HOURS</span>
            <span style={infoValue}>
              {station.opening_time.split(":").slice(0, 2).join(":")} –{" "}
              {station.closing_time.split(":").slice(0, 2).join(":")}
            </span>
          </div>
        )}
      </div>

      {/* Availability bar */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: "rgba(148,163,184,0.45)", letterSpacing: "0.08em" }}>
            AVAILABILITY
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: availColor }}>
            {station.available_slots}/{station.total_slots} slots
          </span>
        </div>
        <div style={{ height: 5, background: "rgba(255,255,255,0.07)", borderRadius: 3, overflow: "hidden" }}>
          <div style={{
            height: "100%", width: `${availability}%`,
            background: `linear-gradient(90deg, ${availColor}99, ${availColor})`,
            borderRadius: 3, transition: "width 0.6s ease",
          }} />
        </div>
      </div>

      {/* Make destination button */}
      <button
        onClick={() => onMakeDestination(station)}
        style={{
          width: "100%", padding: "9px 14px",
          background: "linear-gradient(135deg, #166534, #22c55e)",
          border: "none", borderRadius: 10,
          color: "#fff", fontFamily: "'DM Sans', sans-serif",
          fontWeight: 700, fontSize: 13, cursor: "pointer",
          boxShadow: "0 0 16px rgba(34,197,94,0.25)",
          transition: "box-shadow 0.2s",
          letterSpacing: "0.01em",
        }}
        onMouseEnter={e => e.currentTarget.style.boxShadow = "0 0 28px rgba(34,197,94,0.5)"}
        onMouseLeave={e => e.currentTarget.style.boxShadow = "0 0 16px rgba(34,197,94,0.25)"}
      >
        Set as Destination
      </button>
    </div>
  );
}

const infoCell  = { display: "flex", flexDirection: "column", gap: 2 };
const infoLabel = { fontSize: 9, fontWeight: 700, color: "rgba(148,163,184,0.4)", letterSpacing: "0.1em" };
const infoValue = { fontSize: 12, fontWeight: 600, color: "#e2e8f0", lineHeight: 1.3 };

// ─── Main Component ───────────────────────────────────────────────────────────
export default function MapView() {
  const location = useLocation();

  // ── All state (unchanged) ──────────────────────────────────────────────────
  const [sourceMode, setSourceMode]           = useState("manual");
  const [source, setSource]                   = useState("");
  const [destination, setDestination]         = useState("");
  const [showAddModal, setShowAddModal]       = useState(false);
  const [srcCoords, setSrcCoords]             = useState(null);
  const [destCoords, setDestCoords]           = useState(null);
  const [routeCoords, setRouteCoords]         = useState([]);
  const [routeMeta, setRouteMeta]             = useState(null);
  const [stations, setStations]               = useState([]);
  const [filteredStations, setFilteredStations] = useState([]);
  const [selectedConnector, setSelectedConnector] = useState("ALL");
  const [bestStation, setBestStation]         = useState(null);
  const [routeActive, setRouteActive]         = useState(false);
  const [loading, setLoading]                 = useState(false);

  // ── All effects & handlers (100% unchanged) ────────────────────────────────
  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const coords = [pos.coords.latitude, pos.coords.longitude];
      setSrcCoords(coords);
    });
  }, []);

  useEffect(() => {
    axios.get("http://localhost:5000/stations").then((res) => {
      setStations(res.data);
      setFilteredStations([]);
    });
  }, []);

  useEffect(() => {
    if (location.state) {
      const trip = location.state;
      const src  = [trip.source_lat, trip.source_lng];
      const dest = [trip.dest_lat, trip.dest_lng];

      setSource(trip.source_name);
      setDestination(trip.destination_name);
      setSrcCoords(src);
      setDestCoords(dest);

      (async () => {
        const res = await axios.post("http://localhost:5000/route", { start: src, end: dest });
        const route   = res.data.features[0];
        const coords  = route.geometry.coordinates.map((c) => [c[1], c[0]]);
        const summary = route.properties.summary;
        setRouteCoords(coords);
        setRouteMeta({
          distance: `${(summary.distance / 1000).toFixed(1)} km`,
          duration: formatDuration(summary.duration),
        });
        const connectorFiltered =
          selectedConnector === "ALL"
            ? stations
            : stations.filter((s) => s.connectors.includes(selectedConnector));
        rankStations(coords, connectorFiltered);
        setRouteActive(true);
      })();
    }
  }, [location.state]);

  const geocode = async (place) => {
    const res = await axios.get("https://nominatim.openstreetmap.org/search", {
      params: { q: place, format: "json", limit: 1 },
    });
    if (!res.data.length) return null;
    return [parseFloat(res.data[0].lat), parseFloat(res.data[0].lon)];
  };

  const rankStations = (route, list) => {
    const nearby = list.filter((s) => minDistanceToRoute(s, route) <= 20);
    const ranked = nearby
      .map((s) => {
        const d            = minDistanceToRoute(s, route);
        const availability = s.available_slots / s.total_slots;
        const speed        = s.charging_speed_kw / 150;
        return { ...s, score: 0.4 * (1 / (d + 1)) + 0.3 * availability + 0.2 * speed };
      })
      .sort((a, b) => b.score - a.score);
    setFilteredStations(ranked);
    setBestStation(ranked[0] || null);
  };

  const makeDestination = async (station) => {
    if (!srcCoords || !Array.isArray(srcCoords)) {
      toast.error("Source location not available");
      return;
    }
    try {
      const dest = [station.latitude, station.longitude];
      setDestination(station.name);
      setDestCoords(dest);
      const res     = await axios.post("http://localhost:5000/route", { start: srcCoords, end: dest });
      const route   = res.data.features[0];
      const coords  = route.geometry.coordinates.map((c) => [c[1], c[0]]);
      const summary = route.properties.summary;
      setRouteCoords(coords);
      setRouteMeta({
        distance: `${(summary.distance / 1000).toFixed(1)} km`,
        duration: formatDuration(summary.duration),
      });
      const connectorFiltered =
        selectedConnector === "ALL"
          ? stations
          : stations.filter((s) => s.connectors.includes(selectedConnector));
      rankStations(coords, connectorFiltered);
      setRouteActive(true);
      toast.success("New route calculated");
    } catch {
      toast.error("Failed to create new route");
    }
  };

  const handleRoute = async () => {
    if (!destination.trim()) return;
    setLoading(true);
    setRouteActive(false);
    setFilteredStations([]);
    setBestStation(null);
    try {
      let src;
      if (sourceMode === "gps") {
        src = srcCoords;
      } else {
        if (!source.trim()) return;
        src = await geocode(source);
      }
      const dest = await geocode(destination);
      if (!src || !dest) return;
      setSrcCoords(src);
      setDestCoords(dest);
      const res     = await axios.post("http://localhost:5000/route", { start: src, end: dest });
      const route   = res.data.features[0];
      const coords  = route.geometry.coordinates.map((c) => [c[1], c[0]]);
      const summary = route.properties.summary;
      setRouteCoords(coords);
      setRouteMeta({
        distance: `${(summary.distance / 1000).toFixed(1)} km`,
        duration: formatDuration(summary.duration),
      });
      const connectorFiltered =
        selectedConnector === "ALL"
          ? stations
          : stations.filter((s) => s.connectors.includes(selectedConnector));
      rankStations(coords, connectorFiltered);
      setRouteActive(true);
    } finally {
      setLoading(false);
    }
  };

  const swapLocations = async () => {
    if (!source && !destination) return;
    const tempSource = source;
    setSource(destination);
    setDestination(tempSource);
    const tempCoords = srcCoords;
    setSrcCoords(destCoords);
    setDestCoords(tempCoords);
    if (srcCoords && destCoords) {
      try {
        const res     = await axios.post("http://localhost:5000/route", { start: destCoords, end: srcCoords });
        const route   = res.data.features[0];
        const coords  = route.geometry.coordinates.map((c) => [c[1], c[0]]);
        const summary = route.properties.summary;
        setRouteCoords(coords);
        setRouteMeta({
          distance: `${(summary.distance / 1000).toFixed(1)} km`,
          duration: formatDuration(summary.duration),
        });
        const connectorFiltered =
          selectedConnector === "ALL"
            ? stations
            : stations.filter((s) => s.connectors.includes(selectedConnector));
        rankStations(coords, connectorFiltered);
        setRouteActive(true);
        toast.success("Source and destination swapped");
      } catch {
        toast.error("Route recalculation failed");
      }
    }
  };

  const saveTrip = () => {
    if (!routeMeta || !srcCoords || !destCoords) return;
    setShowAddModal(true);
  };

  const confirmSaveTrip = async () => {
    try {
      await axios.post("http://localhost:5000/trips", {
        source_name:       source,
        destination_name:  destination,
        source_lat:        srcCoords[0],
        source_lng:        srcCoords[1],
        dest_lat:          destCoords[0],
        dest_lng:          destCoords[1],
        distance_km:       parseFloat(routeMeta.distance),
        duration_minutes:  parseInt(routeMeta.duration),
      });
      toast.success("Trip saved successfully");
    } catch (err) {
      if (err.response?.status === 409) {
        toast("Trip already saved", { icon: "⚡" });
      } else {
        toast.error("Failed to save trip");
      }
    } finally {
      setShowAddModal(false);
    }
  };

  useEffect(() => {
    if (!routeActive || !routeCoords.length) return;
    const connectorFiltered =
      selectedConnector === "ALL"
        ? stations
        : stations.filter((s) => s.connectors.includes(selectedConnector));
    rankStations(routeCoords, connectorFiltered);
  }, [selectedConnector]);

  // ── Shared sidebar style values ────────────────────────────────────────────
  const S = {
    sidebar: {
      position: "absolute", top: 16, left: 16, zIndex: 1000,
      width: 300,
      background: "rgba(5,13,18,0.95)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      border: "1px solid rgba(34,197,94,0.18)",
      borderRadius: 20,
      boxShadow: "0 8px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.04)",
      overflow: "hidden",
    },
    header: {
      background: "linear-gradient(135deg, rgba(22,101,52,0.8), rgba(34,197,94,0.15))",
      borderBottom: "1px solid rgba(34,197,94,0.15)",
      padding: "16px 18px 14px",
    },
    body: { padding: "16px 16px 14px" },
    label: {
      display: "block", fontSize: 10, fontWeight: 700,
      color: "rgba(148,163,184,0.45)", letterSpacing: "0.1em",
      textTransform: "uppercase", marginBottom: 6,
    },
  };

  return (
    <>
      <style>{STYLES}</style>

      <div style={{ position: "relative", height: "100vh", width: "100%" }}>

        {/* ── Sidebar ─────────────────────────────────────────────────── */}
        <div className="ev-map-sidebar" style={S.sidebar}>

          {/* Header */}
          <div style={S.header}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 34, height: 34, borderRadius: 9,
                background: "linear-gradient(135deg,#166534,#22c55e)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, flexShrink: 0,
                animation: "ev-glow 3s ease-in-out infinite",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </div>
              <div>
                <div style={{
                  fontFamily: "'Syne', sans-serif", fontWeight: 800,
                  fontSize: 15, color: "#f1f5f9", letterSpacing: "-0.01em",
                }}>Smart EV Navigator</div>
                <div style={{ fontSize: 11, color: "rgba(148,163,184,0.55)", marginTop: 1 }}>
                  Find charging stations along your route
                </div>
              </div>
            </div>
          </div>

          {/* Body */}
          <div style={S.body}>

            {/* Source mode toggle */}
            <div style={{ marginBottom: 12 }}>
              <span style={S.label}>Source Mode</span>
              <div style={{
                display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6,
              }}>
                {[
                  { mode: "gps",    label: "My Location" },
                  { mode: "manual", label: "Enter City"  },
                ].map(({ mode, label }) => {
                  const active = sourceMode === mode;
                  return (
                    <button
                      key={mode}
                      onClick={() => setSourceMode(mode)}
                      style={{
                        padding: "8px 10px",
                        borderRadius: 9, border: "none", cursor: "pointer",
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: 12, fontWeight: 700,
                        transition: "all 0.2s",
                        background: active
                          ? "linear-gradient(135deg,#166534,#22c55e)"
                          : "rgba(255,255,255,0.05)",
                        color: active ? "#fff" : "rgba(148,163,184,0.6)",
                        border: active
                          ? "1px solid rgba(34,197,94,0.4)"
                          : "1px solid rgba(255,255,255,0.08)",
                        boxShadow: active ? "0 0 14px rgba(34,197,94,0.3)" : "none",
                      }}
                    >{label}</button>
                  );
                })}
              </div>
            </div>

            {/* Source input */}
            {sourceMode === "manual" && (
              <div style={{ marginBottom: 10 }}>
                <span style={S.label}>Source</span>
                <input
                  className="ev-input"
                  placeholder="Enter source city"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
              </div>
            )}

            {/* Destination + swap row */}
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={S.label}>Destination</span>
                {/* Swap button */}
                <button
                  onClick={swapLocations}
                  title="Swap source and destination"
                  style={{
                    width: 26, height: 26, borderRadius: 7,
                    background: "rgba(34,197,94,0.08)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(34,197,94,0.18)";
                    e.currentTarget.style.borderColor = "rgba(34,197,94,0.5)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(34,197,94,0.08)";
                    e.currentTarget.style.borderColor = "rgba(34,197,94,0.2)";
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="17 1 21 5 17 9" />
                    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                    <polyline points="7 23 3 19 7 15" />
                    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                  </svg>
                </button>
              </div>
              <input
                className="ev-input"
                placeholder="Enter destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRoute()}
              />
            </div>

            {/* Connector filter */}
            <div style={{ marginBottom: 14 }}>
              <span style={S.label}>Connector Type</span>
              <select
                className="ev-select"
                value={selectedConnector}
                onChange={(e) => setSelectedConnector(e.target.value)}
              >
                <option value="ALL">All Connectors</option>
                <option value="CCS2">CCS2</option>
                <option value="Type2">Type2</option>
                <option value="GB/T">GB/T</option>
              </select>
            </div>

            {/* Find Route button */}
            <button
              onClick={handleRoute}
              disabled={loading}
              style={{
                width: "100%", padding: "11px 16px",
                background: loading
                  ? "rgba(34,197,94,0.3)"
                  : "linear-gradient(135deg,#166534,#22c55e)",
                border: "none", borderRadius: 11,
                color: "#fff", fontFamily: "'DM Sans', sans-serif",
                fontWeight: 700, fontSize: 14,
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 0 22px rgba(34,197,94,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "all 0.2s", letterSpacing: "0.01em",
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.boxShadow = "0 0 36px rgba(34,197,94,0.55)"; }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.boxShadow = "0 0 22px rgba(34,197,94,0.3)"; }}
            >
              {loading ? (
                <>
                  <span style={{
                    width: 15, height: 15,
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderTopColor: "#fff",
                    borderRadius: "50%",
                    display: "inline-block",
                    animation: "ev-spin 0.7s linear infinite",
                  }} />
                  Fetching Route…
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                  Find Route
                </>
              )}
            </button>
          </div>

          {/* Route meta + save */}
          {routeMeta && (
            <div style={{
              borderTop: "1px solid rgba(34,197,94,0.1)",
              padding: "12px 16px 14px",
              animation: "ev-fadein 0.3s ease",
            }}>
              {/* Distance / duration pills */}
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                {[
                  { label: "Distance", val: routeMeta.distance },
                  { label: "Duration", val: routeMeta.duration },
                ].map(({ label, val }) => (
                  <div key={label} style={{
                    flex: 1, textAlign: "center",
                    background: "rgba(34,197,94,0.07)",
                    border: "1px solid rgba(34,197,94,0.18)",
                    borderRadius: 10, padding: "7px 6px",
                  }}>
                    <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(148,163,184,0.4)", letterSpacing: "0.1em", marginBottom: 2 }}>
                      {label.toUpperCase()}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#22c55e", fontFamily: "'Syne', sans-serif" }}>
                      {val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Station count */}
              {routeActive && (
                <div style={{
                  marginBottom: 10, padding: "7px 10px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(34,197,94,0.1)",
                  borderRadius: 9, fontSize: 12,
                  color: "rgba(148,163,184,0.6)",
                  display: "flex", justifyContent: "space-between",
                }}>
                  <span>Stations along route</span>
                  <strong style={{ color: "#22c55e" }}>{filteredStations.length} found</strong>
                </div>
              )}

              {/* Save trip button */}
              <button
                onClick={saveTrip}
                style={{
                  width: "100%", padding: "10px 14px",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(34,197,94,0.25)",
                  borderRadius: 11,
                  color: "#22c55e", fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 700, fontSize: 13, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "rgba(34,197,94,0.1)";
                  e.currentTarget.style.borderColor = "rgba(34,197,94,0.45)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                  e.currentTarget.style.borderColor = "rgba(34,197,94,0.25)";
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/>
                  <polyline points="7 3 7 8 15 8"/>
                </svg>
                Save This Trip
              </button>
            </div>
          )}

          {/* Legend */}
          <div style={{
            borderTop: "1px solid rgba(34,197,94,0.08)",
            padding: "8px 16px 10px",
            display: "flex", gap: 14, flexWrap: "wrap",
          }}>
            {[
              { color: "#1a73e8", label: "Source" },
              { color: "#ea4335", label: "Dest" },
              { color: "#f59e0b", label: "Best Station" },
              { color: "#22c55e", label: "Station" },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: color, boxShadow: `0 0 5px ${color}80`,
                }} />
                <span style={{ fontSize: 11, color: "rgba(148,163,184,0.45)", fontWeight: 500 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Map ─────────────────────────────────────────────────────── */}
        <MapContainer
          center={srcCoords || [20.5937, 78.9629]}
          zoom={srcCoords ? 10 : 5}
          zoomControl={false}
          style={{ height: "100%", width: "100%" }}
        >
          <ZoomControl position="topright" />
          <TileLayer
            attribution="© OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {routeCoords.length > 0 && (
            <>
              <Polyline positions={routeCoords} color="#22c55e" weight={6} opacity={0.9} />
              <RouteLabel
                coords={routeCoords}
                distance={routeMeta?.distance}
                duration={routeMeta?.duration}
              />
            </>
          )}

          {srcCoords && (
            <Marker position={srcCoords} icon={sourceIcon}>
              <Popup>
                <div style={{ padding: "12px 14px", fontFamily: "'DM Sans', sans-serif" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "rgba(148,163,184,0.4)", letterSpacing: "0.1em", marginBottom: 4 }}>SOURCE</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>{source || "Current Location"}</div>
                </div>
              </Popup>
            </Marker>
          )}

          {destCoords && (
            <Marker position={destCoords} icon={destIcon}>
              <Popup>
                <div style={{ padding: "12px 14px", fontFamily: "'DM Sans', sans-serif" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "rgba(148,163,184,0.4)", letterSpacing: "0.1em", marginBottom: 4 }}>DESTINATION</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>{destination || "Destination"}</div>
                </div>
              </Popup>
            </Marker>
          )}

          {routeActive &&
            filteredStations.map((station) => (
              <Marker
                key={station.id}
                position={[station.latitude, station.longitude]}
                icon={bestStation?.id === station.id ? bestIcon : stationIcon}
              >
                <Popup minWidth={256}>
                  <StationPopup station={station} onMakeDestination={makeDestination} />
                </Popup>
              </Marker>
            ))}
        </MapContainer>

        {/* ── Confirm modal ────────────────────────────────────────── */}
        <ConfirmModal
          isOpen={showAddModal}
          title="Save Trip"
          message="Save this route to My Trips?"
          confirmText="Save"
          cancelText="Cancel"
          onConfirm={confirmSaveTrip}
          onCancel={() => setShowAddModal(false)}
        />
      </div>
    </>
  );
}