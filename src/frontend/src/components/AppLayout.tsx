import { useState } from 'react';
import { MessageSquare, Users, Image as ImageIcon, User, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useUserProfile';
import { useQueryClient } from '@tanstack/react-query';
import ChatsPage from '../pages/ChatsPage';
import StoriesPage from '../pages/StoriesPage';
import ContactsPage from '../pages/ContactsPage';
import ProfileEditModal from './ProfileEditModal';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type Tab = 'chats' | 'stories' | 'contacts';

export default function AppLayout() {
  const [activeTab, setActiveTab] = useState<Tab>('chats');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const tabs = [
    { id: 'chats' as Tab, label: 'Chats', icon: MessageSquare },
    { id: 'stories' as Tab, label: 'Stories', icon: ImageIcon },
    { id: 'contacts' as Tab, label: 'Contacts', icon: Users },
  ];

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-20 flex-col items-center py-6 bg-card border-r border-border">
        <div className="mb-8">
          <img 
            src="/assets/generated/zeechat-logo.dim_256x256.png" 
            alt="Zeechat" 
            className="h-12 w-12"
          />
        </div>
        
        <nav className="flex-1 flex flex-col gap-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`p-3 rounded-xl transition-all ${
                  activeTab === tab.id
                    ? 'bg-teal-600 text-white shadow-lg'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
                title={tab.label}
              >
                <Icon className="h-6 w-6" />
              </button>
            );
          })}
        </nav>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-2 rounded-full hover:bg-accent transition-colors">
              <Avatar className="h-10 w-10">
                <AvatarImage src={userProfile?.profilePic?.getDirectURL()} />
                <AvatarFallback className="bg-teal-600 text-white">
                  {userProfile?.displayName.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => setProfileEditOpen(true)}>
              <User className="mr-2 h-4 w-4" />
              Edit Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img 
              src="/assets/generated/zeechat-logo.dim_256x256.png" 
              alt="Zeechat" 
              className="h-8 w-8"
            />
            <h1 className="text-xl font-bold text-teal-600">Zeechat</h1>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-accent rounded-lg"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-border bg-card">
            <nav className="flex flex-col p-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      activeTab === tab.id
                        ? 'bg-teal-600 text-white'
                        : 'text-foreground hover:bg-accent'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
              <div className="border-t border-border my-2" />
              <button
                onClick={() => {
                  setProfileEditOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent"
              >
                <User className="h-5 w-5" />
                <span className="font-medium">Edit Profile</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent text-destructive"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Logout</span>
              </button>
            </nav>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden md:mt-0 mt-14">
        {activeTab === 'chats' && <ChatsPage />}
        {activeTab === 'stories' && <StoriesPage />}
        {activeTab === 'contacts' && <ContactsPage />}
      </main>

      {userProfile && (
        <ProfileEditModal
          open={profileEditOpen}
          onOpenChange={setProfileEditOpen}
          currentProfile={userProfile}
        />
      )}
    </div>
  );
}
