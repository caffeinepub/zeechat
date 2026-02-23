import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useUpdateUserProfile } from '../hooks/useUserProfile';
import { ExternalBlob, type UserProfile } from '../backend';
import { Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface ProfileEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentProfile: UserProfile;
}

export default function ProfileEditModal({ open, onOpenChange, currentProfile }: ProfileEditModalProps) {
  const [displayName, setDisplayName] = useState(currentProfile.displayName);
  const [status, setStatus] = useState(currentProfile.status);
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string>(
    currentProfile.profilePic?.getDirectURL() || '/assets/generated/default-avatar.dim_200x200.png'
  );
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const updateProfile = useUpdateUserProfile();

  useEffect(() => {
    if (open) {
      setDisplayName(currentProfile.displayName);
      setStatus(currentProfile.status);
      setProfilePicPreview(
        currentProfile.profilePic?.getDirectURL() || '/assets/generated/default-avatar.dim_200x200.png'
      );
      setProfilePicFile(null);
      setUploadProgress(0);
    }
  }, [open, currentProfile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }
      setProfilePicFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!displayName.trim()) {
      toast.error('Please enter your name');
      return;
    }

    try {
      let profilePicBlob: ExternalBlob | null = currentProfile.profilePic || null;
      
      if (profilePicFile) {
        const arrayBuffer = await profilePicFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        profilePicBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(percentage);
        });
      }

      await updateProfile.mutateAsync({
        displayName: displayName.trim(),
        status: status.trim(),
        profilePic: profilePicBlob,
      });

      toast.success('Profile updated successfully!');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to update profile. Please try again.');
      console.error('Profile update error:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Profile</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="h-24 w-24 rounded-full overflow-hidden bg-muted border-4 border-teal-500">
                <img 
                  src={profilePicPreview} 
                  alt="Profile" 
                  className="h-full w-full object-cover"
                />
              </div>
              <label 
                htmlFor="profile-pic-edit" 
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center cursor-pointer shadow-lg"
              >
                <Upload className="h-4 w-4" />
              </label>
              <input
                id="profile-pic-edit"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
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
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name *</Label>
            <Input
              id="displayName"
              placeholder="Enter your name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={50}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status Message</Label>
            <Textarea
              id="status"
              placeholder="What's on your mind?"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              maxLength={150}
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button 
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-teal-600 hover:bg-teal-700"
              disabled={updateProfile.isPending || !displayName.trim()}
            >
              {updateProfile.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
