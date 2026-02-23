import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { usePostStory } from '../hooks/useStories';
import { ExternalBlob } from '../backend';
import { Loader2, Upload, Image as ImageIcon, X } from 'lucide-react';
import { toast } from 'sonner';

interface StoryCreateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function StoryCreateModal({ open, onOpenChange }: StoryCreateModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const postStory = usePostStory();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast.error('File must be less than 10MB');
        return;
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      toast.error('Please select an image or video');
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      await postStory.mutateAsync(blob);
      toast.success('Story posted successfully!');
      onOpenChange(false);
      setFile(null);
      setPreview('');
      setUploadProgress(0);
    } catch (error) {
      toast.error('Failed to post story. Please try again.');
      console.error('Story post error:', error);
    }
  };

  const handleClose = () => {
    if (!postStory.isPending) {
      onOpenChange(false);
      setFile(null);
      setPreview('');
      setUploadProgress(0);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create Story</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {preview ? (
              <div className="relative aspect-[9/16] max-h-96 mx-auto rounded-xl overflow-hidden bg-muted">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                {!postStory.isPending && (
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setPreview('');
                    }}
                    className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ) : (
              <label 
                htmlFor="story-file"
                className="flex flex-col items-center justify-center aspect-[9/16] max-h-96 mx-auto border-2 border-dashed border-border rounded-xl hover:border-teal-600 cursor-pointer transition-colors bg-muted/20"
              >
                <ImageIcon className="h-12 w-12 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Click to upload image or video</p>
                <p className="text-xs text-muted-foreground mt-1">Max 10MB</p>
              </label>
            )}
            <input
              id="story-file"
              type="file"
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
              disabled={postStory.isPending}
            />
          </div>

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-teal-600 h-2 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              disabled={postStory.isPending}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-teal-600 hover:bg-teal-700"
              disabled={postStory.isPending || !file}
            >
              {postStory.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                'Post Story'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
