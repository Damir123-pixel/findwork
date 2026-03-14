"use client";
import { useEffect, useMemo, useState } from "react";

const KEY = "jobfind:favorites";

export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setIds(raw ? JSON.parse(raw) : []);
    } catch {
      setIds([]);
    }
  }, []);

  function save(next: string[]) {
    setIds(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter(x => x !== id) : [id, ...ids];
    save(next);
  }

  const api = useMemo(() => ({
    ids,
    has: (id: string) => ids.includes(id),
    toggle,
    clear: () => save([]),
  }), [ids]);

  return api;
}
