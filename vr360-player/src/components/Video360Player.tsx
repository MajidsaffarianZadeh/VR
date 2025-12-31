import { useEffect, useRef, useState, useCallback } from 'react';
import 'aframe';
import type { VideoFile, VideoPlayerState } from '../types';
import VideoControls from './VideoControls';
import Playlist from './Playlist';
import AFrameScene from './AFrameScene';
import './Video360Player.css';

const LAST_VIDEO_KEY = 'vr360_last_video_index';

const Video360Player: React.FC = () => {
  const [videos, setVideos] = useState<VideoFile[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState<number>(-1);
  const [playerState, setPlayerState] = useState<VideoPlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    isLoading: false,
    isFullscreen: false,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentVideo = currentVideoIndex >= 0 ? videos[currentVideoIndex] : null;

  // Load last video index from localStorage
  useEffect(() => {
    const savedIndex = localStorage.getItem(LAST_VIDEO_KEY);
    if (savedIndex) {
      const index = parseInt(savedIndex, 10);
      if (!isNaN(index)) {
        setCurrentVideoIndex(index);
      }
    }
  }, []);

  // Save current video index to localStorage
  useEffect(() => {
    if (currentVideoIndex >= 0) {
      localStorage.setItem(LAST_VIDEO_KEY, currentVideoIndex.toString());
    }
  }, [currentVideoIndex]);

  // Generate thumbnail for video
  const generateThumbnail = useCallback((file: File): Promise<string> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.src = URL.createObjectURL(file);
      
      video.onloadeddata = () => {
        video.currentTime = 1; // Seek to 1 second
      };
      
      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 160;
        canvas.height = 90;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        } else {
          resolve('');
        }
        URL.revokeObjectURL(video.src);
      };
      
      video.onerror = () => {
        resolve('');
      };
    });
  }, []);

  // Handle file selection
  const handleFileSelect = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setPlayerState(prev => ({ ...prev, isLoading: true }));

    const newVideos: VideoFile[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith('video/')) {
        const url = URL.createObjectURL(file);
        const thumbnail = await generateThumbnail(file);
        
        newVideos.push({
          id: `${Date.now()}-${i}`,
          file,
          name: file.name,
          url,
          thumbnail,
        });
      }
    }

    if (newVideos.length > 0) {
      setVideos(prev => [...prev, ...newVideos]);
      if (currentVideoIndex < 0) {
        setCurrentVideoIndex(0);
      }
    }

    setPlayerState(prev => ({ ...prev, isLoading: false }));
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [currentVideoIndex, generateThumbnail]);

  // Video element event handlers
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setPlayerState(prev => ({
        ...prev,
        currentTime: video.currentTime,
      }));
    };

    const handleLoadedMetadata = () => {
      setPlayerState(prev => ({
        ...prev,
        duration: video.duration,
        isLoading: false,
      }));
    };

    const handlePlay = () => {
      setPlayerState(prev => ({ ...prev, isPlaying: true }));
    };

    const handlePause = () => {
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
    };

    const handleWaiting = () => {
      setPlayerState(prev => ({ ...prev, isLoading: true }));
    };

    const handleCanPlay = () => {
      setPlayerState(prev => ({ ...prev, isLoading: false }));
    };

    const handleEnded = () => {
      // Auto-play next video
      if (currentVideoIndex < videos.length - 1) {
        setCurrentVideoIndex(prev => prev + 1);
      } else {
        setPlayerState(prev => ({ ...prev, isPlaying: false }));
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('ended', handleEnded);
    };
  }, [currentVideoIndex, videos.length]);

  // Control handlers
  const handlePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (playerState.isPlaying) {
      video.pause();
    } else {
      video.play();
    }
  }, [playerState.isPlaying]);

  const handleSeek = useCallback((time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = time;
  }, []);

  const handleVolumeChange = useCallback((volume: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    setPlayerState(prev => ({ ...prev, volume, isMuted: volume === 0 }));
  }, []);

  const handleMuteToggle = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    
    if (playerState.isMuted) {
      video.muted = false;
      video.volume = playerState.volume || 1;
      setPlayerState(prev => ({ ...prev, isMuted: false }));
    } else {
      video.muted = true;
      setPlayerState(prev => ({ ...prev, isMuted: true }));
    }
  }, [playerState.isMuted, playerState.volume]);

  const handleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen();
      setPlayerState(prev => ({ ...prev, isFullscreen: true }));
    } else {
      document.exitFullscreen();
      setPlayerState(prev => ({ ...prev, isFullscreen: false }));
    }
  }, []);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setPlayerState(prev => ({
        ...prev,
        isFullscreen: !!document.fullscreenElement,
      }));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleVideoSelect = useCallback((index: number) => {
    setCurrentVideoIndex(index);
  }, []);

  const handleRemoveVideo = useCallback((index: number) => {
    const videoToRemove = videos[index];
    URL.revokeObjectURL(videoToRemove.url);
    
    setVideos(prev => prev.filter((_, i) => i !== index));
    
    if (index === currentVideoIndex) {
      if (videos.length > 1) {
        setCurrentVideoIndex(Math.max(0, index - 1));
      } else {
        setCurrentVideoIndex(-1);
      }
    } else if (index < currentVideoIndex) {
      setCurrentVideoIndex(prev => prev - 1);
    }
  }, [videos, currentVideoIndex]);

  // Mark as loading when current video changes (source is set in AFrameScene)
  useEffect(() => {
    if (currentVideo) {
      setPlayerState(prev => ({ ...prev, isLoading: true }));
    }
  }, [currentVideo]);


  return (
    <div className="video360-container" ref={containerRef}>
      <div className="player-section">
        <div className="scene-container">
          <AFrameScene 
            videoRef={videoRef} 
            videoUrl={currentVideo?.url || ''}
          />
          
          {!currentVideo && (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
              </svg>
              <h2>360° Video Player</h2>
              <p>Select video files to start watching</p>
            </div>
          )}

          {currentVideo && (
            <>
              {playerState.isLoading && (
                <div className="loading-overlay">
                  <div className="loading-spinner"></div>
                  <span>Loading...</span>
                </div>
              )}

              <VideoControls
                playerState={playerState}
                onPlayPause={handlePlayPause}
                onSeek={handleSeek}
                onVolumeChange={handleVolumeChange}
                onMuteToggle={handleMuteToggle}
                onFullscreen={handleFullscreen}
              />

              <button className="vr-button" disabled title="VR Mode (Coming Soon)">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M20.74 6H3.21C2.54 6 2 6.54 2 7.21v9.58C2 17.46 2.54 18 3.21 18h5.22c.55 0 1.04-.37 1.18-.9l.67-2.58c.14-.53.63-.9 1.18-.9h1.09c.55 0 1.04.37 1.18.9l.67 2.58c.14.53.63.9 1.18.9h5.22c.67 0 1.21-.54 1.21-1.21V7.21C22 6.54 21.46 6 20.74 6zM7.5 14.25c-1.24 0-2.25-1.01-2.25-2.25s1.01-2.25 2.25-2.25 2.25 1.01 2.25 2.25-1.01 2.25-2.25 2.25zm9 0c-1.24 0-2.25-1.01-2.25-2.25s1.01-2.25 2.25-2.25 2.25 1.01 2.25 2.25-1.01 2.25-2.25 2.25z"/>
                </svg>
                VR
              </button>
            </>
          )}
        </div>

        <div className="file-input-section">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            multiple
            onChange={handleFileSelect}
            id="video-input"
            className="file-input"
          />
          <label htmlFor="video-input" className="file-input-label">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>
            Add Videos
          </label>
        </div>
      </div>

      <Playlist
        videos={videos}
        currentIndex={currentVideoIndex}
        onSelect={handleVideoSelect}
        onRemove={handleRemoveVideo}
      />
    </div>
  );
};

export default Video360Player;
