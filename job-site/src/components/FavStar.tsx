"use client";

import { useFavorites } from "../lib/useFavorites";

export default function FavStar({ id }: { id: string }) {
  const fav = useFavorites();
  const active = fav.has(id);

  return (
    <button
      type="button"
      onClick={() => fav.toggle(id)}
      aria-label={active ? "Убрать из избранного" : "Добавить в избранное"}
      className={`rounded-xl border px-3 py-2 text-sm font-semibold hover:bg-slate-50 ${
        active ? "border-blue-200 bg-blue-50 text-blue-700" : "text-slate-700"
      }`}
      title={active ? "В избранном" : "В избранное"}
    >
      {active ? "★" : "☆"}
    </button>
  );
}
