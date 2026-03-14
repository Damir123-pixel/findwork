import Link from "next/link";
import type { VacancyListItem } from "../lib/types";
import { humanDate } from "../lib/date";
import FavStar from "./FavStar";

export default function VacancyCard({ v }: { v: VacancyListItem }) {
  const date = humanDate(v.createdAt);

  return (
    <div className="rounded-2xl border bg-white p-5 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        
        <div>
          <Link href={`/vacancies/${v.id}`} className="text-lg font-bold text-blue-700 hover:underline">
            {v.title}
          </Link>
          <div className="mt-1 text-sm text-gray-700">
            <span className="font-semibold">{v.company}</span>
            {v.location ? <span className="text-gray-500"> • {v.location}</span> : null}
          </div>
        </div>
        <div className="text-right text-xs text-gray-500">{date}</div>
      </div>

      {v.snippet ? (
        <p className="mt-3 text-sm text-gray-700">{v.snippet}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        {Array.isArray(v.tags) && (v.tags as any[]).slice(0, 10).map((t) => (
          <span key={String(t)} className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700">
            {String(t)}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm font-semibold text-gray-900">
          {v.salaryText ? v.salaryText : <span className="text-gray-500">Зарплата не указана</span>}
        </div>
        <a href={v.sourceUrl || v.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-gray-700 hover:underline">
          Оригинал →
        </a>
      </div>
<div className="flex items-center gap-2">
    <div className="text-right text-xs text-slate-500">{date}</div>
    <FavStar id={v.id} />
  </div>
      <div className="mt-2 text-xs text-gray-500">
        Источник: {v.sourceName ?? v.source ?? "Unknown"}
      </div>
    </div>
  );
}
