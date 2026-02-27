"use client";

import { useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TRACKS } from "@/data/tracks";
import { TrackRow } from "@/components/library/TrackRow";
import { FavoritesSidebar } from "@/components/library/FavoritesSidebar";
import type { Track } from "@/types/audio";

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [draggingTrack, setDraggingTrack] = useState<Track | null>(null);

  const filteredTracks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TRACKS;
    return TRACKS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    );
  }, [search]);

  const handleDragStart = useCallback((track: Track) => setDraggingTrack(track), []);
  const handleDragEnd = useCallback(() => setDraggingTrack(null), []);

  return (
    <div className="min-h-screen flex">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/10 bg-black/30 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-white">
            SonicFlow
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/library" className="text-white font-medium">
              Library
            </Link>
            <Link href="/settings" className="text-white/70 hover:text-white">
              Settings
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex-1 pt-14 sm:pt-16 flex">
        {/* Main content */}
        <div className="flex-1 p-2 sm:p-4 md:p-6 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <h1 className="text-2xl font-bold text-white mb-4">Library</h1>

            {/* Search - instant filter */}
            <div className="mb-6">
              <div className="relative rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm focus-within:border-white/20 transition-colors">
                <svg
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="search"
                  placeholder="Search songs, artists, genre..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-transparent text-white placeholder-white/50 outline-none"
                  aria-label="Search library"
                />
              </div>
              <p className="mt-2 text-sm text-white/50">
                {filteredTracks.length} of {TRACKS.length} songs
              </p>
            </div>

            {/* Glassmorphism table panel */}
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full" onDragEnd={handleDragEnd}>
                  <thead>
                    <tr className="border-b border-white/10 text-left text-white/60 text-sm">
                      <th className="py-3 pl-4 pr-2 w-12" aria-label="Cover" />
                      <th className="py-3 px-2">Title</th>
                      <th className="py-3 px-2">Artist</th>
                      <th className="hidden sm:table-cell py-3 px-2">Genre</th>
                      <th className="hidden sm:table-cell py-3 px-2">Duration</th>
                      <th className="py-3 pr-4 pl-2 w-12" />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTracks.map((track, index) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        index={index}
                        contextTracks={filteredTracks}
                        onDragStart={handleDragStart}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredTracks.length === 0 && (
                <div className="py-12 text-center text-white/50">
                  No songs match your search.
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Favorites sidebar */}
        <div className="hidden lg:block p-4 pt-20">
          <FavoritesSidebar />
        </div>
      </div>
    </div>
  );
}
