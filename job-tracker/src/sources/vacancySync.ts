import cron from "node-cron";
import { prisma } from "../db";

/**
 * Источники:
 * - Remote OK: JSON feed (включая теги)
 * - Remotive: public API (обязательно указывать Remotive как источник и ссылку)
 *
 * Док: Remotive API endpoint: GET https://remotive.com/api/remote-jobs :contentReference[oaicite:1]{index=1}
 * Terms: link back + mention source :contentReference[oaicite:2]{index=2}
 */

const CRON_RULE = process.env.CRON_SYNC || "*/30 * * * *";
const USER_AGENT = "job-tracker (demo)";

// RemoteOK feed исторически встречается на remoteok.com/api и remoteok.io/api.
// Я использую remoteok.com — стабильнее.
const REMOTEOK_URL = "https://remoteok.com/api";
const REMOTIVE_URL = process.env.REMOTIVE_BASE || "https://remotive.com/api/remote-jobs";

// Фильтры/ключи под IT/Junior:
const DEFAULT_KEYWORDS = [
  "junior",
  "intern",
  "frontend",
  "react",
  "next",
  "javascript",
  "typescript",
  "node",
  "backend",
  "iot",
];

type SearchRow = {
  id?: string;
  query?: string | null;
  // если у тебя есть другие поля (tag/location/source), они не обязательны
  source?: string | null;
};

type RemoteOkJob = {
  id?: number;
  slug?: string;
  url?: string;
  position?: string;
  company?: string;
  location?: string;
  tags?: string[];
  date?: string; // ISO
};

type RemotiveJob = {
  id: number;
  title: string;
  company_name: string;
  candidate_required_location?: string;
  url: string;
  publication_date?: string;
  tags?: string[];
  category?: string;
};

function norm(s: string) {
  return s.trim().toLowerCase();
}

function hasAnyKeyword(text: string, keywords: string[]) {
  const t = norm(text);
  return keywords.some((k) => t.includes(norm(k)));
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr.filter(Boolean)));
}

function safeDate(d?: string) {
  const x = d ? new Date(d) : new Date();
  return Number.isNaN(+x) ? new Date() : x;
}

async function fetchJson(url: string) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      "Accept": "application/json",
    },
  });
  if (!res.ok) throw new Error(`fetch failed ${res.status} for ${url}`);
  return res.json();
}

/**
 * Беру searches из БД, но делаю мягко: если модели Search нет/сломалась — беру DEFAULT_KEYWORDS.
 */
async function loadSearches(): Promise<SearchRow[]> {
  try {
    // используем any, чтобы не зависеть от точной Prisma-схемы Search
    const rows = await (prisma as any).search.findMany();
    if (Array.isArray(rows) && rows.length) return rows as SearchRow[];
    return [];
  } catch {
    return [];
  }
}

function buildKeywordsFromSearches(searches: SearchRow[]) {
  const qs = searches
    .map((s) => (s.query ?? "").toString())
    .map((x) => x.trim())
    .filter(Boolean);

  const keywords = uniq([...DEFAULT_KEYWORDS, ...qs.flatMap((q) => q.split(/\s+/))]);
  return keywords;
}

/**
 * Сохранение вакансии через upsert по @@unique([source, externalId]).
 * Если у тебя вдруг нет этого уникального индекса — будет fallback на findFirst+create/update.
 */
async function upsertVacancy(input: {
  source: string;
  externalId: string;
  title: string;
  company: string;
  location?: string | null;
  salaryText?: string | null;
  tags?: string[];
  url: string;
  createdAt?: Date;
  raw?: any;
}) {
  const data = {
    title: input.title,
    company: input.company,
    location: input.location ?? null,
    salaryText: input.salaryText ?? null,
    tags: input.tags ?? [],
    url: input.url,
    source: input.source,
    externalId: input.externalId,
    createdAt: input.createdAt ?? new Date(),
    raw: input.raw ?? null,
  };

  // 1) пробую composite unique
  try {
    await prisma.vacancy.upsert({
      where: {
        source_externalId: { source: input.source, externalId: input.externalId },
      } as any,
      update: {
        title: data.title,
        company: data.company,
        location: data.location,
        salaryText: data.salaryText,
        tags: data.tags as any,
        url: data.url,
        raw: data.raw as any,
      },
      create: data as any,
    });
    return;
  } catch {
    // 2) fallback: ищу по source+externalId вручную
    const found = await prisma.vacancy.findFirst({
      where: { source: input.source, externalId: input.externalId } as any,
      select: { id: true },
    });

    if (found?.id) {
      await prisma.vacancy.update({
        where: { id: found.id },
        data: {
          title: data.title,
          company: data.company,
          location: data.location,
          salaryText: data.salaryText,
          tags: data.tags as any,
          url: data.url,
          raw: data.raw as any,
        },
      });
    } else {
      await prisma.vacancy.create({ data: data as any });
    }
  }
}

