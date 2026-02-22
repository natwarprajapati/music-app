"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setCurrentTime,
  setDuration,
  setIsPlaying,
  setCurrentTrack,
  setQueue,
  setVolume,
} from "@/store/audioSlice";
import type { Track } from "@/types/audio";

export function useAudioEngine() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<Track[]>([]);
  const dispatch = useAppDispatch();
  const { currentTrack, isPlaying, queue, volume } = useAppSelector((s) => s.audio);
  queueRef.current = queue;

  const ensureAudio = useCallback((): HTMLAudioElement => {
    if (typeof document === "undefined") return null!;
    if (!audioRef.current) {
      const el = document.createElement("audio");
      el.preload = "metadata";
      audioRef.current = el;

      el.addEventListener("timeupdate", () => dispatch(setCurrentTime(el.currentTime)));
      el.addEventListener("loadedmetadata", () => {
        if (!isNaN(el.duration) && el.duration !== Infinity) {
          dispatch(setDuration(el.duration));
        }
      });
      el.addEventListener("ended", () => {
        dispatch(setIsPlaying(false));
        dispatch(setCurrentTime(0));
        const currentQueue = queueRef.current;
        const nextTrack = currentQueue[0];
        if (nextTrack) {
          dispatch(setCurrentTrack(nextTrack));
          dispatch(setQueue(currentQueue.slice(1)));
          el.src = nextTrack.src;
          el.play().catch(() => { });
          dispatch(setIsPlaying(true));
        } else {
          dispatch(setCurrentTrack(null));
        }
      });
      el.addEventListener("error", () => dispatch(setIsPlaying(false)));
    }
    return audioRef.current;
  }, [dispatch]);

  useEffect(() => {
    const el = ensureAudio();
    if (!el) return;
    el.volume = volume;
  }, [volume, ensureAudio]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !currentTrack) return;
    el.src = currentTrack.src;
    dispatch(setDuration(currentTrack.duration));
    dispatch(setCurrentTime(0));
    if (isPlaying) el.play().catch(() => { });
  }, [currentTrack?.id, dispatch]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) el.play().catch(() => { });
    else el.pause();
  }, [isPlaying]);

  const play = useCallback(
    (track?: Track) => {
      const toPlay = track ?? currentTrack;
      if (!toPlay) return;
      const el = ensureAudio();
      if (currentTrack?.id !== toPlay.id) {
        dispatch(setCurrentTrack(toPlay));
        el.src = toPlay.src;
        dispatch(setCurrentTime(0));
      }
      el.play().then(() => dispatch(setIsPlaying(true))).catch(() => { });
    },
    [currentTrack, dispatch, ensureAudio]
  );

  const pause = useCallback(() => {
    audioRef.current?.pause();
    dispatch(setIsPlaying(false));
  }, [dispatch]);

  const togglePlayPause = useCallback(() => {
    if (currentTrack) {
      if (isPlaying) pause();
      else play();
    }
  }, [currentTrack, isPlaying, play, pause]);

  const seek = useCallback(
    (time: number) => {
      const el = audioRef.current;
      if (el) {
        el.currentTime = time;
        dispatch(setCurrentTime(time));
      }
    },
    [dispatch]
  );

  const skipNext = useCallback(() => {
    if (queue.length > 0) {
      const next = queue[0];
      dispatch(setQueue(queue.slice(1)));
      play(next);
    }
  }, [queue, play, dispatch]);

  const skipPrevious = useCallback(() => {
    const el = audioRef.current;
    if (!el || !currentTrack) return;
    if (el.currentTime > 3) {
      seek(0);
    } else if (queue.length > 0) {
      const prev = queue[queue.length - 1];
      dispatch(setQueue(queue.slice(0, -1)));
      play(prev);
    }
  }, [currentTrack, queue, play, seek, dispatch]);

  const setVolumeLevel = useCallback(
    (v: number) => {
      const el = audioRef.current;
      if (el) el.volume = v;
      dispatch(setVolume(v));
    },
    [dispatch]
  );

  return {
    play,
    pause,
    togglePlayPause,
    seek,
    skipNext,
    skipPrevious,
    setVolumeLevel,
    currentTrack,
    isPlaying,
    queue,
  };
}
