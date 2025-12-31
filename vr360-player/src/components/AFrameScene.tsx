import { useEffect, useRef } from 'react';
import 'aframe';

interface AFrameSceneProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  videoUrl: string;
}

const AFrameScene: React.FC<AFrameSceneProps> = ({ videoRef, videoUrl }) => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const sceneInitialized = useRef(false);

  useEffect(() => {
    if (!sceneRef.current || sceneInitialized.current) return;
    sceneInitialized.current = true;

    // Create the A-Frame scene dynamically
    sceneRef.current.innerHTML = `
      <a-scene embedded vr-mode-ui="enabled: false">
        <a-assets>
          <video id="video360" crossorigin="anonymous" playsinline loop="false" preload="auto"></video>
        </a-assets>
        <a-videosphere src="#video360" rotation="0 -90 0"></a-videosphere>
        <a-entity camera look-controls="reverseMouseDrag: false; touchEnabled: true" position="0 0 0"></a-entity>
      </a-scene>
    `;

    // Wait for A-Frame to initialize, then get the video element
    const initTimeout = setTimeout(() => {
      const videoElement = sceneRef.current?.querySelector('#video360') as HTMLVideoElement;
      if (videoElement && videoRef) {
        (videoRef as React.MutableRefObject<HTMLVideoElement | null>).current = videoElement;
        console.log('Video element initialized:', videoElement);
        
        // Set initial video source if available
        if (videoUrl) {
          console.log('Setting initial video URL:', videoUrl);
          videoElement.src = videoUrl;
          videoElement.load();
        }
      }
    }, 200);

    return () => {
      clearTimeout(initTimeout);
      // Cleanup
      const scene = sceneRef.current?.querySelector('a-scene');
      if (scene) {
        (scene as any).destroy?.();
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.src = '';
      }
      sceneInitialized.current = false;
    };
  }, []);

  // Update video source when URL changes
  useEffect(() => {
    if (!sceneInitialized.current || !videoUrl) return;

    const updateTimeout = setTimeout(() => {
      if (videoRef.current) {
        console.log('Updating video URL:', videoUrl);
        videoRef.current.pause();
        videoRef.current.src = videoUrl;
        videoRef.current.load();
      }
    }, 100);

    return () => clearTimeout(updateTimeout);
  }, [videoUrl, videoRef]);

  return <div ref={sceneRef} className="aframe-container" />;
};

export default AFrameScene;
