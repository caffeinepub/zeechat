import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Loader2 } from 'lucide-react';
import { ExternalBlob } from '../backend';
import { toast } from 'sonner';

interface MediaUploadButtonProps {
  onMediaSelect: (media: ExternalBlob) => Promise<void>;
}

export default function MediaUploadButton({ onMediaSelect }: MediaUploadButtonProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File must be less than 10MB');
      return;
    }

    try {
      setUploading(true);
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      await onMediaSelect(blob);
      toast.success('Media sent successfully!');
    } catch (error) {
      toast.error('Failed to send media');
      console.error('Media upload error:', error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  return (
    <>
      <input
        type="file"
        id="media-upload"
        accept="image/*,video/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={uploading}
      />
      <label htmlFor="media-upload">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="rounded-full"
          disabled={uploading}
          asChild
        >
          <span>
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Paperclip className="h-5 w-5" />
            )}
          </span>
        </Button>
      </label>
    </>
  );
}
