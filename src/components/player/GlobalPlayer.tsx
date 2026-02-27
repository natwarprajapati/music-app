"use client";

import { useState, useCallback, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setVolume, setCurrentTime } from "@/store/audioSlice";
import { useAudioEngine } from "@/features/audio";
import { motion } from "framer-motion";
import Image from "next/image";

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function GlobalPlayer() {
  const dispatch = useAppDispatch();
  const {
    togglePlayPause,
    seek,
    skipNext,
    skipPrevious,
    setVolumeLevel,
    currentTrack,
    isPlaying,
  } = useAudioEngine();
  const { currentTime, duration, volume } = useAppSelector((s) => s.audio);

  const [isSeeking, setIsSeeking] = useState(false);
  const [seekValue, setSeekValue] = useState(0);
  const lastSeekTimeRef = useRef(0);

  const displayTime = isSeeking ? seekValue : currentTime;
  const progressPercent = duration > 0 ? (displayTime / duration) * 100 : 0;

  const onVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    dispatch(setVolume(v));
    setVolumeLevel(v);
  };

  const onSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    setSeekValue(t);

    // Throttle real-time scrubbing to prevent audio engine from locking up
    const now = Date.now();
    if (now - lastSeekTimeRef.current > 150) {
      lastSeekTimeRef.current = now;
      seek(t);
    }
  };

  const onSeekStart = useCallback(() => {
    setIsSeeking(true);
    setSeekValue(currentTime);
  }, [currentTime]);

  const onSeekEnd = useCallback(() => {
    setIsSeeking(false);
  }, []);

  const onProgressWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
  }, []);

  if (!currentTrack) {
    return (
      <footer className="fixed bottom-0 left-0 right-0 h-24 border-t border-white/10 bg-black/40 backdrop-blur-xl flex items-center justify-center text-white/60 text-sm">
        Select a song to play
      </footer>
    );
  }

  return (
    <motion.footer
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-black/50 backdrop-blur-2xl"
    >
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div
          className="absolute top-0 left-0 right-0 h-0.5 bg-white/10 select-none"
          onWheel={onProgressWheel}
        >
          <motion.div
            className="h-full bg-white/80"
            style={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>

        <div className="flex items-center gap-2 md:gap-4 justify-between">
          {/* Now playing */}
          <div className="flex items-center gap-2 md:gap-3 w-32.5 sm:w-50 shrink-0">
            <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-lg overflow-hidden bg-white/10 shrink-0">
              <Image
                src={currentTrack.coverUrl}
                alt={currentTrack.album}
                fill
                sizes="48px"
                className="object-cover"
                unoptimized
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-white text-sm md:text-base truncate">{currentTrack.title}</p>
              <p className="text-xs md:text-sm text-white/70 truncate">{currentTrack.artist}</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-1 flex-col items-center gap-1 max-w-125">
            <div className="flex items-center gap-2 md:gap-4">
              <button
                type="button"
                onClick={skipPrevious}
                className="p-1.5 md:p-2 rounded-full text-white/90 hover:bg-white/10 transition-colors"
                aria-label="Previous"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={togglePlayPause}
                className="p-2 md:p-3 rounded-full bg-white text-black hover:scale-105 transition-transform cursor-pointer"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 md:w-6 md:h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={skipNext}
                className="p-1.5 md:p-2 rounded-full text-white/90 hover:bg-white/10 transition-colors"
                aria-label="Next"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                </svg>
              </button>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="text-[10px] md:text-xs text-white/70 tabular-nums w-8 text-right">{formatTime(displayTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={displayTime}
                onChange={onSeekChange}
                onPointerDown={onSeekStart}
                onPointerUp={onSeekEnd}
                onPointerLeave={onSeekEnd}
                onTouchStart={onSeekStart}
                onTouchEnd={onSeekEnd}
                onWheel={onProgressWheel}
                className=" flex-1 h-1.5 rounded-full appearance-none bg-white/20 accent-white cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
              />
              <span className="text-[10px] md:text-xs text-white/70 tabular-nums w-8">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Volume */}
          <div className="hidden sm:flex items-center gap-2 w-32.5 md:w-50 justify-end shrink-0">
            <svg className="w-4 h-4 md:w-5 md:h-5 text-white/70 shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={onVolumeChange}
              className="w-16 md:w-20 h-1.5 rounded-full appearance-none bg-white/20 accent-white cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
            />
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
