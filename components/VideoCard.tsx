'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Play, Music } from 'lucide-react';
import { Video } from '@/lib/api';

interface VideoCardProps {
  video: Video;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  // Use high quality thumbnail if available, usually the last one in the list or specifically named
  const [imgSrc, setImgSrc] = useState(
    video.videoThumbnails?.find(t => t.quality === 'maxresdefault')?.url || 
    video.videoThumbnails?.[0]?.url || 
    ''
  );

  const handleImageError = () => {
    // Fallback to lower quality if maxres fails, or placeholder
    if (imgSrc !== video.videoThumbnails?.[0]?.url && video.videoThumbnails?.[0]?.url) {
       setImgSrc(video.videoThumbnails[0].url);
    } else {
       // A simple gray placeholder or similar could be used here
       // For now, let's just keep the broken image or hide it
    }
  };

  return (
    <div className="flex flex-col gap-2 group border-4 border-[#2a2a2a] p-2 rounded-2xl bg-[#1a1a1a] hover:bg-[#252525] transition-colors">
      <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-800">
        {imgSrc ? (
            <img
            src={imgSrc}
            alt={video.title}
            className="relative z-0 object-cover w-full h-full group-hover:scale-105 transition-transform duration-200 pointer-events-none"
            loading="lazy"
            onError={handleImageError}
            />
        ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-800 text-gray-500 text-xs pointer-events-none relative z-0">
                No Thumbnail
            </div>
        )}
        <Link href={`/watch/${video.videoId}?mode=video`} className="absolute inset-0 z-10" aria-label={`Play ${video.title}`} />
        
        <div className="absolute bottom-2 right-2 bg-black/80 px-1.5 py-0.5 rounded text-xs font-medium text-white z-20 pointer-events-none">
          {formatDuration(video.lengthSeconds)}
        </div>
        
        {/* Overlay Buttons - Centered and always visible */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex gap-6 z-30">
          <Link
            href={`/watch/${video.videoId}?mode=video`}
            className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-red-700 rounded-full text-white shadow-[0_4px_0_rgb(153,27,27),0_10px_10px_rgba(0,0,0,0.5)] hover:translate-y-1 hover:shadow-[0_2px_0_rgb(153,27,27),0_5px_5px_rgba(0,0,0,0.5)] active:translate-y-1 active:shadow-none transition-all"
            title="Play Video"
            onClick={(e) => e.stopPropagation()}
            style={{ isolation: 'isolate' }}
          >
            <Play fill="white" size={32} className="drop-shadow-md" />
          </Link>
          <Link
            href={`/watch/${video.videoId}?mode=audio`}
            className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full text-white shadow-[0_4px_0_rgb(30,64,175),0_10px_10px_rgba(0,0,0,0.5)] hover:translate-y-1 hover:shadow-[0_2px_0_rgb(30,64,175),0_5px_5px_rgba(0,0,0,0.5)] active:translate-y-1 active:shadow-none transition-all"
            title="Play Audio Only"
            onClick={(e) => e.stopPropagation()}
            style={{ isolation: 'isolate' }}
          >
            <Music color="white" size={32} className="drop-shadow-md" />
          </Link>
        </div>
      </div>
      
      <div className="flex gap-3">
        {/* Channel Avatar Placeholder (since API doesn't always give channel avatar in video list) */}
        <div className="w-9 h-9 rounded-full bg-gray-700 flex-shrink-0 overflow-hidden mt-0.5">
             {/* If we had author thumbnail, we'd use it. For now, first letter. */}
             <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-400 select-none">
                 {video.author[0]?.toUpperCase()}
             </div>
        </div>

        <div className="flex-1">
          <h3 className="font-semibold line-clamp-2 text-sm md:text-base leading-tight text-white mb-1">
            <Link href={`/watch/${video.videoId}?mode=video`} className="hover:text-blue-400">
                {video.title}
            </Link>
          </h3>
          <div className="text-gray-400 text-xs">
            <p className="hover:text-white cursor-pointer">{video.author}</p>
            <p>
              {formatViews(video.viewCount)} • {video.publishedText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

function formatDuration(seconds: number = 0) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatViews(views: number = 0) {
  if (views >= 1000000) {
    return `${(views / 1000000).toFixed(1)}M views`;
  }
  if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}K views`;
  }
  return `${views} views`;
}
