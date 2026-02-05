import { NextResponse } from 'next/server';
import { getInnertube } from '@/lib/innertube';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }

  try {
    const yt = await getInnertube();
    const info = await yt.getInfo(id);
    const details = info.basic_info;
    const streamingData = info.streaming_data;

    if (!details) {
         return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    // Map formats
    const formatStreams = streamingData?.formats.map((f: any) => ({
        url: f.url, // Innertube usually deciphers this
        itag: f.itag,
        mimeType: f.mime_type,
        qualityLabel: f.quality_label,
        bitrate: f.bitrate,
        audioQuality: f.audio_quality,
        width: f.width,
        height: f.height,
        container: f.container
    })) || [];

    const adaptiveFormats = streamingData?.adaptive_formats.map((f: any) => ({
        url: f.url,
        itag: f.itag,
        mimeType: f.mime_type,
        qualityLabel: f.quality_label,
        bitrate: f.bitrate,
        audioQuality: f.audio_quality,
        width: f.width,
        height: f.height,
        container: f.container
    })) || [];
    
    // Map related videos
    // info.related is often a mix. 
    // We need to verify the structure. It might be in info.watch_next_feed?
    // info.related is deprecated/removed in newer versions? 
    // Usually info.watch_next_feed is what we want.
    // Let's check typical usage.
    
    // Fallback if related mapping fails
    const recommendedVideos: any[] = []; 
    // Attempt to extract from watch_next_feed if available
    if (info.watch_next_feed) {
        info.watch_next_feed.forEach((item: any) => {
            if (item.type === 'CompactVideo') {
                recommendedVideos.push({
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
                     description: '',
                     viewCount: parseInt(item.view_count?.text?.replace(/[^0-9]/g, '') || '0'),
                     published: 0,
                     publishedText: item.published?.text || '',
                     lengthSeconds: item.duration?.seconds || 0,
                     liveNow: false,
                     premium: false,
                     isUpcoming: false,
                });
            }
        });
    }

    const videoDetails = {
         type: 'video',
         title: details.title,
         videoId: details.id,
         author: details.author || 'Unknown',
         authorId: details.channel_id || '',
         authorUrl: '', // Not always directly in basic_info
         videoThumbnails: details.thumbnail?.map((t: any) => ({
            quality: 'medium',
            url: t.url,
            width: t.width,
            height: t.height
         })) || [],
         description: details.short_description || '',
         descriptionHtml: details.short_description || '',
         viewCount: details.view_count || 0,
         published: 0, 
         publishedText: '', // basic_info might not have text
         lengthSeconds: details.duration || 0,
         liveNow: details.is_live || false,
         premium: false,
         isUpcoming: false,
         formatStreams,
         adaptiveFormats,
         recommendedVideos,
         subtitles: info.captions?.caption_tracks?.map((c: any) => ({
             label: c.name.text,
             url: c.base_url,
             lang: c.language_code
         })) || []
    };

    return NextResponse.json(videoDetails);
  } catch (error) {
    console.error('Video Details API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch video details' }, { status: 500 });
  }
}
