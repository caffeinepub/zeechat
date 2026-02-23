import { type Story } from '../backend';
import { useGetUserProfile } from '../hooks/useUserProfile';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface StoryViewerProps {
  story: Story;
  onClose: () => void;
}

export default function StoryViewer({ story, onClose }: StoryViewerProps) {
  const { data: ownerProfile } = useGetUserProfile(story.owner);
  const storyTime = Number(story.timestamp) / 1000000;
  const now = Date.now();
  const hoursLeft = 24 - Math.floor((now - storyTime) / (1000 * 60 * 60));

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 bg-black border-none">
        <div className="relative aspect-[9/16] w-full">
          <img
            src={story.content.getDirectURL()}
            alt="Story"
            className="w-full h-full object-contain"
          />
          
          <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 ring-2 ring-white">
                  <AvatarImage src={ownerProfile?.profilePic?.getDirectURL()} />
                  <AvatarFallback className="bg-teal-600 text-white">
                    {ownerProfile?.displayName.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-white font-semibold text-sm">
                    {ownerProfile?.displayName || 'Loading...'}
                  </p>
                  <p className="text-white/80 text-xs">
                    {formatDistanceToNow(storyTime, { addSuffix: true })} • {hoursLeft}h left
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
