import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getComments, createComment, deleteComment } from "@/api/post/commentApi"
import type { Comment, CreateCommentRequest } from "@/types/post"

export function useComments(postId: string) {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: () => getComments(postId),
    enabled: !!postId,
  })
}

export function useCreateComment() {
  const queryClient = useQueryClient()
  return useMutation<
    Comment,
    Error,
    { postId: string; body: CreateCommentRequest }
  >({
    mutationFn: ({ postId, body }) => createComment(postId, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["comments", variables.postId] })
    },
  })
}

export function useDeleteComment() {
  const queryClient = useQueryClient()
  return useMutation<
    void,
    Error,
    { postId: string; commentId: string }
  >({
    mutationFn: ({ postId, commentId }) => deleteComment(postId, commentId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["comments", variables.postId] })
    },
  })
}
