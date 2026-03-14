import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Vacancy } from "../lib/api";

export default function VacanciesPage() {
  const [items, setItems] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setErr(null);
    try {
      setItems(await api.getVacancies());
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function sync() {
    try {
      await api.syncVacancies();
      await load();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : String(e));
    }
  }

  async function add(vacancyId: string) {
    try {
      await api.createApplicationFromVacancy(vacancyId);
      alert("Added to tracker!");
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Vacancies</h2>
        <button onClick={sync}>Sync now</button>
        <button onClick={load} disabled={loading}>
          {loading ? "Loading..." : "Reload"}
        </button>
      </div>

      {err && <p style={{ color: "crimson" }}>{err}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
          {items.map((v) => (
            <div key={v.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{v.title}</div>
                  <div style={{ opacity: 0.85 }}>
                    {v.company}
                    {v.location ? ` • ${v.location}` : ""}
                  </div>
                  <a href={v.url} target="_blank" rel="noreferrer">
                    Open
                  </a>
                </div>
                <button onClick={() => add(v.id)}>Add</button>
              </div>
            </div>
          ))}
          {items.length === 0 && <div style={{ opacity: 0.7 }}>No vacancies yet. Press “Sync now”.</div>}
        </div>
      )}
    </div>
  );
}


