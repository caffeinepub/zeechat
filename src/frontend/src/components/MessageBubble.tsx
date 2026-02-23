import { type Message } from '../backend';
import { useGetUserProfile } from '../hooks/useUserProfile';
import MediaMessage from './MediaMessage';
import { format } from 'date-fns';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export default function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const { data: senderProfile } = useGetUserProfile(message.sender);
  const timestamp = Number(message.timestamp) / 1000000;

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {!isOwn && (
          <span className="text-xs text-muted-foreground px-3">
            {senderProfile?.displayName || 'Unknown'}
          </span>
        )}
        
        <div
          className={`rounded-2xl px-4 py-2 ${
            isOwn
              ? 'bg-teal-600 text-white rounded-br-sm'
              : 'bg-muted text-foreground rounded-bl-sm'
          }`}
        >
          {message.media && <MediaMessage media={message.media} />}
          {message.content && (
            <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
          )}
        </div>
        
        <span className="text-xs text-muted-foreground px-3">
          {format(timestamp, 'HH:mm')}
        </span>
      </div>
    </div>
  );
}
