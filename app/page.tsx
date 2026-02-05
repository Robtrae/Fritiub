'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { getTrendingVideos, searchVideos, Video } from '@/lib/api';
import { VideoCard } from '@/components/VideoCard';
import { Navbar } from '@/components/Navbar';
import { useSearchParams } from 'next/navigation';

function HomeContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q');
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        let data: Video[] = [];
        if (q) {
          data = await searchVideos(q);
        } else {
          data = await getTrendingVideos();
        }
        setVideos(data);
        if (data.length === 0) {
           // If we got empty array but no error thrown, it might be just empty results or silent failure
           // But our api throws or returns empty.
           // Let's assume empty means empty.
        }
      } catch (err) {
        console.error('Failed to fetch videos:', err);
        setError('Failed to load videos. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [q]);

  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-6">
        <h2 className="text-xl font-bold mb-4">
          {q ? `Results for "${q}"` : 'Trending'}
        </h2>
        
        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-white rounded-full" role="status" aria-label="loading">
                <span className="sr-only">Loading...</span>
            </div>
            <p className="mt-2">Loading videos...</p>
          </div>
        ) : error ? (
           <div className="text-center py-20 text-red-400">
             <p>{error}</p>
             <button 
               onClick={() => window.location.reload()}
               className="mt-4 px-4 py-2 bg-[#222] rounded-full hover:bg-[#333] transition-colors"
             >
               Retry
             </button>
           </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            {q ? 'No videos found.' : 'No trending videos available at the moment.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {videos.map((video) => (
              <VideoCard key={video.videoId} video={video} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center">
        Loading...
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
