import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getTags, createTag, getPostTags, addPostTags, removePostTags } from "@/api/tags/tagApi"
import type { Tag, CreateTagRequest, PostTagsRequest, PostTagsResponse } from "@/types/tags"

export function useTags() {
  return useQuery<Tag[]>({
    queryKey: ["tags"],
    queryFn: getTags,
  })
}

export function useCreateTag() {
  const queryClient = useQueryClient()
  return useMutation<Tag, Error, CreateTagRequest>({
    mutationFn: createTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] })
    },
  })
}

export function usePostTags(postId: string | undefined) {
  return useQuery<PostTagsResponse>({
    queryKey: ["postTags", postId],
    queryFn: () => getPostTags(postId!),
    enabled: !!postId,
  })
}

export function useAddPostTags() {
  const queryClient = useQueryClient()
  return useMutation<PostTagsResponse, Error, { postId: string; body: PostTagsRequest }>({
    mutationFn: addPostTags,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["postTags", variables.postId] })
    },
  })
}

export function useRemovePostTags() {
  const queryClient = useQueryClient()
  return useMutation<PostTagsResponse, Error, { postId: string; body: PostTagsRequest }>({
    mutationFn: removePostTags,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["postTags", variables.postId] })
    },
  })
}
