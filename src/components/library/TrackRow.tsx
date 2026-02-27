"use client";

import { useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Track } from "@/types/audio";
import { useAudioEngine } from "@/features/audio";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { toggleFavorite, addToQueue } from "@/store/audioSlice";

interface TrackRowProps {
  track: Track;
  index: number;
  contextTracks?: Track[];
  onDragStart: (track: Track) => void;
}

export function TrackRow({ track, index, contextTracks, onDragStart }: TrackRowProps) {
  const { play, playPlaylist, currentTrack, isPlaying } = useAudioEngine();
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector((s) => s.audio.favorites.some((f) => f.id === track.id));
  const isActive = currentTrack?.id === track.id;

  const handlePlay = useCallback(() => {
    if (contextTracks && contextTracks.length > 0) {
      playPlaylist(contextTracks, index);
    } else {
      play(track);
    }
  }, [track, index, contextTracks, play, playPlaylist]);

  const handleDoubleClick = useCallback(() => {
    handlePlay();
  }, [handlePlay]);

  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      e.dataTransfer.setData("application/json", JSON.stringify(track));
      e.dataTransfer.effectAllowed = "copy";
      onDragStart(track);
    },
    [track, onDragStart]
  );

  const toggleFav = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      dispatch(toggleFavorite(track));
    },
    [track, dispatch]
  );

  const addToQueueClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      dispatch(addToQueue(track));
    },
    [track, dispatch]
  );

  return (
    <tr
      draggable
      onDragStart={handleDragStart}
      onDoubleClick={handleDoubleClick}
      className={`
        group border-b border-white/5 cursor-pointer transition-colors
        hover:bg-white/10 ${isActive ? "bg-white/15" : ""}
      `}
    >
      <td className="py-2 pl-4 pr-2 w-12">
        <div className="relative w-10 h-10 rounded-md overflow-hidden bg-white/10 shrink-0">
          <Image
            src={track.coverUrl}
            alt={track.album}
            width={40}
            height={40}
            className="object-cover"
            unoptimized
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <button
            type="button"
            onClick={handlePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Play"
          >
            {isActive && isPlaying ? (
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
        </div>
      </td>
      <td className="py-2 px-2">
        <span className="font-medium text-white">{track.title}</span>
      </td>
      <td className="py-2 px-2 text-white/70">{track.artist}</td>
      <td className="hidden sm:table-cell py-2 px-2 text-white/60 text-sm">{track.genre}</td>
      <td className="hidden sm:table-cell py-2 px-2 text-white/50 text-sm tabular-nums">
        {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, "0")}
      </td>
      <td className="py-2 pr-4 pl-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={addToQueueClick}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors opacity-0 group-hover:opacity-100"
            aria-label="Add to queue"
          >
            <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <button
            type="button"
            onClick={toggleFav}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <svg
              className={`w-5 h-5 ${isFavorite ? "text-rose-400 fill-rose-400" : "text-white/60"}`}
              fill={isFavorite ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}
