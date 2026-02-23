import { useGetAllStories } from '../hooks/useStories';
import { useGetUserProfile } from '../hooks/useUserProfile';
import { useState } from 'react';
import StoryViewer from './StoryViewer';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Image as ImageIcon } from 'lucide-react';
import { type Story } from '../backend';

export default function StoriesView() {
  const { data: stories, isLoading } = useGetAllStories();
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  // Filter stories to only show those less than 24 hours old
  const recentStories = stories?.filter((story) => {
    const storyTime = Number(story.timestamp) / 1000000;
    const now = Date.now();
    const hoursDiff = (now - storyTime) / (1000 * 60 * 60);
    return hoursDiff < 24;
  }) || [];

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (recentStories.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <ImageIcon className="h-16 w-16 mx-auto text-muted-foreground" />
          <h3 className="text-lg font-semibold">No stories yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Stories from your contacts will appear here. Create your first story to get started!
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ScrollArea className="flex-1 p-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {recentStories.map((story) => (
            <StoryCard
              key={story.id.toString()}
              story={story}
              onClick={() => setSelectedStory(story)}
            />
          ))}
        </div>
      </ScrollArea>

      {selectedStory && (
        <StoryViewer
          story={selectedStory}
          onClose={() => setSelectedStory(null)}
        />
      )}
    </>
  );
}

function StoryCard({ story, onClick }: { story: Story; onClick: () => void }) {
  const { data: ownerProfile } = useGetUserProfile(story.owner);
  const storyTime = Number(story.timestamp) / 1000000;
  const now = Date.now();
  const hoursLeft = 24 - Math.floor((now - storyTime) / (1000 * 60 * 60));

  return (
    <button
      onClick={onClick}
      className="relative aspect-[9/16] rounded-xl overflow-hidden bg-muted hover:ring-2 hover:ring-teal-600 transition-all group"
    >
      <img
        src={story.content.getDirectURL()}
        alt="Story"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60" />
      
      <div className="absolute top-3 left-3">
        <Avatar className="h-10 w-10 ring-2 ring-teal-600">
          <AvatarImage src={ownerProfile?.profilePic?.getDirectURL()} />
          <AvatarFallback className="bg-teal-600 text-white text-sm">
            {ownerProfile?.displayName.charAt(0).toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
      </div>

      <div className="absolute bottom-3 left-3 right-3">
        <p className="text-white text-sm font-semibold truncate">
          {ownerProfile?.displayName || 'Loading...'}
        </p>
        <p className="text-white/80 text-xs">
          {hoursLeft}h left
        </p>
      </div>
    </button>
  );
}
