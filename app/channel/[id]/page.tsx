'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { getChannel, Channel } from '@/lib/api';
import { VideoCard } from '@/components/VideoCard';
import { Navbar } from '@/components/Navbar';
import { useParams } from 'next/navigation';

function ChannelContent() {
  const params = useParams();
  const id = decodeURIComponent(params.id as string);
  const [channel, setChannel] = useState<Channel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getChannel(id);
        setChannel(data);
      } catch (err) {
        console.error('Failed to fetch channel:', err);
        setError('Failed to load channel. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white">
      <Navbar />
      
      {loading ? (
        <div className="text-center py-20 text-gray-400">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-white rounded-full" role="status" aria-label="loading">
              <span className="sr-only">Loading...</span>
          </div>
          <p className="mt-2">Loading channel...</p>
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
      ) : channel ? (
        <div className="max-w-7xl mx-auto px-4 py-6">
           {/* Channel Header */}
           <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8 border-b border-gray-800 pb-8">
               {channel.thumbnails?.[0]?.url && (
                   <img 
                     src={channel.thumbnails[channel.thumbnails.length - 1].url} 
                     alt={channel.title} 
                     className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover shadow-lg"
                   />
               )}
               <div className="flex-1 text-center md:text-left">
                   <h1 className="text-2xl md:text-3xl font-bold">{channel.title}</h1>
                   <div className="text-gray-400 mt-2 flex flex-col md:flex-row gap-2 md:gap-4 items-center md:items-start">
                       <span>{channel.id}</span>
                       {channel.subscriberCount && (
                           <>
                             <span className="hidden md:inline">•</span>
                             <span>{channel.subscriberCount} subscribers</span>
                           </>
                       )}
                   </div>
                   <p className="mt-4 text-gray-300 max-w-3xl line-clamp-3">
                       {channel.description}
                   </p>
               </div>
           </div>

           {/* Channel Videos */}
           <h2 className="text-xl font-bold mb-4">Videos</h2>
           {channel.videos.length === 0 ? (
               <div className="text-center py-10 text-gray-400">
                   No videos found for this channel.
               </div>
           ) : (
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                   {channel.videos.map((video) => (
                       <VideoCard key={video.videoId} video={video} />
                   ))}
               </div>
           )}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-400">
          Channel not found.
        </div>
      )}
    </main>
  );
}

export default function ChannelPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center">
        Loading...
      </div>
    }>
      <ChannelContent />
    </Suspense>
  );
}
