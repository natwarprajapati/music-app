"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setCurrentTime,
  setDuration,
  setIsPlaying,
  setCurrentTrack,
  setPlaylist,
  setCurrentIndex,
  setQueue,
  setVolume,
} from "@/store/audioSlice";
import type { Track } from "@/types/audio";

// Singleton audio element outside the component to survive React Strict Mode double-mounts
let globalAudio: HTMLAudioElement | null = null;
let isAudioInitialized = false;

export function useAudioEngine() {
  const dispatch = useAppDispatch();
  const { currentTrack, isPlaying, queue, playlist, currentIndex, volume } = useAppSelector((s) => s.audio);

  const stateRef = useRef({ queue, playlist, currentIndex });
  // Keep stateRef up to date for event listeners without re-binding
  useEffect(() => {
    stateRef.current = { queue, playlist, currentIndex };
  }, [queue, playlist, currentIndex]);

  const ensureAudio = useCallback((): HTMLAudioElement => {
    if (typeof document === "undefined") return null!;

    if (!globalAudio) {
      globalAudio = document.createElement("audio");
      globalAudio.preload = "metadata";
    }

    if (!isAudioInitialized && globalAudio) {
      isAudioInitialized = true;
      const el = globalAudio;

      el.addEventListener("timeupdate", () => {
        dispatch(setCurrentTime(el.currentTime));
      });

      el.addEventListener("loadedmetadata", () => {
        if (!isNaN(el.duration) && el.duration !== Infinity) {
          dispatch(setDuration(el.duration));
        }
      });

      el.addEventListener("ended", () => {
        const { queue: currentQueue, playlist: currentPlaylist, currentIndex: currIdx } = stateRef.current;

        let nextTrack: Track | null = null;

        if (currentQueue.length > 0) {
          nextTrack = currentQueue[0];
          dispatch(setQueue(currentQueue.slice(1)));
          dispatch(setCurrentTrack(nextTrack));
        }
        else if (currentPlaylist.length > 0 && currIdx < currentPlaylist.length - 1) {
          nextTrack = currentPlaylist[currIdx + 1];
          dispatch(setCurrentIndex(currIdx + 1));
        }

        if (nextTrack) {
          el.src = nextTrack.src;
          el.play().then(() => dispatch(setIsPlaying(true))).catch(() => { });
        } else {
          dispatch(setIsPlaying(false));
          dispatch(setCurrentTime(0));
          dispatch(setCurrentTrack(null));
        }
      });

      el.addEventListener("error", () => dispatch(setIsPlaying(false)));
      el.addEventListener("pause", () => dispatch(setIsPlaying(false)));
      el.addEventListener("play", () => dispatch(setIsPlaying(true)));
    }

    return globalAudio;
  }, [dispatch]);

  // Handle volume changes
  useEffect(() => {
    const el = ensureAudio();
    if (!el) return;
    el.volume = volume;
  }, [volume, ensureAudio]);

  // Handle track changes
  useEffect(() => {
    const el = ensureAudio();
    if (!el) return;

    if (currentTrack) {
      if (!el.src.endsWith(currentTrack.src)) {
        el.pause();
        el.src = currentTrack.src;
        dispatch(setDuration(currentTrack.duration));
        dispatch(setCurrentTime(0));

        // Use the loadeddata event to ensure we can play
        const onLoadedData = () => {
          if (isPlaying) {
            el.play().catch(() => dispatch(setIsPlaying(false)));
          }
          el.removeEventListener("loadeddata", onLoadedData);
        };
        el.addEventListener("loadeddata", onLoadedData);
      }
    } else {
      el.pause();
      el.src = "";
    }
  }, [currentTrack?.id, dispatch, ensureAudio]);

  // Handle play/pause from Redux state changes
  useEffect(() => {
    const el = ensureAudio();
    if (!el || !currentTrack) return;

    if (isPlaying) {
      if (el.paused && el.readyState >= 2) {
        el.play().catch(() => { dispatch(setIsPlaying(false)); });
      }
    } else {
      if (!el.paused) {
        el.pause();
      }
    }
  }, [isPlaying, currentTrack, ensureAudio, dispatch]);

  const play = useCallback(
    (track?: Track) => {
      const toPlay = track ?? currentTrack;
      if (!toPlay) return;
      const el = ensureAudio();

      if (currentTrack?.id !== toPlay.id) {
        dispatch(setCurrentTrack(toPlay));
      } else {
        if (el.readyState >= 2) {
          el.play().catch(() => { });
        }
      }

      dispatch(setIsPlaying(true));
    },
    [currentTrack, dispatch, ensureAudio]
  );

  const playPlaylist = useCallback(
    (tracks: Track[], index: number) => {
      dispatch(setPlaylist({ tracks, index }));
      dispatch(setIsPlaying(true));
    },
    [dispatch]
  );

  const pause = useCallback(() => {
    const el = ensureAudio();
    el?.pause();
    dispatch(setIsPlaying(false));
  }, [dispatch, ensureAudio]);

  const togglePlayPause = useCallback(() => {
    if (currentTrack) {
      if (isPlaying) pause();
      else play();
    }
  }, [currentTrack, isPlaying, play, pause]);

  const seek = useCallback(
    (time: number) => {
      const el = ensureAudio();
      if (el) {
        el.currentTime = time;
        dispatch(setCurrentTime(time));
      }
    },
    [dispatch, ensureAudio]
  );

  const skipNext = useCallback(() => {
    const { queue: currentQueue, playlist: currentPlaylist, currentIndex: currIdx } = stateRef.current;

    if (currentQueue.length > 0) {
      const next = currentQueue[0];
      dispatch(setQueue(currentQueue.slice(1)));
      dispatch(setCurrentTrack(next));
      dispatch(setIsPlaying(true));
    } else if (currentPlaylist.length > 0 && currIdx < currentPlaylist.length - 1) {
      dispatch(setCurrentIndex(currIdx + 1));
      dispatch(setIsPlaying(true));
    }
  }, [dispatch]);

  const skipPrevious = useCallback(() => {
    const el = ensureAudio();
    if (!el || !currentTrack) return;

    if (el.currentTime > 3) {
      seek(0);
      return;
    }

    const { playlist: currentPlaylist, currentIndex: currIdx } = stateRef.current;

    if (currentPlaylist.length > 0 && currIdx > 0) {
      dispatch(setCurrentIndex(currIdx - 1));
      dispatch(setIsPlaying(true));
    } else {
      seek(0);
    }
  }, [currentTrack, seek, dispatch, ensureAudio]);

  const setVolumeLevel = useCallback(
    (v: number) => {
      const el = ensureAudio();
      if (el) el.volume = v;
      dispatch(setVolume(v));
    },
    [dispatch, ensureAudio]
  );

  return {
    play,
    playPlaylist,
    pause,
    togglePlayPause,
    seek,
    skipNext,
    skipPrevious,
    setVolumeLevel,
    currentTrack,
    isPlaying,
    queue,
    playlist,
    currentIndex,
  };
}
