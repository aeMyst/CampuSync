import { useQuery } from "@tanstack/react-query"
import { getPostPhotos } from "@/api/post/photoApi"

export function usePostPhotos(postId: string) {
  return useQuery({
    queryKey: ["postPhotos", postId],
    queryFn: () => getPostPhotos(postId),
    enabled: !!postId,
  })
}
