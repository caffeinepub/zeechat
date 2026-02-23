import { useGetContacts, useRemoveContact } from '../hooks/useContacts';
import { useGetUserProfile } from '../hooks/useUserProfile';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Users, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { type Principal } from '@dfinity/principal';

export default function ContactsView() {
  const { data: contacts, isLoading } = useGetContacts();
  const removeContact = useRemoveContact();

  const handleRemoveContact = async (contactPrincipal: Principal) => {
    try {
      await removeContact.mutateAsync(contactPrincipal);
      toast.success('Contact removed');
    } catch (error) {
      toast.error('Failed to remove contact');
      console.error('Remove contact error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!contacts || contacts.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <Users className="h-16 w-16 mx-auto text-muted-foreground" />
          <h3 className="text-lg font-semibold">No contacts yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Add contacts to start chatting and sharing stories with them
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 p-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {contacts.map((contactPrincipal) => (
          <ContactCard
            key={contactPrincipal.toString()}
            contactPrincipal={contactPrincipal}
            onRemove={() => handleRemoveContact(contactPrincipal)}
            isRemoving={removeContact.isPending}
          />
        ))}
      </div>
    </ScrollArea>
  );
}

function ContactCard({ 
  contactPrincipal, 
  onRemove, 
  isRemoving 
}: { 
  contactPrincipal: Principal; 
  onRemove: () => void;
  isRemoving: boolean;
}) {
  const { data: profile } = useGetUserProfile(contactPrincipal);

  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={profile?.profilePic?.getDirectURL()} />
          <AvatarFallback className="bg-teal-600 text-white">
            {profile?.displayName.charAt(0).toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{profile?.displayName || 'Loading...'}</h3>
          <p className="text-sm text-muted-foreground truncate">{profile?.status}</p>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          disabled={isRemoving}
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          {isRemoving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
