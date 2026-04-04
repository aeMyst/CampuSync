import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createPost } from "@/api/post/postApi"
import type { Post, CreatePostRequest, PostOwnerType } from "@/types/post"

export function useCreatePost() {
  const queryClient = useQueryClient()
  return useMutation<
    Post,
    Error,
    { ownerType: PostOwnerType; ownerId: string; body: CreatePostRequest }
  >({
    mutationFn: createPost,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["posts", variables.ownerType.toLowerCase(), variables.ownerId] })
    },
  })
}

