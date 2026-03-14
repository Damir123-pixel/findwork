"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import FavoritesCount from "./FavoritesCount";


export default function Header() {
  const router = useRouter();
  const sp = useSearchParams();
  const initialQ = useMemo(() => sp.get("q") ?? "", [sp]);
  const [q, setQ] = useState(initialQ);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams(sp.toString());
    if (q.trim()) next.set("q", q.trim());
    else next.delete("q");
    next.set("page", "1");
    router.push(`/vacancies?${next.toString()}`);
  }

  return (
  <header className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur">
    <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
      <button
        type="button"
        className="text-lg font-extrabold tracking-tight text-slate-900"
        onClick={() => router.push("/")}
      >
        JobFind
      </button>

      <form
        onSubmit={submit}
        className="ml-2 flex w-full items-center gap-2 rounded-2xl border bg-white px-2 py-2 shadow-sm"
      >
        <input
          className="w-full bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400"
          placeholder="Поиск вакансий: node, react, iot…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        


        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          Найти
        </button>

        <button
  type="button"
  onClick={() => router.push("/favorites")}
  className="rounded-xl border px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
>
  Избранное <FavoritesCount />
</button>
      </form>
    </div>
  </header>
);

}
