import React from 'react';
import type { VideoFile } from '../types';
import './Playlist.css';

interface PlaylistProps {
  videos: VideoFile[];
  currentIndex: number;
  onSelect: (index: number) => void;
  onRemove: (index: number) => void;
}

const Playlist: React.FC<PlaylistProps> = ({
  videos,
  currentIndex,
  onSelect,
  onRemove,
}) => {
  const formatFileName = (name: string) => {
    if (name.length > 30) {
      return name.substring(0, 27) + '...';
    }
    return name;
  };

  return (
    <div className="playlist">
      <div className="playlist-header">
        <h3>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M4 10h12v2H4zm0-4h12v2H4zm0 8h8v2H4zm10 0v6l5-3z"/>
          </svg>
          Playlist
        </h3>
        <span className="playlist-count">{videos.length} videos</span>
      </div>

      <div className="playlist-items">
        {videos.length === 0 ? (
          <div className="playlist-empty">
            <p>No videos added yet</p>
            <span>Click "Add Videos" to start</span>
          </div>
        ) : (
          videos.map((video, index) => (
            <div
              key={video.id}
              className={`playlist-item ${index === currentIndex ? 'active' : ''}`}
              onClick={() => onSelect(index)}
            >
              <div className="playlist-item-thumbnail">
                {video.thumbnail ? (
                  <img src={video.thumbnail} alt={video.name} />
                ) : (
                  <div className="thumbnail-placeholder">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                      <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
                    </svg>
                  </div>
                )}
                {index === currentIndex && (
                  <div className="playing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                )}
              </div>
              
              <div className="playlist-item-info">
                <span className="playlist-item-name" title={video.name}>
                  {formatFileName(video.name)}
                </span>
                <span className="playlist-item-number">#{index + 1}</span>
              </div>

              <button
                className="playlist-item-remove"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(index);
                }}
                title="Remove from playlist"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Playlist;
