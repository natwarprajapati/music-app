import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Track } from "@/types/audio";

export interface AudioPlayerState {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  favorites: Track[];
}

const initialState: AudioPlayerState = {
  currentTrack: null,
  queue: [],
  isPlaying: false,
  volume: 0.8,
  currentTime: 0,
  duration: 0,
  favorites: [],
};

const audioSlice = createSlice({
  name: "audio",
  initialState,
  reducers: {
    setCurrentTrack: (state, action: PayloadAction<Track | null>) => {
      state.currentTrack = action.payload;
      if (action.payload) {
        state.duration = action.payload.duration;
      } else {
        state.duration = 0;
        state.currentTime = 0;
      }
    },
    setQueue: (state, action: PayloadAction<Track[]>) => {
      state.queue = action.payload;
    },
    addToQueue: (state, action: PayloadAction<Track>) => {
      if (!state.queue.some((t) => t.id === action.payload.id)) {
        state.queue.push(action.payload);
      }
    },
    removeFromQueue: (state, action: PayloadAction<string>) => {
      state.queue = state.queue.filter((t) => t.id !== action.payload);
    },
    clearQueue: (state) => {
      state.queue = [];
    },
    setIsPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },
    setVolume: (state, action: PayloadAction<number>) => {
      state.volume = Math.max(0, Math.min(1, action.payload));
    },
    setCurrentTime: (state, action: PayloadAction<number>) => {
      state.currentTime = action.payload;
    },
    setDuration: (state, action: PayloadAction<number>) => {
      state.duration = action.payload;
    },
    addToFavorites: (state, action: PayloadAction<Track>) => {
      if (!state.favorites.some((t) => t.id === action.payload.id)) {
        state.favorites.push(action.payload);
      }
    },
    removeFromFavorites: (state, action: PayloadAction<string>) => {
      state.favorites = state.favorites.filter((t) => t.id !== action.payload);
    },
    setFavorites: (state, action: PayloadAction<Track[]>) => {
      state.favorites = action.payload;
    },
    toggleFavorite: (state, action: PayloadAction<Track>) => {
      const idx = state.favorites.findIndex((t) => t.id === action.payload.id);
      if (idx >= 0) {
        state.favorites.splice(idx, 1);
      } else {
        state.favorites.push(action.payload);
      }
    },
  },
});

export const {
  setCurrentTrack,
  setQueue,
  addToQueue,
  removeFromQueue,
  clearQueue,
  setIsPlaying,
  setVolume,
  setCurrentTime,
  setDuration,
  addToFavorites,
  removeFromFavorites,
  setFavorites,
  toggleFavorite,
} = audioSlice.actions;

export default audioSlice.reducer;
