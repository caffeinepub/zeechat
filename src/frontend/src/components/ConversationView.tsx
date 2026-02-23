import { useState, useEffect, useRef } from 'react';
import { type Principal } from '@dfinity/principal';
import { useGetMessages, useSendMessage } from '../hooks/useMessages';
import { useGetUserProfile } from '../hooks/useUserProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import MessageBubble from './MessageBubble';
import MediaUploadButton from './MediaUploadButton';
import AudioRecorder from './AudioRecorder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, ArrowLeft } from 'lucide-react';
import { ExternalBlob } from '../backend';

interface ConversationViewProps {
  contactPrincipal: Principal;
}

export default function ConversationView({ contactPrincipal }: ConversationViewProps) {
  const [messageText, setMessageText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const { identity } = useInternetIdentity();
  const { data: messages, isLoading } = useGetMessages(contactPrincipal);
  const { data: contactProfile } = useGetUserProfile(contactPrincipal);
  const sendMessage = useSendMessage();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (media?: ExternalBlob) => {
    const content = messageText.trim();
    if (!content && !media) return;

    try {
      await sendMessage.mutateAsync({
        recipient: contactPrincipal,
        content: content || '',
        media: media || null,
      });
      setMessageText('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card px-4 py-3 flex items-center gap-3">
        <button 
          onClick={() => window.history.back()}
          className="md:hidden p-2 hover:bg-accent rounded-lg"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <Avatar className="h-10 w-10">
          <AvatarImage src={contactProfile?.profilePic?.getDirectURL()} />
          <AvatarFallback className="bg-teal-600 text-white">
            {contactProfile?.displayName.charAt(0).toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{contactProfile?.displayName || 'Loading...'}</h3>
          <p className="text-sm text-muted-foreground truncate">{contactProfile?.status}</p>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-4" ref={scrollRef}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
          </div>
        ) : messages && messages.length > 0 ? (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id.toString()}
                message={message}
                isOwn={message.sender.toString() === identity?.getPrincipal().toString()}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-center">
            <p className="text-muted-foreground">
              No messages yet. Start the conversation!
            </p>
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-border bg-card px-4 py-3">
        <div className="flex items-end gap-2">
          <MediaUploadButton onMediaSelect={handleSendMessage} />
          <AudioRecorder onAudioReady={handleSendMessage} />
          
          <Input
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1"
            disabled={sendMessage.isPending}
          />
          
          <Button
            onClick={() => handleSendMessage()}
            disabled={(!messageText.trim() && !sendMessage.isPending) || sendMessage.isPending}
            className="bg-teal-600 hover:bg-teal-700 rounded-full h-10 w-10 p-0"
          >
            {sendMessage.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
