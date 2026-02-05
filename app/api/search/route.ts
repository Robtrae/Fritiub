import { NextResponse } from 'next/server';
import { getInnertube } from '@/lib/innertube';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');

  if (!q) {
    return NextResponse.json({ error: 'Query required' }, { status: 400 });
  }

  try {
    const yt = await getInnertube();
    const search = await yt.search(q);
    
    const videos = search.videos.map((item: any) => {
       return {
         type: 'video',
         title: item.title?.text || item.title || '',
         videoId: item.id,
         author: item.author?.name || 'Unknown',
         authorId: item.author?.id || '',
         authorUrl: item.author?.url || '',
         videoThumbnails: item.thumbnails?.map((t: any) => ({
            quality: 'medium',
            url: t.url,
            width: t.width,
            height: t.height
         })) || [],
         description: item.description_snippet?.text || '',
         descriptionHtml: item.description_snippet?.text || '',
         viewCount: parseInt(item.view_count?.text?.replace(/[^0-9]/g, '') || '0'),
         published: Date.now() / 1000,
         publishedText: item.published?.text || '',
         lengthSeconds: item.duration?.seconds || 0,
         liveNow: item.is_live || false,
         premium: false,
         isUpcoming: item.upcoming || false,
       };
    });

    return NextResponse.json(videos);
  } catch (error) {
    console.error('Search API Error:', error);
    return NextResponse.json({ error: 'Failed to search' }, { status: 500 });
  }
}