/** ---------- RemoteOK sync ---------- */
async function syncRemoteOk(keywords: string[]) {
  // remoteok feed: массив, первый элемент — мета, дальше вакансии
  const feed = (await fetchJson(REMOTEOK_URL)) as any[];
  const jobs = feed.slice(1) as RemoteOkJob[];

  let upserts = 0;

  for (const j of jobs) {
    const title = j.position || "";
    const company = j.company || "Unknown";
    const text = `${title} ${company} ${(j.tags || []).join(" ")} ${j.location || ""}`;

    // фильтр “IT/Junior”
    if (!hasAnyKeyword(text, keywords)) continue;

    const externalId = String(j.id ?? j.slug ?? j.url ?? `${company}:${title}`);
    const url = j.url || "";
    if (!url) continue;

    await upsertVacancy({
      source: "remoteok",
      externalId,
      title: title || "Untitled",
      company,
      location: j.location || "Remote",
      salaryText: null,
      tags: uniq(["remote", "it", ...(j.tags || [])]),
      url,
      createdAt: safeDate(j.date),
      raw: j,
    });

    upserts++;
  }

  console.log(`[remoteokSync] upserts=${upserts}`);
  return { upserts };
}

/** ---------- Remotive sync ---------- */
async function fetchRemotiveJobs(search?: string) {
  const url = search
    ? `${REMOTIVE_URL}?search=${encodeURIComponent(search)}`
    : REMOTIVE_URL;

  const data = await fetchJson(url);
  return (data.jobs ?? []) as RemotiveJob[];
}

async function syncRemotive(keywords: string[]) {
  let upserts = 0;

  // Remotive позволяет искать через ?search=
  // Я запускаю несколько запросов, чтобы не тянуть всю выдачу каждый раз
  const searches = ["junior", "frontend", "react", "next", "node", "javascript", "iot"];

  for (const q of searches) {
    const jobs = await fetchRemotiveJobs(q);

    for (const j of jobs) {
      const title = j.title || "";
      const company = j.company_name || "Unknown";
      const loc = j.candidate_required_location || "Remote";
      const text = `${title} ${company} ${(j.tags || []).join(" ")} ${loc}`;

      if (!hasAnyKeyword(text, keywords)) continue;

      await upsertVacancy({
        source: "remotive",
        externalId: String(j.id),
        title: title || "Untitled",
        company,
        location: loc,
        salaryText: null,
        // важно: на фронте показывай sourceName/sourceUrl (у тебя уже так)
        tags: uniq(["remote", "it", "remotive", ...(j.tags || []), q]),
        url: j.url,
        createdAt: safeDate(j.publication_date),
        raw: j,
      });

      upserts++;
    }
  }

  console.log(`[remotiveSync] upserts=${upserts}`);
  return { upserts };
}

/**
 * Основная функция синхронизации.
 * Её вызывает:
 * - startVacancyCron()
 * - ручной endpoint (routes/vacancies.routes.ts)
 */
export async function syncOnce() {
  const searches = await loadSearches();
  console.log(`[vacancySync] synced searches=${searches.length}`);

  const keywords = buildKeywordsFromSearches(searches);

  // Синк двух источников параллельно (быстрее)
  const [r1, r2] = await Promise.all([
    syncRemoteOk(keywords),
    syncRemotive(keywords),
  ]);

  return { remoteok: r1, remotive: r2 };
}

export function startVacancyCron() {
  // первый запуск сразу при старте
  syncOnce().catch((e) => console.error("[vacancySync] initial failed", e));

  // дальше по расписанию
  cron.schedule(CRON_RULE, () => {
    syncOnce().catch((e) => console.error("[vacancySync] failed", e));
  });

  console.log(`[vacancySync] cron started: ${CRON_RULE}`);
}
