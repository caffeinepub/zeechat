import { useState } from 'react';
import ChatList from '../components/ChatList';
import ConversationView from '../components/ConversationView';
import { type Principal } from '@dfinity/principal';
import { MessageSquare } from 'lucide-react';

export default function ChatsPage() {
  const [selectedContact, setSelectedContact] = useState<Principal | null>(null);

  return (
    <div className="flex h-full">
      <ChatList 
        selectedContact={selectedContact}
        onSelectContact={setSelectedContact}
      />
      
      {selectedContact ? (
        <ConversationView contactPrincipal={selectedContact} />
      ) : (
        <div className="flex-1 hidden md:flex items-center justify-center bg-muted/20">
          <div className="text-center space-y-4 px-4">
            <div className="mx-auto h-24 w-24 rounded-full bg-teal-100 dark:bg-teal-900/20 flex items-center justify-center">
              <MessageSquare className="h-12 w-12 text-teal-600" />
            </div>
            <h3 className="text-xl font-semibold">Select a chat to start messaging</h3>
            <p className="text-muted-foreground max-w-sm">
              Choose a conversation from the list or start a new chat with your contacts
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
