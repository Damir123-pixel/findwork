import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import type { Application, Stage } from "../lib/api";
import KanbanBoard from "../ui/KanbanBoard";



export default function KanbanPage() {
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setErr(null);
    try {
      setItems(await api.getApplications());
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const columns = useMemo(() => {
    const m: Record<Stage, Application[]> = {
      SAVED: [],
      APPLIED: [],
      INTERVIEW: [],
      OFFER: [],
      REJECTED: [],
    };

    for (const a of items) {
      (m[a.stage] ?? m.SAVED).push(a);
    }
    return m;
  }, [items]);

  async function onMove(id: string, to: Stage) {
    // оптимистично
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, stage: to } : x)));
    try {
      await api.updateStage(id, to);
    } catch (e: unknown) {
      await load();
      alert(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Kanban</h2>
        <button onClick={load} disabled={loading}>
          {loading ? "Loading..." : "Reload"}
        </button>
      </div>

      {err && <p style={{ color: "crimson" }}>{err}</p>}
      {loading ? <p>Loading...</p> : <KanbanBoard columns={columns} onMove={onMove} />}
    </div>
  );
}
