export interface VideoFile {
  id: string;
  file: File;
  name: string;
  url: string;
  thumbnail?: string;
}

export interface VideoPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isLoading: boolean;
  isFullscreen: boolean;
}
