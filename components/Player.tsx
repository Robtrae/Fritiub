'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Video } from '@/lib/api';

interface PlayerProps {
  video: Video;
  mode: 'video' | 'audio';
}

export const Player: React.FC<PlayerProps> = ({ video, mode }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [hasError, setHasError] = useState(false);

  // Prepare sources sorted by preference
  const getSources = () => {
    const formatStreams = video.formatStreams || [];
    const adaptiveFormats = video.adaptiveFormats || [];

    if (mode === 'audio') {
      // Prefer audio-only streams, highest bitrate first
      const audioStreams = adaptiveFormats
        .filter(f => f.mimeType.startsWith('audio'))
        .sort((a, b) => b.bitrate - a.bitrate);
      
      // Fallback to video streams if no audio streams found (rare but possible)
      return audioStreams.length > 0 ? audioStreams : formatStreams;
    } else {
      // Prefer mp4 containers, then sort by resolution/quality
      // Note: formatStreams usually has combined audio+video. adaptiveFormats has separate.
      // We want combined for simple <video> tag playback.
      return [...formatStreams].sort((a, b) => {
        const aMp4 = a.container === 'mp4' ? 1 : 0;
        const bMp4 = b.container === 'mp4' ? 1 : 0;
        if (aMp4 !== bMp4) return bMp4 - aMp4;
        // Then by quality label (simple string comparison is flawed but often works for 720p vs 360p)
        // Better to use bitrate
        return b.bitrate - a.bitrate;
      });
    }
  };

  const sources = getSources();
  const currentSource = sources[sourceIndex];

  useEffect(() => {
    // Reset index when video changes
    setSourceIndex(0);
    setHasError(false);
  }, [video.videoId, mode]);

  // Reload video element when source changes
  useEffect(() => {
      if (videoRef.current) {
          videoRef.current.load();
      }
      if (audioRef.current) {
          audioRef.current.load();
      }
  }, [currentSource]);

  const handleError = () => {
    console.warn(`Source failed: ${currentSource?.url}`);
    if (sourceIndex < sources.length - 1) {
      setSourceIndex(prev => prev + 1);
    } else {
      setHasError(true);
    }
  };

  const getStreamUrl = (itag: number, mimeType: string) => {
      return `/api/stream?videoId=${video.videoId}&itag=${itag}&mimeType=${encodeURIComponent(mimeType)}`;
  };

  if (!currentSource || hasError) {
      return (
        <div className="w-full aspect-video bg-black flex flex-col items-center justify-center text-white p-4 text-center">
            <p className="mb-2">Playback failed.</p>
            <p className="text-sm text-gray-400">Try refreshing or checking your connection.</p>
        </div>
      );
  }

  return (
    <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative group">
      {mode === 'audio' ? (
        <div className="w-full h-full flex items-center justify-center bg-gray-900 relative">
          <img 
             src={video.videoThumbnails[0]?.url} 
             className="absolute inset-0 w-full h-full object-cover opacity-30 blur-sm"
             alt="background"
          />
          <div className="relative z-10 flex flex-col items-center p-8 w-full max-w-lg mx-auto">
             <img 
               src={video.videoThumbnails[0]?.url} 
               className="w-32 h-32 md:w-48 md:h-48 object-cover rounded-lg shadow-lg mb-4 animate-fade-in"
               alt="thumbnail"
             />
             <h2 className="text-lg md:text-xl font-bold text-center px-4 drop-shadow-md line-clamp-2">{video.title}</h2>
             <p className="text-gray-300 drop-shadow-md mt-2">{video.author}</p>
             <audio 
               ref={audioRef}
               controls 
               autoPlay 
               className="mt-6 w-full"
             >
                <source src={getStreamUrl(currentSource.itag, currentSource.mimeType)} type={currentSource.mimeType} onError={handleError} />
                Your browser does not support the audio tag.
             </audio>
          </div>
        </div>
      ) : (
        <video 
          ref={videoRef}
          controls 
          autoPlay 
          className="w-full h-full"
          poster={video.videoThumbnails[0]?.url}
        >
           <source src={getStreamUrl(currentSource.itag, currentSource.mimeType)} type={currentSource.mimeType} onError={handleError} />
           Your browser does not support the video tag.
        </video>
      )}
    </div>
  );
};
