'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { getVideoDetails, VideoDetails } from '@/lib/api';
import { Player } from '@/components/Player';
import { Navbar } from '@/components/Navbar';
import { VideoCard } from '@/components/VideoCard';
import { useParams, useSearchParams } from 'next/navigation';

function WatchPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const mode = (searchParams.get('mode') as 'video' | 'audio') || 'video';
  
  const [video, setVideo] = useState<VideoDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getVideoDetails(id);
        if (data) {
          setVideo(data);
        } else {
          setError('Video not found');
        }
      } catch (err) {
        console.error('Failed to fetch video details:', err);
        setError('Failed to load video details.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white">
        <Navbar />
        <div className="flex items-center justify-center h-[80vh] flex-col gap-4">
           <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-white rounded-full" role="status" aria-label="loading">
                <span className="sr-only">Loading...</span>
            </div>
          <p className="text-xl text-gray-400">Loading video...</p>
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white">
        <Navbar />
        <div className="flex items-center justify-center h-[80vh] flex-col gap-4">
          <p className="text-xl text-gray-400">{error || 'Video not found or API error.'}</p>
          <button 
               onClick={() => window.location.reload()}
               className="px-4 py-2 bg-[#222] rounded-full hover:bg-[#333] transition-colors"
             >
               Retry
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Player video={video} mode={mode} />
          
          <h1 className="text-xl md:text-2xl font-bold">{video.title}</h1>
          
          <div className="flex flex-wrap items-center justify-between border-b border-gray-800 pb-4 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-gray-700 overflow-hidden flex-shrink-0">
                  <div className="w-full h-full flex items-center justify-center font-bold text-gray-400">
                      {video.author[0]}
                  </div>
              </div>
              <div>
                <p className="font-semibold">{video.author}</p>
              </div>
            </div>
            <div className="flex gap-2">
                 <div className="bg-[#222] px-4 py-2 rounded-full font-medium text-sm">
                     {video.viewCount.toLocaleString()} views
                 </div>
                 <div className="bg-[#222] px-4 py-2 rounded-full font-medium text-sm">
                     {video.publishedText}
                 </div>
            </div>
          </div>

          <div className="bg-[#222] p-4 rounded-xl text-sm whitespace-pre-wrap overflow-hidden">
              <p className="line-clamp-6 hover:line-clamp-none cursor-pointer transition-all">
                  {video.description}
              </p>
          </div>
        </div>

        <div className="space-y-4">
           <h3 className="font-bold text-lg">Recommended</h3>
           <div className="flex flex-col gap-4">
               {video.recommendedVideos?.map(v => (
                   <VideoCard key={v.videoId} video={v} />
               ))}
           </div>
        </div>
      </div>
    </div>
  );
}

export default function WatchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center">
        Loading...
      </div>
    }>
      <WatchPageContent />
    </Suspense>
  );
}
