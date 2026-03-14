import type { VacancyDetail, VacancyListResponse } from "./types";
import { mockDetail, mockList } from "./mock";

const USE_MOCK = process.env.USE_MOCK === "1";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

// helper: строим query string
function toSearchParams(params: Record<string, unknown>) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    sp.set(k, String(v));
  });
  return sp;
}

/**
 * Продуктовое поведение:
 * - если USE_MOCK=1 -> всегда mock
 * - иначе -> пробуем backend
 *   - если backend недоступен -> fallback на mock (но с пометкой)
 */
export async function fetchVacancies(params: {
  q?: string;
  tag?: string;
  company?: string;
  location?: string;
  remote?: string;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<VacancyListResponse & { _fallback?: "mock" }> {
  if (USE_MOCK) {
    return { ...mockList(params), _fallback: "mock" };
  }

  const sp = toSearchParams(params);

  try {
    const res = await fetch(`${API_BASE}/public/vacancies?${sp.toString()}`, {
      cache: "no-store",
    });

    // если сервер ответил, но статус плохой — это НЕ "нет интернета", это ошибка API
    if (!res.ok) {
      throw new Error(`backend status ${res.status}`);
    }

    const data = (await res.json()) as VacancyListResponse;

    // защитная проверка формата
    if (!data || !Array.isArray(data.items)) {
      throw new Error("backend returned invalid format");
    }

    return data;
  } catch {
    // fallback, чтобы сайт не падал
    return { ...mockList(params), _fallback: "mock" };
  }
}

export async function fetchVacancy(id: string): Promise<VacancyDetail & { _fallback?: "mock" }> {
  if (USE_MOCK) {
    const v = mockDetail(id);
    if (!v) throw new Error("Not found");
    return { ...v, _fallback: "mock" };
  }

  try {
    const res = await fetch(`${API_BASE}/public/vacancies/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`backend status ${res.status}`);

    const v = (await res.json()) as VacancyDetail;
    if (!v || !v.id) throw new Error("backend returned invalid format");

    return v;
  } catch {
    const v = mockDetail(id);
    if (!v) throw new Error("Not found");
    return { ...v, _fallback: "mock" };
  }
}
