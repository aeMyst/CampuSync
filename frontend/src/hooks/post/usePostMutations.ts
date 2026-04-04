import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createPost, updatePost, deletePost } from "@/api/post/postApi"
import type { Post, CreatePostRequest, UpdatePostRequest, PostOwnerType } from "@/types/post"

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

export function useUpdatePost() {
  const queryClient = useQueryClient()
  return useMutation<
    Post,
    Error,
    { ownerType: PostOwnerType; ownerId: string; id: string; body: UpdatePostRequest }
  >({
    mutationFn: updatePost,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["posts", variables.ownerType.toLowerCase(), variables.ownerId] })
    },
  })
}

export function useDeletePost() {
  const queryClient = useQueryClient()
  return useMutation<
    void,
    Error,
    { ownerType: PostOwnerType; ownerId: string; id: string }
  >({
    mutationFn: deletePost,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["posts", variables.ownerType.toLowerCase(), variables.ownerId] })
    },
  })
}

