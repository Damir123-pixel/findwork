const API_BASE = String(import.meta.env.VITE_API_BASE || "http://localhost:4000");

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export type Stage = "SAVED" | "APPLIED" | "INTERVIEW" | "OFFER" | "REJECTED";

export type Application = {
  id: string;
  userId: string;
  stage: Stage;
  title: string;
  company: string;
  url?: string | null;
  salaryText?: string | null;
  notes?: string | null;
  skills: JsonValue;
  createdAt: string;
  updatedAt: string;
};

export type Vacancy = {
  id: string;
  source: string;
  externalId: string;
  url: string;
  title: string;
  company: string;
  location?: string | null;
  salaryText?: string | null;
  tags: JsonValue;
  createdAt: string;
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function tryParseJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");

  const baseHeaders =
    options.headers instanceof Headers
      ? Object.fromEntries(options.headers.entries())
      : ((options.headers ?? {}) as Record<string, string>);

  const headers: Record<string, string> = { ...baseHeaders };

  if (!headers["Content-Type"] && options.body) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  const parsed = text ? tryParseJson(text) : null;

  if (!res.ok) {
    if (isRecord(parsed)) {
      const err = parsed["error"] ?? parsed["message"];
      if (typeof err === "string") throw new Error(err);
      if (err != null) throw new Error(JSON.stringify(err));
    }
    throw new Error(text || res.statusText || `HTTP ${res.status}`);
  }

  return (parsed ?? (text as unknown)) as T;
}

export const api = {
  // auth
  register: (body: { email: string; password: string; name?: string }) =>
    request<{ token: string; user: JsonValue }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: JsonValue }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // stats
  getStats: () =>
    request<{ total: number; stages: Record<string, number>; interviewRate: number; offerRate: number }>(
      "/stats/conversion"
    ),

  // export (download)
  downloadFile: async (path: string, filename: string) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${API_BASE}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!res.ok) throw new Error(`Download failed: ${res.status}`);

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  },

  // kanban
  getApplications: () => request<Application[]>("/applications"),

  updateStage: (id: string, stage: Stage) =>
    request<Application>(`/applications/${encodeURIComponent(id)}/stage`, {
      method: "PATCH",
      body: JSON.stringify({ stage }),
    }),

  // vacancies
  getVacancies: () => request<Vacancy[]>("/vacancies"),

  syncVacancies: () => request<{ ok: true }>("/vacancies/sync", { method: "POST" }),

  createApplicationFromVacancy: (vacancyId: string) =>
    request<Application>(`/applications/from-vacancy/${encodeURIComponent(vacancyId)}`, {
      method: "POST",
    }),
};
