"use client";
import { useFavorites } from "../lib/useFavorites";

export default function FavButton({ id }: { id: string }) {
  const fav = useFavorites();
  const active = fav.has(id);

  return (
    <button
      onClick={() => fav.toggle(id)}
      className={`rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-gray-50 ${
        active ? "bg-blue-50 text-blue-700 border-blue-200" : ""
      }`}
      type="button"
    >
      {active ? "★ В избранном" : "☆ В избранное"}
    </button>
  );
}
