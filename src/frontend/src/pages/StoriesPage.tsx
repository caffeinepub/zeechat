import { useState } from 'react';
import StoriesView from '../components/StoriesView';
import StoryCreateModal from '../components/StoryCreateModal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function StoriesPage() {
  const [createModalOpen, setCreateModalOpen] = useState(false);

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Stories</h2>
        <Button 
          onClick={() => setCreateModalOpen(true)}
          className="bg-teal-600 hover:bg-teal-700 rounded-full"
          size="sm"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Story
        </Button>
      </div>
      
      <StoriesView />
      
      <StoryCreateModal 
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
      />
    </div>
  );
}
