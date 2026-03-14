import { useEffect, useState } from "react";
import { api } from "../lib/api";

type Stats = {
  total: number;
  stages: Record<string, number>;
  interviewRate: number;
  offerRate: number;
};

export default function StatsPage() {
  const [data, setData] = useState<Stats | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setErr(null);
    try {
      setData(await api.getStats());
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
  (async () => {
    await load();
  })();
  
}, []);


  if (err) return <div style={{ padding: 16, color: "crimson" }}>{err}</div>;
  if (!data) return <div style={{ padding: 16 }}>Loading...</div>;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <h2 style={{ margin: 0 }}>Stats</h2>
        <button onClick={load}>Reload</button>

        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <button onClick={() => api.downloadFile("/export/applications.csv", "applications.csv")}>
            Download CSV
          </button>
          <button onClick={() => api.downloadFile("/export/applications.pdf", "applications.pdf")}>
            Download PDF
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
        <div style={{ border: "1px solid #eee", borderRadius: 10, padding: 12, minWidth: 160 }}>
          <div style={{ opacity: 0.7 }}>Total</div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{data.total}</div>
        </div>

        <div style={{ border: "1px solid #eee", borderRadius: 10, padding: 12, minWidth: 220 }}>
          <div style={{ opacity: 0.7 }}>Interview rate</div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{Math.round(data.interviewRate * 100)}%</div>
        </div>

        <div style={{ border: "1px solid #eee", borderRadius: 10, padding: 12, minWidth: 220 }}>
          <div style={{ opacity: 0.7 }}>Offer rate</div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{Math.round(data.offerRate * 100)}%</div>
        </div>
      </div>

      <h3 style={{ marginTop: 20 }}>By stage</h3>
      <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
        {Object.entries(data.stages).map(([k, v]) => (
          <div
            key={k}
            style={{
              display: "flex",
              justifyContent: "space-between",
              border: "1px solid #f0f0f0",
              borderRadius: 8,
              padding: 10,
            }}
          >
            <span>{k}</span>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
