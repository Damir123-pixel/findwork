import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchVacancy } from "../../../lib/api";
import FavButton from "../../../components/FavButton";
import { mockSimilar } from "../../../lib/mock";
import VacancyCard from "../../../components/VacancyCard";

function formatDescription(text?: string | null) {
  if (!text) return null;
  const parts = text.split("\n").map((s: string) => s.trim()).filter(Boolean);
  return (
    <div className="space-y-3 text-sm text-gray-800 leading-relaxed">
      {parts.map((p, i) => <p key={i}>{p}</p>)}
    </div>
  );
}

export default async function VacancyDetailPage({ params }: { params: { id: string } }) {
  let v;
  try {
    v = await fetchVacancy(params.id);
  } catch {
    notFound();
  }

  const similar = mockSimilar(v, 3);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link href="/vacancies" className="text-sm font-semibold text-blue-700 hover:underline">
          ← Назад к списку
        </Link>
        <FavButton id={v.id} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded-2xl border bg-white p-6">
          <h1 className="text-2xl font-extrabold">{v.title}</h1>
          <div className="mt-2 text-sm text-gray-700">
            <span className="font-semibold">{v.company}</span>
            {v.location ? <span className="text-gray-500"> • {v.location}</span> : null}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {Array.isArray(v.tags) && (v.tags as any[]).map((t) => (
              <span key={String(t)} className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700">
                {String(t)}
              </span>
            ))}
          </div>

          <div className="mt-6">{formatDescription(v.description)}</div>

          <div className="mt-6">
            <a
              href={v.sourceUrl || v.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Открыть оригинал
            </a>
          </div>
        </section>

        <aside className="rounded-2xl border bg-white p-6">
          <div className="text-sm font-semibold">Кратко</div>
          <div className="mt-3 space-y-2 text-sm text-gray-700">
            <div><span className="text-gray-500">Зарплата:</span> {v.salaryText ?? "не указана"}</div>
            <div><span className="text-gray-500">Источник:</span> {v.sourceName ?? v.source ?? "Unknown"}</div>
          </div>
        </aside>
      </div>

      {similar.length ? (
        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-extrabold">Похожие вакансии</h2>
          <div className="space-y-3">
            {similar.map(s => <VacancyCard key={s.id} v={s} />)}
          </div>
        </section>
      ) : null}
    </main>
  );
}
