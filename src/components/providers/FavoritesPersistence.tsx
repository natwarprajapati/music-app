"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setFavorites } from "@/store/audioSlice";
import type { Track } from "@/types/audio";

const STORAGE_KEY = "sonicflow-favorites";

export function FavoritesPersistence({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((s) => s.audio.favorites);
  const hasHydrated = useRef(false);
  const hasSavedOnce = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Track[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          dispatch(setFavorites(parsed));
        }
      }
    } catch {
      // ignore invalid stored data
    }
    hasHydrated.current = true;
  }, [dispatch]);

  useEffect(() => {
    if (!hasHydrated.current) return;
    try {
      if (favorites.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
        hasSavedOnce.current = true;
      } else if (hasSavedOnce.current) {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [favorites]);

  return <>{children}</>;
}
