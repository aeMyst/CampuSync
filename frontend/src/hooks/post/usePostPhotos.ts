import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getPostPhotos, uploadPostPhoto, deletePostPhoto, reorderPostPhotos } from "@/api/post/photoApi"
import type { PostPhoto } from "@/types/post"

export function usePostPhotos(postId: string) {
  return useQuery({
    queryKey: ["postPhotos", postId],
    queryFn: () => getPostPhotos(postId),
    enabled: !!postId,
  })
}

export function useUploadPhoto() {
  const queryClient = useQueryClient()
  return useMutation<
    PostPhoto,
    Error,
    { postId: string; file: File }
  >({
    mutationFn: ({ postId, file }) => uploadPostPhoto(postId, file),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["postPhotos", variables.postId] })
    },
  })
}

export function useDeletePhoto() {
  const queryClient = useQueryClient()
  return useMutation<
    void,
    Error,
    { postId: string; photoId: string }
  >({
    mutationFn: ({ postId, photoId }) => deletePostPhoto(postId, photoId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["postPhotos", variables.postId] })
    },
  })
}

export function useReorderPhotos() {
  const queryClient = useQueryClient()
  return useMutation<
    PostPhoto[],
    Error,
    { postId: string; photoIds: string[] }
  >({
    mutationFn: ({ postId, photoIds }) => reorderPostPhotos(postId, photoIds),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["postPhotos", variables.postId] })
    },
  })
}
