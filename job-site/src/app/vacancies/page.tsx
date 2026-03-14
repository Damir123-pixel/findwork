import Filters from "../../components/Filters";
import Pagination from "../../components/Pagination";
import VacancyCard from "../../components/VacancyCard";
import SortBar from "../../components/SortBar";
import { fetchVacancies } from "../../lib/api";
import type { VacancyListResponse } from "../../lib/types";


export default async function VacanciesPage(
  props: { searchParams: Promise<Record<string, string | string[] | undefined>> }
) {
  const searchParams = await props.searchParams; // ✅ важно

  const page = Math.max(1, Number((searchParams.page as string) ?? 1));
  const limit = Math.min(50, Math.max(1, Number((searchParams.limit as string) ?? 10)));

  const data: VacancyListResponse = await fetchVacancies({
    
    q: (searchParams.q as string) ?? undefined,
    tag: (searchParams.tag as string) ?? undefined,
    company: (searchParams.company as string) ?? undefined,
    location: (searchParams.location as string) ?? undefined,
    remote: (searchParams.remote as string) ?? undefined,
    sort: (searchParams.sort as string) ?? undefined,
    page,
    limit,
  });
{(data as any)._fallback === "mock" ? (
  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
    Backend недоступен — показаны демо-вакансии (mock).
  </div>
) : null}

  return (
    <main className="py-6">
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Filters />
        <section className="space-y-4">
          <SortBar total={data.total} />

          {data.items.length === 0 ? (
            <div className="rounded-2xl border bg-white p-8 text-center">
              <div className="text-lg font-bold">Ничего не найдено</div>
              <div className="mt-2 text-sm text-gray-600">Я меняю запрос или сбрасываю фильтры.</div>
            </div>
          ) : (
            <div className="space-y-3">
              {data.items.map((v) => (
                <VacancyCard key={v.id} v={v} />
              ))}
            </div>
          )}

          <Pagination page={data.page} limit={data.limit} total={data.total} />
        </section>
      </div>
    </main>
  );
}
