import { useActor } from './useActor';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Message, type ExternalBlob } from '../backend';
import { type Principal } from '@dfinity/principal';

export function useGetMessages(otherUser: Principal) {
  const { actor, isFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: ['messages', otherUser.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMessages(otherUser);
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3000, // Poll every 3 seconds for new messages
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ recipient, content, media }: { 
      recipient: Principal; 
      content: string; 
      media: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.sendMessage(recipient, content, media);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.recipient.toString()] });
    },
  });
}
