"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "intelliwatch:favorites:v1";
const SYNC_EVENT = "intelliwatch:favorites-updated";

function readFavorites(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setFavoriteIds(readFavorites());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(SYNC_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(SYNC_EVENT, sync);
    };
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    const current = readFavorites();
    const next = current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setFavoriteIds(next);
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  return { favoriteIds, toggleFavorite };
}
