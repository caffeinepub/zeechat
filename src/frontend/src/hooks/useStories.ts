import { useActor } from './useActor';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Story, type ExternalBlob } from '../backend';

export function useGetAllStories() {
  const { actor, isFetching } = useActor();

  return useQuery<Story[]>({
    queryKey: ['allStories'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStories();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000, // Poll every 10 seconds
  });
}

export function usePostStory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (content: ExternalBlob) => {
      if (!actor) throw new Error('Actor not available');
      return actor.postStory(content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allStories'] });
    },
  });
}
