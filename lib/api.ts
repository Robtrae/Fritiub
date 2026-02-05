import axios from 'axios';

export interface VideoThumbnail {
  quality: string;
  url: string;
  width: number;
  height: number;
}

export interface Video {
  type: 'video';
  title: string;
  videoId: string;
  author: string;
  authorId: string;
  authorUrl: string;
  videoThumbnails: VideoThumbnail[];
  description: string;
  descriptionHtml: string;
  viewCount: number;
  published: number;
  publishedText: string;
  lengthSeconds: number;
  liveNow: boolean;
  premium: boolean;
  isUpcoming: boolean;
  formatStreams?: FormatStream[];
  adaptiveFormats?: AdaptiveFormat[];
  recommendedVideos?: Video[];
  subtitles?: Subtitle[];
}

export interface FormatStream {
  url: string;
  itag: number;
  mimeType: string;
  qualityLabel: string;
  bitrate: number;
  audioQuality: string;
  width: number;
  height: number;
  container: string;
}

export interface AdaptiveFormat {
  url: string;
  itag: number;
  mimeType: string;
  qualityLabel: string;
  bitrate: number;
  audioQuality: string;
  width: number;
  height: number;
  container: string;
}

export interface Subtitle {
  label: string;
  url: string;
  lang: string;
}

// Helper to determine base URL
const getBaseUrl = () => {
  if (typeof window !== 'undefined') return ''; // Client-side: relative
  return 'http://localhost:3000'; // Server-side: assume localhost:3000
};

export interface Channel {
  id: string;
  title: string;
  description: string;
  thumbnails: VideoThumbnail[];
  banner?: VideoThumbnail[];
  subscriberCount: string;
  videos: Video[];
}

export const getChannel = async (id: string): Promise<Channel> => {
  try {
    const res = await fetch(`${getBaseUrl()}/api/channel?id=${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('Failed to fetch channel');
    return await res.json();
  } catch (error) {
    console.error('getChannel error:', error);
    throw error;
  }
};

export const getTrendingVideos = async (): Promise<Video[]> => {
  try {
    const res = await fetch(`${getBaseUrl()}/api/trending`);
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('Trending API Response Error:', errorData);
      throw new Error(errorData.details || 'Failed to fetch trending');
    }
    return await res.json();
  } catch (error) {
    console.error('getTrendingVideos error:', error);
    throw error;
  }
};

export const searchVideos = async (query: string): Promise<Video[]> => {
  try {
    const res = await fetch(`${getBaseUrl()}/api/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Failed to search');
    return await res.json();
  } catch (error) {
    console.error('searchVideos error:', error);
    throw error;
  }
};

export const getVideoDetails = async (videoId: string): Promise<Video> => {
  try {
    const res = await fetch(`${getBaseUrl()}/api/videos/${videoId}`);
    if (!res.ok) throw new Error('Failed to fetch video details');
    return await res.json();
  } catch (error) {
    console.error('getVideoDetails error:', error);
    throw error;
  }
};
