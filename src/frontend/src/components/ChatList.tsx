import { useGetContacts } from '../hooks/useContacts';
import { useGetMessages } from '../hooks/useMessages';
import { useGetUserProfile } from '../hooks/useUserProfile';
import { type Principal } from '@dfinity/principal';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ChatListProps {
  selectedContact: Principal | null;
  onSelectContact: (contact: Principal) => void;
}

export default function ChatList({ selectedContact, onSelectContact }: ChatListProps) {
  const { data: contacts, isLoading } = useGetContacts();

  if (isLoading) {
    return (
      <div className="w-full md:w-80 border-r border-border bg-card flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!contacts || contacts.length === 0) {
    return (
      <div className="w-full md:w-80 border-r border-border bg-card flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <Users className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No contacts yet. Add contacts to start chatting!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full md:w-80 border-r border-border bg-card flex flex-col">
      <div className="px-4 py-4 border-b border-border">
        <h2 className="text-xl font-bold">Chats</h2>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="divide-y divide-border">
          {contacts.map((contactPrincipal) => (
            <ChatListItem
              key={contactPrincipal.toString()}
              contactPrincipal={contactPrincipal}
              isSelected={selectedContact?.toString() === contactPrincipal.toString()}
              onSelect={() => onSelectContact(contactPrincipal)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function ChatListItem({ 
  contactPrincipal, 
  isSelected, 
  onSelect 
}: { 
  contactPrincipal: Principal; 
  isSelected: boolean; 
  onSelect: () => void;
}) {
  const { data: profile } = useGetUserProfile(contactPrincipal);
  const { data: messages } = useGetMessages(contactPrincipal);
  
  const lastMessage = messages && messages.length > 0 ? messages[messages.length - 1] : null;

  return (
    <button
      onClick={onSelect}
      className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-accent transition-colors ${
        isSelected ? 'bg-accent' : ''
      }`}
    >
      <Avatar className="h-12 w-12">
        <AvatarImage src={profile?.profilePic?.getDirectURL()} />
        <AvatarFallback className="bg-teal-600 text-white">
          {profile?.displayName.charAt(0).toUpperCase() || 'U'}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold truncate">{profile?.displayName || 'Loading...'}</h3>
          {lastMessage && (
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(Number(lastMessage.timestamp) / 1000000, { addSuffix: true })}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground truncate">
          {lastMessage ? (
            lastMessage.media ? '📎 Media' : lastMessage.content
          ) : (
            'No messages yet'
          )}
        </p>
      </div>
    </button>
  );
}
