import { NextRequest, NextResponse } from 'next/server';
import { getInnertube } from '@/lib/innertube';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const videoId = searchParams.get('videoId');
  const itagStr = searchParams.get('itag');
  const mimeType = searchParams.get('mimeType');

  if (!videoId || !itagStr) {
    return new NextResponse('Missing videoId or itag', { status: 400 });
  }

  const itag = parseInt(itagStr);
  console.log(`Stream request: videoId=${videoId}, itag=${itag} (${itagStr})`);

  try {
    const yt = await getInnertube();
    
    // Debug: fetch info and check formats
    const info = await yt.getInfo(videoId);
    const formats = [...(info.streaming_data?.formats || []), ...(info.streaming_data?.adaptive_formats || [])];
    const matchingFormat = formats.find((f: any) => f.itag === itag);

    if (!matchingFormat) {
      console.error(`Format with itag ${itag} not found. Available itags:`, formats.map((f: any) => f.itag));
      return new NextResponse('Format not found', { status: 404 });
    }

    const contentLength = matchingFormat.content_length ? Number(matchingFormat.content_length) : 0;

    console.log(`Found matching format: itag=${matchingFormat.itag}, mime=${matchingFormat.mime_type}, contentLength=${contentLength}`);
    if (contentLength === 0) {
        console.log('Format keys:', Object.keys(matchingFormat));
    }

    const rangeHeader = request.headers.get('range');
    let start = 0;
    let end = contentLength > 0 ? contentLength - 1 : undefined;
    let hasRange = false;

    if (rangeHeader) {
      const parts = rangeHeader.replace(/bytes=/, "").split("-");
      const partialStart = parts[0];
      const partialEnd = parts[1];

      start = parseInt(partialStart, 10);
      if (partialEnd) {
          end = parseInt(partialEnd, 10);
      }
      hasRange = true;
    }

    // Validate range only if we know content length
    if (contentLength > 0 && typeof end === 'number' && (start > end || start >= contentLength)) {
        return new NextResponse(null, {
            status: 416,
            headers: {
                'Content-Range': `bytes */${contentLength}`
            }
        });
    }

    const downloadOptions: any = {
      quality: matchingFormat.quality_label || '360p',
      type: matchingFormat.has_video && matchingFormat.has_audio ? 'video+audio' : (matchingFormat.has_video ? 'video' : 'audio'),
      format: 'any',
    };
    
    // Only add range if we know content length, otherwise innertube might fail
    if (contentLength > 0) {
        downloadOptions.range = { start, end };
    }

    console.log('Download options:', JSON.stringify(downloadOptions));
    
    if (matchingFormat.url) {
        console.log('Format URL:', matchingFormat.url.substring(0, 100) + '...');
    }

    // Use info.download if available to avoid re-fetching
    let stream;
    try {
        if (typeof (info as any).download === 'function') {
            console.log('Using info.download');
            stream = await (info as any).download(downloadOptions);
        } else {
            console.log('Using yt.download');
            stream = await yt.download(videoId, downloadOptions);
        }
    } catch (error: any) {
        console.error('Download failed:', error);
        
        console.log('Fallback to direct URL fetch');
        if (!matchingFormat.url) {
            throw new Error('No URL found in format and download failed');
        }

        const fetchHeaders: any = {
             // Use a standard browser UA or try to match the client
             'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
             'Referer': 'https://www.youtube.com/',
             'Origin': 'https://www.youtube.com',
        };
        if (rangeHeader) {
            fetchHeaders['Range'] = rangeHeader;
        }

        const response = await fetch(matchingFormat.url, {
            headers: fetchHeaders,
            redirect: 'follow'
        });
    
             if (!response.ok) {
                 throw new Error(`Direct fetch failed: ${response.status} ${response.statusText}`);
             }
             
             // Pass through headers from YouTube
             const responseHeaders = new Headers();
             if (mimeType) responseHeaders.set('Content-Type', mimeType);
             responseHeaders.set('Accept-Ranges', 'bytes');
             
             const validContentLength = response.headers.get('content-length');
             if (validContentLength) {
                  responseHeaders.set('Content-Length', validContentLength);
             }
             
             const validContentRange = response.headers.get('content-range');
             if (validContentRange) {
                  responseHeaders.set('Content-Range', validContentRange);
             }
    
             return new NextResponse(response.body, {
                 status: response.status,
                 headers: responseHeaders
             });
    }

    const headers = new Headers();
    if (mimeType) {
      headers.set('Content-Type', mimeType);
    }
    headers.set('Accept-Ranges', 'bytes');
    
    if (contentLength > 0 && typeof end === 'number') {
        headers.set('Content-Length', (end - start + 1).toString());
        headers.set('Content-Range', `bytes ${start}-${end}/${contentLength}`);
    }
    
    return new NextResponse(stream as any, { 
        status: hasRange ? 206 : 200,
        headers 
    });

  } catch (error: any) {
    console.error('Stream error:', error);
    return new NextResponse('Failed to stream video: ' + error.message, { status: 500 });
  }
}
