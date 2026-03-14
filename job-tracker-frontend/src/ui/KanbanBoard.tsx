import { DndContext, closestCorners } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";

import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Application, Stage } from "../lib/api";

type Props = {
  columns: Record<Stage, Application[]>;
  onMove: (id: string, to: Stage) => void;
};

const stageTitle: Record<Stage, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

function Card({ app }: { app: Application }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: app.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    border: "1px solid #ddd",
    borderRadius: 10,
    padding: 10,
    background: "white",
    opacity: isDragging ? 0.6 : 1,
    cursor: "grab",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <div style={{ fontWeight: 700 }}>{app.title}</div>
      <div style={{ opacity: 0.8, fontSize: 12 }}>{app.company}</div>
      {app.url && (
        <a href={app.url} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
          Link
        </a>
      )}
    </div>
  );
}

export default function KanbanBoard({ columns, onMove }: Props) {
  const stages = Object.keys(columns) as Stage[];

  function findStageById(id: string): Stage | null {
    if ((stages as string[]).includes(id)) return id as Stage; // dropped on column container
    for (const s of stages) {
      if (columns[s].some((x) => x.id === id)) return s;
    }
    return null;
  }

  function onDragEnd(e: DragEndEvent) {
    const activeId = String(e.active.id);
    const overId = e.over?.id ? String(e.over.id) : null;
    if (!overId) return;

    const from = findStageById(activeId);
    const to = findStageById(overId);
    if (!from || !to) return;

    if (from !== to) onMove(activeId, to);
  }

  return (
    <DndContext collisionDetection={closestCorners} onDragEnd={onDragEnd}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginTop: 12 }}>
        {stages.map((stage) => (
          <div
            key={stage}
            style={{
              background: "#fafafa",
              border: "1px solid #eee",
              borderRadius: 12,
              padding: 10,
              minHeight: 420,
            }}
          >
            <div style={{ fontWeight: 800, marginBottom: 10 }}>{stageTitle[stage]}</div>

            <SortableContext items={columns[stage].map((x) => x.id)} strategy={verticalListSortingStrategy}>
              {/* id контейнера = stage, чтобы можно было дропнуть “в колонку” */}
              <div id={stage} style={{ display: "grid", gap: 10 }}>
                {columns[stage].map((app) => (
                  <Card key={app.id} app={app} />
                ))}
              </div>
            </SortableContext>
          </div>
        ))}
      </div>
    </DndContext>
  );
}
