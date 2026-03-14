"use client";
import { useRouter, useSearchParams } from "next/navigation";

export default function SortBar({ total }: { total: number }) {
  const router = useRouter();
  const sp = useSearchParams();
  const sort = sp.get("sort") ?? "recent";

  function setSort(v: string) {
    const next = new URLSearchParams(sp.toString());
    next.set("sort", v);
    next.set("page", "1");
    router.push(`/vacancies?${next.toString()}`);
  }

  return (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm">
    <div className="text-sm text-slate-600">
      Найдено: <span className="font-bold text-slate-900">{total}</span>
    </div>

    <div className="flex items-center gap-2">
      <span className="text-sm text-slate-500">Сортировка</span>
      <select className="rounded-xl border bg-slate-50 px-3 py-2 text-sm outline-none">
        ...
      </select>
    </div>
  </div>
);

}
