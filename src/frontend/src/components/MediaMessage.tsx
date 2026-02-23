import { type ExternalBlob } from '../backend';
import { useState } from 'react';
import { Play, Pause } from 'lucide-react';

interface MediaMessageProps {
  media: ExternalBlob;
}

export default function MediaMessage({ media }: MediaMessageProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const mediaUrl = media.getDirectURL();

  // Detect media type from URL or default to image
  const isVideo = mediaUrl.includes('video') || mediaUrl.match(/\.(mp4|webm|ogg)$/i);
  const isAudio = mediaUrl.includes('audio') || mediaUrl.match(/\.(mp3|wav|ogg|m4a)$/i);

  if (isVideo) {
    return (
      <video
        src={mediaUrl}
        controls
        className="max-w-full rounded-lg mb-2"
        style={{ maxHeight: '300px' }}
      />
    );
  }

  if (isAudio) {
    return (
      <div className="flex items-center gap-2 mb-2 bg-black/10 dark:bg-white/10 rounded-lg p-2">
        <audio
          src={mediaUrl}
          controls
          className="w-full"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      </div>
    );
  }

  // Default to image
  return (
    <img
      src={mediaUrl}
      alt="Shared media"
      className="max-w-full rounded-lg mb-2"
      style={{ maxHeight: '300px' }}
    />
  );
}
