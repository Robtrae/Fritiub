import { NextResponse } from 'next/server';
import { getInnertube } from '@/lib/innertube';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Channel ID or handle required' }, { status: 400 });
  }

  try {
    const yt = await getInnertube();
    
    let channelId = id;
    if (id.startsWith('@')) {
        // Try to resolve handle
        try {
             const navigationEndpoint = await yt.resolveURL(`https://www.youtube.com/${id}`);
             if (navigationEndpoint.payload.browseId) {
                 channelId = navigationEndpoint.payload.browseId;
             }
        } catch (resolveError) {
             console.warn('Failed to resolve handle:', resolveError);
             // Fallback: search for the channel
             const search = await yt.search(id);
             const channelResult = search.channels?.[0]; // Access channels from search result
             // Note: search.channels might not exist on the type depending on version
             // Let's check search results for type 'channel'
             // search.results is usually a mix.
             const firstChannel = search.results?.find((r: any) => r.type === 'channel' || r.type === 'Channel');
             if (firstChannel) {
                 channelId = (firstChannel as any).id;
             }
        }
    }
    
    console.log(`Fetching channel: ${channelId} (original: ${id})`);
    const channel = await yt.getChannel(channelId);
    
    // We want the videos tab to list recent videos
    // channel.getVideos() fetches the videos tab
    const videosTab = await channel.getVideos();
    
    // Safe access to channel header for additional info
    const header = channel.header as any;
    const subscriberCount = header?.subscribers?.text || header?.subscriber_count?.text || '';
    const banner = header?.banner || (channel.metadata as any).banner || [];
    const channelTitle = header?.title?.text || header?.title || channel.metadata.title || 'Unknown Channel';

    const videos = videosTab.videos.map((item: any) => {
         // Similar mapping to search/trending
         // Note: item structure might vary slightly, usually it's a CompactVideo or similar
         let authorName = item.author?.name;
         if (!authorName || authorName === 'N/A' || authorName === 'Unknown') {
             authorName = channelTitle;
         }

         return {
            type: 'video',
            title: item.title?.text || item.title || '',
            videoId: item.id,
            author: authorName,
            authorId: item.author?.id || channel.metadata.external_id || '',
            authorUrl: item.author?.url || '',
            videoThumbnails: item.thumbnails?.map((t: any) => ({
                quality: 'medium',
                url: t.url,
                width: t.width,
                height: t.height
            })) || [],
            description: item.description_snippet?.text || '',
            viewCount: parseInt(item.view_count?.text?.replace(/[^0-9]/g, '') || '0'),
            published: 0, // Channel feed often has relative time text
            publishedText: item.published?.text || '',
            lengthSeconds: item.duration?.seconds || 0,
            liveNow: false,
            premium: false,
            isUpcoming: false,
       };
    });

    const channelData = {
        id: channel.metadata.external_id,
        title: channelTitle,
        description: channel.metadata.description,
        thumbnails: channel.metadata.avatar?.map((t: any) => ({
            url: t.url,
            width: t.width,
            height: t.height
        })) || [],
        banner: banner.map((t: any) => ({
            url: t.url,
            width: t.width,
            height: t.height
        })),
        subscriberCount: subscriberCount,
        videos: videos
    };

    return NextResponse.json(channelData);
  } catch (error) {
    console.error('Channel API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch channel' }, { status: 500 });
  }
}
