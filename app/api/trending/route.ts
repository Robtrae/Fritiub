import { NextResponse } from 'next/server';
import { getInnertube } from '@/lib/innertube';

export async function GET() {
  try {
    const yt = await getInnertube();
    let videosData = [];
    try {
        const trending = await yt.getTrending();
        videosData = trending.videos;
    } catch (e) {
        console.warn('getTrending failed, falling back to search', e);
        const search = await yt.search('trending');
        videosData = search.videos;
    }
    
    const videos = videosData.map((item: any) => {
       // Best effort mapping
       return {
         type: 'video',
         title: item.title?.text || item.title || '',
         videoId: item.id,
         author: item.author?.name || 'Unknown',
         authorId: item.author?.id || '',
         authorUrl: item.author?.url || '',
         videoThumbnails: item.thumbnails?.map((t: any) => ({
            quality: 'medium', // approximate
            url: t.url,
            width: t.width,
            height: t.height
         })) || [],
         description: item.description_snippet?.text || '',
         descriptionHtml: item.description_snippet?.text || '',
         viewCount: parseInt(item.view_count?.text?.replace(/[^0-9]/g, '') || '0'),
         published: Date.now() / 1000, // Fallback as exact timestamp is hard to get from relative text
         publishedText: item.published?.text || '',
         lengthSeconds: item.duration?.seconds || 0,
         liveNow: item.is_live || false,
         premium: false,
         isUpcoming: item.upcoming || false,
       };
    });

    return NextResponse.json(videos);
  } catch (error: any) {
    console.error('Trending API Error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch trending', 
      details: error.message,
      stack: error.stack 
    }, { status: 500 });
  }
}
