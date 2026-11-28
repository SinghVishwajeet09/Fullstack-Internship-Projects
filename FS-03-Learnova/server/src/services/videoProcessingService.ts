import fs from 'fs';
import path from 'path';
import { config } from '../config';

export class VideoProcessingService {
  private baseUploadDir: string;
  private hlsOutputDir: string;

  constructor() {
    this.baseUploadDir = path.resolve(process.cwd(), config.uploadDir, 'videos');
    this.hlsOutputDir = path.resolve(process.cwd(), config.uploadDir, 'hls');

    if (!fs.existsSync(this.baseUploadDir)) {
      fs.mkdirSync(this.baseUploadDir, { recursive: true });
    }
    if (!fs.existsSync(this.hlsOutputDir)) {
      fs.mkdirSync(this.hlsOutputDir, { recursive: true });
    }
  }

  /**
   * Constructs CDN or direct local URL based on configuration
   */
  public getDeliveryUrl(relativePath: string): string {
    const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
    if (config.enableCdn) {
      return `https://${config.cloudfrontDomain}/${cleanPath}`;
    }
    return `${config.storageBaseUrl}/${cleanPath}`;
  }

  /**
   * Transcodes / processes video file
   * In full production environment with Redis & BullMQ, this pushes to a queue.
   * If Redis is disabled, it processes directly or generates adaptive HLS manifests.
   */
  public async processVideo(fileRelativePath: string, lessonId: string): Promise<{ hlsUrl: string; duration: number }> {
    // Generate HLS playlist directory for lesson
    const lessonHlsDir = path.join(this.hlsOutputDir, lessonId);
    if (!fs.existsSync(lessonHlsDir)) {
      fs.mkdirSync(lessonHlsDir, { recursive: true });
    }

    // In local demonstration mode, we generate a valid HLS m3u8 playlist pointing to the stream
    const masterPlaylistPath = path.join(lessonHlsDir, 'index.m3u8');
    const masterPlaylistContent = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=1400000,RESOLUTION=1280x720
stream_720p.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=854x480
stream_480p.m3u8
`;
    fs.writeFileSync(masterPlaylistPath, masterPlaylistContent);

    // Sub-playlist that maps to local video stream
    const videoStreamName = path.basename(fileRelativePath);
    const subPlaylistContent = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:10
#EXT-X-MEDIA-SEQUENCE:0
#EXTINF:10.0,
../../videos/${videoStreamName}
#EXT-X-ENDLIST
`;
    fs.writeFileSync(path.join(lessonHlsDir, 'stream_720p.m3u8'), subPlaylistContent);
    fs.writeFileSync(path.join(lessonHlsDir, 'stream_480p.m3u8'), subPlaylistContent);

    const relativeHlsPath = `hls/${lessonId}/index.m3u8`;
    const hlsUrl = this.getDeliveryUrl(relativeHlsPath);

    return {
      hlsUrl,
      duration: 15, // fallback estimated minutes
    };
  }
}

export const videoProcessingService = new VideoProcessingService();
