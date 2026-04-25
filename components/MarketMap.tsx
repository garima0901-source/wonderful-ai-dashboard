"use client";

import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const ACTIVE_ISO = ["USA", "CAN", "GBR", "DEU", "FRA", "AUS", "NLD", "IRL", "CHE", "SWE", "NOR", "DNK", "BEL", "AUT", "FIN", "NZL"];
const SOON_ISO = ["JPN", "SGP", "KOR", "IND", "IDN", "MYS", "THA", "PHL", "TWN"];

const MARKERS = [
  { name: "N. America", coords: [-100, 40] as [number, number], status: "active", count: "142" },
  { name: "Europe", coords: [15, 52] as [number, number], status: "active", count: "89" },
  { name: "ANZ", coords: [134, -26] as [number, number], status: "active", count: "31" },
  { name: "APAC", coords: [115, 20] as [number, number], status: "soon", count: "Q3 '25" },
];

type Props = { compact?: boolean };

export default function MarketMap({ compact }: Props) {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: "14px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div>
          <div style={{ color: "white", fontWeight: 600, fontSize: compact ? 12 : 14 }}>Market Expansion</div>
          <div style={{ color: "#64748b", fontSize: 10 }}>Wonderful.ai global footprint</div>
        </div>
        <div style={{ display: "flex", gap: 10, fontSize: 9 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#34d399" }} />
            <span style={{ color: "#94a3b8" }}>Active</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#fbbf24" }} />
            <span style={{ color: "#94a3b8" }}>Soon</span>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, borderRadius: 8, overflow: "hidden", background: "#0a0f1a", minHeight: 0 }}>
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 115, center: [15, 20] }}
          style={{ width: "100%", height: "100%" }}
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const iso = geo.properties.iso_a3 || geo.id;
                const active = ACTIVE_ISO.includes(iso);
                const soon = SOON_ISO.includes(iso);
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    style={{
                      default: { fill: active ? "#10b981" : soon ? "#f59e0b" : "#1e293b", stroke: "#0a0f1a", strokeWidth: 0.4, outline: "none", opacity: active ? 0.8 : soon ? 0.65 : 1 },
                      hover: { fill: active ? "#34d399" : soon ? "#fbbf24" : "#334155", stroke: "#0a0f1a", strokeWidth: 0.4, outline: "none" },
                      pressed: { outline: "none" },
                    }}
                  />
                );
              })
            }
          </Geographies>
          {MARKERS.map((m) => (
            <Marker key={m.name} coordinates={m.coords}>
              <circle r={5} fill={m.status === "active" ? "#10b981" : "#f59e0b"} stroke="#0a0f1a" strokeWidth={1.5} />
            </Marker>
          ))}
        </ComposableMap>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 8 }}>
        {MARKERS.map((m) => (
          <div key={m.name} style={{ borderRadius: 7, padding: "6px 8px", background: m.status === "active" ? "rgba(16,185,129,0.08)" : "rgba(245,158,11,0.08)", border: `1px solid ${m.status === "active" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)"}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: m.status === "active" ? "#34d399" : "#fbbf24" }} />
              <span style={{ color: "white", fontSize: 10, fontWeight: 600 }}>{m.name}</span>
            </div>
            <div style={{ color: m.status === "active" ? "#34d399" : "#fbbf24", fontSize: 10, marginTop: 2 }}>
              {m.status === "active" ? `${m.count} enterprise` : m.count}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
