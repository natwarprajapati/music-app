"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { removeFromFavorites, addToFavorites } from "@/store/audioSlice";
import { useAudioEngine } from "@/features/audio";
import type { Track } from "@/types/audio";

export function FavoritesSidebar() {
  const favorites = useAppSelector((s) => s.audio.favorites);
  const dispatch = useAppDispatch();
  const { playPlaylist, currentTrack, isPlaying } = useAudioEngine();
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      try {
        const data = e.dataTransfer.getData("application/json");
        if (!data) return;
        const track = JSON.parse(data) as Track;
        dispatch(addToFavorites(track));
      } catch {
        // ignore invalid drop
      }
    },
    [dispatch]
  );

  return (
    <aside
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        w-72 shrink-0 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-4
        transition-colors duration-200 ${isDragOver ? "bg-white/15 border-white/30 ring-2 ring-white/20" : ""}
      `}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-white">Favorites</h2>
        <span className="text-sm text-white/50">{favorites.length} songs</span>
      </div>
      <p className="text-xs text-white/50 mb-3">
        Drag songs from the library here to add to favorites.
      </p>
      <ul className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {favorites.length === 0 ? (
            <motion.li
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-white/40 text-sm rounded-lg border border-dashed border-white/10"
            >
              {isDragOver ? "Drop here" : "No favorites yet"}
            </motion.li>
          ) : (
            favorites.map((track, index) => (
              <motion.li
                key={track.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 group"
              >
                <div
                  className="relative w-10 h-10 rounded-md overflow-hidden bg-white/10 shrink-0 cursor-pointer"
                  onClick={() => playPlaylist(favorites, index)}
                >
                  <Image
                    src={track.coverUrl}
                    alt={track.album}
                    width={40}
                    height={40}
                    className="object-cover"
                    unoptimized
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    {currentTrack?.id === track.id && isPlaying ? (
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">{track.title}</p>
                  <p className="text-xs text-white/60 truncate">{track.artist}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(removeFromFavorites(track.id))}
                  className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-white/10 transition-opacity"
                  aria-label="Remove from favorites"
                >
                  <svg className="w-4 h-4 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </motion.li>
            ))
          )}
        </AnimatePresence>
      </ul>
    </aside>
  );
}
