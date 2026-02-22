export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  src: string;
  coverUrl: string;
  genre: string;
  /** Hex color for dynamic theme (e.g. "#8B0000" for rock) */
  themeColor: string;
}

export type PlaybackStatus = "idle" | "playing" | "paused" | "loading" | "error";

export interface AudioState {
  currentTime: number;
  duration: number;
  volume: number;
  status: PlaybackStatus;
}
