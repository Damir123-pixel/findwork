"use client";

import { useMemo } from "react";
import type { VacancyListItem } from "../../lib/types";
import { useFavorites } from "../../lib/useFavorites";
import VacancyCard from "../../components/VacancyCard";

export default function FavoritesClient({ all }: { all: VacancyListItem[] }) {
  const fav = useFavorites();

  const items = useMemo(() => {
    const set = new Set(fav.ids);
    return all.filter(v => set.has(v.id));
  }, [fav.ids, all]);

  if (fav.ids.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center">
        <div className="text-lg font-bold">Пока пусто</div>
        <div className="mt-2 text-sm text-gray-600">
          Я нажимаю “В избранное” на вакансии — и она появится здесь.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border bg-white p-3">
        <div className="text-sm text-gray-600">
          Сохранено: <b>{items.length}</b>
        </div>
        <button
          className="rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-gray-50"
          onClick={() => fav.clear()}
        >
          Очистить
        </button>
      </div>

      {items.map(v => <VacancyCard key={v.id} v={v} />)}
    </div>
  );
}
