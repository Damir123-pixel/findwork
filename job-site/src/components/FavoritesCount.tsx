"use client";

import { useFavorites } from "../lib/useFavorites";

export default function FavoritesCount() {
  const fav = useFavorites();
  return <span className="ml-1 text-xs text-slate-500">({fav.ids.length})</span>;
}
