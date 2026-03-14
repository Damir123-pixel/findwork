"use client";
import { useRouter, useSearchParams } from "next/navigation";

function rangePages(page: number, total: number) {
  const pages: (number | "...")[] = [];
  const push = (v: number | "...") => pages.push(v);

  const add = (p: number) => { if (p >= 1 && p <= total) push(p); };

  add(1);
  if (page - 2 > 2) push("...");
  add(page - 2); add(page - 1); add(page); add(page + 1); add(page + 2);
  if (page + 2 < total - 1) push("...");
  if (total > 1) add(total);

  // уникализация
  return pages.filter((v, i) => i === 0 || v !== pages[i - 1]);
}

export default function Pagination({ page, limit, total }: { page: number; limit: number; total: number }) {
  const router = useRouter();
  const sp = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pages = rangePages(page, totalPages);

  function go(to: number) {
    const next = new URLSearchParams(sp.toString());
    next.set("page", String(to));
    router.push(`/vacancies?${next.toString()}`);
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3">
      <div className="text-sm text-gray-600">
        Страница <b>{page}</b> из <b>{totalPages}</b>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
          disabled={page <= 1} onClick={() => go(page - 1)}>Назад</button>

        {pages.map((p, idx) => p === "..."
          ? <span key={`d${idx}`} className="px-2 text-gray-500">…</span>
          : (
            <button
              key={p}
              onClick={() => go(p)}
              className={`rounded-lg border px-3 py-2 text-sm hover:bg-gray-50 ${
                p === page ? "bg-blue-50 border-blue-200 text-blue-700" : ""
              }`}
            >
              {p}
            </button>
          )
        )}

        <button className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
          disabled={page >= totalPages} onClick={() => go(page + 1)}>Вперёд</button>
      </div>
    </div>
  );
}
