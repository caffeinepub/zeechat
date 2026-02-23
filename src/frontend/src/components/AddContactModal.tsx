import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGetAllUserProfiles } from '../hooks/useUserProfile';
import { useGetContacts, useAddContact } from '../hooks/useContacts';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Search, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { type Principal } from '@dfinity/principal';

interface AddContactModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddContactModal({ open, onOpenChange }: AddContactModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { identity } = useInternetIdentity();
  const { data: allProfiles, isLoading } = useGetAllUserProfiles();
  const { data: contacts } = useGetContacts();
  const addContact = useAddContact();

  const currentUserPrincipal = identity?.getPrincipal().toString();
  const contactPrincipals = new Set(contacts?.map(c => c.toString()) || []);

  const filteredProfiles = allProfiles?.filter((profile) => {
    const isNotSelf = profile.principalId.toString() !== currentUserPrincipal;
    const isNotContact = !contactPrincipals.has(profile.principalId.toString());
    const matchesSearch = profile.displayName.toLowerCase().includes(searchQuery.toLowerCase());
    return isNotSelf && isNotContact && matchesSearch;
  }) || [];

  const handleAddContact = async (contactPrincipal: Principal) => {
    try {
      await addContact.mutateAsync(contactPrincipal);
      toast.success('Contact added successfully!');
    } catch (error) {
      toast.error('Failed to add contact');
      console.error('Add contact error:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Add Contact</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <ScrollArea className="h-96">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
              </div>
            ) : filteredProfiles.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchQuery ? 'No users found' : 'No users available to add'}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredProfiles.map((profile) => (
                  <div
                    key={profile.principalId.toString()}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={profile.profilePic?.getDirectURL()} />
                      <AvatarFallback className="bg-teal-600 text-white">
                        {profile.displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold truncate">{profile.displayName}</h4>
                      <p className="text-sm text-muted-foreground truncate">{profile.status}</p>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => handleAddContact(profile.principalId)}
                      disabled={addContact.isPending}
                      className="bg-teal-600 hover:bg-teal-700"
                    >
                      {addContact.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <UserPlus className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
