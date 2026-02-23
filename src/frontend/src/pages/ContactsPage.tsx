import { useState } from 'react';
import ContactsView from '../components/ContactsView';
import AddContactModal from '../components/AddContactModal';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';

export default function ContactsPage() {
  const [addModalOpen, setAddModalOpen] = useState(false);

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Contacts</h2>
        <Button 
          onClick={() => setAddModalOpen(true)}
          className="bg-teal-600 hover:bg-teal-700 rounded-full"
          size="sm"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Add Contact
        </Button>
      </div>
      
      <ContactsView />
      
      <AddContactModal 
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
      />
    </div>
  );
}
