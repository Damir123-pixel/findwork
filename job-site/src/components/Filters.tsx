"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

export default function Filters() {
  const router = useRouter();
  const sp = useSearchParams();

  const initial = useMemo(() => {
    return {
      company: sp.get("company") ?? "",
      location: sp.get("location") ?? "",
      tag: sp.get("tag") ?? "",
      remote: sp.get("remote") === "1",
    };
  }, [sp]);

  const [company, setCompany] = useState(initial.company);
  const [location, setLocation] = useState(initial.location);
  const [tag, setTag] = useState(initial.tag);
  const [remote, setRemote] = useState(initial.remote);

  function apply() {
    const next = new URLSearchParams(sp.toString());

    const setOrDel = (k: string, v: string) => {
      if (v.trim()) next.set(k, v.trim());
      else next.delete(k);
    };

    setOrDel("company", company);
    setOrDel("location", location);
    setOrDel("tag", tag);

    if (remote) next.set("remote", "1");
    else next.delete("remote");

    next.set("page", "1");
    router.push(`/vacancies?${next.toString()}`);
  }

  function reset() {
    const next = new URLSearchParams(sp.toString());
    ["company", "location", "tag", "remote"].forEach((k) => next.delete(k));
    next.set("page", "1");
    router.push(`/vacancies?${next.toString()}`);

    setCompany("");
    setLocation("");
    setTag("");
    setRemote(false);
  }

  return (
    <aside className="h-fit rounded-2xl border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-900">Фильтры</div>
        <button
          type="button"
          onClick={reset}
          className="text-xs font-semibold text-slate-500 hover:text-slate-700"
        >
          Сбросить
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-600">Компания</label>
          <input
            className="mt-1 w-full rounded-xl border bg-slate-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="например Exadel"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Локация</label>
          <input
            className="mt-1 w-full rounded-xl border bg-slate-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="например Astana"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Тег</label>
          <input
            className="mt-1 w-full rounded-xl border bg-slate-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="например react"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4"
            checked={remote}
            onChange={(e) => setRemote(e.target.checked)}
          />
          Только remote
        </label>

        <button
          type="button"
          onClick={apply}
          className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          Применить
        </button>
      </div>
    </aside>
  );
}
