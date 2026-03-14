import type { VacancyDetail, VacancyListResponse } from "./types";

const now = Date.now();
const iso = (daysAgo: number) => new Date(now - daysAgo * 86400000).toISOString();

export const MOCK: VacancyDetail[] = [
  {
    id: "1",
    title: "Frontend Developer (Next.js)",
    company: "Astana Tech",
    location: "Astana / Remote",
    salaryText: "₸ 500 000 – 900 000",
    salaryMin: 500000,
    salaryMax: 900000,
    tags: ["next.js", "react", "typescript", "tailwind"],
    createdAt: iso(0),
    url: "https://example.com/vacancy/1",
    source: "mock",
    sourceName: "Mock Source",
    sourceUrl: "https://example.com/vacancy/1",
    snippet: "SSR, App Router, UI components, интеграция API.",
    description:
      "Ищем фронтенд разработчика на Next.js.\n\nЗадачи:\n- Разработка страниц и компонентов\n- Интеграция с API\n- Оптимизация скорости\n\nТребования:\n- React/Next.js\n- TypeScript\n- Аккуратная верстка",
  },
  {
    id: "2",
    title: "Junior IoT Engineer",
    company: "IIoT Lab",
    location: "Almaty",
    salaryText: "₸ 250 000 – 450 000",
    salaryMin: 250000,
    salaryMax: 450000,
    tags: ["iot", "mqtt", "linux", "python"],
    createdAt: iso(1),
    url: "https://example.com/vacancy/2",
    source: "mock",
    sourceName: "Mock Source",
    sourceUrl: "https://example.com/vacancy/2",
    snippet: "Датчики, шлюзы, телеметрия, MQTT, Linux.",
    description:
      "Работа с датчиками и промышленными протоколами.\n\nПлюсом будет:\n- Docker\n- Grafana/InfluxDB\n- опыт с ESP32/Arduino",
  },
  {
    id: "3",
    title: "Node.js Developer",
    company: "DevWorks",
    location: "Remote",
    salaryText: null,
    salaryMin: null,
    salaryMax: null,
    tags: ["node", "express", "postgres"],
    createdAt: iso(5),
    url: "https://example.com/vacancy/3",
    source: "mock",
    sourceName: "Mock Source",
    sourceUrl: "https://example.com/vacancy/3",
    snippet: "Express API, базы данных, интеграции.",
    description:
      "Разработка API на Node.js.\n\nТребования:\n- Express\n- SQL\n- понимание REST",
  },
];

function normalize(s: string) {
  return s.trim().toLowerCase();
}

export function mockList(params: {
  q?: string; tag?: string; company?: string; location?: string; remote?: string;
  sort?: string; page?: number; limit?: number;
}): VacancyListResponse {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));

  let items = [...MOCK];

  const q = normalize(params.q ?? "");
  const tag = normalize(params.tag ?? "");
  const company = normalize(params.company ?? "");
  const location = normalize(params.location ?? "");
  const remote = normalize(params.remote ?? "");
  const sort = normalize(params.sort ?? "recent");

  if (q) items = items.filter(v => normalize(v.title).includes(q) || normalize(v.company).includes(q));
  if (company) items = items.filter(v => normalize(v.company).includes(company));
  if (location) items = items.filter(v => normalize(v.location ?? "").includes(location));
  if (remote === "1") items = items.filter(v => normalize(v.location ?? "").includes("remote"));
  if (tag) items = items.filter(v => Array.isArray(v.tags) && (v.tags as any[]).some(t => normalize(String(t)) === tag));

  if (sort === "salary_desc") {
    items.sort((a, b) => (b.salaryMax ?? b.salaryMin ?? -1) - (a.salaryMax ?? a.salaryMin ?? -1));
  } else if (sort === "salary_asc") {
    items.sort((a, b) => (a.salaryMin ?? a.salaryMax ?? 1e18) - (b.salaryMin ?? b.salaryMax ?? 1e18));
  } else {
    items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }

  const total = items.length;
  const start = (page - 1) * limit;
  const paged = items.slice(start, start + limit);

  return { page, limit, total, items: paged };
}

export function mockDetail(id: string): VacancyDetail | null {
  return MOCK.find(x => x.id === id) ?? null;
}

export function mockSimilar(v: VacancyDetail, take = 3) {
  const tags = Array.isArray(v.tags) ? (v.tags as any[]).map(String) : [];
  return MOCK
    .filter(x => x.id !== v.id)
    .map(x => {
      const xtags = Array.isArray(x.tags) ? (x.tags as any[]).map(String) : [];
      const score = xtags.filter(t => tags.includes(t)).length;
      return { x, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, take)
    .map(s => s.x);
}
