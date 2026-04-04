import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getReactions, addReaction, removeReaction } from "@/api/post/reactionApi"
import type { ReactionSummary, AddReactionRequest } from "@/types/post"

export function useReactions(postId: string) {
  return useQuery({
    queryKey: ["reactions", postId],
    queryFn: () => getReactions(postId),
    enabled: !!postId,
  })
}

export function useAddReaction() {
  const queryClient = useQueryClient()
  return useMutation<
    ReactionSummary[],
    Error,
    { postId: string; body: AddReactionRequest }
  >({
    mutationFn: ({ postId, body }) => addReaction(postId, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["reactions", variables.postId] })
    },
  })
}

export function useRemoveReaction() {
  const queryClient = useQueryClient()
  return useMutation<
    void,
    Error,
    { postId: string; emoji: string }
  >({
    mutationFn: ({ postId, emoji }) => removeReaction(postId, emoji),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["reactions", variables.postId] })
    },
  })
}
